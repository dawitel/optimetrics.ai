"use client";

import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { Loader } from "lucide-react";
import { useState } from "react";

export default function GoogleSignInButton() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Button
      className="w-full"
      variant="outline"
      type="button"
      disabled={isLoading}
      onClick={() => {
        setIsLoading(true);
        signIn("google", { callbackUrl: callbackUrl ?? "/dashboard" }).finally(
          () => setIsLoading(false),
        );
      }}
    >
      {isLoading ? (
        <Loader className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <>
          <Icons.google className="mr-2 h-4 w-4" />
          Continue with Google
        </>
      )}
    </Button>
  );
}
