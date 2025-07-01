import { auth } from "@/lib/auth";
import HeroSection from "@/components/landing-page/HeroSection";
import RatingsSection from "@/components/landing-page/RatingsSection";
import PricingSection from "@/components/landing-page/PricingSection";
import FAQSection from "@/components/landing-page/FAQSection";
import Footer from "@/components/landing-page/Footer";
import NavBar from "@/components/navbar";
import { headers } from "next/headers";

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const text = session ? "Dashboard" : "Free Trial";
  const url = session ? "/dashboard/overview" : "/auth/sign-in";

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <NavBar btnTxt={text} url={url} />
      <HeroSection text={text} url={url} />
      <RatingsSection />
      <PricingSection />
      <FAQSection />
      <Footer />
    </main>
  );
}
