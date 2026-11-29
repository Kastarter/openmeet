/**
 * Time zones for the picker. Hermes may lack `Intl.supportedValuesOf`, so a
 * list of common IANA zones is the fallback; the server validates either way.
 */
const COMMON_ZONES = [
  "Pacific/Honolulu", "America/Anchorage", "America/Los_Angeles", "America/Vancouver", "America/Phoenix", "America/Denver",
  "America/Chicago", "America/Mexico_City", "America/New_York", "America/Toronto", "America/Bogota", "America/Lima",
  "America/Caracas", "America/Halifax", "America/Santiago", "America/Sao_Paulo", "America/Argentina/Buenos_Aires",
  "Atlantic/Azores", "Atlantic/Reykjavik", "Europe/London", "Europe/Dublin", "Europe/Lisbon", "Africa/Casablanca",
  "Africa/Lagos", "Europe/Paris", "Europe/Berlin", "Europe/Madrid", "Europe/Rome", "Europe/Amsterdam", "Europe/Brussels",
  "Europe/Zurich", "Europe/Stockholm", "Europe/Oslo", "Europe/Copenhagen", "Europe/Warsaw", "Europe/Prague", "Europe/Vienna",
  "Europe/Athens", "Europe/Helsinki", "Europe/Kyiv", "Europe/Bucharest", "Europe/Istanbul", "Africa/Cairo",
  "Africa/Johannesburg", "Africa/Nairobi", "Asia/Jerusalem", "Asia/Amman", "Asia/Beirut", "Asia/Baghdad", "Asia/Riyadh",
  "Asia/Kuwait", "Asia/Qatar", "Asia/Bahrain", "Europe/Moscow", "Asia/Tehran", "Asia/Dubai", "Asia/Muscat", "Asia/Baku",
  "Asia/Kabul", "Asia/Karachi", "Asia/Tashkent", "Asia/Kolkata", "Asia/Colombo", "Asia/Kathmandu", "Asia/Dhaka",
  "Asia/Almaty", "Asia/Yangon", "Asia/Bangkok", "Asia/Jakarta", "Asia/Ho_Chi_Minh", "Asia/Shanghai", "Asia/Hong_Kong",
  "Asia/Taipei", "Asia/Singapore", "Asia/Kuala_Lumpur", "Asia/Manila", "Australia/Perth", "Asia/Seoul", "Asia/Tokyo",
  "Australia/Adelaide", "Australia/Darwin", "Australia/Brisbane", "Australia/Sydney", "Australia/Melbourne",
  "Pacific/Guam", "Pacific/Noumea", "Pacific/Auckland", "Pacific/Fiji", "UTC",
];

export function availableTimeZones(): string[] {
  const intl = Intl as unknown as { supportedValuesOf?: (key: string) => string[] };
  try {
    const zones = intl.supportedValuesOf?.("timeZone");
    if (zones && zones.length > 50) return zones.includes("UTC") ? zones : [...zones, "UTC"];
  } catch {
    // fall through
  }
  return COMMON_ZONES;
}

export function deviceTimeZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

/** "Riyadh" from "Asia/Riyadh", "Buenos Aires" from "America/Argentina/Buenos_Aires". */
export function timeZoneCity(zone: string) {
  return (zone.split("/").pop() ?? zone).replace(/_/g, " ");
}

/** Minutes ahead of UTC in `zone` at `at`, from the wall-clock fields; null when the engine can't tell. */
function offsetMinutes(zone: string, at: Date): number | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      hour: "numeric",
      hourCycle: "h23",
      minute: "numeric",
      month: "numeric",
      timeZone: zone,
      year: "numeric",
    }).formatToParts(at);
    const get = (type: string) => Number(parts.find((entry) => entry.type === type)?.value);
    const wall = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
    if (!Number.isFinite(wall)) return null;
    return Math.round((wall - Math.floor(at.getTime() / 60_000) * 60_000) / 60_000);
  } catch {
    return null;
  }
}

let zonesSupported: boolean | null = null;

/** "GMT+3", "GMT-4:30", "GMT"; "" when the JS engine ignores time zones. */
export function timeZoneOffset(zone: string, at = new Date()) {
  // Some engines format every zone as UTC; then showing "GMT" everywhere would be wrong.
  zonesSupported ??= offsetMinutes("Asia/Tokyo", at) === 540;
  if (!zonesSupported) return "";
  const minutes = offsetMinutes(zone, at);
  if (minutes === null) return "";
  if (minutes === 0) return "GMT";
  const sign = minutes > 0 ? "+" : "-";
  const hours = Math.floor(Math.abs(minutes) / 60);
  const rest = Math.abs(minutes) % 60;
  return `GMT${sign}${hours}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
}

export function searchTimeZones(zones: string[], query: string) {
  const needle = query.trim().toLowerCase().replace(/\s+/g, "_");
  if (!needle) return zones;
  return zones.filter((zone) => zone.toLowerCase().includes(needle));
}
