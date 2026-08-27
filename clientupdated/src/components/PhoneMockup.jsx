import { useMemo, useState } from 'react';

const initialItems = [
  { id: 'water', label: 'Drink water', minutes: 2, done: true },
  { id: 'bed', label: 'Make your bed', minutes: 3, done: true },
  { id: 'stretch', label: 'Light stretching', minutes: 5, done: true },
  { id: 'breakfast', label: 'Breakfast', minutes: 15, done: false },
  { id: 'goal', label: "Write today's goal", minutes: 5, done: false },
];

export default function PhoneMockup() {
  const [items, setItems] = useState(initialItems);

  const pct = useMemo(() => {
    const done = items.filter((i) => i.done).length;
    return Math.round((done / items.length) * 100);
  }, [items]);

  const toggle = (id) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  };

  const ARC_LEN = 245;
  const offset = ARC_LEN - (ARC_LEN * pct) / 100;

  return (
    <div className="relative w-[260px] sm:w-[280px] mx-auto rounded-[38px] bg-ink p-3 shadow-lifted">
      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-ink rounded-full z-10" />
      <div className="relative bg-white rounded-[28px] overflow-hidden px-4 pt-6 pb-5 min-h-[400px]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-ink-faint">Wed · Jul 29</span>
            <b className="font-display text-[15px]">Good morning, Amara</b>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold to-ember" />
        </div>

        <div className="relative w-full h-[120px] mb-3 flex items-center justify-center">
          <svg viewBox="0 0 220 120" className="w-full h-full overflow-visible">
            <path d="M14,110 A96,96 0 0 1 206,110" fill="none" stroke="#F1EDE3" strokeWidth="12" strokeLinecap="round" />
            <path
              d="M14,110 A96,96 0 0 1 206,110"
              fill="none"
              stroke="#F2A93B"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={ARC_LEN}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset .5s cubic-bezier(.16,.8,.24,1)' }}
            />
          </svg>
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-center">
            <b className="font-display text-[1.7rem] font-bold block leading-none">{pct}%</b>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-ink-faint">of today's arc</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => toggle(item.id)}
              className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors ${
                item.done ? 'bg-moss-soft' : 'bg-paper-alt'
              }`}
            >
              <span
                className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center ${
                  item.done ? 'bg-moss text-white' : 'border-[1.6px] border-ink/25'
                }`}
              >
                {item.done && (
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </span>
              <span className="flex-1 min-w-0">
                <span className={`block text-[13px] font-semibold truncate ${item.done ? 'line-through text-ink-faint' : 'text-ink'}`}>
                  {item.label}
                </span>
                <span className="block text-[10.5px] text-ink-faint">{item.minutes} min</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
