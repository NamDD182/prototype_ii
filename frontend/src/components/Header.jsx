import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Outerwear', 'Accessories'];

export default function Header() {
  const navigate = useNavigate();
  const { count, openCart } = useCart();

  // Desktop shop dropdown
  const [shopOpen, setShopOpen] = useState(false);
  const shopRef = useRef(null);

  // Mobile menu + nested shop
  const [menuOpen, setMenuOpen] = useState(false);
  const [mShopOpen, setMShopOpen] = useState(false);

  // Close the desktop dropdown on outside click
  useEffect(() => {
    function onDoc(e) {
      if (shopRef.current && !shopRef.current.contains(e.target)) setShopOpen(false);
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  function pickCategory(cat) {
    setShopOpen(false);
    setMenuOpen(false);
    setMShopOpen(false);
    const slug = cat === 'All' ? '' : `?category=${encodeURIComponent(cat)}`;
    navigate(`/shop${slug}`);
    window.scrollTo(0, 0);
  }

  function goHome() {
    setMenuOpen(false);
    setMShopOpen(false);
    navigate('/');
    window.scrollTo(0, 0);
  }

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center px-5 py-3 md:px-12">
        {/* Left: desktop nav / mobile hamburger */}
        <div className="flex items-center">
          {/* Desktop nav */}
          <nav className="hidden items-center gap-7 md:flex">
            <Link
              to="/"
              className="border-b border-transparent py-1 text-[13px] tracking-[.16em] hover:border-ink"
            >
              HOME
            </Link>
            <div className="relative" ref={shopRef}>
              <button
                onClick={() => setShopOpen((v) => !v)}
                className="flex items-center gap-2 py-1 text-[13px] tracking-[.16em] hover:opacity-65"
              >
                SHOP
                <span className="text-[9px] text-muted">▼</span>
              </button>
              {shopOpen && (
                <div className="absolute left-0 top-[calc(100%+12px)] z-40 min-w-[170px] animate-pii-fade bg-white shadow-[0_8px_30px_rgba(28,26,22,.16)]">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => pickCategory(cat)}
                      className="pii-opt block w-full px-4 py-[11px] pl-9 text-left text-[13px] uppercase tracking-[.1em]"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
            className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] md:hidden"
          >
            <span
              className={`h-px w-[22px] bg-ink transition-transform duration-300 ${
                menuOpen ? 'translate-y-[6px] rotate-45' : ''
              }`}
            />
            <span
              className={`h-px w-[22px] bg-ink transition-opacity duration-300 ${
                menuOpen ? 'opacity-0' : ''
              }`}
            />
            <span
              className={`h-px w-[22px] bg-ink transition-transform duration-300 ${
                menuOpen ? '-translate-y-[6px] -rotate-45' : ''
              }`}
            />
          </button>
        </div>

        {/* Center: wordmark */}
        <Link
          to="/"
          onClick={() => { setMenuOpen(false); setMShopOpen(false); }}
          className="whitespace-nowrap text-[17px] tracking-[.16em] md:text-[21px] md:tracking-[.18em]"
        >
          prototype ii
        </Link>

        {/* Right: cart */}
        <div className="flex justify-end">
          <button
            onClick={openCart}
            className="py-1 text-[12px] tracking-[.16em] hover:opacity-65 md:text-[13px] md:tracking-[.18em]"
          >
            CART ({count})
          </button>
        </div>
      </div>

      {/* Mobile dropdown panel */}
      {menuOpen && (
        <div className="animate-pii-fade border-t border-[rgba(28,26,22,.1)] bg-white md:hidden">
          <button
            onClick={goHome}
            className="block w-full px-6 py-4 text-left text-[14px] tracking-[.16em] hover:bg-[#f4f1ea]"
          >
            HOME
          </button>

          <button
            onClick={() => setMShopOpen((v) => !v)}
            className="flex w-full items-center justify-between px-6 py-4 text-left text-[14px] tracking-[.16em] hover:bg-[#f4f1ea]"
          >
            SHOP
            <span
              className={`text-[10px] text-muted transition-transform duration-300 ${
                mShopOpen ? 'rotate-180' : ''
              }`}
            >
              ▼
            </span>
          </button>

          {mShopOpen && (
            <div className="animate-pii-fade bg-[#faf8f3]">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => pickCategory(cat)}
                  className="block w-full py-[13px] pl-12 pr-6 text-left text-[13px] uppercase tracking-[.1em] hover:bg-[#f0ede6]"
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
