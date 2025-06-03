import { signOut } from "@/actions";
import React from "react";

export default function SignOutForm({
  children,
}: React.PropsWithChildren<unknown>) {
  return <form action={signOut}>{children}</form>;
}
