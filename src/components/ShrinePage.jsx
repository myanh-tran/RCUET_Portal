import { useEffect, useRef, useState } from "react";
import { Check, Copy, Sparkles, Trash2 } from "lucide-react";

const POINTS_KEY = "rcuet-shrine-points";
const WISHES_KEY = "rcuet-shrine-wishes";

const OFFERINGS = [
  { id: "tea", label: "🧋 Trà sữa full topping" },
  { id: "coffee", label: "☕ Cà phê chạy deadline" },
  { id: "code", label: "💻 File code 0 warning" },
  { id: "noodles", label: "🍜 Mì tôm cuối tháng" },
];

const MANGO_FORTUNES = [
  { level: "Đại Cát", text: "Xoài Thần độ toàn tập: ôn đúng 3 trang cuối slide, đề thi hỏi y hệt không lệch một chữ!" },
  { level: "Đại Cát", text: "Tài lộc gõ cửa: tiền học bổng, tiền lương và tiền hoàn thuế rủ nhau về tài khoản cùng một ngày!" },
  { level: "Đại Cát", text: "Tình duyên nở rộ: người bạn thích thầm bỗng chủ động nhắn tin hỏi bài rồi rủ đi uống trà sữa." },
  { level: "Đại Cát", text: "Chuyển từ D+ lên B+ ngoạn mục nhờ điểm chuyên cần và bài tập lớn gánh còng lưng." },
  { level: "Đại Cát", text: "Trắc nghiệm 40 câu lụi tới đâu đúng tới đó, nhân phẩm bùng nổ rực rỡ!" },
  { level: "Thượng Cát", text: "Ví tiền rủng rỉnh bất ngờ: cuối tháng rồi mà vẫn đủ ngân sách ăn lẩu không cần nhìn giá." },
  { level: "Thượng Cát", text: "Vận đào hoa chớm nở: đi họp CLB hay ngồi thư viện vô tình bắt gặp ánh mắt biết cười." },
  { level: "Thượng Cát", text: "Đề cương dài 80 trang nhưng bạn đọc lướt 15 phút lại trúng ngay câu 4 điểm." },
  { level: "Thượng Cát", text: "Tín chỉ kỳ này đăng ký một phát ăn ngay, không dính cảnh xoay vòng tròn lúc 12h trưa." },
  { level: "Thượng Cát", text: "Nhận được kèo job/gia sư nhẹ nhàng mà thu nhập cao, đủ tự thưởng món đồ mình thích từ lâu." },
  { level: "Thượng Cát", text: "Bài thuyết trình nhóm trôi chảy bất ngờ, giảng viên gật gù không hỏi vặn câu nào." },
  { level: "Cát Lành", text: "Săn sale thành công món đồ cần thiết với giá rẻ hơn một nửa, tiết kiệm được một khoản kha khá." },
  { level: "Cát Lành", text: "Có người âm thầm quan tâm và nhắc bạn đi ngủ sớm, ăn uống đầy đủ giữa mùa deadline." },
  { level: "Cát Lành", text: "Thư viện còn đúng một chỗ ngồi gần ổ cắm và điều hòa mát rượi." },
  { level: "Cát Lành", text: "Slide bài giảng hôm nay dễ hiểu lạ thường, đọc một lần thông suốt cả chương." },
  { level: "Cát Lành", text: "Điểm danh đúng buổi bạn đi học đầy đủ, buổi trốn ngủ thì giảng viên lại quên điểm danh." },
  { level: "Cát Lành", text: "Lịch thi cuối kỳ giãn cách đẹp như mơ, không bị dồn 2 môn khó trong cùng một ngày." },
  { level: "Cảnh Báo Nhẹ", text: "Cẩn thận cháy ví vì mấy đơn hàng lúc 1h sáng, hãy khóa app mua sắm trước khi đi ngủ!" },
  { level: "Cảnh Báo Nhẹ", text: "Đừng nhắn tin cho người cũ hay tỏ tình lúc đang thiếu ngủ vì chạy deadline, dễ nói nhầm lắm." },
  { level: "Cảnh Báo Nhẹ", text: "Đừng tin lời đứa bạn bảo 'tao chưa học gì đâu', tối nay nó cày tới 3h sáng đấy!" },
  { level: "Cảnh Báo Nhẹ", text: "Đừng chủ quan với môn 2 tín chỉ, chính nó mới là thứ kéo GPA xuống nhanh nhất." },
  { level: "Cảnh Báo Nhẹ", text: "Giữ chặt ví tiền và thẻ xe, hôm nay sao chiếu mệnh hơi dễ rơi đồ lặt vặt." },
];

