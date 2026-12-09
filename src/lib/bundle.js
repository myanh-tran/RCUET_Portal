function safeName(name, used) {
  const base = String(name || "tai-lieu").replace(/[\\/:*?"<>|]+/g, " ").trim() || "tai-lieu";
  const count = used.get(base) || 0;
  used.set(base, count + 1);
  if (count === 0) return base;
  const dot = base.lastIndexOf(".");
  if (dot > 0) return `${base.slice(0, dot)} (${count})${base.slice(dot)}`;
  return `${base} (${count})`;
}

export async function collectZip(files, onProgress) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Map();
  const failed = [];
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    try {
      const response = await fetch(file.downloadUrl);
      if (!response.ok) throw new Error("status");
      zip.file(safeName(file.name, used), await response.blob());
    } catch {
      failed.push(file);
    }
    onProgress?.(index + 1, files.length);
  }
  if (failed.length === files.length) return { blob: null, failed };
  return { blob: await zip.generateAsync({ type: "blob" }), failed };
}

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSequentially(files) {
  files.forEach((file, index) => {
    window.setTimeout(() => {
      const link = document.createElement("a");
      link.href = file.downloadUrl;
      link.target = "_blank";
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
    }, index * 400);
  });
}
