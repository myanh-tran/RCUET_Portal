import { useEffect, useId, useState } from "react";
import { FilePlus2, X } from "lucide-react";
import { SCRIPT_URL } from "../lib/config.js";

const CATEGORIES = ["Giáo trình / Slide", "Đề thi & Đáp án", "Bài tập lớn / Code", "Tài liệu tham khảo"];

function isHttpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

export function ContributeDialog({ folderPath = "", user, onClose }) {
  const titleId = useId();
  const [mode, setMode] = useState("submit");
  const [subject, setSubject] = useState(folderPath);
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const userName = user?.name || user?.displayName || "";
  const userEmail = user?.email || "";

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (event) => {
    event.preventDefault();
    if (mode === "submit") {
      if (!title.trim()) {
        setError("Nhập tên tài liệu.");
        return;
      }
      if (!isHttpsUrl(link.trim())) {
        setError("Link phải bắt đầu bằng https://");
        return;
      }
    } else if (!note.trim()) {
      setError("Nhập nội dung cần bổ sung.");
      return;
    }
    setError("");
    setSending(true);
    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify({
          action: "contribute",
          type: mode,
          folderPath: subject.trim(),
          title: title.trim(),
          url: link.trim(),
          category: mode === "submit" ? category : "",
          note: note.trim(),
          userEmail,
          userName,
          createdAt: new Date().toISOString(),
        }),
      });
      setDone(true);
    } catch {
      setError("Không gửi được. Hãy thử lại.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="motion-fade fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="motion-pop-sheet panel panel-strong max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-xl border border-surface-line bg-surface-card p-5 shadow-pop"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">Đóng góp học liệu</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Gửi tài liệu mới hoặc báo thiếu môn học cho Ban Học thuật RCUET</p>
          </div>
          <button type="button" className="btn h-9 w-9 px-0" onClick={onClose} aria-label="Đóng">
            <X className="h-4 w-4" />
          </button>
        </div>

        {done ? (
          <p className="mt-6 rounded-xl border border-surface-line bg-accent-50 px-4 py-5 text-sm leading-6 text-slate-700 dark:bg-accent-500/10 dark:text-slate-100">
            Cảm ơn bạn! Đóng góp đã được ghi nhận vào hàng chờ duyệt của CLB.
          </p>
        ) : (
          <form className="mt-5 space-y-4" onSubmit={submit}>
            <div className="flex rounded-lg border border-surface-line bg-surface-page p-1" role="tablist" aria-label="Loại đóng góp">
              {[
                ["submit", "Gửi tài liệu"],
                ["request", "Báo thiếu tài liệu"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  className={`h-9 flex-1 rounded-lg text-sm font-semibold ${
                    mode === id ? "bg-surface-card text-slate-900 shadow-xs dark:bg-white/10 dark:text-white" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                  onClick={() => {
                    setMode(id);
                    setError("");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {mode === "submit" ? (
              <>
                <label className="block text-sm">
                  <span className="font-medium">Thư mục / Môn học</span>
                  <input value={subject} onChange={(event) => setSubject(event.target.value)} className="mt-1 h-10 w-full rounded-xl border border-surface-line bg-surface-card px-3" />
                </label>
                <label className="block text-sm">
                  <span className="font-medium">Tên tài liệu</span>
                  <input
                    required
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Đề thi cuối kỳ 2025 - Có đáp án"
                    className="mt-1 h-10 w-full rounded-xl border border-surface-line bg-surface-card px-3"
                  />
                </label>
                <label className="block text-sm">
                  <span className="font-medium">Link Google Drive / Tài liệu</span>
                  <input
                    required
                    type="url"
                    value={link}
                    onChange={(event) => setLink(event.target.value)}
                    placeholder="https://"
                    className="mt-1 h-10 w-full rounded-xl border border-surface-line bg-surface-card px-3"
                  />
                </label>
                <div>
                  <p className="text-sm font-medium">Phân loại</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CATEGORIES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={category === item}
                        className={`rounded-xl border px-3 py-2 text-sm ${
                          category === item
                            ? "border-accent-700 bg-accent-700/10 font-semibold text-accent-700 dark:border-accent-300 dark:text-accent-300"
                            : "border-surface-line text-slate-700 dark:text-slate-200"
                        }`}
                        onClick={() => setCategory(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <label className="block text-sm">
                  <span className="font-medium">Môn học / Chuyên đề</span>
                  <input value={subject} onChange={(event) => setSubject(event.target.value)} className="mt-1 h-10 w-full rounded-xl border border-surface-line bg-surface-card px-3" />
                </label>
                <label className="block text-sm">
                  <span className="font-medium">Nội dung cần bổ sung</span>
                  <textarea
                    required
                    rows={3}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Cần xin thêm đề giữa kỳ các năm gần đây"
                    className="mt-1 w-full rounded-xl border border-surface-line bg-surface-card px-3 py-2"
                  />
                </label>
              </>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gửi dưới tên: {userName || "Thành viên"}
              {userEmail ? ` (${userEmail})` : ""}
            </p>
            {error && <p className="text-sm text-amber-800 dark:text-amber-200">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={sending}>
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              {sending ? "Đang gửi…" : "Gửi cho Ban Học thuật"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
