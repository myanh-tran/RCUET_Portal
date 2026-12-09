import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { indexCatalog, normalizeCatalog, searchCatalog } from "./catalog.js";
import { describeFile } from "./files.js";
import { formatBytes } from "./format.js";
import { foldVi, searchKey } from "./text.js";
import { trustedGoogleUrl } from "./urls.js";

const sample = {
  updatedAt: "2026-12-06T17:55:54.497Z",
  data: {
    id: "root",
    name: "TÀI LIỆU CLUB",
    folders: [
      {
        id: "y3",
        name: "Năm 3",
        folders: [
          {
            id: "wifi",
            name: "\tMạng Không Dây",
            folders: [],
            files: [
              {
                id: "f1",
                name: "Slide bài giảng.pdf",
                mimeType: "application/pdf",
                size: 2048,
                url: "https://drive.google.com/file/d/f1/view",
              },
              { id: "junk", name: ".DS_Store", mimeType: "application/octet-stream" },
              {
                id: "f2",
                name: "Đề thi cuối kỳ.docx",
                mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                size: "512",
              },
            ],
          },
        ],
        files: [],
      },
    ],
    files: [
      { id: "desk", name: "desktop.ini", mimeType: "application/octet-stream" },
      { id: "thumb", name: "Thumbs.db", mimeType: "application/octet-stream" },
    ],
  },
};

test("folds Vietnamese text with and without diacritics", () => {
  assert.equal(foldVi("Mạng Không Dây"), "mang khong day");
  assert.equal(searchKey("Đề thi"), searchKey("de thi"));
  assert.equal(searchKey("MẠNG không dây"), "mang khong day");
});

test("normalizes the live API wrapper and the documented tree", () => {
  const catalog = normalizeCatalog(sample);
  assert.equal(catalog.sourceUpdatedAt, sample.updatedAt);
  assert.equal(catalog.tree.files.length, 0);
  assert.equal(catalog.tree.folders[0].folders[0].name, "Mạng Không Dây");
  assert.deepEqual(
    catalog.tree.folders[0].folders[0].files.map((file) => file.id),
    ["f1", "f2"],
  );
  assert.equal(catalog.tree.folders[0].folders[0].files[0].viewUrl, "https://drive.google.com/file/d/f1/view");
  assert.equal(catalog.tree.folders[0].folders[0].files[0].previewUrl, "https://drive.google.com/file/d/f1/preview");
  assert.equal(
    catalog.tree.folders[0].folders[0].files[0].downloadUrl,
    "https://drive.google.com/uc?export=download&id=f1",
  );
  assert.equal(catalog.tree.folders[0].folders[0].files[1].size, 512);
  assert.equal(catalog.tree.folders[0].folders[0].files[0].modifiedTime, null);

  const direct = normalizeCatalog(sample.data);
  assert.equal(direct.tree.id, "root");
  assert.equal(direct.sourceUpdatedAt, null);
});

test("searches names and folder paths without requiring diacritics", () => {
  const catalog = normalizeCatalog(sample);
  const index = indexCatalog(catalog.tree);

  const bySubject = searchCatalog(index, "mang khong day");
  assert.ok(bySubject.folders.some((folder) => folder.id === "wifi"));
  assert.ok(bySubject.files.some((file) => file.id === "f1"));

  const compact = searchCatalog(index, "mangkhongday");
  assert.ok(compact.folders.some((folder) => folder.id === "wifi"));

  const byExam = searchCatalog(index, "DE THI");
  assert.deepEqual(
    byExam.files.map((file) => file.id),
    ["f2"],
  );

  const byYear = searchCatalog(index, "nam 3");
  assert.ok(byYear.folders.some((folder) => folder.id === "y3"));
  assert.ok(byYear.files.some((file) => file.id === "f1"));
  assert.equal(byYear.folders.some((folder) => folder.id === "wifi"), false);

  const club = searchCatalog(index, "club");
  assert.equal(club.files.length, 0);
  assert.equal(club.folders.length, 0);

  assert.equal(index.summaryById.get("y3").files, 2);
  assert.equal(index.summaryById.get("y3").folders, 1);
  assert.equal(index.summaryById.get("wifi").files, 2);
});

test("classifies office mime types that also contain the word document", () => {
  assert.equal(
    describeFile({
      name: "bai.pptx",
      mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    }).id,
    "slide",
  );
  assert.equal(
    describeFile({
      name: "diem.xlsx",
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }).id,
    "sheet",
  );
  assert.equal(
    describeFile({
      name: "a.docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }).id,
    "word",
  );
  assert.equal(describeFile({ name: "lab.zip", mimeType: "application/octet-stream" }).id, "archive");
  assert.equal(describeFile({ name: "alu.sv", mimeType: "application/octet-stream" }).tone, "slate");
  assert.equal(describeFile({ name: "clip.mp4", mimeType: "video/mp4" }).tone, "purple");
  assert.equal(describeFile({ name: "note.pdf", mimeType: "application/pdf" }).tone, "red");
});

test("rejects untrusted preview targets and formats sizes", () => {
  assert.equal(trustedGoogleUrl("javascript:alert(1)", "fallback"), "fallback");
  assert.equal(trustedGoogleUrl("https://evil.example/file", "fallback"), "fallback");
  assert.equal(
    trustedGoogleUrl("https://drive.google.com/file/d/abc/preview", "fallback"),
    "https://drive.google.com/file/d/abc/preview",
  );
  assert.equal(formatBytes(2048), "2.0 KB");
  assert.equal(formatBytes(3674189).endsWith("MB"), true);
});

test("catalog request stays a header-less GET", () => {
  const source = readFileSync(new URL("./api.js", import.meta.url), "utf8");
  assert.match(source, /fetch\(SCRIPT_URL\)/);
  assert.doesNotMatch(source, /Content-Type/);
  assert.doesNotMatch(source, /headers\s*:/);
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.match(html, /rcuet-theme/);
});
