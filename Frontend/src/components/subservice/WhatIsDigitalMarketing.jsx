"use client";

import { CheckCircle } from "lucide-react";
import React from "react";

export default function WhatIsDigitalMarketing({ data }) {
  if (!data) return null;

  return (
    <section className="w-full pt-40 pb-20 px-6 bg-[#e6f2ff] -mt-27">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        
        {/* LEFT CONTENT */}
        <div className="space-y-6">
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#031225] leading-snug">
            {data?.title || "What Is Digital Marketing & Why It Matters"}
          </h2>

          {/* Optional Description if backend adds later */}
          {data?.description && (
            <p className="text-gray-600 text-md leading-relaxed max-w-lg">
              {data.description}
            </p>
          )}

          {/* Optional Bullet Points if backend adds later */}
          {data?.bullets?.length > 0 && (
            <div className="grid grid-cols-2 gap-y-3 pt-2">
              {data.bullets.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle size={20} className="text-[#FF5100]" />
                  <span className="text-md text-gray-700">{item}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT SIDE FEATURE CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {data?.cards?.map((card, i) => (
            <div
              key={i}
              className="
                bg-white rounded-2xl p-5 shadow-md border border-[#E6F2FF]
                hover:shadow-lg transition-all
              "
            >
              <h3 className="font-bold text-[#031225] text-lg">
                {card.heading}
              </h3>
              <p className="text-md text-gray-500 mt-1">
                {card.text}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}