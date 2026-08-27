import PhoneMockup from './PhoneMockup';
import HeroSection from '../assets/hero-section.jpg';

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">

      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat z-0"
        style={{
          backgroundImage: `url(${HeroSection})`,
        }}
      />

      {/* Left Gradient Overlay */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(to right, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.82) 35%, rgba(255,255,255,0.22) 72%, rgba(255,255,255,0.05) 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1220px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-10 items-center">

        {/* Left Content */}
        <div>

          <h1 className="font-display font-extrabold text-[2.5rem] leading-[1.08] sm:text-[3.4rem] sm:leading-[1.06] text-[#162033] mb-6">
            Your best day starts
            <br />
            with{' '}
            <span className="italic font-semibold text-[#B46A2C]">
              a better morning.
            </span>
          </h1>

          <p className="text-[16px] sm:text-[18px] leading-relaxed text-gray-700 max-w-[520px] mb-9">
            Build healthy habits with personalised routines, smart
            reminders, and progress tracking that help you start every
            morning with purpose.
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap gap-4 mb-10">

            {/* iOS */}
            <a
              href="#download"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#D88B3B] hover:bg-[#C77828] text-white font-semibold text-[15px] px-6 py-3.5 shadow-lg transition-all duration-300"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[18px] h-[18px]"
                fill="currentColor"
              >
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.09v-.01zM12.03 7.25c-.15-2.23 1.66-4.09 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
              Download for iOS
            </a>

            {/* Android */}
            <a
              href="#download"
              className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#B46A2C] text-[#B46A2C] font-semibold text-[15px] px-6 py-3.5 hover:bg-[#B46A2C] hover:text-white transition-all duration-300"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[16px] h-[16px]"
                fill="currentColor"
              >
                <path d="M3 20.5v-17c0-.59.34-1.11.84-1.36L13.69 12l-9.85 9.86c-.5-.25-.84-.77-.84-1.36zm13.81-9.02L5.62 4.9l8.36 8.36 2.83-2.78zm3.35 1.86l-2.29-1.32-3.1 3.09 3.1 3.09 2.29-1.32c.65-.37 1.05-1.06 1.05-1.77s-.4-1.4-1.05-1.77zM5.62 19.1l11.19-6.58-2.83-2.78-8.36 9.36z" />
              </svg>
              Get it on Android
            </a>

          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-8">
            {[
              ['4.8 / 5', 'App Store'],
              ['50K+', 'Morning Goals'],
              ['28-day', 'Avg. Active Streak'],
            ].map(([stat, label]) => (
              <div key={label}>
                <h3 className="text-3xl font-bold text-[#162033]">
                  {stat}
                </h3>
                <p className="uppercase tracking-widest text-xs text-gray-500 mt-1">
                  {label}
                </p>
              </div>
            ))}
          </div>

        </div>

        {/* Phone */}
        <div className="relative flex justify-center lg:justify-end">

          <PhoneMockup />

          {/* Review Card */}
          <div className="hidden sm:flex absolute bottom-4 -right-6 bg-white rounded-2xl shadow-xl px-5 py-3 items-center gap-3">

            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-yellow-500"
              fill="currentColor"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>

            <div>
              <div className="font-bold text-[#162033]">
                4.8
              </div>
              <div className="text-xs text-gray-500">
                18.2K reviews
              </div>
            </div>

          </div>

        </div>

      </div>

    </section>
  );
}