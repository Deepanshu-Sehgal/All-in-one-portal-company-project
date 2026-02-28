"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

const FAQSection = ({ data }) => {
  const [openIndex, setOpenIndex] = useState(null);

  if (!data || data.length === 0) return null;

  return (
    <section className="relative w-full min-h-[90vh] bg-[#031225] text-white py-20 px-6 md:px-12 overflow-hidden">
      
      {/* ===== Left Background Image ===== */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute left-0 top-0 w-[30%] h-full">
          <Image
            src="/faq_anim.png"
            alt="animated background"
            fill
            className="object-contain object-left opacity-100"
            priority
          />
        </div>
      </div>

      {/* ===== Content ===== */}
      <div className="max-w-6xl mx-auto text-center relative z-10">

        {/* Top Badge */}
        <div className="flex justify-center items-center mb-5 mt-[-50px]">
          <div className="flex items-center gap-2 bg-white/10 border border-white/20 px-4 py-1 rounded-full text-sm">
            <span className="w-2 h-2 bg-[#FF5100] rounded-full"></span> FAQ
          </div>
        </div>

        {/* Heading */}
        <h2 className="text-4xl font-bold mb-2">
          Frequently Asked Questions
        </h2>
        <p className="text-gray-300 text-sm sm:text-md mb-8 sm:mb-10">
          Everything you need to know, all in one place
        </p>

        {/* FAQs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          {data.map((faq, index) => (
            <div key={index} className="w-full">
              
              {/* Question */}
              <button
                onClick={() =>
                  setOpenIndex(openIndex === index ? null : index)
                }
                className="w-full rounded-2xl cursor-pointer px-6 py-4 shadow-lg bg-white border border-gray-200 flex justify-between items-center font-bold text-sm md:text-base text-[#031225]"
              >
                {faq.question}
                {openIndex === index ? (
                  <ChevronUp size={18} className="text-[#FF5100]" />
                ) : (
                  <ChevronDown size={18} className="text-[#FF5100]" />
                )}
              </button>

              {/* ANSWER BELOW (OUTSIDE CARD) */}
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="pl-2 mt-2"
                  >
                    <p className="text-gray-300 text-xs sm:text-sm leading-relaxed px-4 sm:px-8">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;