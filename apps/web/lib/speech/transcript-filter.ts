/**
 * Caption text filters shared by the speech providers. Pure, so the contract
 * tests import it directly.
 */

export function normalizeForFilter(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/gu, "")
    .replace(/[أإآ]/gu, "ا")
    .replace(/ة/gu, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

/** Hesitation sounds, in English and Arabic spelling. A caption made only of these is dropped. */
const FILLER_WORD = /^(?:h+m+|m+h*m*|u+h+|u+m+|a+h+|e+r+m*|o+h+|e+h+|huh|mhm|اه+|ا+م+|م+|ه+م+)$/u;

/** Whisper's stock output on silence and noise; always dropped. */
const CREDIT_PATTERNS = [
  /amara\.?org/u,
  /subtitles? (by|created)/u,
  /thanks?( you)? (so much )?for watching/u,
  /please subscribe/u,
  /نانسي قنقر/u,
  /اشتركوا في القناه/u,
  /شكرا للمشاهده/u,
  /ترجمه .* (قنقر|المترجم)/u,
];

/** Real phrases that Whisper also invents on silence; dropped unless confident. */
const SUSPECT_PHRASES = new Set(["you", "thank you", "thanks", "bye", "okay", "so", "شكرا", "شكرا لكم", "شكرا جزيلا"]);

/**
 * True when a transcript is noise rather than speech: empty, only fillers
 * ("Hmm.", "Uh"), subtitle credits, or a stock phrase decoded with low
 * confidence. `avgLogprob` is null when the server gave no segment detail;
 * then stock phrases are dropped only for very short audio.
 */
export function isNoiseTranscript(text: string, avgLogprob: number | null, audioMs: number) {
  const normalized = normalizeForFilter(text);
  if (!normalized) return true;
  if (normalized.split(" ").every((word) => FILLER_WORD.test(word))) return true;
  if (CREDIT_PATTERNS.some((pattern) => pattern.test(normalized))) return true;
  if (SUSPECT_PHRASES.has(normalized)) {
    if (avgLogprob === null) return audioMs < 1_500;
    return avgLogprob < -0.45;
  }
  return false;
}

/** ar or en by which script most letters are in; null with no letters. */
export function languageFromScript(text: string): "ar" | "en" | null {
  let arabic = 0;
  let latin = 0;
  for (const char of text) {
    if (/\p{Script=Arabic}/u.test(char)) arabic += 1;
    else if (/\p{Script=Latin}/u.test(char)) latin += 1;
  }
  if (!arabic && !latin) return null;
  return arabic >= latin ? "ar" : "en";
}
