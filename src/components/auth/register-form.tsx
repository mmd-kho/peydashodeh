"use client";

import Link from "next/link";
import { useActionState } from "react";
import { UserRoundPlus } from "lucide-react";
import { registerAction, type AuthFormState } from "@/app/actions/auth";
import { SubmitButton } from "@/components/site/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

const initial: AuthFormState = {};

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initial);
  const fe = state.fieldErrors ?? {};

  return (
    <Card>
      <CardHeader className="text-center">
        <span className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <UserRoundPlus className="h-6 w-6 text-primary" aria-hidden="true" />
        </span>
        <CardTitle className="text-lg">ساخت حساب جدید</CardTitle>
        <CardDescription>
          با یک حساب ساده می‌توانید درخواست پیگیری بفرستید و در گفتگوها
          شرکت کنید.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">نام و نام خانوادگی</Label>
            <Input id="name" name="name" required maxLength={60} />
            {fe.name && <p className="text-xs text-destructive">{fe.name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">ایمیل</Label>
            <Input
              id="email"
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              required
              className="text-left"
            />
            {fe.email && (
              <p className="text-xs text-destructive">{fe.email}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">رمز عبور</Label>
            <Input
              id="password"
              name="password"
              type="password"
              dir="ltr"
              autoComplete="new-password"
              required
              minLength={8}
              className="text-left"
            />
            {fe.password && (
              <p className="text-xs text-destructive">{fe.password}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm">تکرار رمز عبور</Label>
            <Input
              id="confirm"
              name="confirm"
              type="password"
              dir="ltr"
              autoComplete="new-password"
              required
              minLength={8}
              className="text-left"
            />
            {fe.confirm && (
              <p className="text-xs text-destructive">{fe.confirm}</p>
            )}
          </div>
          {state.error && (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}
          <SubmitButton className="min-h-11 w-full">
            ساخت حساب و ورود
          </SubmitButton>
        </form>
        <p className="mt-4 text-center text-xs leading-6 text-muted-foreground">
          قبلاً حساب ساخته‌اید؟{" "}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            وارد شوید
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
