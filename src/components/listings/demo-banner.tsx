import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

/** Clearly labels the Phase 1 demo mode — never presented as real storage. */
export function DemoBanner({ className }: { className?: string }) {
  return (
    <Alert className="border-info/30 bg-info-soft text-foreground">
      <Info className="h-4 w-4 !text-info" aria-hidden="true" />
      <AlertDescription className="text-sm leading-7 text-muted-foreground">
        <strong className="font-semibold text-info">حالت نمایشی فاز ۱:</strong>{" "}
        داده‌های این صفحه نمونه هستند. در فاز ۲، خواندن و نوشتن به
        پایگاه‌دادهٔ واقعی (Supabase) متصل می‌شود.
      </AlertDescription>
    </Alert>
  );
}
