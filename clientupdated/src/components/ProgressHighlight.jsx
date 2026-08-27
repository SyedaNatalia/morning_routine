import { useEffect, useRef, useState } from 'react';

export default function ProgressHighlight() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const target = 84;
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setVisible(true);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let raf;
    const start = performance.now();
    const duration = 1200;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  const R = 96;
  const CIRC = Math.PI * R; // semicircle length
  const offset = CIRC * (1 - value / 100);

  return (
    <section ref={ref} className="py-20 sm:py-28">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        <div className="rounded-[36px] bg-ink text-paper px-6 sm:px-16 py-14 sm:py-20 grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-12 items-center overflow-hidden relative">
          <div className="reveal">
            <span className="font-mono text-[11.5px] tracking-[0.08em] uppercase text-gold font-semibold">Real consistency</span>
            <h2 className="font-display font-bold text-[2rem] sm:text-[2.4rem] leading-[1.14] mt-3 mb-5">
              Users complete 84% of their planned routine, on average.
            </h2>
            <p className="text-[15px] text-paper/70 leading-relaxed max-w-[440px]">
              Not 100% real mornings aren't perfect. Morning Routine Builder is designed around honest, sustainable consistency, not an unbroken streak you're afraid to lose.
            </p>
          </div>

          <div className="flex justify-center">
            <div className="relative w-[240px] h-[140px]">
              <svg viewBox="0 0 220 130" className="w-full h-full overflow-visible">
                <path d="M14,120 A96,96 0 0 1 206,120" fill="none" stroke="rgba(251,249,245,0.12)" strokeWidth="14" strokeLinecap="round" />
                <path
                  d="M14,120 A96,96 0 0 1 206,120"
                  fill="none"
                  stroke="#F2A93B"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={CIRC}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-center">
                <b className="font-display text-[2.6rem] font-extrabold block leading-none text-paper">{value}%</b>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-paper/55">avg. completion</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
