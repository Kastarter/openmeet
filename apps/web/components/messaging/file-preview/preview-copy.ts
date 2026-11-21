export interface PreviewCopy {
  close: string;
  download: string;
  loadingPreview: string;
  next: string;
  noPreview: string;
  noPreviewDetail: string;
  of: string;
  open: string;
  previewFailed: string;
  previewFailedDetail: string;
  previous: string;
  rowsCapped: string;
  truncated: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
}

export const PREVIEW_COPY_EN: PreviewCopy = {
  close: "Close preview",
  download: "Download",
  loadingPreview: "Loading preview",
  next: "Next file",
  noPreview: "Preview not available",
  noPreviewDetail: "This file type cannot be shown here. Download it to open it on your device.",
  of: "of",
  open: "Open preview",
  previewFailed: "Preview not available",
  previewFailedDetail: "The file could not be shown here. You can still download it.",
  previous: "Previous file",
  rowsCapped: "Showing the first {rows} rows. Download the file to see all of it.",
  truncated: "Showing the first part of this file. Download it to see the rest.",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  zoomReset: "Fit to screen",
};

export const PREVIEW_COPY_AR: PreviewCopy = {
  close: "إغلاق المعاينة",
  download: "تنزيل",
  loadingPreview: "جارٍ تحميل المعاينة",
  next: "الملف التالي",
  noPreview: "المعاينة غير متاحة",
  noPreviewDetail: "لا يمكن عرض هذا النوع من الملفات هنا. نزّله لفتحه على جهازك.",
  of: "من",
  open: "فتح المعاينة",
  previewFailed: "المعاينة غير متاحة",
  previewFailedDetail: "تعذر عرض الملف هنا. لا يزال بإمكانك تنزيله.",
  previous: "الملف السابق",
  rowsCapped: "يتم عرض أول {rows} صف. نزّل الملف لرؤيته كاملًا.",
  truncated: "يتم عرض الجزء الأول من الملف. نزّله لرؤية الباقي.",
  zoomIn: "تكبير",
  zoomOut: "تصغير",
  zoomReset: "ملاءمة الشاشة",
};
