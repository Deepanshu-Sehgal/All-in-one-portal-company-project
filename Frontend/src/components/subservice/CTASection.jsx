"use client";

import { Calendar } from "lucide-react";
import Link from "next/link";

export default function CTASection({ data, disclaimer }) {
  if (!data) return null;

  return (
    <section
      className="
        w-full 
        py-8         
        px-6 
        text-center 
        bg-linear-to-r from-[#031225] via-[#07305A] to-[#0A3A6E]
        text-white
      "
    >
      {/* Heading */}
      <h2 className="text-3xl md:text-5xl font-extrabold leading-snug mb-3">
        {data?.title || "Ready to Get Started?"}
      </h2>

      {/* Subtext */}
      <p className="text-gray-200 text-md max-w-xl mx-auto mb-7">
        {data?.subtitle || "Contact our experts today."}
      </p>

      {/* Button */}
      {data?.phone ? (
        <a href={`tel:${data.phone}`}>
          <button
            className="
              bg-white text-[#031225] 
              px-6 py-3 rounded-lg 
              font-bold text-md flex items-center gap-2 mx-auto
              hover:bg-gray-100 transition-all
              shadow-lg cursor-pointer
            "
          >
            <Calendar size={16} />
            {data?.buttonText || "Call Now"}
          </button>
        </a>
      ) : (
        <Link href="/contact">
          <button
            className="
              bg-white text-[#031225] 
              px-6 py-3 rounded-lg 
              font-bold text-md flex items-center gap-2 mx-auto
              hover:bg-gray-100 transition-all
              shadow-lg cursor-pointer
            "
          >
            <Calendar size={16} />
            {data?.buttonText || "Schedule a Call"}
          </button>
        </Link>
      )}

      {/* Disclaimer */}
      {disclaimer && (
        <p className="text-gray-300 text-sm mt-4">
          {disclaimer}
        </p>
      )}
    </section>
  );
}