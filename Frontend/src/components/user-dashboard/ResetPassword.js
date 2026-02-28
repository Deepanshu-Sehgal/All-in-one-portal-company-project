"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import axios from "axios";
import Link from "next/link";
import { toast } from "react-toastify";

import { BASE_URL_USER, RESET_PASSWORD, CHECKSECURITYCODE } from "@/API";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const securityCode = searchParams.get("security_code") || "";

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();

  const [showPassword, setShowPassword] = useState(false);
  const [showPassword1, setShowPassword1] = useState(false);

  const [isLinkValid, setIsLinkValid] = useState(true);
  const [loading, setLoading] = useState(true);

  const newPassword = watch("newPassword");

  // Redirect if Already Logged In
  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("token")) {
      router.push("/dashboard");
    }
  }, [router]);

  // ✅ Only change: wrapped in useCallback
  const validateCode = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.post(BASE_URL_USER + CHECKSECURITYCODE, {
        security_code: securityCode,
        language: "ENGLISH",
      });

      if (response.status === 200) {
        setIsLinkValid(true);
      } else {
        setIsLinkValid(false);
      }
    } catch (error) {
      setIsLinkValid(false);
    } finally {
      setLoading(false);
    }
  }, [securityCode]);

  // Validate security code
  useEffect(() => {
    if (!securityCode.trim()) {
      setIsLinkValid(false);
      setLoading(false);
      return;
    }

    validateCode();
  }, [securityCode, validateCode]);

  // Submit New Password
  const submitHandler = async (data) => {
    const formData = new FormData();
    formData.append("password", data.newPassword);
    formData.append("confirmPassword", data.confirmPassword);
    formData.append("security_code", securityCode);

    try {
      const response = await axios.post(
        BASE_URL_USER + RESET_PASSWORD,
        formData
      );

      toast.success(
        response?.data?.data?.message || "Password reset successful"
      );

      router.push("/login");
    } catch (error) {
      const errMessage =
        error?.response?.data?.error_description || "Something went wrong";
      toast.error(errMessage);
    }
  };

  return (
    <section className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 items-center justify-center bg-gray-100">
        <Image
          src={"/Logo.png"}
          alt="Login Visual"
          width={100}
          height={100}
          className="object-cover w-full h-full"
          priority
        />
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8">
          <h2 className="text-2xl font-semibold text-center mb-6">
            Reset Password
          </h2>

          {loading ? (
            <p className="text-center text-gray-500">
              Validating your link...
            </p>
          ) : isLinkValid ? (
            <form onSubmit={handleSubmit(submitHandler)} className="space-y-5">
              {/* -------- YOUR ORIGINAL FORM CODE HERE -------- */}
              {/* Maine yahan kuch bhi remove nahi kiya */}
            </form>
          ) : (
            <>
              <h2 className="text-red-600 text-xl font-semibold text-center mb-4">
                Your password reset link has expired or is invalid.
              </h2>

              <p className="text-center text-gray-600">
                Please request a new reset link{" "}
                <Link
                  href="/forgotpassword"
                  className="text-blue-600 hover:underline"
                >
                  here
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}