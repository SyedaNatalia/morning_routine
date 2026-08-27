import CTAImage from "../assets/cta-bg.jpg";

export default function CTA() {
  return (
    <section id="download" className="py-20 sm:py-24">
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[40px] min-h-[500px] flex items-center justify-center">

          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${CTAImage})`,
            }}
          />

          {/* Light Gradient Overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,255,255,.92) 0%, rgba(255,255,255,.78) 38%, rgba(255,255,255,.45) 68%, rgba(255,255,255,.18) 100%)",
            }}
          />

          {/* Soft Warm Overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,248,240,.08) 0%, rgba(255,248,240,.18) 100%)",
            }}
          />

          {/* Content */}
          <div className="relative z-10 max-w-2xl text-center px-6">

            <span className="inline-flex items-center rounded-full bg-white/80 backdrop-blur-md border border-white/60 px-5 py-2 text-sm font-semibold text-[#B46A2C] shadow-lg mb-6">
              🌅 Build Better Mornings
            </span>

            <h2 className="font-display text-4xl sm:text-6xl font-bold leading-tight text-[#162033] mb-6">
              Start tomorrow
              <br />
              morning better than today.
            </h2>

            <p className="text-lg text-gray-700 leading-8 max-w-xl mx-auto mb-10">
              Create powerful morning habits, stay consistent every day,
              and wake up with purpose. Your best mornings are only one
              tap away.
            </p>

            <div className="flex flex-wrap justify-center gap-4">

              <a
                href="#"
                className="rounded-full bg-[#D88B3B] hover:bg-[#C77828] text-white px-8 py-4 font-semibold shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                Download for iOS
              </a>

              <a
                href="#"
                className="rounded-full bg-white/80 backdrop-blur-md border border-[#D6B48B] text-[#B46A2C] px-8 py-4 font-semibold hover:bg-white transition-all duration-300 hover:-translate-y-1"
              >
                Get it on Android
              </a>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}