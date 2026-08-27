import { useEffect, useState } from 'react';
import { fetchHowItWorksSteps } from '../services/api';

const FALLBACK_STEPS = [
  {
    id: 1,
    title: 'Pick your routine',
    description:
      'Choose from starter templates or build your own from a library of habits, hydration, movement, journaling, and more.',
  },
  {
    id: 2,
    title: 'Follow the arc',
    description:
      'Each morning becomes one guided sequence. Check off every habit as you go and watch your progress build in real time.',
  },
  {
    id: 3,
    title: 'Track your streak',
    description:
      'Stay consistent with daily streaks, progress tracking, and gentle reminders that help you build lasting habits.',
  },
];

export default function HowItWorks() {
  const [steps, setSteps] = useState(FALLBACK_STEPS);

  useEffect(() => {
    let mounted = true;

    const loadSteps = async () => {
      try {
        const response = await fetchHowItWorksSteps();

        // Support different API response formats
        let data = [];

        if (Array.isArray(response)) {
          data = response;
        } else if (Array.isArray(response?.data)) {
          data = response.data;
        } else if (Array.isArray(response?.steps)) {
          data = response.steps;
        } else if (Array.isArray(response?.data?.steps)) {
          data = response.data.steps;
        }

        if (mounted && data.length > 0) {
          setSteps(data);
        }
      } catch (error) {
        console.error('Failed to load How It Works steps:', error);
        // Fallback data remains displayed
      }
    };

    loadSteps();

    return () => {
      mounted = false;
    };
  }, []);

  const numberWords = [
    'Zero',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
  ];

  const stepWord = numberWords[steps.length] || `${steps.length}`;

  return (
    <section
      id="how-it-works"
      className="py-20 sm:py-28 bg-paper-alt"
    >
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="max-w-[560px] mb-14 reveal">
          <span className="font-mono text-[11.5px] tracking-[0.08em] uppercase text-ember font-semibold">
            How it works
          </span>

          <h2 className="font-display font-bold text-[2rem] sm:text-[2.6rem] leading-[1.12] mt-3">
            {stepWord} steps between you and a calmer morning.
          </h2>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 reveal">
          {steps.map((step, index) => (
            <div
              key={step.id ?? index}
              className="transition-all duration-500"
              style={{
                transitionDelay: `${index * 80}ms`,
              }}
            >
              <span className="font-display font-extrabold text-[2.6rem] text-ember/25 block mb-4">
                {String(index + 1).padStart(2, '0')}
              </span>

              <h3 className="font-display font-bold text-[19px] mb-2.5">
                {step.title}
              </h3>

              <p className="text-[14.5px] text-ink-soft leading-relaxed max-w-[320px]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}