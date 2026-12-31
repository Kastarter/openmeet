"use client";

import { Button, Input } from "@openmeet/ui";
import { LockKeyhole, Terminal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { mindwireHeaders } from "@/lib/mindwire/contracts";

function connectionError(code: string, isArabic: boolean) {
  switch (code) {
    case "invalid_connection":
      return isArabic
        ? "تحقّق من رابط Mindwire والرمز والمسار الكامل لمجلد المشروع."
        : "Check the Mindwire URL, token and absolute project path.";
    case "mindwire_unavailable":
      return isArabic
        ? "تعذّر الوصول إلى Mindwire. تحقّق من تشغيله وإمكانية الوصول إليه من خادم OpenMeet."
        : "OpenMeet can’t reach Mindwire. Check that the daemon is running and reachable from the OpenMeet server.";
    case "mindwire_unauthorized":
      return isArabic ? "رفض Mindwire الرمز. انسخ رمز API من جديد." : "Mindwire rejected the token. Copy the API token again.";
    case "insecure_daemon":
      return isArabic
        ? "فعّل المصادقة بالرمز على خادم Mindwire قبل الاتصال."
        : "Enable token authentication on your Mindwire daemon before connecting.";
    case "mindwire_error":
    case "unsupported_daemon":
      return isArabic
        ? "تعذّر العثور على وكيل مدعوم. تحقّق من الرابط وإصدار Mindwire."
        : "No supported agents found. Check the URL and Mindwire version.";
    case "already_connected":
      return isArabic ? "تم الربط مسبقًا. أعد فتح الدردشة." : "Already connected. Reopen Chat to refresh.";
    case "rate_limited":
      return isArabic ? "محاولات كثيرة. حاول مجددًا بعد قليل." : "Too many attempts. Try again shortly.";
    default:
      return isArabic ? "تعذّر الاتصال بـ Mindwire. حاول مجددًا." : "Couldn’t connect to Mindwire. Try again.";
  }
}

export function MindwireConnection({ isArabic, onConnected }: { isArabic: boolean; onConnected: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/messaging/mindwire/connection", {
        method: "POST",
        headers: { ...mindwireHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ url: fields.get("url"), token: fields.get("token"), cwd: fields.get("cwd") }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok || result.ok !== true) {
        setError(connectionError(result.error, isArabic));
        return;
      }
      form.reset();
      onConnected();
    } catch {
      if (!controller.signal.aborted) setError(connectionError("", isArabic));
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-8">
      <form
        autoComplete="off"
        className="m-auto flex w-full max-w-md flex-col gap-5"
        method="post"
        onSubmit={connect}
      >
        <div>
          <Terminal aria-hidden="true" className="mb-3 size-6" />
          <h3 className="text-xl font-semibold">{isArabic ? "الاتصال بـ Mindwire" : "Connect to Mindwire"}</h3>
          <p className="mt-1 text-sm text-secondary-foreground">
            {isArabic
              ? "أدخل بيانات الخادم أو انسخها من قسم Connection في لوحة تحكم Oblien."
              : "In your Mindwire dashboard, open Connection and copy the URL and API token."}
          </p>
        </div>
        <Input
          className="h-11"
          dir="ltr"
          disabled={pending}
          label={isArabic ? "رابط Mindwire" : "Mindwire URL"}
          maxLength={2000}
          name="url"
          placeholder="https://mindwire.example.com"
          required
          spellCheck={false}
          type="url"
        />
        <Input
          autoComplete="off"
          className="h-11"
          dir="ltr"
          disabled={pending}
          label={isArabic ? "رمز API لخدمة Mindwire" : "Daemon API token"}
          maxLength={4096}
          name="token"
          required
          type="password"
        />
        <Input
          autoCapitalize="none"
          className="h-11"
          description={isArabic ? "المسار الكامل على جهاز Mindwire." : "Use the absolute path on the Mindwire host."}
          dir="ltr"
          disabled={pending}
          label={isArabic ? "مجلد المشروع" : "Project folder"}
          maxLength={2000}
          name="cwd"
          placeholder="/work/project"
          required
          spellCheck={false}
        />
        <p className="flex gap-2 text-sm text-secondary-foreground">
          <LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {isArabic
            ? "يشفّر خادم OpenMeet الرمز عند حفظه. يمكن للوكيل تعديل الملفات وتشغيل الأوامر على هذا الجهاز."
            : "OpenMeet encrypts the token on its server. The CLI agent can edit files and run commands on this host."}
        </p>
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        <Button className="self-end" disabled={pending} size="lg" type="submit">
          {pending ? (isArabic ? "جارٍ الاتصال…" : "Connecting…") : (isArabic ? "اتصال" : "Connect")}
        </Button>
      </form>
    </div>
  );
}
