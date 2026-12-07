import { describeFile } from "./files.js";
import { previewUrl } from "./urls.js";

function encodedId(id) {
  return encodeURIComponent(String(id || ""));
}

export function googleEditorPreviewUrl(mimeType, id) {
  const mime = String(mimeType || "").toLowerCase();
  const encoded = encodedId(id);
  if (!encoded) return "";
  if (mime.includes("google-apps.document")) {
    return `https://docs.google.com/document/d/${encoded}/preview`;
  }
  if (mime.includes("google-apps.spreadsheet")) {
    return `https://docs.google.com/spreadsheets/d/${encoded}/preview`;
  }
  if (mime.includes("google-apps.presentation")) {
    return `https://docs.google.com/presentation/d/${encoded}/preview`;
  }
  return "";
}

export function drivePreviewUrl(id) {
  return id ? previewUrl(id) : "";
}

export function driveImageUrl(id) {
  return `https://lh3.googleusercontent.com/d/${encodedId(id)}`;
}

export function driveContentUrl(id) {
  return `https://drive.google.com/uc?export=view&id=${encodedId(id)}`;
}

export function driveStreamUrl(id) {
  return `https://drive.google.com/uc?export=download&id=${encodedId(id)}`;
}

export function buildViewer(file) {
  const kind = describeFile(file);
  const id = typeof file?.id === "string" ? file.id : "";
  const editorUrl = googleEditorPreviewUrl(file?.mimeType, id);

  if (editorUrl) {
    return { mode: "frame", src: editorUrl, kind };
  }

  if (!id) {
    const src = typeof file?.previewUrl === "string" ? file.previewUrl : "";
    return { mode: src ? "frame" : "unavailable", src, kind };
  }

  if (kind.id === "pdf" || kind.id === "word" || kind.id === "slide" || kind.id === "sheet" || kind.id === "text" || kind.id === "code") {
    return { mode: "frame", src: drivePreviewUrl(id), kind };
  }

  if (kind.id === "image") {
    return {
      mode: "image",
      src: driveImageUrl(id),
      fallbackSrc: driveContentUrl(id),
      frameSrc: drivePreviewUrl(id),
      kind,
    };
  }

  if (kind.id === "video") {
    return {
      mode: "video",
      src: driveStreamUrl(id),
      frameSrc: drivePreviewUrl(id),
      kind,
    };
  }

  if (kind.id === "audio") {
    return {
      mode: "audio",
      src: driveStreamUrl(id),
      frameSrc: drivePreviewUrl(id),
      kind,
    };
  }

  if (kind.id === "archive") {
    return { mode: "unavailable", src: "", kind };
  }

  return { mode: "frame", src: drivePreviewUrl(id), kind };
}
