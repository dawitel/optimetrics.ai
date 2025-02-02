"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

export const useSignUpForm = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const onGenerateOTP = async (
    email: string,
    password: string,
    onNext: React.Dispatch<React.SetStateAction<number>>,
  ) => {};

  const onHandleSubmit = {};

  return {
    onHandleSubmit,
    onGenerateOTP,
    loading,
  };
};
