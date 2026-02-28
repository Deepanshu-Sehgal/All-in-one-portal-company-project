import AccomplishmentsSection from "@/components/service/AccomplishmentsSection";
import IndustriesSection from "@/components/service/IndustriesSection";
import PlatformIndustrySection from "@/components/home/sections/PlatformIndustrySection";
import { BASE_URL_USER } from "@/API";
import HeroSection from "@/components/service/Hero";
import ServicesOverview from "@/components/service/ServicesOverview";
import FAQSection from "@/components/service/FAQSection";

async function getCategoryData(slug) {
  const res = await fetch(
    `${BASE_URL_USER}/category/slug/${slug}`,
    { cache: "no-store" }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch category data");
  }

  return res.json();
}

const Page = async ({ params }) => {
  const { slug } = params;

  const response = await getCategoryData(slug);
  const category = response?.data;

  return (
    <div>
      <HeroSection 
      data={{
          title: category?.title,
          subtitle: category?.categoryDesc,
        }}
      />

      {/* OVERVIEW */}
      <ServicesOverview
        data={{
          heading: category?.fullServiceHeading,
          subHeading: category?.fullServiceSubHeading,
          description: category?.mainDescription,
        }}
      />

      {/* SERVICES UNDER CATEGORY (pages) */}
      <AccomplishmentsSection data={category?.pages} />

      {/* Optional if you later add industries in schema */}
      <IndustriesSection />

      <PlatformIndustrySection />

      {/* FAQ */}
      <FAQSection data={category?.faqs} />
    </div>
  );
};

export default Page;