import { useNavigate } from 'react-router-dom';

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function About() {
  const navigate = useNavigate();

  return (
    <main className="mx-auto max-w-[840px] animate-pii-fade px-5 pb-20 pt-[64px] md:px-12 md:pt-[100px]">

      {/* Opening statement */}
      <p className="m-0 text-[clamp(22px,2.6vw,32px)] leading-[1.55] tracking-[.01em]">
        Born from a vision of timeless simplicity. prototype ii crafts essential retro clothing for
        the modern soul, stripping away the unnecessary to reveal character in every stitch.
      </p>

      <p className="mt-8 max-w-[560px] text-[15px] leading-[1.8] text-muted-3">
        We believe clothing should outlast trends. Each piece is sourced and made with intention —
        built to wear in, not wear out. Quality over quantity, always.
      </p>

      <div className="my-14 h-px bg-[rgba(28,26,22,.12)]" />

      {/* Info grid */}
      <div className="grid grid-cols-1 gap-x-8 gap-y-8 text-[14px] leading-[1.7] md:grid-cols-[160px_1fr] md:gap-y-10">

        <div className="text-[11px] tracking-[.22em] text-muted">FOUNDER</div>
        <div>
          <a
            href="https://www.instagram.com/raven_ho/"
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-[rgba(28,26,22,.3)] pb-[2px] transition-colors hover:border-ink"
          >
            Raven Ho
          </a>
        </div>

<div className="text-[11px] tracking-[.22em] text-muted">FOLLOW</div>
        <div>
          <a
            href="https://www.instagram.com/prototype_ii/"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 text-muted-3 transition-colors hover:text-ink"
          >
            <InstagramIcon />
            <span>@prototype_ii</span>
          </a>
        </div>

      </div>

      <div className="mt-20">
        <button
          onClick={() => { navigate('/shop'); window.scrollTo(0, 0); }}
          className="group flex items-center gap-3 text-[13px] tracking-[.2em] text-ink"
        >
          ENTER THE SHOP
          <span className="inline-block transition-transform duration-300 group-hover:translate-x-2">→</span>
        </button>
      </div>

    </main>
  );
}
