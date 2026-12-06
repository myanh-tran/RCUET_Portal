const IMAGE_EXT = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp", "svg", "heic", "heif", "tif", "tiff"]);
const VIDEO_EXT = new Set(["mp4", "mov", "webm", "mkv", "avi", "m4v"]);
const AUDIO_EXT = new Set(["mp3", "wav", "m4a", "flac", "ogg", "aac"]);
const ARCHIVE_EXT = new Set(["zip", "rar", "7z", "tar", "gz", "tgz", "bz2", "jar"]);
const CODE_EXT = new Set([
  "c",
  "h",
  "cpp",
  "hpp",
  "cc",
  "js",
  "jsx",
  "ts",
  "tsx",
  "py",
  "java",
  "json",
  "sv",
  "v",
  "vhd",
  "vhdl",
  "conf",
  "xml",
  "css",
  "html",
  "ino",
]);
const TEXT_EXT = new Set(["txt", "log", "md"]);
const JUNK_NAMES = new Set([".ds_store", "desktop.ini", "thumbs.db"]);

export function extensionOf(name) {
  const base = String(name || "").trim().toLowerCase();
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) return "";
  return base.slice(dot + 1);
}

export function isJunkFile(name) {
  return JUNK_NAMES.has(String(name || "").trim().toLowerCase());
}

function meta(id, label, tone) {
  return { id, label, tone };
}

export function describeFile(file) {
  const mime = String(file?.mimeType || "").toLowerCase();
  const ext = extensionOf(file?.name);

  if (mime.includes("pdf") || ext === "pdf") return meta("pdf", "PDF", "red");
  if (
    mime.includes("spreadsheet") ||
    mime.includes("excel") ||
    mime.includes("ms-excel") ||
    ["xls", "xlsx", "csv", "ods"].includes(ext)
  ) {
    return meta("sheet", mime.includes("google-apps.spreadsheet") ? "Sheet" : "Excel", "green");
  }
  if (
    mime.includes("presentation") ||
    mime.includes("powerpoint") ||
    ["ppt", "pptx", "pps", "ppsx", "odp"].includes(ext)
  ) {
    return meta("slide", "Slide", "orange");
  }
  if (
    mime.includes("wordprocessing") ||
    mime.includes("msword") ||
    mime === "application/vnd.google-apps.document" ||
    (mime.includes("word") && !mime.includes("password")) ||
    ["doc", "docx", "odt"].includes(ext)
  ) {
    return meta("word", mime.includes("google-apps.document") ? "Docs" : "Word", "blue");
  }
  if (mime.startsWith("image/") || IMAGE_EXT.has(ext)) return meta("image", "Ảnh", "purple");
  if (mime.startsWith("video/") || VIDEO_EXT.has(ext)) return meta("video", "Video", "purple");
  if (mime.startsWith("audio/") || AUDIO_EXT.has(ext)) return meta("audio", "Audio", "purple");
  if (
    mime.includes("zip") ||
    mime.includes("rar") ||
    mime.includes("compressed") ||
    mime.includes("java-archive") ||
    ARCHIVE_EXT.has(ext)
  ) {
    return meta("archive", "ZIP", "yellow");
  }
  if (CODE_EXT.has(ext)) return meta("code", "Mã", "slate");
  if (mime.startsWith("text/") || TEXT_EXT.has(ext)) return meta("text", "Văn bản", "slate");
  return meta("other", "Tệp", "slate");
}
