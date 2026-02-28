import Hero from "@/components/subservice/Hero";
import StatsSection from "@/components/subservice/StatsSection";
import React from "react";
// import Testimonials from '../../components/service/Testimonials'
import PlatformIndustrySection from "@/components/home/sections/PlatformIndustrySection";
import CTASection from "@/components/subservice/CTASection";
import CoreService from "@/components/subservice/CoreService";
import WhatIsDigitalMarketing from "@/components/subservice/WhatIsDigitalMarketing";
import WhyChooseUs from "@/components/subservice/WhyChooseUs";
import { BASE_URL_USER } from "@/API";
import FAQSection from "@/components/service/FAQSection";

async function getServiceData(slug) { 
  console.log("Slug:", slug); 
  const res = await fetch(`${BASE_URL_USER}/subservice/slug/${slug}`, 
    { cache: "no-store", }); 
    if (!res.ok) { 
      throw new Error("Failed to fetch service data"); 
    } 
    const data = await res.json(); // ✅ parse JSON properly 
    console.log("API Data:", data); 
    return data; 
  }

const page = async ({ params }) => {
  const { slug } = await params;

  const slugValue = Array.isArray(slug) ? slug[0] : slug;

  const serviceData = await getServiceData(slugValue);

  return (
    <div>
      <Hero data={serviceData?.data.hero} slug={serviceData.data.slug} />
      <StatsSection data={serviceData?.data.stats} />
      <WhatIsDigitalMarketing data={serviceData?.data.whatIs} />
      {/* <CoreService data={serviceData?.data.coreServices} /> */}
      <WhyChooseUs data={serviceData?.data.whyChooseUs} />
      <PlatformIndustrySection data={serviceData?.data.platformIndustry} />
      <CTASection data={serviceData?.data.cta} />
      <FAQSection data={serviceData?.data.faqs} />
    </div>
  );
};

export default page;
