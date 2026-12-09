import { useEffect, useRef, useState } from "react";
import { Check, Copy, Sparkles, Trash2 } from "lucide-react";

const POINTS_KEY = "rcuet-shrine-points";
const WISHES_KEY = "rcuet-shrine-wishes";

const OFFERINGS = [
  { id: "tea", label: "Trà sữa full topping" },
  { id: "coffee", label: "☕ Cà phê chạy deadline" },
  { id: "code", label: "💻 File code 0 warning" },
  { id: "noodles", label: "🍜 Mì tôm cuối tháng" },
];

const DROP_WEIGHTS = [
  { level: "Thiên Mệnh", weight: 3, stars: "UR ★★★★★★", colorHex: "#FDE68A" },
  { level: "Đại Cát", weight: 12, stars: "SSR ★★★★★", colorHex: "#FBBF24" },
  { level: "Thượng Cát", weight: 20, stars: "SR ★★★★", colorHex: "#C084FC" },
  { level: "Trung Cát", weight: 30, stars: "R ★★★", colorHex: "#38BDF8" },
  { level: "Bình An", weight: 20, stars: "N ★★", colorHex: "#34D399" },
  { level: "Tiểu Hung", weight: 10, stars: "⚠️ CẢNH BÁO", colorHex: "#FB923C" },
  { level: "Đại Hung", weight: 5, stars: "☠️ BÁO ĐỘNG", colorHex: "#EF4444" },
];

