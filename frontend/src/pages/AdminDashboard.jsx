import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const SIZES = ['XS', 'S', 'M', 'L'];
const CATEGORIES = ['Tops', 'Bottoms', 'Outerwear', 'Accessories'];

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('pii_admin_token')}` };
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-pii-fade rounded bg-ink px-6 py-3 text-[13px] tracking-[.12em] text-paper shadow-lg">
      {message}
    </div>
  );
}

// ── Delete confirm modal ──────────────────────────────────────────────────────
function DeleteModal({ name, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,18,14,.5)]">
      <div className="animate-pii-fade w-[340px] bg-white p-8 shadow-xl">
        <div className="mb-2 text-[15px] tracking-[.03em]">Delete product?</div>
        <p className="mb-6 text-[13px] leading-relaxed text-muted">
          <strong>{name}</strong> and all its images will be permanently removed.
        </p>
        <div className="flex gap-3">
          <button onClick={onConfirm}
            className="flex-1 bg-red-500 py-[11px] text-[12px] tracking-[.16em] text-white hover:bg-red-600">
            DELETE
          </button>
          <button onClick={onCancel}
            className="flex-1 border border-[rgba(28,26,22,.35)] py-[11px] text-[12px] tracking-[.16em] hover:border-ink">
            CANCEL
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
function Badge({ children, color = 'gray' }) {
  const cls = {
    green: 'bg-green-100 text-green-700', yellow: 'bg-yellow-100 text-yellow-700',
    red: 'bg-red-100 text-red-700', gray: 'bg-gray-100 text-gray-500',
    blue: 'bg-blue-100 text-blue-700',
  };
  return <span className={`rounded px-2 py-[2px] text-[10px] tracking-[.1em] ${cls[color]}`}>{children}</span>;
}

function statusOf(p) {
  if (!p.isPublished) return { label: 'DRAFT', color: 'gray' };
  if (p.scheduledAt && new Date(p.scheduledAt) > new Date()) return { label: 'SCHEDULED', color: 'yellow' };
  if (p.soldOut) return { label: 'SOLD OUT', color: 'red' };
  return { label: 'LIVE', color: 'green' };
}

const inputCls = 'border border-[rgba(28,26,22,.35)] px-3 py-[10px] text-[13px] tracking-[.04em] outline-none focus:border-ink w-full';

// ── Image uploader (with delete) ──────────────────────────────────────────────
function ImageUploader({ slug, onCountChange, showToast }) {
  const [slots, setSlots] = useState(null); // null = loading
  const [busy, setBusy] = useState({});
  const [savingOrder, setSavingOrder] = useState(false);
  const [dragOver, setDragOver] = useState(null);
  const dragSrc = useRef(null);
  const nextId = useRef(1000);

  // Fetch real image list on mount
  useEffect(() => {
    fetch(`${API}/api/images/${slug}`)
      .then((r) => r.json())
      .then((data) => {
        const indexes = data.indexes || [];
        setSlots(indexes.map((idx, i) => ({ id: i, serverIdx: idx, previewUrl: null })));
        nextId.current = indexes.length + 1000;
      })
      .catch(() => setSlots([]));
  }, [slug]);

  if (slots === null) return <div className="text-[12px] text-muted">Loading images...</div>;

  const orderChanged = slots.some((s, i) => s.serverIdx !== i);

  async function upload(slotId, file) {
    const previewUrl = URL.createObjectURL(file);
    const displayIdx = slots.findIndex((s) => s.id === slotId);
    setSlots((prev) => prev.map((s) => s.id === slotId ? { ...s, previewUrl } : s));
    setBusy((b) => ({ ...b, [slotId]: 'uploading' }));
    const fd = new FormData();
    fd.append('image', file);
    await fetch(`${API}/api/images/${slug}/${displayIdx}`, {
      method: 'PUT', headers: authHeader(), body: fd,
    });
    setSlots((prev) => prev.map((s) => s.id === slotId ? { ...s, serverIdx: displayIdx } : s));
    setBusy((b) => { const n = { ...b }; delete n[slotId]; return n; });
  }

  async function addNew(file) {
    const newIdx = slots.length;
    const id = nextId.current++;
    const previewUrl = URL.createObjectURL(file);
    setSlots((prev) => [...prev, { id, serverIdx: null, previewUrl }]);
    setBusy((b) => ({ ...b, [id]: 'uploading' }));
    const fd = new FormData();
    fd.append('image', file);
    await fetch(`${API}/api/images/${slug}/${newIdx}`, {
      method: 'PUT', headers: authHeader(), body: fd,
    });
    setSlots((prev) => prev.map((s) => s.id === id ? { ...s, serverIdx: newIdx } : s));
    setBusy((b) => { const n = { ...b }; delete n[id]; return n; });
    if (onCountChange) onCountChange(newIdx + 1);
  }

  async function deleteSlot(slotId) {
    const slot = slots.find((s) => s.id === slotId);
    if (slot?.serverIdx !== null && slot?.serverIdx !== undefined) {
      setBusy((b) => ({ ...b, [slotId]: 'deleting' }));
      await fetch(`${API}/api/images/${slug}/${slot.serverIdx}`, {
        method: 'DELETE', headers: authHeader(),
      });
    }
    setSlots((prev) => prev.filter((s) => s.id !== slotId));
    setBusy((b) => { const n = { ...b }; delete n[slotId]; return n; });
  }

  async function saveOrder() {
    setSavingOrder(true);
    const order = slots.map((s) => s.serverIdx).filter((idx) => idx !== null && idx !== undefined);
    await fetch(`${API}/api/images/${slug}/reorder`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ order }),
    });
    // Re-fetch image list so we get fresh server state.
    // Use timestamp-based ids so React unmounts/remounts each <img> → forces browser re-fetch.
    const data = await fetch(`${API}/api/images/${slug}`).then((r) => r.json());
    const indexes = data.indexes || [];
    const ts = Date.now();
    setSlots(indexes.map((idx, i) => ({ id: ts + i, serverIdx: idx, previewUrl: null })));
    nextId.current = ts + indexes.length + 1;
    setSavingOrder(false);
    if (showToast) showToast('Image order saved');
  }

  // Swap slots immediately on drag — no ghost overlap
  function onDragStart(i) { dragSrc.current = i; }
  function onDragEnter(i) {
    const from = dragSrc.current;
    if (from === null || from === i) return;
    setSlots((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(i, 0, moved);
      return next;
    });
    dragSrc.current = i; // update so subsequent enters are relative to new position
  }
  function onDragEnd() { dragSrc.current = null; }
  function onDragOver(e) { e.preventDefault(); }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {slots.map((slot, i) => {
          const isBusy = !!busy[slot.id];
          const src = slot.previewUrl || (slot.serverIdx !== null ? `${API}/api/images/${slug}/${slot.serverIdx}` : null);
          return (
            <div key={slot.id} className="flex flex-col items-center gap-1">
              <div
                draggable={!isBusy}
                onDragStart={() => onDragStart(i)}
                onDragEnter={() => onDragEnter(i)}
                onDragEnd={onDragEnd}
                onDragOver={onDragOver}
                className="h-[90px] w-[72px] cursor-grab active:cursor-grabbing select-none"
              >
                {isBusy ? (
                  <div className="flex h-full w-full items-center justify-center border border-[rgba(28,26,22,.2)] text-[9px] text-muted">
                    {busy[slot.id]}...
                  </div>
                ) : (
                  <label className="block h-full w-full cursor-pointer" title="Click to replace">
                    {src && <img src={src} alt="" className="h-full w-full object-cover border border-[rgba(28,26,22,.14)]" />}
                    <input type="file" accept="image/*" className="hidden"
                      onChange={(e) => e.target.files[0] && upload(slot.id, e.target.files[0])} />
                  </label>
                )}
              </div>
              <button onClick={() => deleteSlot(slot.id)} disabled={isBusy}
                className="flex h-5 w-5 items-center justify-center rounded-full border border-[rgba(28,26,22,.3)] text-[14px] leading-none text-muted hover:border-red-400 hover:text-red-500 disabled:opacity-30">
                −
              </button>
            </div>
          );
        })}

        {/* Add new */}
        <div className="flex flex-col items-center gap-1">
          <label className="flex h-[90px] w-[72px] cursor-pointer items-center justify-center border border-dashed border-[rgba(28,26,22,.25)] text-[26px] text-muted hover:border-ink">
            +
            <input type="file" accept="image/*" className="hidden"
              onChange={(e) => e.target.files[0] && addNew(e.target.files[0])} />
          </label>
          <div className="h-5" />
        </div>
      </div>

      {orderChanged && (
        <button onClick={saveOrder} disabled={savingOrder}
          className="mt-3 border border-ink-soft px-4 py-[6px] text-[11px] tracking-[.14em] text-ink-soft hover:bg-ink-soft hover:text-paper disabled:opacity-40">
          {savingOrder ? 'SAVING...' : 'SAVE ORDER'}
        </button>
      )}
    </div>
  );
}
// ── Size Chart Editor ─────────────────────────────────────────────────────────
function SizeChartEditor({ product, onSaved, showToast }) {
  const sizes = product.stock ? Object.keys(product.stock) : ['XS', 'S', 'M', 'L'];

  // chart state: { measureNames: ['CHEST','LENGTH',...], values: { XS: ['100','64',...], ... } }
  function initFromChart(chart) {
    if (chart && chart.cols && chart.rows) {
      const measureNames = chart.cols.slice(1); // drop 'SIZE'
      const values = {};
      for (const row of chart.rows) {
        values[row[0]] = row.slice(1);
      }
      return { measureNames, values };
    }
    return { measureNames: ['CHEST', 'LENGTH'], values: Object.fromEntries(sizes.map((s) => [s, ['', '']])) };
  }

  const [state, setState] = useState(() => initFromChart(product.sizeChart));
  const [saving, setSaving] = useState(false);

  function setMeasureName(i, val) {
    setState((prev) => {
      const m = [...prev.measureNames];
      m[i] = val;
      return { ...prev, measureNames: m };
    });
  }

  function setValue(size, i, val) {
    setState((prev) => {
      const v = { ...prev.values, [size]: [...(prev.values[size] || [])] };
      v[size][i] = val;
      return { ...prev, values: v };
    });
  }

  function addColumn() {
    setState((prev) => ({
      measureNames: [...prev.measureNames, ''],
      values: Object.fromEntries(sizes.map((s) => [s, [...(prev.values[s] || []), '']])),
    }));
  }

  function removeColumn(i) {
    setState((prev) => ({
      measureNames: prev.measureNames.filter((_, j) => j !== i),
      values: Object.fromEntries(sizes.map((s) => [s, (prev.values[s] || []).filter((_, j) => j !== i)])),
    }));
  }

  async function save() {
    setSaving(true);
    const chart = {
      cols: ['SIZE', ...state.measureNames],
      rows: sizes.map((s) => [s, ...(state.values[s] || [])]),
    };
    const res = await fetch(`${API}/api/admin/products/${product.slug}/sizechart`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(chart),
    });
    if (res.ok) {
      const updated = await res.json();
      if (onSaved) onSaved(updated);
      if (showToast) showToast('Size chart saved');
    }
    setSaving(false);
  }

  const colCount = state.measureNames.length;

  return (
    <div>
      <div className="overflow-x-auto rounded border border-[rgba(28,26,22,.12)] bg-[#faf9f7]">
        <table className="w-full text-[12px] border-collapse">
          <thead>
            <tr className="border-b border-[rgba(28,26,22,.1)] bg-white">
              <th className="text-left px-4 py-3 text-[10px] tracking-[.16em] text-muted font-normal w-14">SIZE</th>
              {state.measureNames.map((m, i) => (
                <th key={i} className="px-2 py-2 min-w-[90px]">
                  <div className="flex items-center gap-1">
                    <input
                      value={m}
                      onChange={(e) => setMeasureName(i, e.target.value)}
                      className="w-full bg-transparent border-b border-[rgba(28,26,22,.2)] px-1 py-[3px] text-[10px] tracking-[.14em] uppercase outline-none focus:border-ink text-center font-normal"
                      placeholder="MEASUREMENT"
                    />
                    {colCount > 1 && (
                      <button onClick={() => removeColumn(i)} className="text-[rgba(28,26,22,.3)] hover:text-red-400 text-[16px] leading-none flex-shrink-0 transition-colors">×</button>
                    )}
                  </div>
                </th>
              ))}
              <th className="px-2 py-2 w-16">
                <button onClick={addColumn} className="text-[10px] tracking-[.1em] text-muted hover:text-ink transition-colors">+ ADD</button>
              </th>
            </tr>
          </thead>
          <tbody>
            {sizes.map((s, si) => (
              <tr key={s} className={si % 2 === 0 ? 'bg-white' : 'bg-[#faf9f7]'}>
                <td className="px-4 py-3 text-[11px] tracking-[.1em] font-medium text-muted">{s}</td>
                {state.measureNames.map((_, i) => (
                  <td key={i} className="px-2 py-2">
                    <input
                      type="text"
                      value={(state.values[s] || [])[i] || ''}
                      onChange={(e) => setValue(s, i, e.target.value)}
                      className="w-full bg-transparent border-b border-[rgba(28,26,22,.15)] px-1 py-[3px] text-[13px] text-center outline-none focus:border-ink transition-colors"
                      placeholder="—"
                    />
                  </td>
                ))}
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-[10px] tracking-[.1em] text-muted">All measurements in cm</span>
        <button
          onClick={save}
          disabled={saving}
          className="border border-ink-soft px-5 py-[8px] text-[11px] tracking-[.14em] text-ink-soft hover:bg-ink-soft hover:text-paper disabled:opacity-40 transition-colors"
        >
          {saving ? 'SAVING...' : 'SAVE CHART'}
        </button>
      </div>
    </div>
  );
}

function StockRow({ product, onSaved, compact = false }) {
  const [stock, setStock] = useState({ ...product.stock });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch(`${API}/api/admin/products/${product.slug}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ stock }),
    });
    if (res.ok) onSaved(await res.json());
    setSaving(false);
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      {SIZES.map((s) => (
        <div key={s} className="flex flex-col items-center gap-1">
          <span className="text-[10px] tracking-[.12em] text-muted">{s}</span>
          <div className="flex items-center border border-[rgba(28,26,22,.35)]">
            <button onClick={() => setStock((p) => ({ ...p, [s]: Math.max(0, (p[s] ?? 0) - 1) }))}
              className="px-2 py-[6px] text-[14px] hover:bg-[#f4f1ea]">−</button>
            <input type="number" min={0} value={stock[s] ?? 0}
              onChange={(e) => setStock((p) => ({ ...p, [s]: Number(e.target.value) }))}
              className="w-[38px] py-[6px] text-center text-[12px] outline-none" />
            <button onClick={() => setStock((p) => ({ ...p, [s]: (p[s] ?? 0) + 1 }))}
              className="px-2 py-[6px] text-[14px] hover:bg-[#f4f1ea]">+</button>
          </div>
        </div>
      ))}
      <button onClick={save} disabled={saving}
        className="self-end border border-ink-soft px-5 py-[7px] text-[11px] tracking-[.14em] text-ink-soft hover:bg-ink-soft hover:text-paper disabled:opacity-40">
        {saving ? 'SAVING...' : 'SAVE'}
      </button>
    </div>
  );
}

