"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  createSession,
  destroySession,
  getSessionUser,
  hashPassword,
  normalizeEmail,
  verifyPassword,
} from "@/lib/auth";

export interface AuthFormState {
  error?: string;
  fieldErrors?: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 60)
    fieldErrors.name = "نام باید بین ۲ تا ۶۰ نویسه باشد.";
  if (!EMAIL_RE.test(email))
    fieldErrors.email = "نشانی ایمیل معتبر وارد کنید.";
  if (password.length < 8)
    fieldErrors.password = "رمز عبور باید حداقل ۸ نویسه باشد.";
  if (password !== confirm)
    fieldErrors.confirm = "تکرار رمز عبور با رمز عبور یکسان نیست.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const existing = await db.user.findUnique({ where: { email } });
  if (existing)
    return {
      fieldErrors: { email: "با این ایمیل قبلاً حساب ساخته شده است. وارد شوید." },
    };

  const user = await db.user.create({
    data: { name, email, passwordHash: await hashPassword(password) },
  });
  await createSession(user.id);
  redirect("/");
}

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");

  if (!email || !password)
    return { error: "ایمیل و رمز عبور را وارد کنید." };

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash)))
    return { error: "ایمیل یا رمز عبور اشتباه است." };

  await createSession(user.id);
  const next = String(formData.get("next") ?? "/");
  redirect(next.startsWith("/") ? next : "/");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

export interface ChangePasswordState {
  error?: string;
  success?: string;
}

export async function changePasswordAction(
  _prev: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const user = await getSessionUser();
  if (!user) return { error: "ابتدا وارد شوید." };

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const row = await db.user.findUnique({ where: { id: user.id } });
  if (!row || !(await verifyPassword(current, row.passwordHash)))
    return { error: "رمز عبور فعلی اشتباه است." };
  if (next.length < 8)
    return { error: "رمز جدید باید حداقل ۸ نویسه باشد." };
  if (next !== confirm) return { error: "تکرار رمز جدید مطابقت ندارد." };

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next) },
  });
  return { success: "رمز عبور با موفقیت تغییر کرد." };
}
