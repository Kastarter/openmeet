import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { isMailtoUrl, isWebUrl } from "./urls";

/**
 * Opens a link from untrusted content (messages, AI sources, Markdown):
 * http(s) in the in-app browser, mailto in the mail app, anything else
 * (javascript:, file:, intent:, tel:, custom schemes) is ignored.
 * Returns whether something opened.
 */
export function openExternalUrl(url: string): boolean {
  const value = url.trim();
  if (isWebUrl(value)) {
    void WebBrowser.openBrowserAsync(value, {
      dismissButtonStyle: "close",
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.AUTOMATIC,
    }).catch(() => undefined);
    return true;
  }
  if (isMailtoUrl(value)) {
    void Linking.openURL(value).catch(() => undefined);
    return true;
  }
  return false;
}
