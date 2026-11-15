import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { RegisterForm } from "@/components/auth/register-form";

export const dynamic = "force-dynamic";

export const metadata = { title: "ساخت حساب" };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/");

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <RegisterForm />
    </div>
  );
}
