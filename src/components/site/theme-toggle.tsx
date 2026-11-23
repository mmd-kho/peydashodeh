"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

/**
 * سوئیچ تم روشن/تیره.
 * هر دو آیکون رندر می‌شوند و با نسخهٔ dark کلاس‌ها جابه‌جا می‌شوند —
 * تا بین سرور و مرورگر اختلاف رندر (hydration mismatch) پیش نیاید.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      className="size-9 shrink-0 rounded-full"
      aria-label="تغییر تم روشن و تیره"
      title="تغییر تم"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100" />
    </Button>
  );
}
