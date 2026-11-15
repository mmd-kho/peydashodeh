import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center sm:px-6">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <FileQuestion
          className="h-10 w-10 text-muted-foreground"
          aria-hidden="true"
        />
      </span>
      <p className="text-5xl font-bold text-primary">۴۰۴</p>
      <h1 className="text-xl font-bold text-foreground">
        صفحه‌ای که دنبالش بودید پیدا نشد.
      </h1>
      <p className="max-w-md text-sm leading-7 text-muted-foreground">
        ممکن است نشانی اشتباه باشد یا صفحه حذف شده باشد. از دکمه‌های زیر
        می‌توانید به مسیر درست برگردید.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Button asChild className="min-h-11">
          <Link href="/">صفحهٔ اصلی</Link>
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/listings">فهرست آگهی‌ها</Link>
        </Button>
      </div>
    </div>
  );
}
