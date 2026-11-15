import { ChangePasswordForm } from "@/components/auth/change-password-form";

export const dynamic = "force-dynamic";

export const metadata = { title: "تغییر رمز عبور" };

export default function AdminPasswordPage() {
  return <ChangePasswordForm />;
}
