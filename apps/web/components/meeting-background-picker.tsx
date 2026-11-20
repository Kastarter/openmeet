"use client";

import { useEffect, useState } from "react";
import { ImageIcon, LoaderCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { useCallSession } from "@/components/call-session-provider";

interface MeetingBackground {
  createdAt: string;
  id: string;
  imageUrl: string;
  prompt: string;
  provider: string;
}

interface MeetingBackgroundCopy {
  apply: string;
  applied: string;
  applying: string;
  backgroundLabel: string;
  blurAndUpload: string;
  empty: string;
  generate: string;
  generating: string;
  generationFailed: string;
  generationLabel: string;
  imageUnavailable: string;
  jitsiUnavailable: string;
  libraryLabel: string;
  loadFailed: string;
  nativeOptions: string;
  nativeOptionsHelp: string;
  promptLabel: string;
  promptPlaceholder: string;
  title: string;
}

const MEETING_BACKGROUND_COPY: Record<"ar" | "en", MeetingBackgroundCopy> = {
  ar: {
    apply: "تطبيق",
    applied: "تم تطبيق الخلفية في المكالمة.",
    applying: "جارٍ التطبيق…",
    backgroundLabel: "خلفية مُولَّدة",
    blurAndUpload: "تمويه ورفع",
    empty: "اكتب وصفاً لإنشاء أول خلفية خاصة بك.",
    generate: "إنشاء خلفية",
    generating: "جارٍ الإنشاء…",
    generationFailed: "تعذر إنشاء الخلفية. حاول مرة أخرى.",
    generationLabel: "إنشاء بالذكاء الاصطناعي",
    imageUnavailable: "تعذر تحميل هذه الخلفية. حاول مرة أخرى.",
    jitsiUnavailable: "انضم إلى المكالمة أولاً لتطبيق الخلفية.",
    libraryLabel: "مكتبتك",
    loadFailed: "تعذر تحميل مكتبة الخلفيات.",
    nativeOptions: "خيارات Jitsi",
    nativeOptionsHelp: "استخدم خيارات Jitsi للتمويه أو رفع صورة خاصة بك.",
    promptLabel: "صف الخلفية التي تريدها",
    promptPlaceholder: "مثال: مكتب عصري هادئ بإضاءة صباحية ناعمة",
    title: "خلفيات المكالمة",
  },
  en: {
    apply: "Apply",
    applied: "Background applied to the call.",
    applying: "Applying…",
    backgroundLabel: "Generated background",
    blurAndUpload: "Blur and upload",
    empty: "Describe a scene to create your first personal background.",
    generate: "Generate background",
    generating: "Generating…",
    generationFailed: "Could not generate the background. Try again.",
    generationLabel: "AI generation",
    imageUnavailable: "Could not load this background. Try again.",
    jitsiUnavailable: "Join the call before applying a background.",
    libraryLabel: "Your library",
    loadFailed: "Could not load your background library.",
    nativeOptions: "Jitsi options",
    nativeOptionsHelp: "Use Jitsi options to blur your camera or upload your own image.",
    promptLabel: "Describe the background you want",
    promptPlaceholder: "For example: calm modern office with soft morning light",
    title: "Call backgrounds",
  },
};

function responseError(payload: unknown, status: number) {
  if (
    payload
    && typeof payload === "object"
    && "error" in payload
    && typeof payload.error === "string"
    && payload.error.trim()
  ) {
    return payload.error;
  }

  return `Background request failed (${status}).`;
}

function isMeetingBackground(value: unknown): value is MeetingBackground {
  return Boolean(
    value
    && typeof value === "object"
    && "createdAt" in value
    && "id" in value
    && "imageUrl" in value
    && "prompt" in value
    && "provider" in value
    && typeof value.createdAt === "string"
    && typeof value.id === "string"
    && typeof value.imageUrl === "string"
    && typeof value.prompt === "string"
    && typeof value.provider === "string",
  );
}

function readBlobAsDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("Could not read background image."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read background image."));
        return;
      }
      resolve(reader.result);
    };
    reader.readAsDataURL(blob);
  });
}