// ── Add product form ──────────────────────────────────────────────────────────
function AddProductForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({
    slug: '', name: '', price: '', category: 'Tops', chart: 'tops',
    desc: '', details: '', scheduledAt: '', isPublished: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const body = {
      ...form,
      price: Number(form.price),
      details: form.details.split('\n').filter(Boolean),
      scheduledAt: form.scheduledAt || null,
      stock: Object.fromEntries(SIZES.map((s) => [s, 10])),
    };
    const res = await fetch(`${API}/api/admin/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { setError(data.error || 'Error'); return; }
    onCreated(data);
  }

  return (
    <form onSubmit={submit} className="mb-6 flex flex-col gap-4 rounded border border-[rgba(28,26,22,.2)] bg-white p-6">
      <div className="text-[12px] tracking-[.2em]">NEW PRODUCT</div>
      <div className="grid grid-cols-2 gap-3">
        <input className={inputCls} placeholder="Slug (e.g. wool-coat)" value={form.slug}
          onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))} required />
        <input className={inputCls} placeholder="Name" value={form.name}
          onChange={(e) => set('name', e.target.value)} required />
        <input className={inputCls} placeholder="Price (USD)" type="number" step="0.01" value={form.price}
          onChange={(e) => set('price', e.target.value)} required />
        <select className={inputCls} value={form.category} onChange={(e) => set('category', e.target.value)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <textarea className={inputCls} placeholder="Description" rows={3} value={form.desc}
        onChange={(e) => set('desc', e.target.value)} />
      <textarea className={inputCls} placeholder="Details (one per line)" rows={3} value={form.details}
        onChange={(e) => set('details', e.target.value)} />
      <div className="flex items-center gap-4 flex-wrap">
        <label className="flex items-center gap-2 text-[12px] tracking-[.08em]">
          <input type="checkbox" checked={form.isPublished} onChange={(e) => set('isPublished', e.target.checked)} />
          Publish immediately
        </label>
        <div className="flex flex-1 items-center gap-2 min-w-[200px]">
          <span className="text-[11px] text-muted whitespace-nowrap">or schedule:</span>
          <input type="datetime-local" className="flex-1 border border-[rgba(28,26,22,.35)] px-2 py-[8px] text-[12px] outline-none"
            value={form.scheduledAt} onChange={(e) => set('scheduledAt', e.target.value)} />
        </div>
      </div>
      {error && <div className="text-[12px] text-red-500">{error}</div>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving}
          className="border border-ink-soft bg-ink-soft px-6 py-[10px] text-[12px] tracking-[.18em] text-paper hover:bg-black disabled:opacity-40">
          {saving ? 'CREATING...' : 'CREATE PRODUCT'}
        </button>
        <button type="button" onClick={onCancel}
          className="border border-[rgba(28,26,22,.35)] px-6 py-[10px] text-[12px] tracking-[.18em] hover:border-ink">
          CANCEL
        </button>
      </div>
    </form>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EDIT PRODUCT MODAL
// ─────────────────────────────────────────────────────────────────────────────
function EditProductModal({ product, onSaved, onClose }) {
  const [form, setForm] = useState({
    name:        product.name || '',
    price:       product.price ?? '',
    category:    product.category || 'Tops',
    desc:        product.desc || '',
    details:     (product.details || []).join('\n'),
    scheduledAt: product.scheduledAt ? new Date(product.scheduledAt).toISOString().slice(0, 16) : '',
    isPublished: product.isPublished ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const body = {
      name:        form.name,
      price:       Number(form.price),
      category:    form.category,
      desc:        form.desc,
      details:     form.details.split('\n').filter(Boolean),
      scheduledAt: form.scheduledAt || null,
      isPublished: form.isPublished,
    };
    const res = await fetch(`${API}/api/admin/products/${product.slug}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { setError(data.error || 'Error'); return; }
    onSaved(data);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-lg flex-col gap-4 rounded bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div className="text-[12px] tracking-[.2em]">EDIT — {product.name}</div>
          <button type="button" onClick={onClose} className="text-[18px] leading-none text-muted hover:text-ink">×</button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input className={inputCls} placeholder="Name" value={form.name}
            onChange={(e) => set('name', e.target.value)} required />
          <input className={inputCls} placeholder="Price (USD)" type="number" step="0.01" value={form.price}
            onChange={(e) => set('price', e.target.value)} required />
          <select className={`${inputCls} col-span-2`} value={form.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <textarea className={inputCls} placeholder="Description" rows={3} value={form.desc}
          onChange={(e) => set('desc', e.target.value)} />
        <textarea className={inputCls} placeholder="Details (one per line)" rows={3} value={form.details}
          onChange={(e) => set('details', e.target.value)} />

        <div className="flex items-center gap-4 flex-wrap">
          <label className="flex items-center gap-2 text-[12px] tracking-[.08em]">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => set('isPublished', e.target.checked)} />
            Published
          </label>
          <div className="flex flex-1 items-center gap-2 min-w-[200px]">
            <span className="text-[11px] text-muted whitespace-nowrap">Schedule:</span>
            <input type="datetime-local" className="flex-1 border border-[rgba(28,26,22,.35)] px-2 py-[8px] text-[12px] outline-none"
              value={form.scheduledAt} onChange={(e) => set('scheduledAt', e.target.value)} />
          </div>
        </div>

        {error && <div className="text-[12px] text-red-500">{error}</div>}

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="flex-1 border border-ink-soft bg-ink-soft py-[10px] text-[12px] tracking-[.18em] text-paper hover:bg-black disabled:opacity-40">
            {saving ? 'SAVING...' : 'SAVE CHANGES'}
          </button>
          <button type="button" onClick={onClose}
            className="border border-[rgba(28,26,22,.35)] px-6 py-[10px] text-[12px] tracking-[.18em] hover:border-ink">
            CANCEL
          </button>
        </div>
      </form>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCTS TAB
// ─────────────────────────────────────────────────────────────────────────────
function ProductsTab({ products, setProducts, showToast }) {
  const [showAdd, setShowAdd] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { slug, name }
  const [editTarget, setEditTarget] = useState(null);     // product object
  const [search, setSearch] = useState('');

  function updateLocal(updated) {
    setProducts((prev) => prev.map((p) => (p.slug === updated.slug ? updated : p)));
  }

  async function togglePublish(e, p) {
    e.stopPropagation();
    const res = await fetch(`${API}/api/admin/products/${p.slug}/publish`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    if (res.ok) { updateLocal(await res.json()); showToast(p.isPublished ? 'Unpublished' : 'Published'); }
  }

  async function confirmDelete() {
    const { slug, name } = deleteTarget;
    await fetch(`${API}/api/admin/products/${slug}`, { method: 'DELETE', headers: authHeader() });
    setProducts((prev) => prev.filter((p) => p.slug !== slug));
    setDeleteTarget(null);
    if (expanded === slug) setExpanded(null);
    showToast(`"${name}" deleted`);
  }

  return (
    <div>
      {deleteTarget && (
        <DeleteModal
          name={deleteTarget.name}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {editTarget && (
        <EditProductModal
          product={editTarget}
          onSaved={(updated) => { updateLocal(updated); showToast('Saved'); }}
          onClose={() => setEditTarget(null)}
        />
      )}

      {showAdd ? (
        <AddProductForm
          onCreated={(p) => {
            setProducts((prev) => [p, ...prev]);
            setShowAdd(false);
            setExpanded(p.slug); // auto-open image upload
            showToast('Product created — add images below');
          }}
          onCancel={() => setShowAdd(false)}
        />
      ) : (
        <button onClick={() => setShowAdd(true)}
          className="mb-6 border border-ink-soft px-5 py-[10px] text-[12px] tracking-[.18em] text-ink-soft hover:bg-ink-soft hover:text-paper">
          + ADD PRODUCT
        </button>
      )}

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="flex flex-col gap-3">
        {[...products]
          .sort((a, b) => (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0))
          .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
          .map((p) => {
          const { label, color } = statusOf(p);
          const isOpen = expanded === p.slug;
          return (
            <div key={p.slug} className="rounded border border-[rgba(28,26,22,.14)] bg-white">
              {/* Clickable row */}
              <div
                onClick={() => setExpanded(isOpen ? null : p.slug)}
                className="flex cursor-pointer items-center gap-4 px-5 py-4 hover:bg-[#faf9f7] transition-colors"
              >
                <img src={`${API}/api/images/${p.slug}/0`} alt="" className="h-12 w-10 flex-none object-cover"
                  onError={(e) => (e.target.style.display = 'none')} />
                <div className="flex flex-1 flex-col gap-[3px] min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[14px] tracking-[.03em]">{p.name}</span>
                    <Badge color={color}>{label}</Badge>
                    {p.scheduledAt && new Date(p.scheduledAt) > new Date() && (
                      <span className="text-[10px] text-muted">→ {new Date(p.scheduledAt).toLocaleString('vi-VN')}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] text-muted">
                    <span>${p.price}</span>
                    <span>{p.category}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button onClick={(e) => { e.stopPropagation(); setEditTarget(p); }}
                    className="text-[11px] tracking-[.1em] text-muted hover:text-ink">
                    EDIT
                  </button>
                  <button onClick={(e) => togglePublish(e, p)}
                    className="text-[11px] tracking-[.1em] text-muted hover:text-ink">
                    {p.isPublished ? 'UNPUBLISH' : 'PUBLISH'}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setDeleteTarget({ slug: p.slug, name: p.name }); }}
                    className="text-[11px] tracking-[.1em] text-red-400 hover:text-red-600">
                    DELETE
                  </button>
                </div>
                <span className="text-[11px] text-muted flex-shrink-0">{isOpen ? '▲' : '▼'}</span>
              </div>

              {/* Expanded panel */}
              {isOpen && (
                <div className="border-t border-[rgba(28,26,22,.1)] px-5 pb-6 pt-5 flex flex-col gap-6">
                  <div>
                    <div className="mb-3 text-[10px] tracking-[.16em] text-muted">IMAGES</div>
                    <ImageUploader slug={p.slug} imageCount={p.imageCount || 1}
                      onCountChange={(n) => updateLocal({ ...p, imageCount: n })} showToast={showToast} />
                  </div>
                  <div>
                    <div className="mb-3 text-[10px] tracking-[.16em] text-muted">SIZE CHART (cm)</div>
                    <SizeChartEditor product={p} onSaved={(updated) => updateLocal(updated)} showToast={showToast} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INVENTORY TAB
// ─────────────────────────────────────────────────────────────────────────────
function InventoryTab({ products, setProducts, showToast }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  function updateLocal(updated) {
    setProducts((prev) => prev.map((p) => (p.slug === updated.slug ? updated : p)));
  }

  const isLow = (p) => {
    if (p.soldOut) return false;
    const vals = SIZES.map((s) => p.stock?.[s] ?? 0);
    return vals.some((v) => v > 0 && v <= 3);
  };
  const isInStock = (p) => {
    if (p.soldOut) return false;
    const vals = SIZES.map((s) => p.stock?.[s] ?? 0);
    return vals.every((v) => v > 3);
  };

  const soldOutCount = products.filter((p) => p.soldOut).length;
  const lowCount     = products.filter(isLow).length;
  const inStockCount = products.filter(isInStock).length;

  const filtered = products
    .filter((p) => {
      if (filter === 'soldout') return p.soldOut;
      if (filter === 'low')     return isLow(p);
      if (filter === 'instock') return isInStock(p);
      return true;
    })
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="mb-4 grid grid-cols-4 gap-3">
        {[
          { key: 'all',     label: 'ALL',       value: products.length, color: 'text-ink' },
          { key: 'instock', label: 'IN STOCK',  value: inStockCount,    color: 'text-green-600' },
          { key: 'low',     label: 'LOW STOCK', value: lowCount,        color: 'text-yellow-600' },
          { key: 'soldout', label: 'SOLD OUT',  value: soldOutCount,    color: 'text-red-500' },
        ].map(({ key, label, value, color }) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`rounded border p-4 text-left transition-colors ${filter === key ? 'border-ink bg-white' : 'border-[rgba(28,26,22,.12)] bg-white hover:border-[rgba(28,26,22,.3)]'}`}>
            <div className={`text-[22px] font-light ${color}`}>{value}</div>
            <div className="mt-1 text-[10px] tracking-[.14em] text-muted">{label}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="py-10 text-center text-[13px] tracking-[.14em] text-muted">No products found.</div>
        )}
        {filtered.map((p) => (
          <div key={p.slug} className="rounded border border-[rgba(28,26,22,.14)] bg-white p-5">
            <div className="mb-4 flex items-center gap-3">
              <img src={`${API}/api/images/${p.slug}/0`} alt="" className="h-10 w-8 flex-none object-cover"
                onError={(e) => (e.target.style.display = 'none')} />
              <div>
                <div className="text-[14px] tracking-[.03em]">{p.name}</div>
                <div className="text-[11px] text-muted">{p.category} · ${p.price}</div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {SIZES.map((s) => {
                const qty = p.stock?.[s] ?? 0;
                const bg  = qty === 0 ? 'bg-red-50 border-red-200' : qty <= 3 ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200';
                const txt = qty === 0 ? 'text-red-500' : qty <= 3 ? 'text-yellow-600' : 'text-green-700';
                return (
                  <div key={s} className={`rounded border px-2 py-2 text-center ${bg}`}>
                    <div className="text-[10px] tracking-[.1em] text-muted">{s}</div>
                    <div className={`text-[18px] font-light ${txt}`}>{qty}</div>
                    {qty === 0 && <div className="text-[8px] tracking-[.06em] text-red-400">OUT</div>}
                    {qty > 0 && qty <= 3 && <div className="text-[8px] tracking-[.06em] text-yellow-500">LOW</div>}
                  </div>
                );
              })}
            </div>
            <StockRow product={p} onSaved={(updated) => { updateLocal(updated); showToast('Stock updated'); }} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SETTINGS TAB
// ─────────────────────────────────────────────────────────────────────────────
function SettingsTab({ showToast }) {
  return (
    <div className="flex flex-col gap-8 max-w-[560px]">
      <div>
        <div className="mb-1 text-[13px] tracking-[.03em]">Hero Image</div>
        <div className="mb-4 text-[12px] text-muted">Background image shown on the homepage. Upload, replace or reorder below.</div>
        <div className="rounded border border-[rgba(28,26,22,.14)] bg-white p-5">
          <ImageUploader slug="hero" showToast={showToast} />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// REVENUE TAB
// ─────────────────────────────────────────────────────────────────────────────
const ORDERS_PER_PAGE = 10;

function RevenueTab() {
  const [data, setData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [trackingInputs, setTrackingInputs] = useState({}); // { [orderId]: string }

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/admin/revenue`, { headers: authHeader() }).then((r) => r.json()),
      fetch(`${API}/api/admin/orders`,  { headers: authHeader() }).then((r) => r.json()),
    ]).then(([rev, ord]) => { setData(rev); setOrders(ord); setLoading(false); });
  }, []);

  async function setStatus(id, status, trackingNumber) {
    const body = { status };
    if (trackingNumber !== undefined) body.trackingNumber = trackingNumber;
    const res = await fetch(`${API}/api/admin/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) =>
        o._id === id ? { ...o, status, trackingNumber: trackingNumber ?? o.trackingNumber } : o
      ));
    }
  }

  if (loading) return <div className="py-20 text-center text-[13px] tracking-[.14em] text-muted">Loading...</div>;

  const maxRev = Math.max(...(data?.months?.map((m) => m.revenue) || [1]), 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'TOTAL REVENUE', value: `$${data?.totalRevenue?.toFixed(2) ?? '0.00'}` },
          { label: 'TOTAL ORDERS',  value: data?.totalOrders ?? 0 },
          { label: 'AVG ORDER',     value: `$${data?.totalOrders ? (data.totalRevenue / data.totalOrders).toFixed(2) : '0.00'}` },
        ].map(({ label, value }) => (
          <div key={label} className="rounded border border-[rgba(28,26,22,.14)] bg-white p-5">
            <div className="text-[11px] tracking-[.14em] text-muted">{label}</div>
            <div className="mt-2 text-[24px] font-light">{value}</div>
          </div>
        ))}
      </div>

      <div className="rounded border border-[rgba(28,26,22,.14)] bg-white p-5">
        <div className="mb-4 text-[11px] tracking-[.16em] text-muted">REVENUE — LAST 6 MONTHS</div>
        <div className="flex items-end gap-2 h-[100px]">
          {data?.months?.map((m) => (
            <div key={m.label} className="flex flex-1 flex-col items-center gap-1">
              <div className="text-[9px] text-muted">${m.revenue.toFixed(0)}</div>
              <div className="w-full rounded-t bg-ink"
                style={{ height: `${(m.revenue / maxRev) * 64}px`, minHeight: '3px' }} />
              <div className="text-[9px] tracking-[.04em] text-muted">{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {data?.topProducts?.length > 0 && (
        <div className="rounded border border-[rgba(28,26,22,.14)] bg-white p-5">
          <div className="mb-4 text-[11px] tracking-[.16em] text-muted">TOP PRODUCTS</div>
          <div className="flex flex-col divide-y divide-[rgba(28,26,22,.08)]">
            {data.topProducts.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-[13px]">{p.name}</div>
                  <div className="text-[11px] text-muted">{p.qty} sold</div>
                </div>
                <div className="text-[15px]">${p.revenue.toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded border border-[rgba(28,26,22,.14)] bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="text-[11px] tracking-[.16em] text-muted">ALL ORDERS</div>
          {orders.length > 0 && (
            <div className="text-[11px] text-muted">{orders.length} total</div>
          )}
        </div>
        {orders.length === 0 ? (
          <div className="py-8 text-center text-[13px] tracking-[.14em] text-muted">No orders yet.</div>
        ) : (
          <div className="flex flex-col divide-y divide-[rgba(28,26,22,.08)]">
            {orders.slice((page - 1) * ORDERS_PER_PAGE, page * ORDERS_PER_PAGE).map((o) => {
              const badgeColor =
                o.status === 'paid'       ? 'green'  :
                o.status === 'processing' ? 'yellow' :
                o.status === 'shipped'    ? 'blue'   :
                o.status === 'delivered'  ? 'green'  :
                o.status === 'cancelled'  ? 'red'    : 'yellow';
              const trackingVal = trackingInputs[o._id] ?? o.trackingNumber ?? '';
              return (
                <div key={o._id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px]">{o.name}</span>
                        <Badge color={badgeColor}>{o.status.toUpperCase()}</Badge>
                      </div>
                      <div className="mt-1 text-[11px] text-muted">{o.email} · {o.phone}</div>
                      <div className="text-[11px] text-muted">{o.address}</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {o.items?.map((item, i) => (
                          <span key={i} className="text-[11px] text-muted-2">{item.name} / {item.size} × {item.qty}</span>
                        ))}
                      </div>

                      {/* Tracking number row */}
                      {(o.status === 'processing' || o.status === 'shipped' || o.status === 'delivered') && (
                        <div className="mt-3 flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Tracking number..."
                            value={trackingVal}
                            onChange={(e) => setTrackingInputs((prev) => ({ ...prev, [o._id]: e.target.value }))}
                            disabled={o.status === 'delivered'}
                            className="border-b border-[rgba(28,26,22,.3)] bg-transparent text-[12px] tracking-[.04em] text-ink outline-none placeholder:text-muted focus:border-ink disabled:opacity-50 w-48 pb-1"
                          />
                          {o.status === 'processing' && (
                            <button
                              onClick={() => setStatus(o._id, 'shipped', trackingVal)}
                              className="text-[10px] tracking-[.08em] text-blue-600 hover:underline"
                            >
                              MARK SHIPPED
                            </button>
                          )}
                          {o.status === 'shipped' && (
                            <button
                              onClick={() => setStatus(o._id, 'delivered', trackingVal)}
                              className="text-[10px] tracking-[.08em] text-green-600 hover:underline"
                            >
                              MARK DELIVERED
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-[16px]">${o.total?.toFixed(2)}</div>
                      <div className="text-[10px] text-muted mt-1">{new Date(o.createdAt).toLocaleDateString('vi-VN')}</div>
                      <div className="flex flex-col gap-1 mt-2 items-end">
                        {o.status === 'pending' && (
                          <>
                            <button onClick={() => setStatus(o._id, 'paid')} className="text-[10px] tracking-[.08em] text-green-600 hover:underline">MARK PAID</button>
                            <button onClick={() => setStatus(o._id, 'cancelled')} className="text-[10px] tracking-[.08em] text-red-400 hover:underline">CANCEL</button>
                          </>
                        )}
                        {o.status === 'paid' && (
                          <button onClick={() => setStatus(o._id, 'processing')} className="text-[10px] tracking-[.08em] text-yellow-600 hover:underline">START PROCESSING</button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {orders.length > ORDERS_PER_PAGE && (
          <div className="mt-4 flex items-center justify-between border-t border-[rgba(28,26,22,.08)] pt-4">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="text-[12px] tracking-[.1em] text-muted hover:text-ink disabled:opacity-30"
            >
              ← PREV
            </button>
            <span className="text-[11px] text-muted">
              {page} / {Math.ceil(orders.length / ORDERS_PER_PAGE)}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(Math.ceil(orders.length / ORDERS_PER_PAGE), p + 1))}
              disabled={page === Math.ceil(orders.length / ORDERS_PER_PAGE)}
              className="text-[12px] tracking-[.1em] text-muted hover:text-ink disabled:opacity-30"
            >
              NEXT →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  async function fetchProducts() {
    try {
      const r = await fetch(`${API}/api/admin/products`, { headers: authHeader() });
      if (r.status === 401) { navigate('/pii-hq-7x3k'); return; }
      const data = await r.json();
      if (Array.isArray(data)) setProducts(data);
    } catch {
      // network error — keep existing products
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('pii_admin_token');
    if (!token) { navigate('/pii-hq-7x3k'); return; }
    fetchProducts().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab === 'inventory') fetchProducts();
  }, [tab]);

  function showToast(msg) { setToast(msg); }

  function logout() { localStorage.removeItem('pii_admin_token'); navigate('/pii-hq-7x3k'); }

  return (
    <main className="min-h-screen bg-[#faf9f7] px-5 pb-16 pt-8 md:px-10">
      {toast && <Toast message={toast} onDone={() => setToast('')} />}

      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="text-[11px] tracking-[.22em] text-muted">PROTOTYPE II</div>
          <div className="mt-1 text-[20px] tracking-[.04em]">Admin</div>
        </div>
        <button onClick={logout} className="text-[11px] tracking-[.16em] text-muted hover:text-ink">SIGN OUT</button>
      </div>

      <div className="mb-8 flex border-b border-[rgba(28,26,22,.14)]">
        {[{ key: 'products', label: 'PRODUCTS' }, { key: 'inventory', label: 'INVENTORY' }, { key: 'revenue', label: 'REVENUE' }, { key: 'settings', label: 'SETTINGS' }].map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`mr-6 pb-3 text-[12px] tracking-[.18em] transition-colors ${tab === key ? 'border-b-2 border-ink text-ink' : 'text-muted hover:text-ink'}`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-[13px] tracking-[.14em] text-muted">Loading...</div>
      ) : (
        <>
          {tab === 'products'  && <ProductsTab  products={products} setProducts={setProducts} showToast={showToast} />}
          {tab === 'inventory' && <InventoryTab products={products} setProducts={setProducts} showToast={showToast} />}
          {tab === 'revenue'   && <RevenueTab />}
          {tab === 'settings'  && <SettingsTab showToast={showToast} />}
        </>
      )}
    </main>
  );
}
