import { useState, useEffect, useRef } from 'react';

const API = 'https://provinces.open-api.vn/api';

// Tab-based Vietnamese address picker
// Similar to Shopee/Lazada address UI
export default function AddressPicker({ value, onChange, error }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(0); // 0=province, 1=district, 2=ward

  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards]         = useState([]);

  const [selected, setSelected] = useState({ province: null, district: null, ward: null });

  const ref = useRef(null);

  // Load provinces once
  useEffect(() => {
    fetch(`${API}/p/`).then((r) => r.json()).then(setProvinces).catch(() => {});
  }, []);

  // Close on outside click
  useEffect(() => {
    function onDoc(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  async function pickProvince(p) {
    setSelected({ province: p, district: null, ward: null });
    setDistricts([]);
    setWards([]);
    onChange('');
    const data = await fetch(`${API}/p/${p.code}?depth=2`).then((r) => r.json());
    setDistricts(data.districts || []);
    setTab(1);
  }

  async function pickDistrict(d) {
    setSelected((s) => ({ ...s, district: d, ward: null }));
    setWards([]);
    onChange('');
    const data = await fetch(`${API}/d/${d.code}?depth=2`).then((r) => r.json());
    setWards(data.wards || []);
    setTab(2);
  }

  function pickWard(w) {
    const s = { ...selected, ward: w };
    setSelected(s);
    const full = `${w.name}, ${s.district.name}, ${s.province.name}`;
    onChange(full);
    setOpen(false);
  }

  const tabs = ['Tỉnh / TP', 'Quận / Huyện', 'Phường / Xã'];
  const lists = [provinces, districts, wards];
  const picks = [
    (item) => pickProvince(item),
    (item) => pickDistrict(item),
    (item) => pickWard(item),
  ];
  const activeItem = [selected.province, selected.district, selected.ward];

  return (
    <div ref={ref} className="relative flex flex-col gap-[6px]">
      <label className="text-[11px] tracking-[.2em] text-muted">PROVINCE / DISTRICT / WARD</label>

      {/* Display field */}
      <button
        type="button"
        onClick={() => { setOpen((v) => !v); setTab(selected.province ? (selected.district ? 2 : 1) : 0); }}
        className={`border-b pb-3 pt-1 text-left text-[15px] tracking-[.02em] transition-colors ${
          error ? 'border-warn' : 'border-[rgba(28,26,22,.25)]'
        } ${value ? 'text-ink' : 'text-[rgba(28,26,22,.3)]'}`}
      >
        {value || '— Select address —'}
      </button>
      {error && <span className="text-[11px] tracking-[.1em] text-warn">{error}</span>}

      {/* Dropdown panel */}
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 border border-[rgba(28,26,22,.14)] bg-white shadow-lg">
          {/* Tabs */}
          <div className="flex border-b border-[rgba(28,26,22,.1)]">
            {tabs.map((t, i) => {
              const done = activeItem[i];
              const disabled = i > 0 && !activeItem[i - 1];
              return (
                <button
                  key={t}
                  type="button"
                  disabled={disabled}
                  onClick={() => !disabled && setTab(i)}
                  className={`flex-1 py-3 text-[11px] tracking-[.14em] transition-colors ${
                    tab === i
                      ? 'border-b-2 border-ink text-ink'
                      : disabled
                      ? 'text-[rgba(28,26,22,.25)]'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {done ? done.name.split(' ').slice(-1)[0] : t}
                </button>
              );
            })}
          </div>

          {/* List */}
          <ul className="max-h-[240px] overflow-y-auto">
            {lists[tab].length === 0 ? (
              <li className="px-5 py-4 text-[13px] tracking-[.06em] text-muted">
                {tab === 0 ? 'Loading...' : 'Select the previous step first'}
              </li>
            ) : (
              lists[tab].map((item) => {
                const isActive = activeItem[tab]?.code === item.code;
                return (
                  <li key={item.code}>
                    <button
                      type="button"
                      onClick={() => picks[tab](item)}
                      className={`w-full px-5 py-[11px] text-left text-[14px] tracking-[.02em] transition-colors hover:bg-[#f7f5f2] ${
                        isActive ? 'bg-[#f0ede8] font-medium text-ink' : 'text-ink'
                      }`}
                    >
                      {item.name}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