const CAT_FORTUNES = [
  { level: "Đại Cát", text: "Submit code một phát xanh toàn bộ test case, không dính WA, không TLE, không tràn số!" },
  { level: "Đại Cát", text: "Mèo Thần vẫy tay gọi lộc: dự án freelance chốt đơn nhanh gọn, khách chuyển khoản cọc trong 5 phút!" },
  { level: "Đại Cát", text: "Tình yêu hệ kỹ thuật: tìm được người sẵn sàng ngồi nghe bạn kể chuyện fix bug mà vẫn thấy dễ thương." },
  { level: "Đại Cát", text: "Robot đứng vững ngay lần chạy thực tế đầu tiên, không rung lắc, không cháy mạch!" },
  { level: "Đại Cát", text: "Mô hình train qua đêm hội tụ đẹp như sách giáo khoa, loss giảm thẳng tắp!" },
  { level: "Đại Cát", text: "Git push một mạch lên nhánh chính, CI xanh lét, không xung đột merge nào." },
  { level: "Thượng Cát", text: "Con bug hành bạn suốt 3 ngày hóa ra chỉ là thiếu một dấu chấm phẩy và đã được tìm ra." },
  { level: "Thượng Cát", text: "Tiền thưởng hoặc phụ cấp nghiên cứu sắp về, đủ nâng cấp gear hoặc khao cả team một chầu." },
  { level: "Thượng Cát", text: "Crush nhờ bạn cài win hoặc sửa lỗi code — cơ hội ngàn năm có một để ghi điểm tuyệt đối!" },
  { level: "Thượng Cát", text: "Tối ưu thuật toán từ O(N^2) xuống O(N log N) chỉ sau một cốc trà sữa." },
  { level: "Thượng Cát", text: "Server deploy một phát ăn ngay, không lỗi CORS, không chết port lúc thuyết trình." },
  { level: "Thượng Cát", text: "Segfault hôm qua chỉ là thử thách. Hôm nay con trỏ đã biết đường về nhà." },
  { level: "Cát Lành", text: "Linter im re, 0 error, 0 warning sau một lần bấm format." },
  { level: "Cát Lành", text: "Chưa có người yêu nhưng bù lại ví không bị hụt tiền đi chơi cuối tuần, tài khoản vẫn dương!" },
  { level: "Cát Lành", text: "Được đồng đội hoặc tiền bối bao một ly cà phê đúng lúc đang cạn năng lượng." },
  { level: "Cát Lành", text: "Pull request được review và approve ngay trong nốt nhạc, tối nay được ngủ trước 12h!" },
  { level: "Cát Lành", text: "Tìm thấy đúng thư viện giải quyết gọn bài toán trong 5 dòng code." },
  { level: "Cát Lành", text: "Code viết từ tháng trước mở lại vẫn đọc hiểu được, không cần tự hỏi 'ai viết đoạn này vậy'." },
  { level: "Cảnh Báo Nhẹ", text: "Tuyệt đối không refactor hay 'sửa nhẹ cho đẹp' trước giờ demo 10 phút!" },
  { level: "Cảnh Báo Nhẹ", text: "Đừng vì mải nhắn tin với crush mà quên mất terminal đang chạy vòng lặp vô tận." },
  { level: "Cảnh Báo Nhẹ", text: "Cẩn thận tràn số int khi nhân hai số 10^9, nhớ ép kiểu long long ngay từ dòng đầu." },
  { level: "Cảnh Báo Nhẹ", text: "Đừng git push --force lên nhánh chung khi cả nhóm đang ngủ say." },
  { level: "Cảnh Báo Nhẹ", text: "Đừng vội mua thêm khóa học hay key API mới khi mấy cái mua tháng trước còn chưa đụng tới." },
  { level: "Cảnh Báo Nhẹ", text: "Nhớ bấm Ctrl+S và commit code lên GitHub, đừng đặt hết niềm tin vào ổ cứng lúc sát deadline." },
];

function shuffle(items) {
  const deck = [...items];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[swap]] = [deck[swap], deck[index]];
  }
  return deck;
}

