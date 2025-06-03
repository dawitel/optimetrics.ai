import React from "react";
import { SidebarTrigger } from "../ui/sidebar";
import { Separator } from "../ui/separator";
import { Breadcrumbs } from "../breadcrumbs";
import SearchInput from "../search-input";
import { UserNav } from "./user-nav";
import ThemeToggle from "./ThemeToggle/theme-toggle";
import { Session, User } from "better-auth/types";

interface HeaderProps {
  session: {
    session: Session;
    user: User;
  } | null;
}

export default function Header({ session }: HeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-2  ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <div className="flex items-center gap-2 px-4 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-2 px-4">
        <div className="hidden md:flex">
          <SearchInput />
        </div>
        <UserNav session={session} />
        <ThemeToggle />
      </div>
    </header>
  );
}
