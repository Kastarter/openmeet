/**
 * Display locales for date/time formatting.
 *
 * Region-specific tags can inherit a non-Gregorian default calendar from CLDR
 * (for example `ar-SA` defaults to `islamic-umalqura`), and browsers with full
 * calendar data render those as Hijri dates while Node's ICU build may not.
 * Every user-facing timestamp goes through these tags, which pin the Gregorian
 * calendar explicitly. The numbering system is left alone so Arabic keeps its
 * Arabic-Indic digits.
 */
export const EN_DISPLAY_LOCALE = "en-US-u-ca-gregory";
export const AR_DISPLAY_LOCALE = "ar-u-ca-gregory";

/** Time zone used when a user has not stored a valid one. */
export const DEFAULT_DISPLAY_TIME_ZONE = "UTC";

export function displayLocale(isArabic: boolean) {
  return isArabic ? AR_DISPLAY_LOCALE : EN_DISPLAY_LOCALE;
}

/** Returns the stored IANA time zone if the runtime accepts it, otherwise UTC. */
export function resolveDisplayTimeZone(value: string | null | undefined) {
  if (!value) return DEFAULT_DISPLAY_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format(0);
    return value;
  } catch {
    return DEFAULT_DISPLAY_TIME_ZONE;
  }
}