const MANGO_FORTUNES = [
  { level: "Thiên Mệnh", text: "Thiên mệnh giáng lâm: ôn đúng 3 trang cuối slide, đề thi hỏi y hệt từ câu đầu tới câu cuối không lệch một chữ!" },
  { level: "Thiên Mệnh", text: "Vận đỏ chạm đỉnh: học bổng loại xuất sắc, lương gia sư và tiền thưởng rủ nhau ting ting trong cùng một ngày!" },
  { level: "Thiên Mệnh", text: "Nhân phẩm bùng nổ: 40 câu trắc nghiệm lụi tới đâu trúng tới đó, điểm tổng kết vọt thẳng lên A+ ngoạn mục!" },
  { level: "Đại Cát", text: "Cú lội ngược dòng thần thánh: từ mấp mé D+ bứt phá lên B+ nhờ bài tập lớn và điểm chuyên cần gánh còng lưng." },
  { level: "Đại Cát", text: "Tín chỉ kỳ này bấm phát ăn ngay, mượt như lụa, không dính cảnh xoay vòng tròn lúc 12h trưa." },
  { level: "Đại Cát", text: "Tình duyên nở rộ: người bạn thích thầm chủ động nhắn tin hỏi bài rồi rủ đi uống trà sữa full topping." },
  { level: "Đại Cát", text: "Bài thuyết trình nhóm trôi chảy bất ngờ, giảng viên gật gù khen hay và không hỏi vặn câu nào." },
  { level: "Đại Cát", text: "Nhận được kèo việc nhẹ lương cao đúng chuyên ngành, đủ tự thưởng món đồ công nghệ mơ ước bấy lâu." },
  { level: "Thượng Cát", text: "Đề cương dài 80 trang nhưng bạn đọc lướt 15 phút lại trúng ngay câu tự luận 4 điểm." },
  { level: "Thượng Cát", text: "Ví tiền rủng rỉnh bất ngờ: cuối tháng rồi mà vẫn dư dả đi ăn lẩu cùng hội bạn không cần nhìn giá." },
  { level: "Thượng Cát", text: "Vận đào hoa chớm nở: đi họp CLB hay ngồi thư viện vô tình bắt gặp ánh mắt biết cười." },
  { level: "Thượng Cát", text: "Săn sale thành công món đồ cần thiết với giá rẻ hơn một nửa, tiết kiệm được một khoản kha khá." },
  { level: "Thượng Cát", text: "Thầy cô dễ tính bất ngờ, chấm điểm nương tay giúp cả phòng thi thở phào nhẹ nhõm." },
  { level: "Thượng Cát", text: "Gặp được đồng đội gánh team cực khỏe trong môn bài tập lớn, chia việc đâu ra đấy." },
  { level: "Trung Cát", text: "Thư viện còn đúng một chỗ ngồi gần ổ cắm và điều hòa mát rượi." },
  { level: "Trung Cát", text: "Slide bài giảng hôm nay dễ hiểu lạ thường, đọc một lần thông suốt cả chương." },
  { level: "Trung Cát", text: "Điểm danh đúng buổi bạn đi học đầy đủ, buổi trốn ngủ thì giảng viên lại quên điểm danh." },
  { level: "Trung Cát", text: "Lịch thi cuối kỳ giãn cách đẹp như mơ, không bị dồn 2 môn khó trong cùng một ngày." },
  { level: "Trung Cát", text: "Có người âm thầm quan tâm và nhắc bạn đi ngủ sớm, ăn uống đầy đủ giữa mùa deadline." },
  { level: "Trung Cát", text: "Hôm nay ngủ dậy đúng giờ không cần báo thức, tinh thần tỉnh táo cày bài cực vào." },
  { level: "Bình An", text: "Một ngày bình yên không biến cố: đi học đúng giờ, về nhà an toàn, cơm nước đầy đủ." },
  { level: "Bình An", text: "Xe còn đầy xăng, thẻ gửi xe nằm gọn trong túi, không phải lục tung balo tìm đồ." },
  { level: "Bình An", text: "Hàng quán quen hôm nay vắng khách, gọi đồ 5 phút là có ngay không phải xếp hàng." },
  { level: "Bình An", text: "Thời tiết chiều nay mát mẻ dễ chịu, cực hợp để đi dạo hoặc ngồi hóng gió giải khuây." },
  { level: "Bình An", text: "Bài tập về nhà vừa sức, làm xong sớm trước 11h đêm để lên giường ngủ ngon." },
  { level: "Tiểu Hung", text: "Đừng tin lời đứa bạn bảo 'tao chưa học gì đâu', tối qua nó cày xong 3 bộ đề rồi đấy!" },
  { level: "Tiểu Hung", text: "Cẩn thận quên mang ô hoặc áo mưa, chiều nay trời rất dễ đổ mưa rào bất chợt." },
  { level: "Tiểu Hung", text: "Hơi đau ví nhẹ vì lỡ tay bấm đặt đồ ăn đêm hoặc chốt đơn lúc nửa đêm." },
  { level: "Tiểu Hung", text: "Coi chừng nhầm phòng học hoặc nhầm ca thi, nhớ mở cổng đào tạo kiểm tra lại trước khi đi." },
  { level: "Đại Hung", text: "Báo động đỏ: đặt báo thức 7h sáng nhưng lại chọn nhầm sang 7h tối! Hãy kiểm tra đồng hồ ngay." },
  { level: "Đại Hung", text: "Sao quả tạ chiếu thẳng vào ví: mấy đơn hàng lúc 1h sáng sắp trừ sạch tiền ăn cuối tháng!" },
  { level: "Đại Hung", text: "Nguy cơ trượt vỏ chuối ở môn 2 tín chỉ vì chủ quan quên hạn nộp bài tập lớn trên hệ thống." },
  { level: "Đại Hung", text: "Cẩn thận rơi thẻ xe, chìa khóa hoặc tai nghe — hôm nay sao chiếu mệnh hơi dễ thất lạc đồ." },
];

