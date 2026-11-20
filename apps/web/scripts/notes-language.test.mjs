import assert from "node:assert/strict";
import test from "node:test";
import { resolveAiNotesLanguage } from "../lib/ai/notes-language.ts";

const EMPTY_NOTES = {
  actionItems: [],
  contentMd: "",
  language: null,
  summaryMd: "",
};

test("empty notes use the organizer preference", () => {
  assert.equal(resolveAiNotesLanguage(null, "ar"), "ar");
  assert.equal(resolveAiNotesLanguage(EMPTY_NOTES, "en"), "en");
});

test("legacy English defaults are conservatively corrected for Arabic content", () => {
  assert.equal(
    resolveAiNotesLanguage(
      {
        actionItems: [{ item: "إرسال الملخص إلى الفريق" }],
        contentMd: "# ملخص الاجتماع\nناقش الفريق خطة الإطلاق القادمة.",
        language: "en",
        summaryMd: "تم الاتفاق على الخطوات التالية.",
      },
      "en",
    ),
    "ar",
  );
});

test("nullable legacy language is inferred or remains explicitly unknown", () => {
  assert.equal(
    resolveAiNotesLanguage(
      { ...EMPTY_NOTES, contentMd: "# Project notes", language: null },
      "ar",
    ),
    "en",
  );
  assert.equal(
    resolveAiNotesLanguage(
      { ...EMPTY_NOTES, contentMd: "1234 -- ✓", language: null },
      "en",
    ),
    "und",
  );
});
