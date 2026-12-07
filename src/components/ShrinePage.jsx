import { useEffect, useState } from "react";
import { Check, Copy, Sparkles, Trash2 } from "lucide-react";

const POINTS_KEY = "rcuet-shrine-points";
const WISHES_KEY = "rcuet-shrine-wishes";

const OFFERINGS = [
  { id: "tea", label: "🧋 Trà sữa full topping" },
  { id: "coffee", label: "☕ Cà phê chạy deadline" },
  { id: "code", label: "💻 File code 0 warning" },
  { id: "noodles", label: "🍜 Mì tôm cuối tháng" },
];

const FORTUNES = [
  { level: "Đại Cát", text: "Submit code một phát xanh toàn bộ test case, không dính TLE!" },
  { level: "Đại Cát", text: "Đồ án chạy đúng lúc giảng viên bước vào phòng. Không cần restart." },
  { level: "Đại Cát", text: "Git push một mạch, CI xanh, không ai request change lúc 23:59." },
  { level: "Thượng Cát", text: "Xoài Thần độ, ôn chương nào đề thi vào đúng chương đó!" },
  { level: "Thượng Cát", text: "Bug chỉ hiện khi bạn còn đủ thời gian sửa, không phải lúc demo." },
  { level: "Thượng Cát", text: "Mèo Thần vẫy tay, robot không drift và mô hình không rơi pin." },
  { level: "Thượng Cát", text: "Câu hỏi miệng trúng đúng slide bạn vừa đọc lại trên xe buýt." },
  { level: "Cát Lành", text: "Pull request được duyệt ngay lần đầu, tối nay ngủ sớm trước 12h!" },
  { level: "Cát Lành", text: "Máy lab còn ổ cắm, Wi-Fi UET không rớt giữa lúc nộp bài." },
  { level: "Cát Lành", text: "Linter im re, warning biến mất sau một lần format." },
  { level: "Cát Lành", text: "Nhóm đồ án họp đúng giờ và ai cũng push nhánh của mình." },
  { level: "Cát Lành", text: "Điểm cộng miệng vừa đủ để qua môn, không cần phúc khảo." },
  { level: "Cảnh Báo Nhẹ", text: "Tuyệt đối không refactor code trước giờ demo 10 phút!" },
  { level: "Cảnh Báo Nhẹ", text: "Đừng git push --force lên nhánh chung khi cả nhóm đang ngủ." },
  { level: "Cảnh Báo Nhẹ", text: "Đừng để trà sữa đổ lên bàn phím đúng đêm nộp bài." },
  { level: "Cảnh Báo Nhẹ", text: "Mở lại code cũ trước khi khoe là đã xong. Có một dấu chấm phẩy đang trốn." },
  { level: "Cảnh Báo Nhẹ", text: "Đừng cài dependency mới lúc 2 giờ sáng. Sáng mai build sẽ nhớ ơn bạn theo cách khác." },
  { level: "Thượng Cát", text: "Segfault hôm qua là bài học. Hôm nay con trỏ biết đường về." },
];

function readPoints() {
  try {
    const value = Number(localStorage.getItem(POINTS_KEY));
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

function readWishes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(WISHES_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.text === "string" && item.id);
  } catch {
    return [];
  }
}

