import { Button } from "../ui/button";
import Link from "next/link";

interface HeroSectionProps {
  text: string;
  url: string;
}

export default function HeroSection({ text, url }: HeroSectionProps) {
  return (
    <section className="pt-56 flex flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="rounded-full bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-600 dark:text-orange-400 animate-fade-in">
        Your AI-powered marketing site analyzer
      </div>
      <h1 className="text-4xl md:text-6xl font-extrabold text-orange-600 dark:text-orange-400 bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500 animate-gradient">
        OptimetricsAI
      </h1>
      <p className="max-w-lg text-lg text-gray-600 dark:text-gray-300">
        Get personalized, interactive analysis and reports for your marketing
        site’s sales performance!
      </p>
      <Button
        className="bg-orange-500 text-white px-6 py-3 font-semibold rounded-lg shadow-lg hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-all duration-200"
        asChild
      >
        <Link href={url}>{text}</Link>
      </Button>
    </section>
  );
}
