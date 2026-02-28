"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaChartLine, FaDollarSign, FaExchangeAlt } from "react-icons/fa";
import axios from "axios";

import { BASE_URL_USER } from "@/API";

export default function Hero({ slug }) {
  const [heroData, setHeroData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const res = await axios.get(
          `${BASE_URL_USER}/subservice/slug/${slug}`
        );

        setHeroData(res.data?.data?.hero);
      } catch (error) {
        console.error("Hero fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchHero();
    }
  }, [slug]);

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center text-white bg-black">
        Loading...
      </section>
    );
  }

  return (
    <section
      className="w-full min-h-screen text-white flex items-center justify-center py-22 sm:py-20 bg-cover bg-center relative"
      style={{
        backgroundImage: "url('/service-hero.jpg')",
      }}
    >
      {/* OVERLAY */}
      <div className="absolute inset-0 bg-[#031225]/70"></div>

      <div className="relative z-10 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        {/* LEFT TEXT CONTENT */}
        <div className="space-y-5 text-center lg:text-left">
          <span className="inline-block text-xs sm:text-sm lg: font-medium tracking-wide uppercase px-3 py-1 rounded-full border border-white/50 text-[#FF5100]">
            {heroData?.subtitle}
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-3xl lg:text-5xl font-extrabold leading-tight">
            {heroData?.title}
          </h1>

          <p className="text-gray-300 max-w-lg mx-auto lg:mx-0 text-sm sm:text-base">
            {heroData?.description}
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
            <Link href="/contact">
              <button className="bg-[#FF5100] hover:bg-orange-600 text-white px-6 py-3 rounded-lg text-sm font-medium shadow-[0_0_20px_rgba(255,81,0,0.45)] transition-all cursor-pointer">
                {heroData?.buttonText || "Contact Us"} →
              </button>
            </Link>

            {heroData?.phone && (
              <a
                href={`tel:${heroData.phone}`}
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-lg text-sm font-medium flex items-center gap-2 transition-all"
              >
                <ArrowRight size={16} />
                Call {heroData.phone}
              </a>
            )}
          </div>
        </div>

        {/* RIGHT SIDE METRICS CARD (STATIC FOR NOW) */}
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 px-6 sm:px-10 py-7 sm:py-9 shadow-[0_0_40px_rgba(0,0,0,0.25)] max-w-md w-full mx-auto">
          <div className="space-y-6 sm:space-y-7">
            <MetricBar
              label="Traffic Growth +175%"
              width="w-[75%]"
              icon={<FaChartLine />}
            />
            <MetricBar
              label="Revenue Growth +220%"
              width="w-[90%]"
              icon={<FaDollarSign />}
            />
            <MetricBar
              label="Conversion Rate +92%"
              width="w-[85%]"
              icon={<FaExchangeAlt />}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- REUSABLE METRIC BAR ---------------- */

function MetricBar({ label, width, icon }) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-white/15 flex items-center justify-center text-[#FF5100] text-lg sm:text-xl">
          {icon}
        </div>

        <p className="text-sm sm:text-md text-gray-200">{label}</p>
      </div>

      <div className="w-full bg-white/10 h-2 rounded-full">
        <div className={`bg-[#FF5100] ${width} h-2 rounded-full`}></div>
      </div>
    </div>
  );
}