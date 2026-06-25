import { useNavigate } from 'react-router-dom';
import { imageUrl } from '../api/client.js';

export default function Home() {
  const navigate = useNavigate();

  return (
    <section className="relative h-screen min-h-[680px] w-full overflow-hidden bg-ink">
      <img
        src={imageUrl('hero', 0)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(16,14,11,.28)_0%,rgba(16,14,11,.12)_38%,rgba(16,14,11,.5)_100%)]" />

      <div className="absolute inset-0 z-[3] flex animate-pii-rise flex-col items-center justify-center text-center text-paper">
        <h1 className="m-0 text-[clamp(48px,8vw,104px)] font-normal leading-none tracking-[.12em]">
          prototype ii
        </h1>
        <div className="mt-[34px] flex gap-11">
          <button
            onClick={() => { navigate('/shop'); window.scrollTo(0, 0); }}
            className="border-b border-transparent px-[2px] py-[6px] text-[15px] tracking-[.26em] hover:border-paper"
          >
            SHOP
          </button>
          <button
            onClick={() => { navigate('/about'); window.scrollTo(0, 0); }}
            className="border-b border-transparent px-[2px] py-[6px] text-[15px] tracking-[.26em] hover:border-paper"
          >
            ABOUT
          </button>
        </div>
      </div>
    </section>
  );
}
