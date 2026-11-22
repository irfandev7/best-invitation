import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/account/AuthForm";
import { getCustomer, googleConfigured } from "@/lib/customerAuth";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Log in", ...NO_INDEX };

export default async function LoginPage() {
  if (await getCustomer()) redirect("/account");
  return (
    <Suspense>
      <AuthForm mode="login" googleConfigured={googleConfigured()} />
    </Suspense>
  );
}
