import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/account/AuthForm";
import { getCustomer, googleConfigured } from "@/lib/customerAuth";

export const metadata = { title: "Create account" };

export default async function RegisterPage() {
  if (await getCustomer()) redirect("/account");
  return (
    <Suspense>
      <AuthForm mode="register" googleConfigured={googleConfigured()} />
    </Suspense>
  );
}
