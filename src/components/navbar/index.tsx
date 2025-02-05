"use client";
import * as React from "react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import Link from "next/link";

function NavBar() {
  const router = useRouter();
  const route = () => {
    router.push("/auth/sign-up");
  };
  return (
    <div className="flex gap-5 justify-between items-center px-7 py-3 font-bold border-b border-solid border-zinc-100 leading-[154.5%] max-md:flex-wrap max-md:px-5">
      <div className="flex gap-1.5 justify-center self-stretch my-auto text-3xl tracking-tighter text-orange-400">
        <Link href="/">Optimetrics.ai</Link>
      </div>
      <ul className="gap-5 justify-between self-stretch my-auto text-sm leading-5 text-neutral-700 max-md:flex-wrap max-md:max-w-full font-normal hidden md:flex">
        <li>
          <Link href="/">Home</Link>
        </li>
        <li>
          <Link href="#pricing">Pricing</Link>
        </li>
        <li>
          <Link href="/">News Room</Link>
        </li>
        <li>
          <Link href="/">Features</Link>
        </li>
        <li>
          <Link href="/">Contact us</Link>
        </li>
      </ul>
      <Button
        onClick={route}
        className="bg-orange font-bold text-orange-600 hover:bg-gray-200/20 w-40 shadow-lg px-5 py-5"
      >
        Free Trial
      </Button>
    </div>
  );
}

export default NavBar;
