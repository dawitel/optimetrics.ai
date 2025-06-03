import { Metadata } from "next";
import SignInForm from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Authentication | Sign In",
  description: "Sign In to Optimetrics.ai",
};

export default async function Page() {
  return <SignInForm />;
}
