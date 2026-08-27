import { useEffect, useState } from 'react';
import { fetchFaqs } from '../services/api';

const FALLBACK_FAQS = [
  {
    question: 'Do I need to wake up early to use this?',
    answer:
      "No. Morning Routine Builder adapts to your actual wake time, whether that's 5:30am or 9am. What matters is the sequence and consistency of your first hour, not the specific clock time.",
  },
  {
    question: 'Can I build a completely custom routine?',
    answer:
      'Yes. Start from a template or build entirely from scratch, choosing from a full library of habits and setting your own durations and order.',
  },
  {
    question: 'What happens if I miss a day?',
    answer:
      'Nothing punishing. Your streak has a built-in grace window, and every routine has a shorter "minimum viable" version designed for your busiest or hardest mornings.',
  },
  {
    question: 'Is there a free version?',
    answer:
      'Yes the core routine builder, reminders, and tracking are free. A premium plan unlocks advanced analytics, unlimited routines, and deeper personalisation.',
  },
  {
    question: 'Which platforms is it available on?',
    answer: 'Morning Routine Builder is available on iOS and Android, with your data syncing automatically across both.',
  },
];

export default function FAQ() {
  const [faqs, setFaqs] = useState(FALLBACK_FAQS);
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    let mounted = true;
    fetchFaqs()
      .then((data) => {
        if (mounted && data.length) setFaqs(data);
      })
      .catch(() => {
        // Keep the fallback FAQs if the CMS can't be reached.
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section id="faq" className="py-20 sm:py-28 bg-paper-alt">
      <div className="max-w-[760px] mx-auto px-5 sm:px-8">
        <div className="text-center mb-12 reveal">
          <span className="font-mono text-[11.5px] tracking-[0.08em] uppercase text-ember font-semibold">FAQ</span>
          <h2 className="font-display font-bold text-[2rem] sm:text-[2.4rem] leading-[1.12] mt-3">
            Questions, answered.
          </h2>
        </div>

        <div className="flex flex-col gap-3 reveal">
          {faqs.map((item, i) => {
            const open = openIndex === i;
            return (
              <div key={item.id ?? item.question} className="rounded-2xl bg-white border border-ink/8 overflow-hidden">
                <button
                  onClick={() => setOpenIndex(open ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-display font-semibold text-[15.5px]">{item.question}</span>
                  <span
                    className={`shrink-0 w-7 h-7 rounded-full bg-paper-alt flex items-center justify-center transition-transform duration-300 ${
                      open ? 'rotate-45' : ''
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
                <div
                  className="grid transition-all duration-300 ease-out"
                  style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 text-[14.5px] text-ink-soft leading-relaxed">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
