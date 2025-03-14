"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavBarProps {
  btnTxt: string;
  url: string;
}

function NavBar({ btnTxt, url }: NavBarProps) {
  const router = useRouter();
  const { setTheme, theme } = useTheme();

  const route = () => {
    router.push(url);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <Link
          href="/"
          className="text-2xl font-bold text-orange-500 dark:text-orange-400 tracking-tight hover:text-orange-600 dark:hover:text-orange-300 transition-colors"
        >
          Optimetrics.ai
        </Link>
      </div>

      {/* Navigation Links (Desktop) */}
      <ul className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-700 dark:text-gray-200">
        {[
          { label: "Home", href: "/" },
          { label: "Pricing", href: "#pricing" },
          { label: "News Room", href: "/" },
          { label: "Features", href: "/" },
          { label: "Contact Us", href: "/" },
        ].map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors duration-200"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      {/* Right Side: Button and Theme Toggle */}
      <div className="flex items-center gap-4">
        <Button
          onClick={route}
          className="bg-orange-500 text-white px-6 py-2 font-semibold rounded-lg shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-all duration-200"
        >
          {btnTxt}
        </Button>

        {/* Theme Toggle */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full border-gray-300 dark:border-gray-600"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-white dark:bg-gray-800"
          >
            <DropdownMenuItem
              onClick={() => setTheme("light")}
              className="text-gray-700 dark:text-gray-200"
            >
              Light
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTheme("dark")}
              className="text-gray-700 dark:text-gray-200"
            >
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTheme("system")}
              className="text-gray-700 dark:text-gray-200"
            >
              System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Mobile Menu (Hamburger) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild className="md:hidden">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full border-gray-300 dark:border-gray-600"
            >
              <svg
                className="h-5 w-5 text-gray-700 dark:text-gray-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16m-7 6h7"
                />
              </svg>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-white dark:bg-gray-800"
          >
            {[
              { label: "Home", href: "/" },
              { label: "Pricing", href: "#pricing" },
              { label: "News Room", href: "/" },
              { label: "Features", href: "/" },
              { label: "Contact Us", href: "/" },
            ].map((item) => (
              <DropdownMenuItem key={item.label} asChild>
                <Link
                  href={item.href}
                  className="text-gray-700 dark:text-gray-200 hover:text-orange-500 dark:hover:text-orange-400"
                >
                  {item.label}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}

export default NavBar;
