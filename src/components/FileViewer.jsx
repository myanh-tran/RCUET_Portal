import { useEffect, useState } from "react";
import { FileArchive, Loader2 } from "lucide-react";
import { buildViewer } from "../lib/viewer.js";

function LoadingCover({ visible }) {
  if (!visible) return null;
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-[#f6f6f7] dark:bg-[#141416]">
      <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-300">
        <Loader2 className="h-8 w-8 animate-spin text-accent-700 dark:text-accent-300" />
        <p className="text-sm">Đang mở tài liệu…</p>
      </div>
    </div>
  );
}

function FrameStage({ title, src, loaded, onLoad }) {
  return (
    <>
      <LoadingCover visible={!loaded} />
      <iframe
        title={title}
        src={src}
        className={`h-full w-full ${loaded ? "opacity-100" : "opacity-0"}`}
        allow="autoplay; fullscreen"
        onLoad={onLoad}
      />
    </>
  );
}

export function FileViewer({ file }) {
  const viewer = buildViewer(file);
  const [channel, setChannel] = useState("primary");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setChannel("primary");
    setLoaded(false);
  }, [file.id, viewer.mode, viewer.src]);

  const title = `Xem ${file.name}`;

  if (viewer.mode === "unavailable") {
    return (
      <div className="grid h-full place-items-center px-6 text-center">
        <div className="max-w-md">
          <FileArchive className="mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold">Không xem trực tiếp được</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Định dạng này không mở trong trình duyệt. Dùng Tải xuống hoặc Mở trong Drive ở thanh phía trên.
          </p>
        </div>
      </div>
    );
  }

  if (channel === "frame" || viewer.mode === "frame") {
    const src = channel === "frame" ? viewer.frameSrc || viewer.src : viewer.src;
    return (
      <div className="relative h-full min-h-0 bg-slate-100 dark:bg-black">
        <FrameStage title={title} src={src} loaded={loaded} onLoad={() => setLoaded(true)} />
      </div>
    );
  }

  if (viewer.mode === "image") {
    const src = channel === "fallback" ? viewer.fallbackSrc : viewer.src;
    return (
      <div className="relative grid h-full min-h-0 place-items-center overflow-auto bg-slate-950">
        <LoadingCover visible={!loaded} />
        <img
          key={src}
          src={src}
          alt={file.name}
          className={`max-h-full max-w-full object-contain ${loaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(false);
            setChannel((current) => (current === "primary" ? "fallback" : "frame"));
          }}
        />
      </div>
    );
  }

  if (viewer.mode === "video" || viewer.mode === "audio") {
    const Media = viewer.mode === "video" ? "video" : "audio";
    return (
      <div className="relative grid h-full min-h-0 place-items-center bg-black px-4">
        <LoadingCover visible={!loaded} />
        <Media
          key={viewer.src}
          src={viewer.src}
          controls
          playsInline
          className={viewer.mode === "video" ? "max-h-full max-w-full" : "w-full max-w-xl"}
          onLoadedData={() => setLoaded(true)}
          onError={() => {
            setLoaded(false);
            setChannel("frame");
          }}
        />
      </div>
    );
  }

  return null;
}
