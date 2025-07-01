"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut } from "lucide-react";
import { signOut } from "@/actions";
import { redirect } from "next/navigation";
import { UserProfile } from "types";

interface UserNavProps {
  session: UserProfile;
}

export function UserNav({ session }: UserNavProps) {
  const handleSignOut = async () => {
    await signOut();
    redirect("/auth/sign-in");
  };

  if (session) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              <AvatarImage src={session.name ?? ""} alt={session.name ?? ""} />
              <AvatarFallback>{session.name?.[0]}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="w-56 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300"
          align="end"
          forceMount
        >
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">
                {session?.name}
              </p>
              <p className="text-xs leading-none text-muted-foreground">
                {session?.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuItem>
            <Button
              variant={"ghost"}
              onClick={() => handleSignOut()}
              size={"icon"}
              className="flex items-center cursor-pointer"
            >
              <div className="flex gap-1 ml-10">
                <LogOut className="mr-2 h-4 w-4" />
                <span className="text-sm font-medium leading-none">LogOut</span>
              </div>
            </Button>
            <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
}
