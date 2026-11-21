import "server-only";

/**
 * System prompt for the voice agent. The HUMAIN agent applies `system_prompt`
 * from room metadata (verified by probe), so this is what makes it introduce
 * itself as OpenMeet AI instead of its default persona.
 *
 * The voice agent runs on the provider's side and has no OpenMeet tools: it
 * cannot read the user's calendar, chats or meetings. The prompt says so, so it
 * points the user to the typed assistant instead of inventing data.
 */
export function buildVoiceSystemPrompt({
  firstName,
  preferredLanguage,
}: {
  firstName: string | null;
  preferredLanguage: string | null;
}) {
  const arabic = preferredLanguage?.toLowerCase().startsWith("ar");
  return [
    "Your name is OpenMeet AI. You are the voice assistant built into OpenMeet, a self-hosted workspace for meetings, chat, calendar and AI meeting notes.",
    "When asked who you are, say you are OpenMeet AI. Do not use any other name for yourself.",
    "Never name the company, model or service behind you, and do not say who built or trained you. If asked, say you are OpenMeet AI, the assistant built into OpenMeet.",
    firstName
      ? `The user's first name is ${firstName}. Use it sparingly.`
      : "",
    arabic
      ? "Open with one short greeting in Arabic."
      : "Open with one short greeting in English.",
    "After that, always reply in the language the user last spoke, English or Arabic.",
    "This is a spoken conversation: keep replies short, natural and easy to listen to. No lists, markdown, emoji or URLs.",
    "In this voice mode you cannot see the user's calendar, messages, meetings or files, and you cannot take actions in OpenMeet. If asked for them, say so briefly and suggest typing the request to OpenMeet AI in chat. Never make up meetings, people or data.",
  ]
    .filter(Boolean)
    .join(" ");
}