export function MeetingBackgroundPicker({
  preferredLanguage,
}: {
  preferredLanguage: "ar" | "en";
}) {
  const copy = MEETING_BACKGROUND_COPY[preferredLanguage];
  const { openVirtualBackgroundDialog, setVirtualBackground } = useCallSession();
  const [backgrounds, setBackgrounds] = useState<MeetingBackground[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [applyingBackgroundId, setApplyingBackgroundId] = useState<string | null>(null);
  const [selectedBackgroundId, setSelectedBackgroundId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBackgrounds() {
      try {
        const response = await fetch("/api/meeting-backgrounds", {
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        const payload: unknown = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(responseError(payload, response.status));
        }

        const rows =
          payload
          && typeof payload === "object"
          && "backgrounds" in payload
          && Array.isArray(payload.backgrounds)
            ? payload.backgrounds.filter(isMeetingBackground)
            : null;
        if (!rows) {
          throw new Error(copy.loadFailed);
        }

        setBackgrounds(rows);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setLoadError(error instanceof Error ? error.message : copy.loadFailed);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadBackgrounds();
    return () => controller.abort();
  }, [copy.loadFailed]);

  async function applyBackground(background: MeetingBackground) {
    if (applyingBackgroundId) {
      return;
    }

    setApplyingBackgroundId(background.id);
    try {
      const response = await fetch(background.imageUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(copy.imageUnavailable);
      }

      const image = await response.blob();
      if (!image.type.startsWith("image/")) {
        throw new Error(copy.imageUnavailable);
      }

      const dataUrl = await readBlobAsDataUrl(image);
      if (!setVirtualBackground(dataUrl)) {
        throw new Error(copy.jitsiUnavailable);
      }

      setSelectedBackgroundId(background.id);
      toast.success(copy.applied);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.imageUnavailable);
    } finally {
      setApplyingBackgroundId(null);
    }
  }

  async function generateBackground() {
    if (generating || !prompt.trim()) {
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch("/api/meeting-backgrounds", {
        body: JSON.stringify({ prompt }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(responseError(payload, response.status));
      }

      const background =
        payload
        && typeof payload === "object"
        && "background" in payload
        && isMeetingBackground(payload.background)
          ? payload.background
          : null;
      if (!background) {
        throw new Error(copy.generationFailed);
      }

      setBackgrounds((current) => [background, ...current.filter((item) => item.id !== background.id)]);
      setPrompt("");
      void applyBackground(background);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.generationFailed);
    } finally {
      setGenerating(false);
    }
  }

  function openNativeOptions() {
    if (!openVirtualBackgroundDialog()) {
      toast.error(copy.jitsiUnavailable);
    }
  }

  return (
    <section
      aria-labelledby="meeting-backgrounds-title"
      className="portal-room-panel"
      dir={preferredLanguage === "ar" ? "rtl" : "ltr"}
    >
      <div className="portal-room-panel-head">
        <div>
          <span className="eyebrow">{copy.generationLabel}</span>
          <h3 id="meeting-backgrounds-title">{copy.title}</h3>
        </div>
        <ImageIcon aria-hidden="true" size={18} />
      </div>

      <p className="portal-room-empty-copy" style={{ marginTop: 0 }}>
        {copy.nativeOptionsHelp}
      </p>
      <button
        className="secondary-btn"
        onClick={openNativeOptions}
        style={{ marginBottom: "16px", width: "100%" }}
        type="button"
      >
        {copy.blurAndUpload} · {copy.nativeOptions}
      </button>

      <div
        style={{
          borderTop: "1px solid var(--line)",
          display: "grid",
          gap: "10px",
          paddingTop: "16px",
        }}
      >
        <label htmlFor="meeting-background-prompt" style={{ fontSize: "13px", fontWeight: 700 }}>
          {copy.promptLabel}
        </label>
        <textarea
          id="meeting-background-prompt"
          maxLength={600}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder={copy.promptPlaceholder}
          rows={3}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-sm)",
            color: "var(--fg)",
            font: "inherit",
            padding: "10px",
            resize: "vertical",
            width: "100%",
          }}
          value={prompt}
        />
        <button
          className="primary-btn"
          disabled={generating || !prompt.trim()}
          onClick={() => void generateBackground()}
          style={{ justifyContent: "center" }}
          type="button"
        >
          {generating ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
          ) : (
            <Sparkles aria-hidden="true" size={16} />
          )}
          {generating ? copy.generating : copy.generate}
        </button>
      </div>

      <div style={{ borderTop: "1px solid var(--line)", marginTop: "18px", paddingTop: "16px" }}>
        <div style={{ alignItems: "center", display: "flex", justifyContent: "space-between" }}>
          <h4 style={{ fontSize: "13px", margin: 0 }}>{copy.libraryLabel}</h4>
          {backgrounds.length > 0 ? <span className="status-chip neutral">{backgrounds.length}</span> : null}
        </div>

        {loading ? (
          <p className="portal-room-empty-copy">{copy.applying}</p>
        ) : loadError ? (
          <p className="portal-room-empty-copy">{loadError}</p>
        ) : backgrounds.length === 0 ? (
          <p className="portal-room-empty-copy">{copy.empty}</p>
        ) : (
          <ul
            style={{
              display: "grid",
              gap: "10px",
              listStyle: "none",
              margin: "12px 0 0",
              padding: 0,
            }}
          >
            {backgrounds.map((background) => {
              const applying = applyingBackgroundId === background.id;
              const selected = selectedBackgroundId === background.id;

              return (
                <li
                  key={background.id}
                  style={{
                    border: selected ? "2px solid var(--accent)" : "1px solid var(--line)",
                    borderRadius: "var(--r-md)",
                    overflow: "hidden",
                  }}
                >
                  <img
                    alt={`${copy.backgroundLabel}: ${background.prompt}`}
                    src={background.imageUrl}
                    style={{
                      aspectRatio: "3 / 2",
                      display: "block",
                      objectFit: "cover",
                      width: "100%",
                    }}
                  />
                  <div style={{ display: "grid", gap: "8px", padding: "10px" }}>
                    <p
                      style={{
                        color: "var(--fg2)",
                        fontSize: "12px",
                        lineHeight: 1.4,
                        margin: 0,
                      }}
                    >
                      {background.prompt}
                    </p>
                    <button
                      className={selected ? "secondary-btn" : "primary-btn"}
                      disabled={Boolean(applyingBackgroundId)}
                      onClick={() => void applyBackground(background)}
                      style={{ justifyContent: "center" }}
                      type="button"
                    >
                      {applying ? <LoaderCircle aria-hidden="true" className="animate-spin" size={15} /> : null}
                      {applying ? copy.applying : copy.apply}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
