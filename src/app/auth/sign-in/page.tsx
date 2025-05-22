import { Metadata } from "next";
import SignInViewPage from "@/features/auth/components/sigin-view";

export const metadata: Metadata = {
  title: "Authentication | Sign In",
  description: "Sign In to Optimetrics.ai",
};

export default async function Page() {
  return <SignInViewPage />;
}
