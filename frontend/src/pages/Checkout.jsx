import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductsContext.jsx';
import { formatPrice } from '../utils.js';
import ProductImage from '../components/ProductImage.jsx';
import AddressPicker from '../components/AddressPicker.jsx';

const SHIPPING_VND = 40000;
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, subtotal } = useCart();
  const { getProduct, loading: productsLoading } = useProducts();

  const [form, setForm] = useState({ name: '', email: '', phone: '', street: '' });
  const [addressValue, setAddressValue] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (!productsLoading && cart.length === 0) navigate('/shop');
  }, [productsLoading, cart.length]);

  const totalVND = Math.round(subtotal * 24000) + SHIPPING_VND;

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your full name';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.phone.trim() || !/^\d{9,11}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Invalid phone number';
    if (!addressValue) e.address = 'Please select your province / district / ward';
    if (!form.street.trim()) e.street = 'Please enter your street address';
    return e;
  }

  async function handleCheckout() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    setApiError('');

    try {
      const res = await fetch(`${API}/api/payment/vnpay/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: totalVND,
          orderInfo: `Order from ${form.name}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create order');

      // Save order data to sessionStorage so OrderSuccess can persist it
      const pendingOrder = {
        name:     form.name,
        email:    form.email,
        phone:    form.phone,
        address:  `${form.street}, ${addressValue}`,
        items: cart.map((line) => {
          const p = getProduct(line.id);
          return {
            productId: line.id,
            name:      p.name,
            size:      line.size,
            qty:       line.qty,
            price:     p.price,
          };
        }),
        subtotal,
        shipping: SHIPPING_VND / 24000,
        total:    subtotal + SHIPPING_VND / 24000,
        vnpayAmount: totalVND,
      };
      sessionStorage.setItem('pii_pending_order', JSON.stringify(pendingOrder));

      window.location.href = data.order_url;
    } catch (err) {
      setApiError(err.message);
      setLoading(false);
    }
  }

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
  }

  const fields = [
    { name: 'name',  label: 'FULL NAME', type: 'text',  placeholder: 'Jon Dau' },
    { name: 'email', label: 'EMAIL',     type: 'email', placeholder: 'you@example.com' },
    { name: 'phone', label: 'PHONE',     type: 'tel',   placeholder: '0123456789' },
  ];

  return (
    <main className="animate-pii-fade px-5 pb-20 pt-2 md:px-12">
      <button
        onClick={() => navigate('/shop')}
        className="mb-[34px] text-[12px] tracking-[.18em] text-muted hover:text-ink"
      >
        ← BACK
      </button>

      <h1 className="mb-12 text-[clamp(24px,2.8vw,38px)] font-normal tracking-[.06em]">CHECKOUT</h1>

      <div className="grid grid-cols-1 gap-16 md:grid-cols-[1fr_400px]">

        {/* ── Left: Shipping form ── */}
        <div className="flex flex-col gap-8">
          <div className="text-[11px] tracking-[.28em] text-ink">SHIPPING INFORMATION</div>

          {fields.map(({ name, label, type, placeholder }) => (
            <div key={name} className="flex flex-col gap-[6px]">
              <label className="text-[11px] tracking-[.2em] text-muted">{label}</label>
              <input
                type={type}
                name={name}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
                className={`border-b bg-transparent pb-3 pt-1 text-[15px] tracking-[.02em] text-ink outline-none transition-colors placeholder:text-[rgba(28,26,22,.3)] focus:border-ink ${
                  errors[name] ? 'border-warn' : 'border-[rgba(28,26,22,.25)]'
                }`}
              />
              {errors[name] && <span className="text-[11px] tracking-[.1em] text-warn">{errors[name]}</span>}
            </div>
          ))}

          <AddressPicker
            value={addressValue}
            onChange={(v) => { setAddressValue(v); setErrors((e) => ({ ...e, address: '' })); }}
            error={errors.address}
          />

          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] tracking-[.2em] text-muted">STREET ADDRESS</label>
            <input
              type="text"
              name="street"
              value={form.street}
              onChange={handleChange}
              placeholder="123 Street name, apartment, etc."
              className={`border-b bg-transparent pb-3 pt-1 text-[15px] tracking-[.02em] text-ink outline-none transition-colors placeholder:text-[rgba(28,26,22,.3)] focus:border-ink ${
                errors.street ? 'border-warn' : 'border-[rgba(28,26,22,.25)]'
              }`}
            />
            {errors.street && <span className="text-[11px] tracking-[.1em] text-warn">{errors.street}</span>}
          </div>
        </div>

        {/* ── Right: Order summary ── */}
        <div className="flex flex-col">
          <div className="mb-5 text-[11px] tracking-[.28em] text-ink">ORDER SUMMARY</div>

          <div className="flex flex-col gap-5">
            {cart.map((line) => {
              const p = getProduct(line.id);
              return (
                <div key={`${line.id}-${line.size}`} className="flex gap-4">
                  <div className="h-[90px] w-[72px] flex-none overflow-hidden bg-[#f0ede8]">
                    <ProductImage productId={line.id} index={0} hint={p.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between py-[2px]">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[14px] leading-snug tracking-[.02em]">{p.name}</span>
                      <span className="flex-none text-[14px] tracking-[.02em]">{formatPrice(p.price * line.qty)}</span>
                    </div>
                    <span className="text-[12px] tracking-[.12em] text-muted">
                      SIZE {line.size} &nbsp;·&nbsp; QTY {line.qty}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="my-6 border-t border-[rgba(28,26,22,.12)]" />

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-[13px] tracking-[.06em] text-muted">
              <span>SUBTOTAL</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[13px] tracking-[.06em] text-muted">
              <span>SHIPPING</span>
              <span>{SHIPPING_VND.toLocaleString('vi-VN')} VND</span>
            </div>
            <div className="mt-3 flex justify-between border-t border-[rgba(28,26,22,.12)] pt-4">
              <span className="text-[13px] tracking-[.14em]">TOTAL</span>
              <div className="flex flex-col items-end gap-[3px]">
                <span className="text-[20px] tracking-[.02em]">{formatPrice(subtotal + SHIPPING_VND / 24000)}</span>
                <span className="text-[11px] tracking-[.08em] text-muted">
                  ≈ {totalVND.toLocaleString('vi-VN')} VND
                </span>
              </div>
            </div>
          </div>

          {apiError && <div className="mt-5 text-[12px] tracking-[.1em] text-warn">{apiError}</div>}

          <button
            onClick={handleCheckout}
            disabled={loading}
            className="mt-8 flex w-full items-center justify-center bg-ink p-[18px] text-[13px] tracking-[.22em] text-paper transition-colors hover:bg-black disabled:opacity-50"
          >
            {loading ? 'PROCESSING...' : 'PAY WITH VNPAY'}
          </button>

          <p className="mt-4 text-center text-[11px] tracking-[.12em] text-muted">
            FLAT RATE SHIPPING 40,000 VND
          </p>
        </div>
      </div>
    </main>
  );
}