const CAT_FORTUNES = [
  { level: "Thiên Mệnh", text: "Kỳ tích lập trình: viết một lèo 300 dòng code, biên dịch 0 warning và submit xanh toàn bộ test case ngay lần đầu!" },
  { level: "Thiên Mệnh", text: "Thần Rùa độ phần cứng: robot đứng vững ngay lần chạy thực tế đầu tiên, không rung lắc, không cháy mạch!" },
  { level: "Thiên Mệnh", text: "Mô hình train qua đêm hội tụ đẹp như sách giáo khoa, loss giảm thẳng tắp, accuracy phá kỷ lục!" },
  { level: "Đại Cát", text: "Git push một mạch lên nhánh chính, CI/CD xanh lét từ đầu tới cuối, không một xung đột merge nào." },
  { level: "Đại Cát", text: "Mèo Thần vẫy tay gọi lộc: dự án freelance chốt đơn nhanh gọn, khách chuyển khoản cọc trong 5 phút!" },
  { level: "Đại Cát", text: "Tình yêu hệ kỹ thuật: tìm được người sẵn sàng ngồi nghe bạn kể chuyện fix bug mà vẫn thấy dễ thương." },
  { level: "Đại Cát", text: "Tối ưu thuật toán từ độ phức tạp bậc hai xuống tuyến tính chỉ sau một ngụm cà phê." },
  { level: "Đại Cát", text: "Server deploy một phát ăn ngay, không lỗi CORS, không chết port đúng lúc đang thuyết trình demo." },
  { level: "Thượng Cát", text: "Con bug hành bạn suốt 3 ngày hóa ra chỉ là thiếu một dấu chấm phẩy và đã được tìm ra." },
  { level: "Thượng Cát", text: "Crush nhờ bạn sửa lỗi code hoặc cài môi trường — cơ hội ngàn năm có một để ghi điểm tuyệt đối!" },
  { level: "Thượng Cát", text: "Tiền thưởng nghiên cứu hoặc phụ cấp dự án sắp về, đủ nâng cấp gear hoặc khao cả team một chầu." },
  { level: "Thượng Cát", text: "Segfault hôm qua chỉ là thử thách nhỏ. Hôm nay con trỏ đã ngoan ngoãn biết đường về nhà." },
  { level: "Thượng Cát", text: "Tìm thấy đúng thư viện giải quyết gọn bài toán khó chỉ trong 5 dòng code." },
  { level: "Thượng Cát", text: "Pull request được review và approve ngay trong nốt nhạc, tối nay được ngủ trước 12h!" },
  { level: "Trung Cát", text: "Linter im re, 0 error, 0 warning sau một lần bấm format." },
  { level: "Trung Cát", text: "Code viết từ tháng trước mở lại vẫn đọc hiểu được, không cần tự hỏi 'ai viết đoạn này vậy'." },
  { level: "Trung Cát", text: "Chưa có người yêu nhưng bù lại ví không bị hụt tiền đi chơi cuối tuần, tài khoản vẫn dương!" },
  { level: "Trung Cát", text: "Được đồng đội hoặc tiền bối bao một ly cà phê đúng lúc đang cạn năng lượng." },
  { level: "Trung Cát", text: "Tài liệu kỹ thuật đọc phát hiểu ngay, ví dụ chạy mượt không cần phải mò StackOverflow." },
  { level: "Trung Cát", text: "Mạng Wi-Fi phòng lab hôm nay khỏe bất thường, tải package hay docker image nhanh vù vù." },
  { level: "Bình An", text: "Hệ thống chạy ổn định, không crash, không rò rỉ bộ nhớ, log sạch sẽ bình yên." },
  { level: "Bình An", text: "Môi trường ảo, biến môi trường và GPU nhận đầy đủ driver ngay khi khởi động máy." },
  { level: "Bình An", text: "Pin laptop và chuột không dây vẫn còn đầy, đủ sức chiến hết buổi tối." },
  { level: "Bình An", text: "Hôm nay không ai gọi gấp lúc nửa đêm để báo server lỗi hay sửa gấp slide." },
  { level: "Bình An", text: "Dữ liệu đầu vào sạch đẹp, không dính ký tự lạ hay định dạng lỗi thời gian." },
  { level: "Tiểu Hung", text: "Cẩn thận tràn số nguyên khi nhân hai số lớn — nhớ ép kiểu long long ngay từ dòng đầu tiên!" },
  { level: "Tiểu Hung", text: "Đừng vì mải nhắn tin với crush mà quên mất terminal đang chạy vòng lặp vô tận." },
  { level: "Tiểu Hung", text: "Coi chừng nhầm nhánh main với nhánh dev trước khi gõ lệnh commit." },
  { level: "Tiểu Hung", text: "Đừng vội mua thêm khóa học hay key API mới khi mấy cái mua tháng trước còn chưa đụng tới." },
  { level: "Đại Hung", text: "Báo động đỏ: tuyệt đối không sửa code hay refactor trước giờ demo 10 phút kẻo sập toàn tập!" },
  { level: "Đại Hung", text: "Cảnh báo mất trắng: Windows sắp tự khởi động lại để cập nhật trong khi bạn chưa bấm Ctrl+S và chưa git push!" },
  { level: "Đại Hung", text: "Đừng chạy lệnh xóa file hoặc git push --force lúc đang thiếu ngủ, Mèo Thần cũng không cứu kịp đâu!" },
  { level: "Đại Hung", text: "Nguy cơ cắm ngược cực nguồn hoặc lỏng dây tín hiệu — nhớ kiểm tra kỹ mạch trước khi cấp điện!" },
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

function rollTier() {
  const total = DROP_WEIGHTS.reduce((sum, tier) => sum + tier.weight, 0);
  let roll = Math.random() * total;
  for (const tier of DROP_WEIGHTS) {
    roll -= tier.weight;
    if (roll < 0) return tier;
  }
  return DROP_WEIGHTS[DROP_WEIGHTS.length - 1];
}

function drawGachaFortune(list, decks, previousText) {
  const tier = rollTier();
  const pool = list.filter((item) => item.level === tier.level);
  const source = pool.length ? pool : list;
  if (!decks[tier.level]) decks[tier.level] = [];
  return { fortune: drawFortune(source, decks[tier.level], previousText), tier };
}

function tierOf(level) {
  return DROP_WEIGHTS.find((tier) => tier.level === level) || DROP_WEIGHTS[0];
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

function BobaMark({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 128 128" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M78 18c8 10 6 20-2 26" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
      <path d="M46 40h40l-6 58a16 16 0 0 1-16 14H64a16 16 0 0 1-16-14L46 40Z" fill="#FBBF24" stroke="#D97706" strokeWidth="3" />
      <path d="M44 40h44a8 8 0 0 0 0-16H44a8 8 0 0 0 0 16Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
      <circle cx="58" cy="78" r="4" fill="#451A03" />
      <circle cx="72" cy="86" r="4" fill="#451A03" />
      <circle cx="64" cy="96" r="3.5" fill="#451A03" />
      <path d="M54 58c6 4 16 4 22 0" fill="none" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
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
  const [dropHex, setDropHex] = useState(DROP_WEIGHTS[0].colorHex);
  const decks = useRef({ mango: {}, cat: {} });
  const [ritual, setRitual] = useState(false);
  const [ritualId, setRitualId] = useState(0);
  const [phase, setPhase] = useState("");
  const [pullId, setPullId] = useState(0);
  const [pending, setPending] = useState(null);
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

  useEffect(() => {
    if (pullId === 0) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase("wish");
    const timer = window.setTimeout(() => setPhase("reveal"), reduced ? 0 : 1550);
    return () => window.clearTimeout(timer);
  }, [pullId]);

  const castWish = () => {
    const list = spirit === "mango" ? MANGO_FORTUNES : CAT_FORTUNES;
    const drawn = drawGachaFortune(list, decks.current[spirit], pending?.fortune.text || fortune.text);
    const gift = OFFERINGS.find((item) => item.id === offering);
    setPending({
      fortune: drawn.fortune,
      tier: drawn.tier,
      blessing: `Đã dâng ${gift.label} lên ${spirit === "mango" ? "Xoài Thần" : "Mèo Thần"}`,
      offeringId: offering,
    });
    setDropHex(drawn.tier.colorHex);
    setPoints((value) => value + 1);
    setRitualId((value) => value + 1);
    setPullId((value) => value + 1);
  };

  const acceptWish = () => {
    if (!pending) return;
    setFortune(pending.fortune);
    setBlessing(pending.blessing);
    setCopied(false);
    setPhase("");
  };

  const chooseSpirit = (id) => {
    if (id === spirit) return;
    const first = id === "mango" ? MANGO_FORTUNES[0] : CAT_FORTUNES[0];
    setSpirit(id);
    setFortune(first);
    setDropHex(tierOf(first.level).colorHex);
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

  const starCount = { "Thiên Mệnh": 6, "Đại Cát": 5, "Thượng Cát": 4, "Trung Cát": 3, "Bình An": 2 }[pending?.fortune.level] || 0;

  return (
    <>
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
                  <span className="rcuet-meteor-fall absolute right-6 top-2 h-0.5 w-20 rounded-full" style={{ background: `linear-gradient(90deg, transparent, ${dropHex})`, boxShadow: `0 0 12px ${dropHex}` }} />
                  <span className="rcuet-nova-burst absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(circle, ${dropHex}99, transparent 70%)` }} />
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
                  className={`inline-flex items-center rounded-xl border px-3 py-2 text-sm ${
                    offering === item.id
                      ? "border-accent-700 bg-accent-700/10 font-semibold text-accent-700 dark:border-accent-300 dark:text-accent-300"
                      : "border-surface-line bg-surface-card text-slate-700 dark:text-slate-200"
                  }`}
                  onClick={() => setOffering(item.id)}
                >
                  {item.id === "tea" && <BobaMark className="mr-1.5 h-4 w-4" />}
                  {item.label}
                </button>
              ))}
            </div>
            <button type="button" className="btn-primary mt-5" onClick={castWish}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Thành tâm thắp hương xin vía
            </button>
          </section>

          <div className="mt-6 space-y-5 lg:col-span-5 lg:mt-0">
            <section
              key={`${spirit}-${ritualId}`}
              className={`rounded-2xl border bg-surface-card p-5 shadow-sm dark:shadow-none ${
                fortune.level === "Thiên Mệnh"
                  ? "rcuet-ur-card rcuet-card-sheen"
                  : fortune.level === "Đại Cát"
                    ? "rcuet-card-sheen rcuet-fortune-reveal"
                    : fortune.level === "Đại Hung"
                      ? "rcuet-shake"
                      : "rcuet-fortune-reveal"
              }`}
              style={{ borderColor: tierOf(fortune.level).colorHex }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">Quẻ vía hôm nay</p>
              <p
                className="mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold"
                style={{ borderColor: tierOf(fortune.level).colorHex, color: tierOf(fortune.level).colorHex }}
              >
                {tierOf(fortune.level).stars} {fortune.level}
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{fortune.text}</p>
              {blessing && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {blessing.startsWith("Đã dâng Trà sữa") && <BobaMark className="h-4 w-4" />}
                  {blessing}
                </p>
              )}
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
    {phase && pending && (
      <div className={`fixed inset-0 z-50 overflow-hidden text-white ${phase === "reveal" && pending.fortune.level === "Đại Hung" ? "gacha-shake" : ""}`}>
        <div className="gacha-sky absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.85) 1px, transparent 1.4px)", backgroundSize: "46px 46px" }} />
        {phase === "wish" && (
          <>
            <button type="button" className="absolute right-5 top-5 z-10 rounded-full border border-white/40 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-white" onClick={() => setPhase("reveal")}>
              Bỏ qua ⏭
            </button>
            <span key={`meteor-${pullId}`} className="gacha-meteor-streak pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-[48vw] rounded-full" style={{ background: `linear-gradient(90deg, transparent, ${pending.tier.colorHex} 62%, #fff)`, boxShadow: `0 0 22px ${pending.tier.colorHex}` }} />
            <span key={`flare-${pullId}`} className="gacha-meteor-flare pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(circle, ${pending.tier.colorHex}, transparent 68%)` }} />
            <span key={`white-${pullId}`} className="gacha-whiteout pointer-events-none absolute inset-0 bg-white" />
          </>
        )}
        {phase === "reveal" && (
          <div key={pullId} className="gacha-splash-zoom relative flex h-full flex-col items-center justify-center px-6 text-center">
            <span className="rcuet-orbit-cw pointer-events-none absolute h-72 w-72 rounded-full border border-dashed border-white/25" aria-hidden="true" />
            <div className={`relative rounded-full p-6 ${pending.fortune.level === "Thiên Mệnh" ? "gacha-ur-rainbow" : ""}`} style={{ boxShadow: `0 0 40px ${pending.tier.colorHex}` }}>
              {spirit === "mango" ? <MangoMark active={false} /> : <CatMark active={false} />}
            </div>
            <p className="mt-6 text-xs font-semibold tracking-[0.2em]" style={{ color: pending.tier.colorHex }}>{pending.tier.stars}</p>
            <div className="mt-2 flex gap-1 text-2xl" style={{ color: pending.tier.colorHex }}>
              {Array.from({ length: starCount }, (_, index) => (
                <span key={index} className="gacha-star-pop" style={{ animationDelay: `${index * 70}ms` }}>★</span>
              ))}
            </div>
            <h2 className="mt-3 text-3xl font-bold">{pending.fortune.level}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200">{pending.fortune.text}</p>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-300">
              {pending.offeringId === "tea" && <BobaMark className="h-4 w-4" />}
              {pending.blessing}
            </p>
            <div className="mt-8 flex gap-3">
              <button type="button" className="btn-primary" onClick={castWish}>Xin tiếp</button>
              <button type="button" className="rounded-xl border border-white/40 bg-white/10 px-3.5 text-sm font-semibold text-white" onClick={acceptWish}>Nhận quẻ</button>
            </div>
          </div>
        )}
      </div>
    )}
    </>
  );
}
