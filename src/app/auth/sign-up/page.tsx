import { Metadata } from "next";
import SignUpForm from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Authentication | Sign Up",
  description: "Sign Up to Optimetrics.ai",
};

export default async function Page() {
  return <SignUpForm />;
}
