import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function OrderSuccess() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { finishOrder } = useCart();
  const saved = useRef(false);

  const isSuccess = params.get('vnp_ResponseCode') === '00';

  useEffect(() => {
    if (!isSuccess || saved.current) return;
    saved.current = true;

    finishOrder();

    // Read pending order from sessionStorage and save to DB
    try {
      const raw = sessionStorage.getItem('pii_pending_order');
      if (!raw) return;
      const order = JSON.parse(raw);
      order.status = 'paid';
      order.vnpayTxnRef        = params.get('vnp_TxnRef') || '';
      order.vnpayResponseCode  = params.get('vnp_ResponseCode') || '';

      fetch(`${API}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      }).catch(() => {}); // silent fail — order data still in sessionStorage

      sessionStorage.removeItem('pii_pending_order');
    } catch {}
  }, [isSuccess]);

  return (
    <main className="animate-pii-fade flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
      {isSuccess ? (
        <>
          <div className="mb-3 text-[12px] tracking-[.3em] text-muted">prototype ii</div>
          <div className="mb-6 text-[clamp(28px,3vw,42px)] tracking-[.06em]">THANK YOU.</div>
          <p className="m-0 max-w-[340px] text-[14px] leading-relaxed text-muted-2">
            Your order has been confirmed.
          </p>
          <button
            onClick={() => navigate('/shop')}
            className="mt-10 border border-ink px-[30px] py-[14px] text-[13px] tracking-[.18em] hover:bg-ink hover:text-paper"
          >
            CONTINUE SHOPPING
          </button>
        </>
      ) : (
        <>
          <div className="mb-3 text-[12px] tracking-[.3em] text-muted">prototype ii</div>
          <div className="mb-6 text-[clamp(28px,3vw,42px)] tracking-[.06em]">PAYMENT FAILED.</div>
          <p className="m-0 max-w-[340px] text-[14px] leading-relaxed text-muted-2">
            Your transaction was not completed. Please try again.
          </p>
          <div className="mt-10 flex gap-4">
            <button
              onClick={() => navigate('/checkout')}
              className="border border-ink-soft bg-ink-soft px-[30px] py-[14px] text-[13px] tracking-[.18em] text-paper hover:bg-black"
            >
              TRY AGAIN
            </button>
            <button
              onClick={() => navigate('/shop')}
              className="border border-ink px-[30px] py-[14px] text-[13px] tracking-[.18em] hover:bg-ink hover:text-paper"
            >
              BACK TO SHOP
            </button>
          </div>
        </>
      )}
    </main>
  );
}
