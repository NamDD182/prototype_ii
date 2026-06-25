import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductsContext.jsx';
import { formatPrice } from '../utils.js';
import ProductImage from './ProductImage.jsx';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { getProduct } = useProducts();
  const {
    cart, count, subtotal, isOpen, view,
    changeQty, removeItem, closeCart,
  } = useCart();

  if (!isOpen) return null;

  const hasItems = cart.length > 0;

  function goShop() {
    closeCart();
    navigate('/shop');
    window.scrollTo(0, 0);
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[90] animate-pii-fade bg-[rgba(20,18,14,.42)]"
        onClick={closeCart}
      />
      <aside className="fixed bottom-0 right-0 top-0 z-[91] flex w-[460px] max-w-[92vw] animate-pii-slide flex-col bg-white shadow-[-1px_0_0_rgba(28,26,22,.14)]">
        {view === 'list' && (
          <>
            <div className="flex items-center justify-between border-b border-[rgba(28,26,22,.14)] px-8 py-7">
              <div className="text-[15px] tracking-[.22em]">CART ({count})</div>
              <button onClick={closeCart} className="text-[22px] leading-none">×</button>
            </div>

            <div className="flex flex-1 flex-col overflow-y-auto px-8 pb-6 pt-2">
              {hasItems ? (
                cart.map((line) => {
                  const p = getProduct(line.id);
                  return (
                    <div key={`${line.id}-${line.size}`} className="flex gap-[18px] py-6">
                      <div className="h-[92px] w-[74px] flex-none">
                        <ProductImage
                          productId={line.id}
                          index={0}
                          hint="DROP"
                          className="h-full w-full"
                        />
                      </div>
                      <div className="flex flex-1 flex-col">
                        <div className="flex justify-between gap-[10px] text-[14px] tracking-[.04em]">
                          <span>{p.name}</span>
                          <span>{formatPrice(p.price * line.qty)}</span>
                        </div>
                        <div className="mt-1 text-[12px] tracking-[.14em] text-muted">
                          Size: {line.size}
                        </div>
                        <div className="mt-auto flex items-center justify-between pt-[14px]">
                          <div className="flex items-center border border-[rgba(28,26,22,.4)]">
                            <button
                              onClick={() => changeQty(line.id, line.size, -1)}
                              className="px-3 py-[6px] text-[15px]"
                            >
                              −
                            </button>
                            <span className="min-w-[26px] text-center text-[14px]">{line.qty}</span>
                            <button
                              onClick={() => changeQty(line.id, line.size, 1)}
                              className="px-3 py-[6px] text-[15px]"
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(line.id, line.size)}
                            className="p-1 text-[12px] tracking-[.12em] text-muted hover:text-ink"
                          >
                            REMOVE
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center gap-[22px] py-24 text-center">
                  <div className="text-[14px] tracking-[.2em] text-muted">YOUR CART IS EMPTY</div>
                  <button
                    onClick={goShop}
                    className="border-b border-ink pb-[3px] text-[13px] tracking-[.18em]"
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>
              )}
            </div>

            {hasItems && (
              <div className="border-t border-[rgba(28,26,22,.14)] px-8 pb-[30px] pt-6">
                <div className="mb-[18px] flex items-baseline justify-between">
                  <span className="text-[13px] tracking-[.16em]">SUBTOTAL</span>
                  <span className="text-[18px]">{formatPrice(subtotal)}</span>
                </div>
                <button
                  onClick={() => { closeCart(); navigate('/checkout'); window.scrollTo(0, 0); }}
                  className="w-full border border-ink-soft bg-ink-soft p-[18px] text-[14px] tracking-[.22em] text-paper hover:bg-black"
                >
                  CHECKOUT
                </button>
              </div>
            )}
          </>
        )}

      </aside>
    </>
  );
}
