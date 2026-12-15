import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Sparkles, Trash2 } from "lucide-react";
import {
  DROP_WEIGHTS,
  LAST_KEY,
  POINTS_KEY,
  SPIRITS,
  WISHES_KEY,
  drawGachaFortune,
  fortunesOf,
  readLast,
  readPoints,
  readWishes,
} from "../lib/shrine.js";
import { CardFront } from "./shrine/FortuneCard.jsx";
import { Ritual, RITUAL_MS } from "./shrine/Ritual.jsx";
import { CatMark, MangoMark } from "./shrine/ShrineArt.jsx";
import { Card, LinkButton, Page, PageHeader } from "./ui.jsx";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Still shows for this visit. */
  }
}

const SPIRIT_ART = {
  mango: {
    Mark: MangoMark,
    sky: "linear-gradient(180deg, #7C2D12 0%, #EA580C 62%, #FDE68A 100%)",
    orb: { className: "left-[16%] top-[18%] h-16 w-16", color: "#FEF3C7" },
    promise: "Xoài Thần sẽ rơi từ cây xuống, mang quẻ tới cho bạn.",
  },
  cat: {
    Mark: CatMark,
    sky: "linear-gradient(180deg, #090D16 0%, #1E1B4B 55%, #312E81 100%)",
    orb: { className: "right-[14%] top-[14%] h-12 w-12", color: "#FEF9C7" },
    promise: "Mèo Thần sẽ ngậm quẻ, đi tới tận nơi trao cho bạn.",
  },
};

