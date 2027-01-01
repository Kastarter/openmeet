"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ImageIcon, LoaderCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";


interface MeetingBackground {
  createdAt: string;
  id: string;
  imageUrl: string;
  prompt: string;
  provider: string;
}

interface MeetingBackgroundCopy {
  backgroundLabel: string;
  empty: string;
  generate: string;
  generating: string;
  generationFailed: string;
  generationLabel: string;
  imageUnavailable: string;
  libraryLabel: string;
  loading: string;
  loadFailed: string;
  nativeOptionsHelp: string;
  promptLabel: string;
  promptPlaceholder: string;
  title: string;
}

const MEETING_BACKGROUND_COPY: Record<"ar" | "en", MeetingBackgroundCopy> = {
  ar: {
    backgroundLabel: "خلفية مُولَّدة",
    empty: "اكتب وصفاً لإنشاء أول خلفية خاصة بك.",
    generate: "إنشاء خلفية",
    generating: "جارٍ الإنشاء…",
    generationFailed: "تعذر إنشاء الخلفية. حاول مرة أخرى.",
    generationLabel: "إنشاء بالذكاء الاصطناعي",
    imageUnavailable: "تعذر تحميل هذه الخلفية. حاول مرة أخرى.",
    libraryLabel: "مكتبتك",
    loading: "جارٍ التحميل…",
    loadFailed: "تعذر تحميل مكتبة الخلفيات.",
    nativeOptionsHelp: "أنشئ خلفياتك الشخصية واحفظها في مكتبتك.",
    promptLabel: "صف الخلفية التي تريدها",
    promptPlaceholder: "مثال: مكتب عصري هادئ بإضاءة صباحية ناعمة",
    title: "خلفيات المكالمة",
  },
  en: {
    backgroundLabel: "Generated background",
    empty: "Describe a scene to create your first personal background.",
    generate: "Generate background",
    generating: "Generating…",
    generationFailed: "Could not generate the background. Try again.",
    generationLabel: "AI generation",
    imageUnavailable: "Could not load this background. Try again.",
    libraryLabel: "Your library",
    loading: "Loading…",
    loadFailed: "Could not load your background library.",
    nativeOptionsHelp: "Create personal backgrounds and keep them in your library.",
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

export function MeetingBackgroundPicker({
  preferredLanguage,
}: {
  preferredLanguage: "ar" | "en";
}) {
  const copy = MEETING_BACKGROUND_COPY[preferredLanguage];
  const [backgrounds, setBackgrounds] = useState<MeetingBackground[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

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
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.generationFailed);
    } finally {
      setGenerating(false);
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
          <p className="portal-room-empty-copy">{copy.loading}</p>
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
              // TODO(livekit): apply through @livekit/track-processors
              // (VirtualBackground / BackgroundBlur) once its MediaPipe
              // assets can be self-hosted instead of loaded from a CDN.

              return (
                <li
                  key={background.id}
                  style={{
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-md)",
                    overflow: "hidden",
                  }}
                >
                  <Image
                    height={300}
                    unoptimized
                    width={450}
                    alt={`${copy.backgroundLabel}: ${background.prompt}`}
                    src={background.imageUrl}
                    style={{
                      aspectRatio: "3 / 2",
                      height: "auto",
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
