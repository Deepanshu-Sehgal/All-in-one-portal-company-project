"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import axios from "axios";
import { BASE_URL_USER } from "@/API";

const Header = () => {
  const pathname = usePathname();

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [subServices, setSubServices] = useState([]);

  const [activeCategory, setActiveCategory] = useState(null);
  const [showServices, setShowServices] = useState(false);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileCategory, setMobileCategory] = useState(null);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [catRes, servRes, subServRes] = await Promise.all([
        axios.get(`${BASE_URL_USER}/category-all`),
        axios.get(`${BASE_URL_USER}/service-all`),
        axios.get(`${BASE_URL_USER}/subservice-all`),
      ]);

      const catData = catRes?.data?.data?.filter((c) => c.active) || [];
      const servData = servRes?.data?.data?.filter((s) => s.active) || [];
      const subServData =
        subServRes?.data?.data?.filter((ss) => ss.active) || [];

      setCategories(catData);
      setServices(servData);
      setSubServices(subServData);

      if (catData.length > 0) {
        setActiveCategory(catData[0]);
      }
    } catch (error) {
      console.log("API Error:", error);
    }
  };

  /* Close menus on route change */
  useEffect(() => {
    setShowServices(false);
    setMobileMenu(false);
  }, [pathname]);

  /* Filter Services by Category */
  const filteredServices = services.filter(
    (service) =>
      service.category === activeCategory?._id ||
      service.category?._id === activeCategory?._id
  );

  /* Filter SubServices by Service */
  const getSubServices = (serviceId) => {
    return subServices.filter(
      (sub) =>
        sub.service === serviceId || sub.service?._id === serviceId
    );
  };

  return (
    <header className="fixed w-full bg-white shadow-sm z-50">
      <div className="max-w-7xl mx-auto h-[64px] md:h-[74px] flex items-center justify-between px-4 sm:px-6">

        {/* LOGO */}
        <Link href="/" className="flex items-center">
          <Image
            src="/Logo.png"
            alt="Logo"
            width={90}
            height={24}
            className="w-[70px] sm:w-[80px] md:w-[90px] h-[75px]"
          />
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-[#031225] font-medium text-sm lg:text-[15px]">
          <Link href="/" className="hover:text-[#FF5100] transition">
            Home
          </Link>

          {/* SERVICES */}
          <div
            className="relative"
            onMouseEnter={() => setShowServices(true)}
          >
            <div className="flex items-center gap-1 cursor-pointer hover:text-[#FF5100] transition">
              <span>Services</span>
              <ChevronDown size={14} />
            </div>

            {showServices && (
              <div
                className="fixed left-0 top-[72px] w-screen h-[60vh] bg-white border-t flex z-50"
                onMouseLeave={() => setShowServices(false)}
              >
                {/* LEFT - Categories */}
                {/* <div className="w-[280px] bg-[#f3f3f3] p-4 space-y-2 overflow-y-auto">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      href={`/category/${cat.slug}`}
                      onMouseEnter={() => setActiveCategory(cat)}
                      className={`px-4 py-2 rounded-md font-bold cursor-pointer ${
                        activeCategory?._id === cat._id
                          ? "bg-white"
                          : "hover:border-y-indigo-700"
                      }`}
                    >
                      {cat.title}
                    </Link>
                  ))}
                </div> */}

                <div className="w-[280px] bg-[#f3f3f3] p-4 space-y-2 overflow-y-auto">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      href={`/category/${cat.slug}`}
                      onMouseEnter={() => setActiveCategory(cat)}
                      className={`block w-full px-4 py-2 rounded-md font-bold cursor-pointer ${
                        activeCategory?._id === cat._id
                          ? "bg-white"
                          : "hover:border-y-indigo-700"
                      }`}
                    >
                      {cat.title}
                    </Link>
                  ))}
                </div>

                {/* RIGHT - Services & SubServices */}
                <div className="flex-1 px-12 py-6 grid grid-cols-3 gap-6 overflow-y-auto">
                  {filteredServices.map((service) => (
                    <div key={service._id}>
                      {/* Service Title */}
                      <div className="font-bold mb-2 block hover:text-[#FF5100]">
                        {service.name}
                      </div>

                      {/* SubServices */}
                      <ul className="space-y-1 text-sm text-gray-600">
                        {getSubServices(service._id).map((sub) => (
                          <li key={sub._id}>
                            <Link
                              href={`/subservice/${sub.slug}`}
                              className="hover:text-[#FF5100]"
                            >
                              {sub.hero?.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href="/about" className="hover:text-[#FF5100] transition">
            About Us
          </Link>

          <Link href="/contact" className="hover:text-[#FF5100] transition">
            Contact Us
          </Link>
        </nav>

        {/* RIGHT */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden md:block border px-3 lg:px-4 py-1.5 rounded-md text-sm"
          >
            Login
          </Link>

          <button
            className="md:hidden"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* ================= MOBILE ================= */}
      {mobileMenu && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
          <div className="flex justify-between items-center px-4 sm:px-6 h-[64px] border-b">
            <Image src="/Logo.png" alt="Logo" width={80} height={20} />
            <button onClick={() => setMobileMenu(false)}>
              <X size={26} />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <Link href="/" className="block font-semibold py-2">
              Home
            </Link>

            <Link href="/about" className="block font-semibold py-2">
              About Us
            </Link>

            <Link href="/contact" className="block font-semibold py-2">
              Contact Us
            </Link>

            <Link href="/login" className="block font-semibold py-2">
              Login
            </Link>

            <div className="border-t pt-4">
              {categories.map((cat) => (
                <div key={cat._id}>
                  <button
                    onClick={() =>
                      setMobileCategory(
                        mobileCategory === cat._id ? null : cat._id
                      )
                    }
                    className="w-full flex justify-between font-semibold py-2 text-left"
                  >
                    {cat.title}
                    <ChevronDown size={16} />
                  </button>

                  {mobileCategory === cat._id &&
                    services
                      .filter(
                        (service) =>
                          service.category === cat._id ||
                          service.category?._id === cat._id
                      )
                      .map((service) => (
                        <div key={service._id} className="pl-4">
                          <Link
                            href={`/service/${service.slug}`}
                            className="block py-1 font-medium text-[#FF5100]"
                          >
                            {service.name}
                          </Link>

                          {getSubServices(service._id).map((sub) => (
                            <Link
                              key={sub._id}
                              href={`/subservice/${sub.slug}`}
                              className="block pl-4 text-sm text-gray-600 py-1"
                            >
                              {sub.hero?.title}
                            </Link>
                          ))}
                        </div>
                      ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;