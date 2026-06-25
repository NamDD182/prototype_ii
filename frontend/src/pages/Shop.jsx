import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatPrice } from '../utils.js';
import { useProducts } from '../context/ProductsContext.jsx';
import ProductImage from '../components/ProductImage.jsx';

const COLUMN_OPTIONS_DESKTOP = [2, 3, 4, 5, 6, 10];
const COLUMN_OPTIONS_MOBILE = [1, 2, 3];

export default function Shop() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const category = params.get('category') || 'All';
  const { products } = useProducts();

  const [columns, setColumns] = useState(3);
  const [viewOpen, setViewOpen] = useState(false);
  const viewRef = useRef(null);

  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    function onDoc(e) {
      if (viewRef.current && !viewRef.current.contains(e.target)) setViewOpen(false);
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  const effectiveColumns = isMobile ? Math.min(columns, 3) : columns;
  const columnOptions = isMobile ? COLUMN_OPTIONS_MOBILE : COLUMN_OPTIONS_DESKTOP;

  const filtered = products
    .filter((p) => category === 'All' || p.category === category)
    .sort((a, b) => (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0));

  function openProduct(id) {
    navigate(`/product/${id}`);
    window.scrollTo(0, 0);
  }

  return (
    <main className="animate-pii-fade px-5 pb-12 pt-2 md:px-12">
      <div ref={viewRef} className="mb-0 flex items-center justify-end gap-6">
        <div
          className="flex items-center gap-5 transition-opacity duration-150"
          style={{ opacity: viewOpen ? 1 : 0, pointerEvents: viewOpen ? 'auto' : 'none' }}
        >
          {columnOptions.map((n) => (
            <button
              key={n}
              onClick={() => { setColumns(n); setViewOpen(false); }}
              className={`border-b pb-[2px] text-[14px] tracking-[.06em] ${
                n === effectiveColumns ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        <button
          onClick={() => setViewOpen((v) => !v)}
          className="flex items-center gap-2 text-[13px] tracking-[.16em] text-black hover:text-ink"
        >
          VIEW
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="0" y="0" width="6" height="6" rx="0.5" fill="currentColor" />
            <rect x="8" y="0" width="6" height="6" rx="0.5" fill="currentColor" />
            <rect x="0" y="8" width="6" height="6" rx="0.5" fill="currentColor" />
            <rect x="8" y="8" width="6" height="6" rx="0.5" fill="currentColor" />
          </svg>
        </button>
      </div>

      {filtered.length > 0 ? (
        <div
          className="grid gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-11"
          style={{ gridTemplateColumns: `repeat(${effectiveColumns}, 1fr)` }}
        >
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => openProduct(p.id)}
              className="group flex flex-col gap-[18px] text-left"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <ProductImage
                  productId={p.id}
                  index={0}
                  hint={`DROP — ${p.name.toUpperCase()}`}
                  contain
                  className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.05] ${
                    p.soldOut ? 'brightness-[0.6]' : ''
                  }`}
                />
                {p.soldOut && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="whitespace-nowrap border border-white px-3 py-[6px] text-[11px] tracking-[.22em] text-white">
                      SOLD OUT
                    </span>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-[5px]">
                <span className={`text-[15px] tracking-[.03em] ${p.soldOut ? 'text-muted' : ''}`}>
                  {p.name}
                </span>
                <span className="text-[14px] text-muted-2">{formatPrice(p.price)}</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="py-[110px] text-center text-[14px] tracking-[.18em] text-muted">
          NOTHING HERE YET — CHECK BACK SOON
        </div>
      )}
    </main>
  );
}
