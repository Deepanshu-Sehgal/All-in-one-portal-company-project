"use client";

export default function WhyChooseUs({ data }) {
  if (!data) return null;

  return (
    <section className="w-full bg-[#031225] text-white py-10 sm:py-14 md:py-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* ===== TOP SECTION ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-14">
          
          {/* TEXT BLOCK */}
          <div>
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#FF5100] tracking-wide font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#FF5100]"></span>
              WHY CHOOSE US
            </span>

            <h2 className="text-3xl md:text-5xl font-extrabold leading-snug mt-4">
              {data?.title || "Why Choose Us"}
            </h2>
          </div>

          {/* IMAGE (optional dynamic later if needed) */}
          <div className="flex justify-center md:justify-end">
            <div
              className="
                w-full max-w-[520px]
                h-[180px] sm:h-[220px] md:h-[270px]
                rounded-2xl
                shadow-lg
                bg-cover bg-center
              "
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop')",
              }}
            />
          </div>
        </div>

        {/* ===== CARD GRID ===== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {data?.features?.map((feature, i) => (
            <div
              key={i}
              className="
                p-5 sm:p-6 rounded-2xl 
                bg-linear-to-br from-[#0d1f3a] to-[#142c54]
                border border-white/10
                shadow-[0_0_25px_rgba(0,0,0,0.3)]
                hover:scale-[1.02] transition-all duration-300
              "
            >
              <p className="text-[#FF5100] text-3xl font-bold mb-3">
                {String(i + 1).padStart(2, "0")}
              </p>

              <h3 className="font-bold text-lg mb-2">
                {feature.heading}
              </h3>

              <p className="text-gray-300 text-md leading-relaxed">
                {feature.text}
              </p>
            </div>
          ))}
        </div>

        {/* ===== Optional Bottom Description ===== */}
        {data?.description && (
          <p className="text-gray-300 text-md leading-relaxed text-center">
            {data.description}
          </p>
        )}
      </div>
    </section>
  );
}