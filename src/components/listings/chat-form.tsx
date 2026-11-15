"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { SubmitButton } from "@/components/site/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

export interface MessageState {
  error?: string;
  success?: boolean;
}

type MessageAction = (
  prev: MessageState,
  formData: FormData,
) => Promise<MessageState>;

/** فرم ارسال پیام گفتگو — با هر server action سازگار است. */
export function ChatForm({
  action,
  hidden,
  placeholder,
}: {
  action: MessageAction;
  hidden: Record<string, string | number>;
  placeholder?: string;
}) {
  const [state, formAction] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-2">
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={String(v)} />
      ))}
      <Textarea
        name="body"
        rows={2}
        required
        maxLength={2000}
        placeholder={placeholder ?? "پیام خود را بنویسید…"}
      />
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      <div className="flex justify-start">
        <SubmitButton size="sm" className="min-h-9 gap-1.5">
          <Send className="h-4 w-4" aria-hidden="true" />
          ارسال پیام
        </SubmitButton>
      </div>
    </form>
  );
}
