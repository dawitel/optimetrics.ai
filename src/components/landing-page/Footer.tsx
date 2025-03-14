// components/landing/Footer.tsx
import { Github, Linkedin, X } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-32 w-full border-t bg-gradient-to-b from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="container mx-auto grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
        {/* Product */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-orange-500 dark:text-orange-400">
            Product
          </h3>
          <ul className="space-y-2 text-gray-600 dark:text-gray-300">
            {["Features", "Pricing", "API Docs", "Status"].map((item) => (
              <li key={item}>
                <Link
                  href="#"
                  className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                >
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-orange-500 dark:text-orange-400">
            Company
          </h3>
          <ul className="space-y-2 text-gray-600 dark:text-gray-300">
            {["About", "Blog", "Careers", "Partners"].map((item) => (
              <li key={item}>
                <Link
                  href="#"
                  className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                >
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Resources */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-orange-500 dark:text-orange-400">
            Resources
          </h3>
          <ul className="space-y-2 text-gray-600 dark:text-gray-300">
            {["Documentation", "Guides", "Support", "Security"].map((item) => (
              <li key={item}>
                <Link
                  href="#"
                  className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                >
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-orange-500 dark:text-orange-400">
            Contact
          </h3>
          <ul className="space-y-2 text-gray-600 dark:text-gray-300">
            <li>hello@optimetrics.ai</li>
            <li>+1 (555) 123-4567</li>
            <li className="flex space-x-4 pt-2">
              {[X, Github, Linkedin].map((Icon, idx) => (
                <Link
                  key={idx}
                  href="#"
                  className="text-gray-600 dark:text-gray-300 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                >
                  <Icon className="h-5 w-5" />
                </Link>
              ))}
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-12 border-t pt-8">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 text-sm text-gray-500 dark:text-gray-400 md:flex-row">
          <span>© 2025 OptimetricsAI. All rights reserved.</span>
          <div className="flex space-x-4">
            {["Privacy Policy", "Terms of Service", "Cookie Settings"].map(
              (item) => (
                <Link
                  key={item}
                  href="#"
                  className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                >
                  {item}
                </Link>
              ),
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
