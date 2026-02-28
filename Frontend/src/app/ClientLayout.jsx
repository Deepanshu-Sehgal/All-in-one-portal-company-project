"use client";

// import { ToastContainer } from "react-toastify";
import { usePathname } from "next/navigation";
import { UserProvider } from "@/context/UserContext";
import Footer from "@/components/sections/Footer";
import Header from "@/components/sections/Header";

export default function ClientLayout({ children }) {
  const pathname = usePathname();

  // ✅ pages jinke liye Header/Footer hide karna hai
  const noLayoutPages = [
    "/login",
    "/signup",
    "/change-password",
    "/user-form",
    "/edit-profile",
    "/forget-password",
    "/profile",
    "/reset-password",
    "/service-form",
  ];

  const hideLayout = noLayoutPages.some((path) => pathname.startsWith(path));

  return (
    <UserProvider>
      {!hideLayout && <Header />}
      <main>{children}</main>
      {!hideLayout && <Footer />}
    </UserProvider>
  );
}