function drawFortune(list, deck, previousText) {
  if (deck.length === 0) {
    const nextDeck = shuffle(list);
    if (nextDeck.length > 1 && nextDeck[nextDeck.length - 1].text === previousText) {
      const repeated = nextDeck.pop();
      nextDeck.unshift(repeated);
    }
    deck.push(...nextDeck);
  }
  return deck.pop();
}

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
    <svg
      viewBox="0 0 128 128"
      className={`mx-auto h-36 w-36 select-none drop-shadow-sm ${active ? "rcuet-spirit-bless" : ""}`}
      aria-hidden="true"
    >
      <path d="M62 24c2-8 7-13 13-15" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M65 21c12-10 28-9 36-1-9 7-22 9-36 1Z"
        fill="#22C55E"
        stroke="#15803D"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M64 24c-24 0-40 19-40 44 0 27 21 44 46 44 19 0 34-10 34-25 0-12-9-18-13-29-4-12-5-34-27-34Z"
        fill="#FBBF24"
        stroke="#D97706"
        strokeWidth="3"
      />
      <path
        d="M42 35c-9 9-13 22-11 36 2 14 11 26 23 31-8-12-11-27-8-42 2-10 6-18 11-24-5-2-10-2-15-1Z"
        fill="#FB7185"
        opacity="0.35"
      />
      <path d="M43 44c-4 6-6 14-5 22" fill="none" stroke="#FEF3C7" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="54" cy="68" r="3.5" fill="#451A03" />
      <circle cx="76" cy="68" r="3.5" fill="#451A03" />
      <circle cx="55.2" cy="66.8" r="1.2" fill="#FFFFFF" />
      <circle cx="77.2" cy="66.8" r="1.2" fill="#FFFFFF" />
      <ellipse cx="46" cy="74" rx="4.5" ry="2.5" fill="#F43F5E" opacity="0.45" />
      <ellipse cx="84" cy="74" rx="4.5" ry="2.5" fill="#F43F5E" opacity="0.45" />
      <path d="M61 74c2.5 3 5.5 3 8 0" fill="none" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

function CatMark({ active }) {
  return (
    <svg
      viewBox="0 0 128 128"
      className={`mx-auto h-36 w-36 select-none drop-shadow-sm ${active ? "rcuet-spirit-bless" : ""}`}
      aria-hidden="true"
    >
      <path d="M32 52 24 22l26 16Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round" />
      <path d="M34 46 29 29l16 10Z" fill="#FDA4AF" />
      <path d="M96 52 104 22 78 38Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round" />
      <path d="M94 46 99 29 83 39Z" fill="#FDA4AF" />
      <path d="M52 34c8-2 16-2 24 0l-6 12H58Z" fill="#F59E0B" />
      <ellipse cx="64" cy="68" rx="40" ry="34" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
      <path d="M36 96c18 7 38 7 56 0" fill="none" stroke="#E11D48" strokeWidth="7" strokeLinecap="round" />
      <circle cx="64" cy="102" r="7.5" fill="#FBBF24" stroke="#B45309" strokeWidth="2.2" />
      <circle cx="64" cy="103" r="2" fill="#78350F" />
      <path d="M44 65c3-4 8-4 11 0" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M73 65c3-4 8-4 11 0" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="42" cy="73" rx="5.5" ry="3" fill="#FB7185" opacity="0.45" />
      <ellipse cx="86" cy="73" rx="5.5" ry="3" fill="#FB7185" opacity="0.45" />
      <path d="M61 71h6l-3 3.5Z" fill="#FB7185" />
      <path d="M58 77c2 3 4.5 3 6 0 1.5 3 4 3 6 0" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M22 66h11M22 73h11M95 66h11M95 73h11" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M102 64c6-8 14-5 14 4 0 10-7 18-15 20"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="109" cy="66" r="2.2" fill="#FDA4AF" />
    </svg>
  );
}

