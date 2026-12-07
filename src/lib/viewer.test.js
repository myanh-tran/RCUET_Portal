import assert from "node:assert/strict";
import test from "node:test";
import { buildViewer } from "./viewer.js";

const id = "1aJcH6R-Mjphq65atGP6bm0YVQMQ9jXWa";

test("pdf uses the full Drive preview url", () => {
  const viewer = buildViewer({ id, name: "4g.pdf", mimeType: "application/pdf" });
  assert.equal(viewer.mode, "frame");
  assert.equal(viewer.src, `https://drive.google.com/file/d/${id}/preview`);
});

test("google editors use their own preview documents", () => {
  assert.equal(
    buildViewer({ id, name: "Bai", mimeType: "application/vnd.google-apps.document" }).src,
    `https://docs.google.com/document/d/${id}/preview`,
  );
  assert.equal(
    buildViewer({ id, name: "Bang", mimeType: "application/vnd.google-apps.spreadsheet" }).src,
    `https://docs.google.com/spreadsheets/d/${id}/preview`,
  );
  assert.equal(
    buildViewer({ id, name: "C1", mimeType: "application/vnd.google-apps.presentation" }).src,
    `https://docs.google.com/presentation/d/${id}/preview`,
  );
});

test("images, video, and office files pick a direct viewer", () => {
  const image = buildViewer({ id, name: "so-do.jpg", mimeType: "image/jpeg" });
  assert.equal(image.mode, "image");
  assert.equal(image.src, `https://lh3.googleusercontent.com/d/${id}`);
  assert.equal(image.fallbackSrc, `https://drive.google.com/uc?export=view&id=${id}`);
  assert.equal(image.frameSrc, `https://drive.google.com/file/d/${id}/preview`);

  const video = buildViewer({ id, name: "lab.mp4", mimeType: "video/mp4" });
  assert.equal(video.mode, "video");
  assert.match(video.src, /export=download/);
  assert.equal(video.frameSrc, `https://drive.google.com/file/d/${id}/preview`);

  const slides = buildViewer({
    id,
    name: "bai.pptx",
    mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  });
  assert.equal(slides.mode, "frame");
  assert.equal(slides.src, `https://drive.google.com/file/d/${id}/preview`);

  const sheet = buildViewer({
    id,
    name: "diem.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  assert.equal(sheet.mode, "frame");
  assert.equal(sheet.kind.id, "sheet");
});

test("archives cannot be embedded", () => {
  const zip = buildViewer({ id, name: "lab.zip", mimeType: "application/zip" });
  assert.equal(zip.mode, "unavailable");
  assert.equal(zip.src, "");
});
