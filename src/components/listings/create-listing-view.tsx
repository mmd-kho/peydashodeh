"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Copy,
  ImageUp,
  KeyRound,
  Lock,
  PackageSearch,
  PackageCheck,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JalaliDateSelect } from "@/components/listings/jalali-date-select";
import { CATEGORIES, LOCATIONS } from "@/lib/constants";
import { toPersianDigits } from "@/lib/format";
import type { ItemType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FormState {
  itemType: ItemType | null;
  title: string;
  category: string;
  eventDate: string;
  location: string;
  description: string;
  imageFile: File | null;
  imagePreviewUrl: string | null;
  hiddenDetails: string;
  acceptsChat: boolean;
  acceptsRules: boolean;
}

const INITIAL: FormState = {
  itemType: null,
  title: "",
  category: "",
  eventDate: "",
  location: "",
  description: "",
  imageFile: null,
  imagePreviewUrl: null,
  hiddenDetails: "",
  acceptsChat: true,
  acceptsRules: false,
};

const MAX_IMAGE_MB = 5;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

type Errors = Partial<
  Record<
    "itemType" | "title" | "category" | "eventDate" | "location" | "description" | "image" | "acceptsRules" | "form",
    string
  >
>;

export function CreateListingView() {
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialType = searchParams.get("type");
  const [form, setForm] = useState<FormState>(() => ({
    ...INITIAL,
    itemType:
      initialType === "lost" || initialType === "found"
        ? (initialType as ItemType)
        : null,
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [createdManageToken, setCreatedManageToken] = useState<string | null>(
    null,
  );
  const [linkCopied, setLinkCopied] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function onPickImage(file: File | null) {
    if (!file) {
      set("imageFile", null);
      set("imagePreviewUrl", null);
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((e) => ({
        ...e,
        image: "فقط تصاویر JPG، PNG یا WebP پذیرفته می‌شود.",
      }));
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setErrors((e) => ({
        ...e,
        image: `حجم تصویر باید کمتر از ${toPersianDigits(MAX_IMAGE_MB)} مگابایت باشد.`,
      }));
      return;
    }
    set("imageFile", file);
    set("imagePreviewUrl", URL.createObjectURL(file));
    setErrors((e) => ({ ...e, image: undefined }));
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!form.itemType) e.itemType = "نوع آگهی را انتخاب کنید.";
    if (!form.title.trim()) e.title = "عنوان وسیله را بنویسید.";
    else if (form.title.trim().length < 3)
      e.title = "عنوان باید حداقل ۳ نویسه باشد.";
    if (!form.category) e.category = "دسته‌بندی وسیله را انتخاب کنید.";
    if (!form.eventDate) e.eventDate = "تاریخ گم‌شدن یا پیداشدن را انتخاب کنید.";
    if (!form.location) e.location = "مکان تقریبی را انتخاب کنید.";
    if (!form.description.trim())
      e.description = "توضیحات عمومی را بنویسید.";
    else if (form.description.trim().length < 20)
      e.description = "توضیحات باید حداقل ۲۰ نویسه باشد تا برای دیگران مفید باشد.";
    if (!form.acceptsRules)
      e.acceptsRules = "برای ثبت آگهی باید قوانین و حریم خصوصی را بپذیرید.";
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) {
      const firstKey = Object.keys(e)[0];
      document
        .getElementById(`field-${firstKey}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const fd = new FormData();
      fd.set("itemType", form.itemType ?? "");
      fd.set("title", form.title.trim());
      fd.set("category", form.category);
      fd.set("eventDate", form.eventDate);
      fd.set("location", form.location);
      fd.set("description", form.description.trim());
      fd.set("hiddenDetails", form.hiddenDetails.trim());
      fd.set("acceptsChat", String(form.acceptsChat));
      if (form.imageFile) fd.set("image", form.imageFile);

      const res = await fetch("/api/listings", { method: "POST", body: fd });
      const data = (await res.json()) as {
        id?: string;
        manageToken?: string;
        field?: string | null;
        error?: string;
      };

      if (!res.ok) {
        const field = (data.field ?? "form") as keyof Errors;
        setErrors({ [field]: data.error ?? "ثبت آگهی ممکن نشد. دوباره تلاش کنید." });
        if (data.field && data.field !== "form") {
          document
            .getElementById(`field-${data.field}`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      setCreatedId(data.id ?? null);
      setCreatedManageToken(data.manageToken ?? null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrors({
        form: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  /* ---------- Success screen ---------- */
  const manageLink =
    createdId && createdManageToken
      ? `${typeof window !== "undefined" ? window.location.origin : ""}/manage/${createdManageToken}`
      : null;

  useEffect(() => {
    if (!createdId) setLinkCopied(false);
  }, [createdId]);

  if (createdId) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success-soft">
            <CheckCircle2 className="h-9 w-9 text-success" aria-hidden="true" />
          </span>
          <h1 className="text-xl font-bold text-foreground">
            آگهی شما با موفقیت ثبت شد.
          </h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            شناسهٔ آگهی شما:{" "}
            <span className="rounded-md bg-muted px-2 py-0.5 font-bold text-primary">
              {toPersianDigits(createdId)}
            </span>
          </p>
          <Alert className="mt-5 border-success/30 bg-success-soft text-right">
            <AlertDescription className="text-xs leading-6 text-muted-foreground">
              این آگهی در سامانه ذخیره شد و از همین حالا در فهرست عمومی و
              جست‌وجو نمایش داده می‌شود.
            </AlertDescription>
          </Alert>

          {manageLink && (
            <div className="mt-4 rounded-xl border border-warning/25 bg-warning-soft p-4 text-right">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-warning">
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                لینک خصوصی مدیریت آگهی — خیلی مهم:
              </p>
              <p className="mb-1 text-xs leading-6 text-foreground/85">
                با این لینک می‌توانید درخواست‌های پیگیری را ببینید، در گفتگو
                شرکت کنید و مالکیت را تأیید کنید. آن را ذخیره کنید — بعداً
                دوباره نمایش داده نمی‌شود.
              </p>
              <p
                dir="ltr"
                className="mb-3 mt-2 break-all rounded-md bg-card p-2 text-left text-[11px] leading-5 text-muted-foreground"
              >
                {manageLink}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(manageLink);
                      setLinkCopied(true);
                    } catch {
                      setLinkCopied(false);
                    }
                  }}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  {linkCopied ? "کپی شد!" : "کپی لینک"}
                </Button>
                <Button asChild size="sm">
                  <a href={`/manage/${createdManageToken}`}>
                    رفتن به مدیریت آگهی
                  </a>
                </Button>
              </div>
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button asChild className="min-h-11">
              <Link href={`/listings/${createdId}`}>مشاهدهٔ آگهی ثبت‌شده</Link>
            </Button>
            <Button
              variant="outline"
              className="min-h-11"
              onClick={() => {
                setForm((f) => ({ ...INITIAL, itemType: f.itemType }));
                setCreatedId(null);
                setCreatedManageToken(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
            >
              ثبت آگهی دیگر
            </Button>
            <Button asChild variant="ghost" className="min-h-11">
              <Link href="/listings">فهرست آگهی‌ها</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Form ---------- */
  const typeCards = [
    {
      value: "lost" as const,
      title: "وسیله‌ام گم شده است",
      text: "وسیله‌ای را در دانشگاه جا گذاشته‌ام یا گم کرده‌ام.",
      icon: PackageSearch,
    },
    {
      value: "found" as const,
      title: "وسیله‌ای پیدا کرده‌ام",
      text: "وسیله‌ای پیدا کرده‌ام و می‌خواهم به صاحبش برسد.",
      icon: PackageCheck,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
      <Button
        asChild
        variant="ghost"
        className="mb-3 min-h-10 gap-2 text-muted-foreground"
      >
        <Link href="/listings">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          بازگشت به فهرست
        </Link>
      </Button>

      <h1 className="text-2xl font-bold text-foreground">ثبت آگهی جدید</h1>
      <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
        آگهی را دقیق اما بدون اطلاعات خصوصی ثبت کنید؛ شمارهٔ تماس، شمارهٔ
        سریال و نشانه‌های محرمانه هرگز در آگهی عمومی نمایش داده نمی‌شوند.
      </p>

      {errors.form && (
        <Alert className="mt-4 border-destructive/30 bg-destructive/5">
          <AlertDescription className="text-xs leading-6 text-destructive">
            {errors.form}
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-7">
        {/* 1) Item type */}
        <fieldset id="field-itemType">
          <legend className="mb-2 text-sm font-medium text-foreground">
            نوع آگهی <span className="text-destructive">*</span>
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {typeCards.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => set("itemType", t.value)}
                aria-pressed={form.itemType === t.value}
                className={cn(
                  "rounded-xl border-2 bg-card p-4 text-right transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  form.itemType === t.value
                    ? t.value === "lost"
                      ? "border-warning bg-warning-soft"
                      : "border-success bg-success-soft"
                    : "border-border hover:border-muted-foreground/40",
                )}
              >
                <span className="mb-2 flex items-center gap-2">
                  <t.icon
                    className={cn(
                      "h-5 w-5",
                      form.itemType === t.value
                        ? t.value === "lost"
                          ? "text-warning"
                          : "text-success"
                        : "text-muted-foreground",
                    )}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {t.title}
                  </span>
                </span>
                <span className="block text-xs leading-6 text-muted-foreground">
                  {t.text}
                </span>
              </button>
            ))}
          </div>
          {errors.itemType && <FieldError message={errors.itemType} />}
        </fieldset>

        {/* 2) Title */}
        <div id="field-title" className="space-y-1.5">
          <Label htmlFor="listing-title">
            عنوان وسیله <span className="text-destructive">*</span>
          </Label>
          <Input
            id="listing-title"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="مثلاً: کیف پول چرمی قهوه‌ای"
            maxLength={80}
            className="min-h-11 bg-card"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "title-error" : undefined}
          />
          {errors.title && <FieldError id="title-error" message={errors.title} />}
        </div>

        {/* 3) Category */}
        <div id="field-category" className="space-y-1.5">
          <Label htmlFor="listing-category">
            دسته‌بندی <span className="text-destructive">*</span>
          </Label>
          <Select
            value={form.category || undefined}
            onValueChange={(v) => set("category", v)}
          >
            <SelectTrigger
              id="listing-category"
              aria-invalid={Boolean(errors.category)}
              className="min-h-11 w-full justify-between bg-card px-3 text-sm font-normal"
            >
              <SelectValue placeholder="دسته‌بندی را انتخاب کنید" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && (
            <FieldError message={errors.category} />
          )}
        </div>

        {/* 4) Event date */}
        <div id="field-eventDate" className="space-y-1.5">
          <span
            id="event-date-label"
            className="text-sm font-medium leading-none text-foreground"
          >
            تاریخ گم‌شدن / پیداشدن <span className="text-destructive">*</span>
          </span>
          <JalaliDateSelect
            value={form.eventDate || undefined}
            onChange={(iso) => set("eventDate", iso)}
            aria-label="تاریخ گم‌شدن یا پیداشدن"
          />
          {errors.eventDate && (
            <FieldError message={errors.eventDate} />
          )}
        </div>

        {/* 5) Location */}
        <div id="field-location" className="space-y-1.5">
          <Label htmlFor="listing-location">
            مکان تقریبی <span className="text-destructive">*</span>
          </Label>
          <Select
            value={form.location || undefined}
            onValueChange={(v) => set("location", v)}
          >
            <SelectTrigger
              id="listing-location"
              aria-invalid={Boolean(errors.location)}
              className="min-h-11 w-full justify-between bg-card px-3 text-sm font-normal"
            >
              <SelectValue placeholder="مکان را انتخاب کنید" />
            </SelectTrigger>
            <SelectContent>
              {LOCATIONS.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.location && (
            <FieldError message={errors.location} />
          )}
        </div>

        {/* 6) Description */}
        <div id="field-description" className="space-y-1.5">
          <Label htmlFor="listing-description">
            توضیحات عمومی <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="listing-description"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="ویژگی‌های عمومی وسیله را بنویسید؛ مثلاً رنگ، اندازه، مکان دقیق‌تر و زمان تقریبی."
            rows={5}
            maxLength={1000}
            className="bg-card"
            aria-invalid={Boolean(errors.description)}
          />
          <div className="flex items-start justify-between gap-3">
            {errors.description ? (
              <FieldError message={errors.description} />
            ) : (
              <p className="flex items-center gap-1.5 text-xs leading-5 text-muted-foreground">
                <CircleAlert className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
                شمارهٔ تماس، اطلاعات هویتی یا شمارهٔ سریال در این قسمت
                ننویسید.
              </p>
            )}
            <span className="shrink-0 text-[11px] text-muted-foreground">
              {toPersianDigits(form.description.length)}/۱۰۰۰
            </span>
          </div>
        </div>

        {/* 7) Hidden details (private) */}
        <div className="space-y-1.5 rounded-xl border border-success/25 bg-success-soft p-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-success" aria-hidden="true" />
            <Label
              htmlFor="listing-hidden"
              className="text-sm font-semibold text-success"
            >
              ویژگی‌های پنهان وسیله (اختیاری)
            </Label>
          </div>
          <p className="text-xs leading-6 text-muted-foreground">
            مثلاً شمارهٔ سریال، برچسب نام یا محتوای خاص کیف. این متن عمومی
            نمی‌شود و فقط هنگام احراز مالکیت از مدعی پرسیده می‌شود.
          </p>
          <Textarea
            id="listing-hidden"
            value={form.hiddenDetails}
            onChange={(e) => set("hiddenDetails", e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="مثلاً: داخل کیف یک کلید با روکش قرمز وجود دارد."
            className="bg-card"
          />
        </div>

        {/* 8) Optional image */}
        <div id="field-image" className="space-y-1.5">
          <Label>تصویر وسیله (اختیاری)</Label>
          {form.imagePreviewUrl ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
              <img
                src={form.imagePreviewUrl}
                alt="پیش‌نمایش تصویر انتخاب‌شدهٔ وسیله"
                className="h-20 w-28 rounded-lg border border-border object-cover"
              />
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium text-foreground">
                  {form.imageFile?.name}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-1 gap-1.5 text-destructive hover:text-destructive"
                  onClick={() => {
                    set("imageFile", null);
                    set("imagePreviewUrl", null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  حذف تصویر
                </Button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="listing-image"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card p-6 text-center transition-colors hover:border-info/50 hover:bg-info-soft/40 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
            >
              <ImageUp className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
              <span className="text-sm font-medium text-foreground">
                انتخاب تصویر از دستگاه
              </span>
              <span className="text-xs text-muted-foreground">
                JPG، PNG یا WebP — حداکثر {toPersianDigits(MAX_IMAGE_MB)} مگابایت
              </span>
              <input
                ref={fileInputRef}
                id="listing-image"
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                className="sr-only"
                onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
              />
            </label>
          )}
          {errors.image && <FieldError message={errors.image} />}
        </div>

        {/* 9) Follow-up consent */}
        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
          <Checkbox
            id="listing-chat"
            checked={form.acceptsChat}
            onCheckedChange={(v) => set("acceptsChat", v === true)}
            className="mt-0.5"
          />
          <div>
            <Label
              htmlFor="listing-chat"
              className="cursor-pointer text-sm font-medium leading-6"
            >
              گفتگوی خصوصی برای پیگیری فعال باشد
            </Label>
            <p className="text-xs leading-6 text-muted-foreground">
              مدعیان مالکیت از طریق سامانه با شما گفتگو می‌کنند؛ شمارهٔ تماس
              شما هرگز نمایش داده نمی‌شود.
            </p>
          </div>
        </div>

        {/* 10) Rules consent */}
        <div id="field-acceptsRules" className="space-y-1.5">
          <div className="flex items-start gap-3">
            <Checkbox
              id="listing-rules"
              checked={form.acceptsRules}
              onCheckedChange={(v) => set("acceptsRules", v === true)}
              className="mt-0.5"
              aria-invalid={Boolean(errors.acceptsRules)}
            />
            <Label
              htmlFor="listing-rules"
              className="cursor-pointer text-sm font-medium leading-7"
            >
              <span>
                <Link
                  href="/about#rules"
                  className="text-info underline-offset-4 hover:underline"
                >
                  قوانین استفاده
                </Link>{" "}
                و{" "}
                <Link
                  href="/about#privacy"
                  className="text-info underline-offset-4 hover:underline"
                >
                  حریم خصوصی
                </Link>{" "}
                سامانه را می‌پذیرم. <span className="text-destructive">*</span>
              </span>
            </Label>
          </div>
          {errors.acceptsRules && (
            <FieldError message={errors.acceptsRules} />
          )}
        </div>

        {/* Submit */}
        <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row">
          <Button
            type="submit"
            size="lg"
            className="min-h-12 flex-1"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                در حال ثبت آگهی…
              </>
            ) : (
              "ثبت آگهی"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="min-h-12"
            onClick={() => {
              setForm(INITIAL);
              setErrors({});
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
          >
            پاک‌کردن فرم
          </Button>
        </div>
      </form>
    </div>
  );
}

function FieldError({
  message,
  id,
}: {
  message: string;
  id?: string;
}) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-1 flex items-center gap-1.5 text-xs font-medium text-destructive"
    >
      <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