export function ShrinePage() {
  const [spirit, setSpirit] = useState("mango");
  const [offering, setOffering] = useState(OFFERINGS[0].id);
  const [points, setPoints] = useState(readPoints);
  const [fortune, setFortune] = useState(MANGO_FORTUNES[0]);
  const [blessing, setBlessing] = useState("");
  const decks = useRef({ mango: [], cat: [] });
  const [ritual, setRitual] = useState(false);
  const [ritualId, setRitualId] = useState(0);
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

  useEffect(() => {
    if (ritualId === 0) return undefined;
    setRitual(true);
    const timer = window.setTimeout(() => setRitual(false), 1300);
    return () => window.clearTimeout(timer);
  }, [ritualId]);

  const pray = () => {
    const list = spirit === "mango" ? MANGO_FORTUNES : CAT_FORTUNES;
    const next = drawFortune(list, decks.current[spirit], fortune.text);
    const gift = OFFERINGS.find((item) => item.id === offering);
    setFortune(next);
    setBlessing(`Đã dâng ${gift.label} lên ${spirit === "mango" ? "Xoài Thần" : "Mèo Thần"}`);
    setPoints((value) => value + 1);
    setCopied(false);
    setRitualId((value) => value + 1);
  };

  const chooseSpirit = (id) => {
    if (id === spirit) return;
    setSpirit(id);
    setFortune(id === "mango" ? MANGO_FORTUNES[0] : CAT_FORTUNES[0]);
    setBlessing("");
    setCopied(false);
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
                  onClick={() => chooseSpirit(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {spirit === "mango" ? "Chuyên độ: qua môn, trúng tủ, điểm cao." : "Chuyên độ: code sạch bug, git push mượt, robot và mô hình chạy ổn."}
            </p>
            <div className="relative mt-4 grid min-h-48 place-items-center">
              <span
                className={`pointer-events-none absolute grid place-items-center transition duration-300 ${ritual ? "scale-110" : ""}`}
                aria-hidden="true"
              >
                <span
                  className={`rcuet-orbit-cw absolute h-44 w-44 rounded-full border border-dashed ${
                    ritual ? "border-accent-500/60" : "border-accent-300/45 dark:border-accent-400/30"
                  }`}
                />
                <span
                  className={`rcuet-orbit-ccw absolute h-32 w-32 rounded-full border border-dashed ${
                    ritual ? "border-accent-500/60" : "border-accent-400/35"
                  }`}
                />
              </span>
              {ritual && (
                <span
                  key={ritualId}
                  className="rcuet-aura pointer-events-none absolute h-48 w-48 rounded-full"
                  aria-hidden="true"
                />
              )}
              {ritual && (
                <span key={`fx-${ritualId}`} className="pointer-events-none absolute inset-0" aria-hidden="true">
                  <span className="rcuet-offering-fly absolute left-1/2 top-1/2 -ml-4 -mt-4 text-3xl">{OFFERINGS.find((item) => item.id === offering)?.label.split(" ")[0]}</span>
                  <span className="rcuet-sparkle-pop absolute left-[18%] top-[20%] text-sm text-accent-500">✦</span>
                  <span className="rcuet-sparkle-pop absolute right-[16%] top-[18%] text-sm text-accent-400 [animation-delay:80ms]">✦</span>
                  <span className="rcuet-sparkle-pop absolute bottom-[22%] left-[20%] text-sm text-accent-600 [animation-delay:140ms]">✦</span>
                  <span className="rcuet-sparkle-pop absolute bottom-[18%] right-[18%] text-sm text-accent-300 [animation-delay:200ms]">✦</span>
                  <span className="rcuet-incense-wave absolute bottom-6 left-1/2 h-16 w-px -translate-x-4 bg-gradient-to-t from-transparent via-accent-400 to-transparent" />
                  <span className="rcuet-incense-wave absolute bottom-5 left-1/2 h-20 w-px bg-gradient-to-t from-transparent via-accent-300 to-transparent [animation-delay:90ms]" />
                  <span className="rcuet-incense-wave absolute bottom-6 left-1/2 h-14 w-px translate-x-4 bg-gradient-to-t from-transparent via-accent-500 to-transparent [animation-delay:160ms]" />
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
            <section key={`${spirit}-${ritualId}`} className="rcuet-fortune-reveal rounded-2xl border border-surface-line bg-surface-card p-5 shadow-sm dark:shadow-none">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">Quẻ vía hôm nay</p>
              <p
                className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  fortune.level === "Cảnh Báo Nhẹ"
                    ? "border-amber-400/70 bg-amber-100 text-amber-950 dark:bg-amber-400/15 dark:text-amber-100"
                    : fortune.level === "Đại Cát"
                      ? "border-accent-600 bg-gradient-to-r from-accent-700 to-accent-500 text-white"
                      : "border-accent-300 bg-accent-50 text-accent-800 dark:border-accent-400/40 dark:bg-accent-500/15 dark:text-accent-200"
                }`}
              >
                {fortune.level}
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{fortune.text}</p>
              {blessing && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{blessing}</p>}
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
