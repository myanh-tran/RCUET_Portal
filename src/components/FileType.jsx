import { File, FileArchive, FileCode, FileText, Image, Music, Presentation, Table2, Video } from "lucide-react";
import { describeFile } from "../lib/files.js";

const ICONS = {
  pdf: FileText,
  word: FileText,
  slide: Presentation,
  sheet: Table2,
  image: Image,
  video: Video,
  audio: Music,
  archive: FileArchive,
  code: FileCode,
  text: FileText,
  other: File,
};

const BADGE = {
  red: "bg-red-50 text-red-700 ring-red-600/15 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/25",
  blue: "bg-blue-50 text-blue-700 ring-blue-600/15 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/25",
  orange: "bg-orange-50 text-orange-700 ring-orange-600/15 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/25",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/25",
  purple: "bg-violet-50 text-violet-700 ring-violet-600/15 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/25",
  yellow: "bg-yellow-100 text-yellow-900 ring-yellow-500/30 dark:bg-yellow-400/15 dark:text-yellow-200 dark:ring-yellow-300/25",
  slate: "bg-slate-100 text-slate-600 ring-slate-500/15 dark:bg-white/10 dark:text-slate-300 dark:ring-white/10",
};

const TILE = {
  red: "bg-red-50 text-red-700 ring-red-600/10 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/20",
  blue: "bg-blue-50 text-blue-700 ring-blue-600/10 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20",
  orange: "bg-orange-50 text-orange-700 ring-orange-600/10 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/20",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  purple: "bg-violet-50 text-violet-700 ring-violet-600/10 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/20",
  yellow: "bg-yellow-100 text-yellow-900 ring-yellow-500/20 dark:bg-yellow-400/15 dark:text-yellow-200 dark:ring-yellow-300/20",
  slate: "bg-slate-100 text-slate-600 ring-slate-500/10 dark:bg-white/10 dark:text-slate-300 dark:ring-white/10",
};

export function FileBadge({ file }) {
  const kind = describeFile(file);
  return (
    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${BADGE[kind.tone]}`}>
      {kind.label}
    </span>
  );
}

export function FileTypeTile({ file, className = "h-10 w-10" }) {
  const kind = describeFile(file);
  const Icon = ICONS[kind.id] || File;
  return (
    <span className={`flex ${className} shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${TILE[kind.tone]}`}>
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}
