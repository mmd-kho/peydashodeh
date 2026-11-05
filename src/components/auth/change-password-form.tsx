"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import {
  changePasswordAction,
  type ChangePasswordState,
} from "@/app/actions/auth";
import { SubmitButton } from "@/components/site/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";

const initial: ChangePasswordState = {};

export function ChangePasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, initial);

  return (
    <Card>
      <CardContent className="p-5">
        <h2 className="mb-1 flex items-center gap-2 text-sm font-bold text-foreground">
          <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
          تغییر رمز عبور
        </h2>
        <p className="mb-4 text-xs leading-6 text-muted-foreground">
          برای امنیت بیشتر، رمز پیش‌فرض را به یک رمز شخصی تغییر دهید.
        </p>
        <form action={formAction} className="max-w-sm space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="current">رمز عبور فعلی</Label>
            <Input
              id="current"
              name="current"
              type="password"
              dir="ltr"
              required
              className="text-left"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="next">رمز جدید (حداقل ۸ نویسه)</Label>
            <Input
              id="next"
              name="next"
              type="password"
              dir="ltr"
              required
              minLength={8}
              className="text-left"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm">تکرار رمز جدید</Label>
            <Input
              id="confirm"
              name="confirm"
              type="password"
              dir="ltr"
              required
              minLength={8}
              className="text-left"
            />
          </div>
          {state.error && (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}
          {state.success && (
            <Alert className="border-success/30 bg-success-soft">
              <AlertDescription className="text-success">
                {state.success}
              </AlertDescription>
            </Alert>
          )}
          <SubmitButton className="min-h-10">ذخیرهٔ رمز جدید</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
