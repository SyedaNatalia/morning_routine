const features = [
  {
    title: 'Personalised routines',
    text: 'Build a sequence of habits that fits your actual life swap, reorder, and resize steps in seconds.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22c5.5-3 8-7 8-12V5l-8-3-8 3v5c0 5 2.5 9 8 12z" />
      </svg>
    ),
  },
  {
    title: 'Smart reminders',
    text: 'Gentle, context-aware nudges that adapt to when you actually wake up not a fixed alarm you\u2019ll snooze.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 01-3.46 0" />
      </svg>
    ),
  },
  {
    title: 'Progress tracking',
    text: 'Watch your streak, your completion rate, and your best mornings add up in one clean, honest view.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <path d="M18.5 8L14 12.5l-3-3L6 14" />
      </svg>
    ),
  },
  {
    title: 'Flexible on bad days',
    text: 'A built-in minimum-viable version of your routine, for the mornings that don\u2019t go to plan.',
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </svg>
    ),
  },
];

export default function Features() {
  return (
    <section id="features" className="py-20 sm:py-28">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        <div className="max-w-[560px] mb-14 reveal">
          <span className="font-mono text-[11.5px] tracking-[0.08em] uppercase text-ember font-semibold">Why it works</span>
          <h2 className="font-display font-bold text-[2rem] sm:text-[2.6rem] leading-[1.12] mt-3">
            Everything a good morning needs, nothing it doesn't.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="reveal rounded-3xl bg-white border border-ink/8 p-7 shadow-card hover:shadow-lifted hover:-translate-y-1 transition-all duration-300"
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold to-ember text-white flex items-center justify-center mb-5">
                {f.icon}
              </div>
              <h3 className="font-display font-bold text-[17px] mb-2">{f.title}</h3>
              <p className="text-[14.5px] text-ink-soft leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
