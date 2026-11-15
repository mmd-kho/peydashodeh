"use client";

import { useActionState } from "react";
import { Check, X } from "lucide-react";
import { SubmitButton } from "@/components/site/submit-button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export interface DecisionState {
  error?: string;
}

type DecisionAction = (
  prev: DecisionState,
  formData: FormData,
) => Promise<DecisionState>;

/** دکمه‌های تأیید/رد درخواست برای ثبت‌کنندهٔ آگهی. */
export function DecisionButtons({
  action,
  claimId,
  manageToken,
}: {
  action: DecisionAction;
  claimId: number;
  manageToken: string;
}) {
  const [state, formAction] = useActionState(action, {});

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <form action={formAction}>
          <input type="hidden" name="claimId" value={claimId} />
          <input type="hidden" name="manageToken" value={manageToken} />
          <input type="hidden" name="decision" value="accepted" />
          <SubmitButton
            size="sm"
            className="min-h-9 gap-1.5 bg-success text-success-foreground hover:bg-success/90"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            تأیید مالکیت و تحویل
          </SubmitButton>
        </form>
        <form action={formAction}>
          <input type="hidden" name="claimId" value={claimId} />
          <input type="hidden" name="manageToken" value={manageToken} />
          <input type="hidden" name="decision" value="rejected" />
          <SubmitButton
            size="sm"
            variant="outline"
            className="min-h-9 gap-1.5 text-destructive"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            رد درخواست
          </SubmitButton>
        </form>
      </div>
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
