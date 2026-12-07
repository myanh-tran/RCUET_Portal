import { useEffect, useState } from "react";
import { FileArchive, Loader2 } from "lucide-react";
import { canPreviewWithDriveToken, fetchAuthorizedDriveFile } from "../lib/driveAccess.js";
import { DRIVE_ACCESS_NOTE } from "../lib/firebaseConfig.js";
import { describeFile } from "../lib/files.js";
import { buildViewer } from "../lib/viewer.js";

function LoadingCover({ visible }) {
  if (!visible) return null;
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-surface-page">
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

function useAuthorizedPreview(file, accessToken) {
  const [state, setState] = useState({ status: "idle", url: "", text: "", code: "" });

  useEffect(() => {
    const kind = describeFile(file);
    if (!accessToken || !file?.id || !canPreviewWithDriveToken(kind, file.mimeType) || (file.size && file.size > 80 * 1024 * 1024)) {
      setState({ status: "idle", url: "", text: "", code: "" });
      return undefined;
    }
    let cancelled = false;
    let objectUrl = "";
    setState({ status: "loading", url: "", text: "", code: "" });
    fetchAuthorizedDriveFile(file.id, file.mimeType, accessToken)
      .then(async (blob) => {
        if (cancelled) return;
        if (kind.id === "text" || kind.id === "code") {
          setState({ status: "text", url: "", text: await blob.text(), code: "" });
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setState({ status: "url", url: objectUrl, text: "", code: "" });
      })
      .catch((error) => {
        if (!cancelled) setState({ status: "error", url: "", text: "", code: error?.code || "failed" });
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [accessToken, file.id, file.mimeType, file.size]);

  return state;
}

export function FileViewer({ file, accessToken = "" }) {
  const viewer = buildViewer(file);
  const authorized = useAuthorizedPreview(file, accessToken);
  const [channel, setChannel] = useState("primary");
  const [loaded, setLoaded] = useState(false);
  const kind = describeFile(file);

  useEffect(() => {
    setChannel("primary");
    setLoaded(false);
  }, [file.id, viewer.mode, viewer.src]);

  const title = `Xem ${file.name}`;

  if (authorized.status === "loading") {
    return (
      <div className="relative h-full">
        <LoadingCover visible />
      </div>
    );
  }

  if (authorized.status === "text") {
    return <pre className="h-full overflow-auto whitespace-pre-wrap p-4 text-sm">{authorized.text}</pre>;
  }

  if (authorized.status === "url" && (kind.id === "image")) {
    return (
      <div className="grid h-full place-items-center overflow-auto bg-slate-950">
        <img src={authorized.url} alt={file.name} className="max-h-full max-w-full object-contain" />
      </div>
    );
  }

  if (authorized.status === "url" && (kind.id === "video" || kind.id === "audio")) {
    const Media = kind.id === "video" ? "video" : "audio";
    return (
      <div className="grid h-full place-items-center bg-black px-4">
        <Media src={authorized.url} controls playsInline className={kind.id === "video" ? "max-h-full max-w-full" : "w-full max-w-xl"} />
      </div>
    );
  }

  if (authorized.status === "url") {
    return <iframe title={title} src={authorized.url} className="h-full w-full" />;
  }

  return (
    <div className="relative h-full min-h-0">
      {authorized.status === "error" && (
        <p className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
          {authorized.code === "forbidden"
            ? "Tài khoản này chưa được chia sẻ file. "
            : "Không mở được bản trong Drive. "}
          {DRIVE_ACCESS_NOTE}
        </p>
      )}
      <PublicStage
        file={file}
        viewer={viewer}
        channel={channel}
        loaded={loaded}
        title={title}
        onLoad={() => setLoaded(true)}
        onImageError={() => {
          setLoaded(false);
          setChannel((current) => (current === "primary" ? "fallback" : "frame"));
        }}
        onMediaError={() => {
          setLoaded(false);
          setChannel("frame");
        }}
      />
    </div>
  );
}

function PublicStage({ file, viewer, channel, loaded, title, onLoad, onImageError, onMediaError }) {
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
        <FrameStage title={title} src={src} loaded={loaded} onLoad={onLoad} />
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
          onLoad={onLoad}
          onError={onImageError}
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
          onLoadedData={onLoad}
          onError={onMediaError}
        />
      </div>
    );
  }

  return null;
}
