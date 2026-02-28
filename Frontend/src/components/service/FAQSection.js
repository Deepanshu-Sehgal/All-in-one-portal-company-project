"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import Image from "next/image";

const defaultFaqs = [
  {
    question: "What Is Digital Marketing And How Can It Help My Business?",
    answer:
      "Digital marketing includes all online strategies used to attract, engage, and convert customers. It helps grow your online visibility, increase traffic, and generate leads or sales.",
  },
  {
    question: "How Do I Choose Which Digital Marketing Services I Need?",
    answer:
      "We help identify the right services based on your business goals, target audience, and budget.",
  },
  {
    question: "How Long Does It Take To See Results From Digital Marketing?",
    answer:
      "SEO takes time, while paid campaigns show quicker results. A balanced strategy works best.",
  },
  {
    question: "Can I Track The Performance Of My Digital Marketing Campaigns?",
    answer:
      "Yes, we provide detailed performance reports and analytics dashboards.",
  },
  {
    question: "Do You Work With Small Businesses Or Only Large Companies?",
    answer:
      "We work with startups, small businesses, and large enterprises across many industries.",
  },
];

export default function FAQSection({ data }) {
  const faqs = data && data.length > 0 ? data : defaultFaqs;
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (i) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
        
        {/* LEFT SIDE — FAQ */}
        <div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#031225] mb-6 sm:mb-10">
            Frequently Asked Questions
          </h2>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i}>
                
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  className="w-full bg-[#f2f8ff] text-left px-4 sm:px-6 py-4 sm:py-5 font-semibold text-sm sm:text-base flex justify-between items-center transition cursor-pointer hover:bg-[#eaf3ff]"
                >
                  {faq.question}

                  {openIndex === i ? (
                    <ChevronUp size={20} className="text-gray-600 flex-shrink-0" />
                  ) : (
                    <ChevronDown size={20} className="text-gray-600 flex-shrink-0" />
                  )}
                </button>

                {openIndex === i && (
                  <div className="px-6 py-4 text-gray-700 text-[15px] leading-relaxed bg-[#f9fbff]">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT SIDE — IMAGE */}
        <div className="w-full h-[260px] sm:h-[360px] md:h-[520px] rounded-2xl overflow-hidden shadow-md relative">
          <Image
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop"
            alt="FAQ illustration"
            fill
            className="object-cover"
          />
        </div>

      </div>
    </section>
  );
}