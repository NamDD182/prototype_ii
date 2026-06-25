import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { formatPrice } from '../utils.js';
import { useProducts } from '../context/ProductsContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import SizeChartModal from '../components/SizeChartModal.jsx';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL'];


export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProduct, loading } = useProducts();
  const { addItem } = useCart();
  const product = getProduct(id);

  const [imageIndex, setImageIndex] = useState(0);
  const [imageCount, setImageCount] = useState(1);
  const [selectedSize, setSelectedSize] = useState(null);
  const [sizeWarn, setSizeWarn] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    setImageIndex(0);
    setSelectedSize(null);
    setSizeWarn(false);
    fetch(`${API}/api/images/${product.id}`)
      .then((r) => r.json())
      .then((d) => setImageCount((d.indexes || []).length || 1))
      .catch(() => setImageCount(1));
  }, [product?.id]);

  if (loading) return <div className="py-40 text-center text-[13px] tracking-[.18em] text-muted">LOADING...</div>;
  if (!product) return <div className="py-40 text-center text-[13px] tracking-[.18em] text-muted">PRODUCT NOT FOUND</div>;

  const nextImage = () => setImageIndex((i) => (i + 1) % imageCount);

  const soldOutSizes = product.soldOutSizes || [];
  const fullySoldOut = !!product.soldOut;

  // Derive sizes from product stock (comes from DB), fallback to static order
  const sizes = product.stock
    ? Object.keys(product.stock).sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b))
    : SIZE_ORDER.slice(1, 4); // S M L fallback

  const colsClass = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5' }[sizes.length] || 'grid-cols-4';

  function handleAdd() {
    if (!selectedSize) { setSizeWarn(true); return; }
    addItem(product.id, selectedSize);
  }

  function goShop() {
    navigate('/shop');
    window.scrollTo(0, 0);
  }

  return (
    <main className="animate-pii-fade px-5 pb-12 pt-2 md:px-12">
      <button
        onClick={goShop}
        className="mb-[10px] text-[12px] tracking-[.18em] text-muted hover:text-ink"
      >
        ← BACK 
      </button>

      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-[1.2fr_1fr] md:gap-20">
        <div className="flex flex-col items-center gap-[18px] md:sticky md:top-[110px]">
          <div className="relative aspect-[3/4] w-full max-w-[420px] md:h-[calc(100vh-220px)] md:w-auto md:max-w-full">
            <ProductImage
              productId={product.id}
              index={imageIndex}
              hint="DROP PRODUCT IMAGE — TAP TO NEXT"
              onClick={nextImage}
              contain
              className={`h-full w-full ${fullySoldOut ? 'brightness-[0.65]' : ''}`}
            />
            {fullySoldOut && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="border border-white px-4 py-2 text-[12px] tracking-[.26em] text-white">
                  SOLD OUT
                </span>
              </div>
            )}
          </div>
          <div className="flex justify-center gap-[10px]">
            {Array.from({ length: imageCount }).map((_, i) => (
              <button
                key={i}
                onClick={() => setImageIndex(i)}
                className="h-2 w-2 rounded-full transition-colors duration-200"
                style={{ background: i === imageIndex ? '#1c1a16' : 'rgba(28,26,22,.25)' }}
              />
            ))}
          </div>
        </div>

        <div className="flex max-w-[440px] flex-col md:sticky md:top-[110px]">
          <div className="mb-[14px] text-[12px] tracking-[.22em] text-muted">
            <span className="tracking-[2.64px]">{product.category.toUpperCase()}</span>
          </div>
          <h1 className="m-0 text-[clamp(30px,3.4vw,46px)] font-normal leading-[1.08] tracking-[.02em]">
            {product.name}
          </h1>
          <div className="my-[22px] mb-8 text-[24px]">{formatPrice(product.price)}</div>

          <div className="mb-3 flex items-center justify-between">
            <span className="text-[12px] tracking-[.18em] text-muted">SIZE</span>
            {product.sizeChart && (
              <button
                onClick={() => setChartOpen(true)}
                className="border-b border-ink pb-[2px] text-[12px] tracking-[.12em]"
              >
                SIZE CHART
              </button>
            )}
          </div>

          <div className={`mb-2 grid ${colsClass} gap-3`}>
            {sizes.map((s) => {
              const isSoldOut = fullySoldOut || soldOutSizes.includes(s);
              const active = s === selectedSize;
              if (isSoldOut) {
                return (
                  <div
                    key={s}
                    className="relative flex items-center justify-center border border-[rgba(28,26,22,.18)] py-[15px] text-[14px] tracking-[.06em] text-[rgba(28,26,22,.3)] cursor-not-allowed select-none"
                  >
                    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                      <line x1="0" y1="100%" x2="100%" y2="0" stroke="rgba(28,26,22,.2)" strokeWidth="1" />
                    </svg>
                    {s}
                  </div>
                );
              }
              return (
                <button
                  key={s}
                  onClick={() => { setSelectedSize(s); setSizeWarn(false); }}
                  className={`py-[15px] text-[14px] tracking-[.06em] ${
                    active
                      ? 'border border-ink-soft bg-ink-soft text-paper'
                      : 'border border-[rgba(28,26,22,.45)] text-ink hover:border-ink'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>

          <div className="mb-[10px] h-4">
            {selectedSize && product.stock?.[selectedSize] !== undefined && (
              <span className={`text-[11px] tracking-[.08em] ${product.stock[selectedSize] <= 3 ? 'text-warn' : 'text-muted'}`}>
                {product.stock[selectedSize] <= 3
                  ? `Only ${product.stock[selectedSize]} left`
                  : `${product.stock[selectedSize]} in stock`}
              </span>
            )}
          </div>

          {sizeWarn && (
            <div className="mb-2 text-[12px] tracking-[.1em] text-warn">PLEASE SELECT A SIZE</div>
          )}

          {fullySoldOut ? (
            <div className="mt-[18px] flex flex-col gap-3">
              <div className="w-full border border-[rgba(28,26,22,.2)] p-[18px] text-center text-[14px] tracking-[.2em] text-[rgba(28,26,22,.4)] cursor-not-allowed select-none">
                SOLD OUT
              </div>
              <button
                onClick={goShop}
                className="w-full border border-ink-soft p-[18px] text-[14px] tracking-[.2em] text-ink-soft hover:bg-ink-soft hover:text-paper"
              >
                BACK TO SHOP
              </button>
            </div>
          ) : (
            <div className="mt-[18px] flex flex-col gap-3">
              <button
                onClick={handleAdd}
                className="w-full border border-ink-soft p-[18px] text-[14px] tracking-[.2em] text-ink-soft hover:bg-ink-soft hover:text-paper"
              >
                ADD TO CART
              </button>
              <button
                onClick={handleAdd}
                className="w-full border border-ink-soft bg-ink-soft p-[18px] text-[14px] tracking-[.2em] text-paper hover:bg-black"
              >
                BUY NOW
              </button>
            </div>
          )}

          <p className="mb-0 mt-[38px] text-[14px] leading-[1.8] text-muted-3">{product.desc}</p>

          <div className="mt-[30px] flex flex-col gap-3 border-t border-[rgba(28,26,22,.16)] pt-6">
            {product.details.map((d, i) => (
              <div
                key={i}
                className="flex items-baseline gap-[14px] text-[13px] tracking-[.04em] text-muted-2"
              >
                <span className="text-[#b3ada1]">—</span>
                {d}
              </div>
            ))}
          </div>
        </div>
      </div>

      {chartOpen && product.sizeChart && (
        <SizeChartModal chart={product.sizeChart} onClose={() => setChartOpen(false)} />
      )}
    </main>
  );
}