function MangoMark({ active }) {
  return (
    <svg viewBox="0 0 160 140" className={`mx-auto h-36 w-40 ${active ? "rcuet-wiggle" : ""}`} aria-hidden="true">
      <path
        d="M78 18c8 10 10 18 8 28"
        fill="none"
        stroke="currentColor"
        className="text-accent-700 dark:text-accent-300"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M86 22c10-8 22-8 28-2-8 2-16 8-20 16"
        fill="none"
        stroke="currentColor"
        className="text-accent-600"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M46 58c8-22 28-34 48-30 22 4 40 28 36 52-4 26-28 42-52 38-26-4-42-28-32-60z"
        fill="none"
        stroke="currentColor"
        className="text-accent-700 dark:text-accent-300"
        strokeWidth="1.75"
      />
      <path d="M58 72c14 6 34 8 52-2" fill="none" stroke="currentColor" className="text-accent-400" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function CatMark({ active }) {
  return (
    <svg viewBox="0 0 160 140" className={`mx-auto h-36 w-40 ${active ? "rcuet-wiggle" : ""}`} aria-hidden="true">
      <path d="M48 58 38 28l28 18M112 58l10-30-28 18" fill="none" stroke="currentColor" className="text-accent-700 dark:text-accent-300" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="80" cy="78" r="34" fill="none" stroke="currentColor" className="text-accent-700 dark:text-accent-300" strokeWidth="1.75" />
      <circle cx="68" cy="74" r="2" fill="currentColor" className="text-accent-700 dark:text-accent-300" />
      <circle cx="92" cy="74" r="2" fill="currentColor" className="text-accent-700 dark:text-accent-300" />
      <path d="M74 86c4 4 8 4 12 0" fill="none" stroke="currentColor" className="text-accent-600" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M114 70c16 2 22 14 16 24" fill="none" stroke="currentColor" className="text-accent-400" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M46 96c-8 10-6 20 4 22" fill="none" stroke="currentColor" className="text-accent-600" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function ShrinePage() {
  const [spirit, setSpirit] = useState("mango");
  const [offering, setOffering] = useState(OFFERINGS[0].id);
  const [points, setPoints] = useState(readPoints);
  const [fortune, setFortune] = useState(FORTUNES[0]);
  const [ritual, setRitual] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wishes, setWishes] = useState(readWishes);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(POINTS_KEY, String(points));
    } catch {
      /* The score still shows for this visit. */
    }
  }, [points]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHES_KEY, JSON.stringify(wishes));
    } catch {
      /* The list still shows for this visit. */
    }
  }, [wishes]);

  const pray = () => {
    const next = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    setFortune(next);
    setPoints((value) => value + 1);
    setCopied(false);
    setRitual(true);
    window.setTimeout(() => setRitual(false), 1200);
  };

  const copyFortune = async () => {
    const text = `${fortune.level}: ${fortune.text}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const pinWish = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setWishes((items) => [{ id: `${Date.now()}`, text, done: false }, ...items]);
    setDraft("");
  };

  return (
    <main className="scroll-thin min-h-0 flex-1 overflow-y-auto pb-16 sm:pb-0">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Góc xin vía CLB</h1>
            <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
              Giải tỏa căng thẳng trước kỳ thi, bảo vệ đồ án và những đêm debug
            </p>
          </div>
          <p className="rounded-full border border-surface-line bg-surface-card px-3 py-1.5 text-sm font-semibold shadow-sm dark:shadow-none">
            Điểm thành tâm <span className="ml-1 font-mono text-accent-700 dark:text-accent-300">{points}</span>
          </p>
        </header>

        <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
          <section className="rounded-2xl border border-surface-line bg-surface-card p-6 shadow-sm dark:shadow-none lg:col-span-7">
            <div className="flex rounded-xl border border-surface-line p-1" role="tablist" aria-label="Linh vật">
              {[
                ["mango", "Xoài Thần"],
                ["cat", "Mèo Thần"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={spirit === id}
                  className={`h-9 flex-1 rounded-lg text-sm font-semibold ${
                    spirit === id ? "bg-accent-700/10 text-accent-700 dark:bg-accent-400/15 dark:text-accent-300" : "text-slate-600 dark:text-slate-300"
                  }`}
                  onClick={() => setSpirit(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {spirit === "mango" ? "Chuyên độ: qua môn, trúng tủ, điểm cao." : "Chuyên độ: code sạch bug, git push mượt, robot và mô hình chạy ổn."}
            </p>
            <div className="relative mt-4 grid min-h-40 place-items-center">
              {ritual && (
                <span className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3" aria-hidden="true">
                  <span className="rcuet-smoke h-8 w-8 rounded-full bg-accent-300/50" />
                  <span className="rcuet-smoke h-10 w-10 rounded-full bg-accent-400/40 [animation-delay:120ms]" />
                  <span className="rcuet-smoke h-7 w-7 rounded-full bg-accent-700/30 [animation-delay:240ms]" />
                </span>
              )}
              {spirit === "mango" ? <MangoMark active={ritual} /> : <CatMark active={ritual} />}
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Chọn lễ vật dâng cúng</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {OFFERINGS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={offering === item.id}
                  className={`rounded-xl border px-3 py-2 text-sm ${
                    offering === item.id
                      ? "border-accent-700 bg-accent-700/10 font-semibold text-accent-700 dark:border-accent-300 dark:text-accent-300"
                      : "border-surface-line bg-surface-card text-slate-700 dark:text-slate-200"
                  }`}
                  onClick={() => setOffering(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button type="button" className="btn-primary mt-5" onClick={pray}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Thành tâm thắp hương xin vía
            </button>
          </section>

          <div className="mt-6 space-y-5 lg:col-span-5 lg:mt-0">
            <section className="rounded-2xl border border-surface-line bg-surface-card p-5 shadow-sm dark:shadow-none">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">Quẻ vía hôm nay</p>
              <h2 className="mt-2 text-lg font-semibold">{fortune.level}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{fortune.text}</p>
              <button type="button" className="btn mt-4" onClick={copyFortune}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                {copied ? "Đã chép" : "Copy quẻ"}
              </button>
            </section>

            <section className="rounded-2xl border border-surface-line bg-surface-card p-5 shadow-sm dark:shadow-none">
              <h2 className="text-base font-semibold">Sổ ghi lời ước</h2>
              <form className="mt-3 flex gap-2" onSubmit={pinWish}>
                <label className="sr-only" htmlFor="wish-input">
                  Lời ước
                </label>
                <input
                  id="wish-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Qua môn Giải tích"
                  className="h-9 min-w-0 flex-1 rounded-xl border border-surface-line bg-surface-card px-3 text-sm"
                />
                <button type="submit" className="btn shrink-0">
                  Ghim lời ước
                </button>
              </form>
              <ul className="mt-3 space-y-2">
                {wishes.length === 0 && <li className="text-sm text-slate-500 dark:text-slate-400">Chưa ghim lời ước nào.</li>}
                {wishes.map((wish) => (
                  <li key={wish.id} className="flex items-center gap-2 rounded-xl border border-surface-line px-2 py-2">
                    <button
                      type="button"
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
                        wish.done ? "border-accent-700 text-accent-700 dark:text-accent-300" : "border-surface-line text-slate-400"
                      }`}
                      aria-pressed={wish.done}
                      aria-label={wish.done ? "Bỏ đánh dấu đã linh nghiệm" : "Đã linh nghiệm"}
                      onClick={() => setWishes((items) => items.map((item) => (item.id === wish.id ? { ...item, done: !item.done } : item)))}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <span className={`min-w-0 flex-1 text-sm ${wish.done ? "text-slate-400 line-through" : ""}`}>{wish.text}</span>
                    <button
                      type="button"
                      className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:text-accent-700"
                      aria-label={`Xóa ${wish.text}`}
                      onClick={() => setWishes((items) => items.filter((item) => item.id !== wish.id))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