function SpiritCard({ spirit, selected, onSelect }) {
  const art = SPIRIT_ART[spirit.id];
  const { Mark } = art;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group overflow-hidden rounded-xl border bg-surface-card text-left shadow-card transition duration-150 ease-out active:scale-[0.99] ${
        selected ? "border-accent-600 ring-2 ring-accent-600/25 dark:border-accent-400 dark:ring-accent-400/25" : "border-surface-line hover:border-accent-400"
      }`}
    >
      <div className="relative grid h-40 place-items-center overflow-hidden" style={{ background: art.sky }}>
        <span className={`absolute rounded-full opacity-90 blur-[1px] ${art.orb.className}`} style={{ backgroundColor: art.orb.color }} aria-hidden="true" />
        <span className="absolute inset-x-0 bottom-0 h-10 bg-black/20" aria-hidden="true" />
        <Mark className="relative h-28 w-28 transition-transform duration-200 ease-out group-hover:-translate-y-1" />
        {selected && (
          <span className="motion-pop absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-slate-900">
            <Check className="h-3 w-3" aria-hidden="true" />
            Đang chọn
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-sm font-semibold">{spirit.name}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{spirit.topic}</p>
      </div>
    </button>
  );
}

export function ShrinePage() {
  const [spirit, setSpirit] = useState("mango");
  const [points, setPoints] = useState(readPoints);
  const [last, setLast] = useState(readLast);
  const [draw, setDraw] = useState(null);
  const [done, setDone] = useState(false);
  const [instant, setInstant] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wishes, setWishes] = useState(readWishes);
  const [draft, setDraft] = useState("");
  const decks = useRef({ mango: {}, cat: {} });
  const castRef = useRef(null);

  useEffect(() => save(POINTS_KEY, String(points)), [points]);
  useEffect(() => save(WISHES_KEY, JSON.stringify(wishes)), [wishes]);
  useEffect(() => {
    if (last) save(LAST_KEY, JSON.stringify(last));
  }, [last]);

  const castWish = useCallback(() => {
    const previous = draw?.fortune.text || last?.text || "";
    const drawn = drawGachaFortune(fortunesOf(spirit), decks.current[spirit], previous);
    const reduced = prefersReducedMotion();
    setDraw({ key: Date.now(), fortune: drawn.fortune, tier: drawn.tier, number: 1 + Math.floor(Math.random() * 100) });
    setDone(reduced);
    setInstant(reduced);
    setPoints((value) => value + 1);
  }, [spirit, draw, last]);

  const skip = useCallback(() => {
    setInstant(true);
    setDone(true);
  }, []);

  const accept = useCallback(() => {
    if (!draw) return;
    setLast({ spirit, level: draw.fortune.level, text: draw.fortune.text, number: draw.number });
    setCopied(false);
    setDraw(null);
    window.requestAnimationFrame(() => castRef.current?.focus());
  }, [draw, spirit]);

  useEffect(() => {
    if (!draw || done) return undefined;
    const timer = window.setTimeout(() => setDone(true), RITUAL_MS);
    return () => window.clearTimeout(timer);
  }, [draw, done]);

  useEffect(() => {
    if (!draw) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      if (done) accept();
      else skip();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [draw, done, accept, skip]);

  const copyFortune = async () => {
    if (!last) return;
    try {
      await navigator.clipboard.writeText(`Quẻ số ${last.number} · ${last.level}: ${last.text}`);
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

  const total = DROP_WEIGHTS.reduce((sum, tier) => sum + tier.weight, 0);
  const chosen = SPIRITS[spirit];

  return (
    <>
      <Page>
        <PageHeader
          eyebrow="Câu lạc bộ"
          title="Góc xin vía"
          description="Chọn một vị thần rồi thành tâm xin quẻ trước kỳ thi, ngày bảo vệ đồ án hay những đêm ôn bài."
          actions={
            <p className="inline-flex h-9 items-center gap-2 rounded-lg border border-surface-line bg-surface-card px-3 text-sm shadow-xs">
              Điểm thành tâm
              <span key={points} className="motion-pop inline-block font-mono font-semibold tabular-nums text-accent-700 dark:text-accent-300">
                {points}
              </span>
            </p>
          }
        />

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2" role="group" aria-label="Chọn vị thần">
              {Object.values(SPIRITS).map((item) => (
                <SpiritCard key={item.id} spirit={item} selected={spirit === item.id} onSelect={() => setSpirit(item.id)} />
              ))}
            </div>

            <Card bodyClassName="p-5 sm:p-6">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">Xin quẻ từ {chosen.name}</p>
                  <p key={spirit} className="motion-pop mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {SPIRIT_ART[spirit].promise}
                  </p>
                </div>
                <button ref={castRef} type="button" className="btn-primary h-11 shrink-0 px-6" onClick={castWish}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Thành tâm xin quẻ
                </button>
              </div>
              <details className="group mt-5 border-t border-surface-line pt-4 text-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-slate-600 dark:text-slate-300 [&::-webkit-details-marker]:hidden">
                  Tỉ lệ các quẻ
                  <ChevronDown className="h-4 w-4 text-slate-400 transition-transform duration-150 ease-out group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-1.5 text-xs sm:grid-cols-2">
                  {DROP_WEIGHTS.map((tier) => (
                    <li key={tier.level} className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: tier.glow }} />
                      <span className="flex-1">
                        {tier.level} <span className="text-slate-400">· {tier.rarity}</span>
                      </span>
                      <span className="font-mono tabular-nums text-slate-500">{Math.round((tier.weight / total) * 100)}%</span>
                    </li>
                  ))}
                </ul>
              </details>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <Card
              title="Quẻ gần nhất"
              action={
                last && (
                  <LinkButton onClick={copyFortune} className="inline-flex items-center gap-1">
                    {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    {copied ? "Đã chép" : "Chép quẻ"}
                  </LinkButton>
                )
              }
              bodyClassName="p-5"
            >
              {last ? (
                <div key={`${last.number}-${last.text}`} className="motion-pop mx-auto aspect-[3/4] w-full max-w-[300px] rounded-[14px] shadow-pop">
                  <CardFront fortune={last} number={last.number} spirit={last.spirit} />
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">Chưa có quẻ nào. Chọn vị thần rồi bấm “Thành tâm xin quẻ”.</p>
              )}
            </Card>

            <Card title="Sổ lời ước" bodyClassName="p-4 sm:p-5">
              <form className="flex gap-2" onSubmit={pinWish}>
                <label className="sr-only" htmlFor="wish-input">
                  Lời ước
                </label>
                <input
                  id="wish-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Qua môn Giải tích"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-surface-line bg-surface-page px-3 text-sm"
                />
                <button type="submit" className="btn shrink-0">
                  Ghim
                </button>
              </form>
              <ul className="mt-3 space-y-2">
                {wishes.length === 0 && <li className="py-2 text-sm text-slate-500 dark:text-slate-400">Chưa ghim lời ước nào.</li>}
                {wishes.map((wish) => (
                  <li key={wish.id} className="motion-pop flex items-center gap-2 rounded-lg border border-surface-line px-2 py-1.5">
                    <button
                      type="button"
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-md border transition-colors duration-150 ease-out ${
                        wish.done
                          ? "border-accent-700 bg-accent-700 text-white dark:border-accent-400 dark:bg-accent-500"
                          : "border-surface-line text-transparent hover:text-slate-300 dark:hover:text-slate-600"
                      }`}
                      aria-pressed={wish.done}
                      aria-label={wish.done ? "Bỏ đánh dấu đã linh nghiệm" : "Đánh dấu đã linh nghiệm"}
                      onClick={() => setWishes((items) => items.map((item) => (item.id === wish.id ? { ...item, done: !item.done } : item)))}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <span className={`min-w-0 flex-1 text-sm ${wish.done ? "text-slate-400 line-through" : ""}`}>{wish.text}</span>
                    <button
                      type="button"
                      className="btn-ghost h-7 w-7 shrink-0 px-0 text-slate-400"
                      aria-label={`Xóa ${wish.text}`}
                      onClick={() => setWishes((items) => items.filter((item) => item.id !== wish.id))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </Page>

      {draw && <Ritual draw={draw} spirit={spirit} done={done} instant={instant} onSkip={skip} onAgain={castWish} onAccept={accept} />}
    </>
  );
}
