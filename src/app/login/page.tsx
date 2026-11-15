import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LoginForm } from "@/components/auth/login-form";

export const dynamic = "force-dynamic";

export const metadata = { title: "ورود" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user) redirect("/");
  const { next } = await searchParams;

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
      <LoginForm next={next} />
    </div>
  );
}
