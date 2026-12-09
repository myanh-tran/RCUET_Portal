import { useEffect, useRef, useState } from "react";
import { Check, Copy, Sparkles, Trash2 } from "lucide-react";

const POINTS_KEY = "rcuet-shrine-points";
const WISHES_KEY = "rcuet-shrine-wishes";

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
  { level: "Thiên Mệnh", text: "Thiên mệnh giáng lâm: ôn đúng ba trang cuối slide, đề thi hỏi y hệt từ câu đầu tới câu cuối." },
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
  { level: "Thiên Mệnh", text: "Tài lộc đổ về: học bổng, tiền gia sư và lì xì phụ huynh rủ nhau vào ví trong cùng một buổi chiều." },
  { level: "Thiên Mệnh", text: "Duyên trời định: crush nhắn trước, rủ đi uống trà sữa, còn chủ động trả tiền không cần bạn rút ví." },
  { level: "Thiên Mệnh", text: "Ví như được phù hộ: cuối tháng vẫn dư một khoản, đủ khao cả nhóm mà không phải nhìn giá." },
  { level: "Đại Cát", text: "Săn sale trúng món định mua từ đầu kỳ, giá rẻ đến mức bạn phải kiểm tra lại đơn cho chắc." },
  { level: "Đại Cát", text: "Người thương thầm chủ động hỏi bài rồi ngồi cạnh đúng buổi bạn quên mang bút." },
  { level: "Đại Cát", text: "Tiền làm thêm về sớm, kịp đóng tiền nhà và còn dư một phần trà sữa full topping." },
  { level: "Đại Cát", text: "Đi họp lớp gặp đúng người hay cười, số điện thoại được gửi sang trước khi tan." },
  { level: "Đại Cát", text: "Quên mang ô thì vừa bước tới cổng trời tạnh, còn được bạn cùng phòng cho quá giang." },
  { level: "Thượng Cát", text: "Ví hơi mỏng nhưng hôm nay ai cũng rủ trả trước, bạn chỉ cần cười và nói cảm ơn." },
  { level: "Thượng Cát", text: "Tin nhắn crush hiện đúng lúc bạn đang định tắt máy đi ngủ, câu chuyện kéo dài rất khéo." },
  { level: "Thượng Cát", text: "Tìm thấy tờ tiền tưởng đã rơi, nằm gọn trong túi áo khoác từ tuần trước." },
  { level: "Thượng Cát", text: "Hàng quán quen tặng thêm một phần, không phải vì sinh nhật mà vì bạn là khách quen dễ thương." },
  { level: "Thượng Cát", text: "Người ngồi cạnh trên xe buýt nhường chỗ, rồi tình cờ học cùng khoa." },
  { level: "Thượng Cát", text: "Chuyển khoản nhầm được trả lại ngay, kèm một câu chúc thi tốt." },
  { level: "Trung Cát", text: "Chưa có người yêu, nhưng ví vẫn dương sau cuối tuần và không ai đòi tiền trà sữa." },
  { level: "Trung Cát", text: "Được tiền bối bao một ly cà phê đúng lúc bụng đang réo." },
  { level: "Trung Cát", text: "Mã giảm giá còn hạn, áp vào đơn mì cay vừa khít." },
  { level: "Trung Cát", text: "Bạn cùng phòng nhớ sinh nhật sớm một ngày, quà nhỏ nhưng đúng ý." },
  { level: "Trung Cát", text: "Đi chợ cuối tháng vẫn mua đủ đồ ăn cả tuần, không phải sống bằng mì tôm." },
  { level: "Trung Cát", text: "Người bạn thích trả lời tin nhắn trong ngày, không để bạn nhìn màn hình đến khuya." },
  { level: "Bình An", text: "Một ngày ví không kêu, tim không loạn: đi học, về phòng, cơm nước đủ." },
  { level: "Bình An", text: "Thẻ ngân hàng nằm đúng ngăn, không phải lật tung balo trước quầy." },
  { level: "Bình An", text: "Không ai rủ đi chơi xa lúc ví đang mỏng, nhóm tự giác ở nhà nấu mì." },
  { level: "Bình An", text: "Thời tiết dễ chịu, phù hợp đi bộ cho đỡ tốn xe." },
  { level: "Bình An", text: "Hôm nay không có đơn hàng nào tự đặt lúc nửa đêm." },
  { level: "Tiểu Hung", text: "Đừng mở app bán hàng lúc 1 giờ sáng, giỏ hàng đang nhìn bạn rất tình cảm." },
  { level: "Tiểu Hung", text: "Cẩn thận quên ví ở phòng khi đã ra đến cổng, quay lại còn kịp." },
  { level: "Tiểu Hung", text: "Đọc tin nhắn crush quá nhiều dễ trễ buổi hẹn với hội bạn, nhớ trả lời cả hai." },
  { level: "Tiểu Hung", text: "Trời dễ mưa đúng lúc bạn mặc áo đẹp đi chơi, mang theo ô cho chắc." },
  { level: "Đại Hung", text: "Báo động ví: mấy đơn lúc nửa đêm sắp trừ sạch tiền ăn đến hết tháng." },
  { level: "Đại Hung", text: "Đừng cho mượn tiền khi chính bạn còn đang đếm từng tờ, tuần này chưa phải lúc hào phóng." },
  { level: "Đại Hung", text: "Ngủ quên báo thức đúng ngày hẹn, hãy kiểm tra đồng hồ trước khi đặt thêm một cuộc hẹn." },
  { level: "Đại Hung", text: "Cẩn thận làm rơi thẻ xe, chìa khóa hoặc tai nghe, hôm nay đồ đạc rất hay đi lạc." },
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

const TIER_BADGE = {
  "Thiên Mệnh": "border-amber-800 bg-amber-100 text-amber-950 dark:border-amber-200 dark:bg-amber-400/20 dark:text-amber-50",
  "Đại Cát": "border-yellow-800 bg-yellow-100 text-yellow-950 dark:border-yellow-200 dark:bg-yellow-400/20 dark:text-yellow-50",
  "Thượng Cát": "border-fuchsia-800 bg-fuchsia-100 text-fuchsia-950 dark:border-fuchsia-200 dark:bg-fuchsia-400/20 dark:text-fuchsia-50",
  "Trung Cát": "border-sky-800 bg-sky-100 text-sky-950 dark:border-sky-200 dark:bg-sky-400/20 dark:text-sky-50",
  "Bình An": "border-emerald-800 bg-emerald-100 text-emerald-950 dark:border-emerald-200 dark:bg-emerald-400/20 dark:text-emerald-50",
  "Tiểu Hung": "border-orange-800 bg-orange-100 text-orange-950 dark:border-orange-200 dark:bg-orange-400/20 dark:text-orange-50",
  "Đại Hung": "border-red-800 bg-red-100 text-red-950 dark:border-red-200 dark:bg-red-400/20 dark:text-red-50",
};

function MangoMark({ active, className = "mx-auto h-36 w-36" }) {
  return (
    <svg
      viewBox="0 0 128 128"
      className={`${className} select-none drop-shadow-sm ${active ? "rcuet-spirit-bless" : ""}`}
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

function CatMark({ active, className = "mx-auto h-36 w-36" }) {
  return (
    <svg
      viewBox="0 0 128 128"
      className={`${className} select-none drop-shadow-sm ${active ? "rcuet-spirit-bless" : ""}`}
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

function LuckyCoin() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#FBBF24" stroke="#B45309" strokeWidth="4" />
      <circle cx="32" cy="32" r="9" fill="#3B2414" />
    </svg>
  );
}

function SaisenBox() {
  return (
    <svg viewBox="0 0 280 170" className="w-full" aria-hidden="true">
      <rect x="24" y="48" width="232" height="104" rx="10" fill="#92400E" stroke="#78350F" strokeWidth="4" />
      <rect x="40" y="22" width="200" height="36" rx="6" fill="#B45309" stroke="#7C2D12" strokeWidth="3" />
      <path d="M52 32h176M52 40h176M52 48h176" stroke="#7C2D12" strokeWidth="3" />
      <rect x="118" y="26" width="44" height="16" rx="3" fill="#1C1410" />
      <path d="M46 96c36 18 152 18 188 0" fill="none" stroke="#F8FAFC" strokeWidth="8" strokeLinecap="round" />
      <path d="M78 100l10 18M122 108l10 18M168 108l-10 18M206 100l-10 18" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function RipeMango({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M2-6c2-16 8-26 16-30" fill="none" stroke="#365314" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M0-4c18-16 40-12 50 2-16 10-34 10-50-2Z" fill="#84CC16" />
      <path d="M0 0c-34 2-58 30-52 72 6 38 36 62 68 54 38-10 58-42 50-78C56 16 26-2 0 0Z" fill="url(#mango-ripe)" />
      <path d="M-18 22c-12 18-12 36-4 50 12-14 16-32 10-48-2-2-4-2-6-2Z" fill="#FEF9C3" opacity="0.7" />
      <path d="M14 30c16 10 24 26 20 42-16-8-26-22-26-38 2-2 4-3 6-4Z" fill="#FB7185" opacity="0.38" />
    </g>
  );
}

function MangoRitual({ color, level }) {
  const fruits = [
    [390, 250, 0.72],
    [520, 210, 0.8],
    [860, 200, 0.78],
    [1040, 240, 0.7],
    [300, 330, 0.66],
    [1160, 300, 0.74],
    [640, 170, 0.68],
  ];
  const leaves = [
    [620, 430, "-40px", "0.5s"],
    [760, 450, "36px", "0.58s"],
    [500, 470, "-18px", "0.66s"],
    [880, 440, "24px", "0.62s"],
    [700, 480, "8px", "0.7s"],
    [420, 500, "-28px", "0.74s"],
    [980, 490, "20px", "0.68s"],
    [560, 510, "14px", "0.8s"],
    [820, 520, "-12px", "0.76s"],
  ];
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="mango-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="38%" stopColor="#7C2D12" />
          <stop offset="68%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <radialGradient id="mango-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#FDBA74" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FDBA74" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mango-ripe" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
        <linearGradient id="bark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#451A03" />
          <stop offset="55%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
        <radialGradient id="hero-aura" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#mango-sky)" />
      <circle cx="760" cy="250" r="150" fill="url(#mango-sun)" />
      <g className="rcuet-cloud-drift" fill="#FDE68A" opacity="0.35">
        <path d="M180 160c40-36 110-28 130 10 30-20 80-8 84 22-40 8-90 4-214-32Z" />
        <path d="M1080 120c46-30 120-18 132 16 28-16 70-4 74 20-48 6-100 2-206-36Z" />
      </g>
      <path d="M0 760c180-70 320-40 480-90 180-56 300-20 460-70 160-48 300-10 500 40v260H0Z" fill="#14532D" />
      <path d="M0 810c200-50 360-20 540-70 200-56 340-16 520-60 140-34 250-8 380 24v196H0Z" fill="#166534" />
      <path d="M0 860c240-36 420-10 640-48 180-30 320-8 800 28v60H0Z" fill="#15803D" opacity="0.85" />
      <g className="rcuet-canopy-sway">
        <path d="M180 360c80-180 220-250 400-250 40 0 70 10 100 24-20-90 40-150 140-160 120-12 220 40 250 120 90-70 230-60 300 10 80 70 70 180 10 250-90 40-220 20-1200-14Z" fill="#064E3B" />
        <path d="M240 330c90-150 240-200 380-190 50 4 90 20 120 40-10-70 50-120 130-124 100-6 180 40 200 100 80-50 190-30 240 30 60 60 40 150-10 200-120 30-250 10-1060-56Z" fill="#15803D" />
        <path d="M300 280c70-90 180-120 280-100 30 8 50 20 70 34 10-40 50-70 100-68 70 4 120 40 130 80 50-30 120-16 150 24 30 40 16 90-8 120-80 16-160 6-722-90Z" fill="#4ADE80" />
        <path d="M420 240c40-30 90-20 110 8 20-16 60-10 70 10-40 6-90 4-180-18Z" fill="#A3E635" />
        <path d="M980 220c46-28 100-12 114 14 18-12 54-6 64 12-42 6-96 2-178-26Z" fill="#A3E635" />
      </g>
      <path d="M690 860c-10-160-6-300 20-430 10-50 30-90 20-140-8 60 6 120 16 190 16 140 8 280-10 380Z" fill="url(#bark)" />
      <path d="M720 470c-8 80-4 160 6 250" fill="none" stroke="#F59E0B" strokeWidth="3" opacity="0.35" />
      <path d="M700 560c-8 40 4 70 10 110" fill="none" stroke="#92400E" strokeWidth="4" opacity="0.55" />
      <path d="M660 840c-80 20-180 10-280-20-70-22-140-10-200 16" fill="none" stroke="#451A03" strokeWidth="18" strokeLinecap="round" />
      <path d="M790 845c90 16 190 6 300-24 80-22 150-8 220 18" fill="none" stroke="#451A03" strokeWidth="18" strokeLinecap="round" />
      <path d="M710 500C560 450 400 430 250 390M730 460C900 400 1080 380 1240 340M700 420C560 340 460 300 360 250M760 400C920 330 1060 300 1180 270" fill="none" stroke="#5C2E0B" strokeWidth="14" strokeLinecap="round" />
      {fruits.map(([x, y, scale]) => (
        <RipeMango key={`${x}-${y}`} x={x} y={y} scale={scale} />
      ))}
      <g id="hero-mango" className="rcuet-mango-drop">
        <g transform="translate(720 390)">
          <ellipse cx="0" cy="30" rx="78" ry="70" fill="url(#hero-aura)" />
          {level === "Thiên Mệnh" && <ellipse cx="0" cy="30" rx="64" ry="58" fill="none" stroke="#FDE68A" strokeWidth="3" className="gacha-ur-rainbow" />}
          <path d="M2-6c2-16 8-26 16-30" fill="none" stroke="#365314" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M0-4c18-16 40-12 50 2-16 10-34 10-50-2Z" fill="#84CC16" />
          <path d="M0 0c-34 2-58 30-52 72 6 38 36 62 68 54 38-10 58-42 50-78C56 16 26-2 0 0Z" fill="url(#mango-ripe)" stroke={color} strokeWidth="3" />
          <path d="M-18 22c-12 18-12 36-4 50 12-14 16-32 10-48Z" fill="#FEF9C3" opacity="0.75" />
          <path d="M14 30c16 10 24 26 20 42-16-8-26-22-26-38Z" fill="#FB7185" opacity="0.4" />
          <circle cx="-8" cy="36" r="3" fill="#451A03" />
          <circle cx="16" cy="36" r="3" fill="#451A03" />
          <path d="M-2 46c4 4 10 4 14 0" fill="none" stroke="#451A03" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </g>
      {leaves.map(([x, y, drift, delay]) => (
        <path
          key={`${x}-${delay}`}
          className="rcuet-leaf-flutter"
          d={`M${x} ${y}c8-12 18-14 24-4-8 2-16 8-24 12-6-2-8-6 0-8Z`}
          fill="#4ADE80"
          style={{ "--leaf-x": drift, animationDelay: delay }}
        />
      ))}
      <circle className="rcuet-bell-ripple" cx="720" cy="800" r="36" fill="none" stroke={color} strokeWidth="4" style={{ animationDelay: "1.15s" }} />
      <circle className="rcuet-bell-ripple" cx="720" cy="800" r="22" fill="none" stroke={color} strokeWidth="3" style={{ animationDelay: "1.22s" }} />
    </svg>
  );
}

function CatRitual({ color }) {
  const petals = Array.from({ length: 18 }, (_, index) => ({
    x: 80 + (index * 76) % 1320,
    delay: `${index * 70}ms`,
    drift: `${(index % 2 === 0 ? -1 : 1) * (30 + (index % 5) * 18)}px`,
    tint: index % 3 === 0 ? color : "#F9A8D4",
  }));
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090D16" />
          <stop offset="48%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF9C7" />
          <stop offset="40%" stopColor="#E2E8F0" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="torii-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id="box-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <clipPath id="saisen-slot">
          <rect x="650" y="280" width="140" height="480" />
        </clipPath>
      </defs>
      <rect width="1440" height="900" fill="url(#night-sky)" />
      <circle cx="1080" cy="150" r="120" fill="url(#moon-glow)" />
      <circle cx="1080" cy="150" r="46" fill="#FEF9C7" />
      {[180, 260, 420, 640, 900, 1240, 1320].map((x, index) => (
        <circle key={x} cx={x} cy={80 + (index % 3) * 36} r="1.6" fill="#FEF9C7" opacity="0.85" />
      ))}
      <path d="M0 760c160-20 280-8 420-28 180-26 300-6 480-30 200-28 340-4 540 16v182H0Z" fill="#292524" />
      <path d="M40 790h180M280 820h220M560 800h160M780 830h240M1080 805h220" stroke="#44403C" strokeWidth="8" strokeLinecap="round" />
      <g className="rcuet-lantern-ignite">
        <path d="M210 700h70v18h-70ZM226 620h38v80h-38Z" fill="#57534E" />
        <path d="M220 560h50c8 20 8 40 0 70h-50c-8-30-8-50 0-70Z" fill="#FDE047" />
        <path d="M1160 700h70v18h-70ZM1176 620h38v80h-38Z" fill="#57534E" />
        <path d="M1170 560h50c8 20 8 40 0 70h-50c-8-30-8-50 0-70Z" fill="#FDE047" />
      </g>
      <g>
        <path d="M430 700h80v36h-80ZM930 700h80v36h-80Z" fill="#D6D3D1" />
        <path d="M470 250h70v450h-70ZM900 250h70v450h-70Z" fill="url(#torii-red)" />
        <path d="M390 250c40-28 220-36 330-36s290 8 330 36c-20 22-80 34-330 34s-310-12-330-34Z" fill="#7F1D1D" />
        <path d="M360 300h720v42H360Z" fill="url(#torii-red)" />
        <path d="M520 250c40 16 120 28 200 28s160-12 200-28" fill="none" stroke="#FECACA" strokeWidth="8" />
        <path d="M620 278c20 18 50 28 100 28s80-10 100-28" fill="none" stroke="#F8FAFC" strokeWidth="6" />
        <path d="M700 306l-10 22M740 306l10 22M780 306l-8 22" stroke="#F8FAFC" strokeWidth="3" />
      </g>
      <g className="rcuet-suzu-ring">
        <path d="M720 250v36" stroke="#FECACA" strokeWidth="4" />
        <path d="M688 300c0-22 14-36 32-36s32 14 32 36v28c12 8 18 16 18 22H670c0-6 6-14 18-22v-28Z" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
        <circle cx="720" cy="362" r="6" fill="#92400E" />
      </g>
      <foreignObject x="620" y="430" width="200" height="210">
        <div xmlns="http://www.w3.org/1999/xhtml" className="flex justify-center">
          <CatMark active={false} className="h-40 w-40" />
        </div>
      </foreignObject>
      <g className="rcuet-saisen-impact">
        <path d="M600 640h240v150c0 16-16 28-36 28H636c-20 0-36-12-36-28V640Z" fill="url(#box-wood)" />
        <path d="M618 668h204M618 696h204M618 724h204" stroke="#7C2D12" strokeWidth="4" />
        <path d="M630 760c50 16 130 16 180 0" fill="none" stroke="#F8FAFC" strokeWidth="8" />
        <path d="M660 764l8 16M720 770l8 16M780 764l-8 16" stroke="#EF4444" strokeWidth="4" />
      </g>
      <g className="rcuet-saisen-impact">
        <path d="M590 612h260v28H590Z" fill="#92400E" />
        <path d="M610 620h220M610 630h220" stroke="#7C2D12" strokeWidth="3" />
        <rect x="688" y="616" width="64" height="14" rx="3" fill="#1C1410" />
      </g>
      <g clipPath="url(#saisen-slot)">
        <g className="rcuet-coin-toss">
          <g transform="translate(720 624)">
            <circle r="22" fill="#FBBF24" stroke="#B45309" strokeWidth="4" />
            <circle r="7" fill="#1C1410" />
          </g>
        </g>
      </g>
      {petals.map((petal) => (
        <path
          key={`${petal.x}-${petal.delay}`}
          className="rcuet-sakura-fall"
          d={`M${petal.x} 90c8 10 8 18 0 26-8-8-8-16 0-26Zm0 13c10-4 16 2 14 10-10-2-16-6-14-10Zm0 13c-10-4-16 2-14 10 10-2 16-6 14-10Z`}
          fill={petal.tint}
          style={{ "--sakura-x": petal.drift, animationDelay: petal.delay }}
        />
      ))}
      <circle className="rcuet-bell-ripple" cx="720" cy="330" r="28" fill="none" stroke={color} strokeWidth="3" style={{ animationDelay: "0.76s" }} />
      <circle className="rcuet-bell-ripple" cx="720" cy="330" r="16" fill="none" stroke={color} strokeWidth="2" style={{ animationDelay: "0.88s" }} />
    </svg>
  );
}

export function ShrinePage() {
  const [spirit, setSpirit] = useState("mango");
  const [points, setPoints] = useState(readPoints);
  const [fortune, setFortune] = useState(MANGO_FORTUNES[0]);
  const decks = useRef({ mango: {}, cat: {} });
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

  const pullToken = useRef(0);

  useEffect(() => {
    if (pullId === 0) return undefined;
    const token = pullId;
    pullToken.current = token;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase("ritual");
    const timer = window.setTimeout(() => {
      if (pullToken.current !== token) return;
      setPhase("reveal");
    }, reduced ? 0 : 1700);
    return () => window.clearTimeout(timer);
  }, [pullId]);

  useEffect(() => {
    if (phase !== "ritual") return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setPhase("reveal");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const castWish = () => {
    const list = spirit === "mango" ? MANGO_FORTUNES : CAT_FORTUNES;
    const drawn = drawGachaFortune(list, decks.current[spirit], pending?.fortune.text || fortune.text);
    setPending({
      fortune: drawn.fortune,
      tier: drawn.tier,
    });
    setPoints((value) => value + 1);
    setPullId((value) => value + 1);
  };

  const acceptWish = () => {
    if (!pending) return;
    pullToken.current = 0;
    setFortune(pending.fortune);
    setCopied(false);
    setPhase("");
  };

  const chooseSpirit = (id) => {
    if (id === spirit) return;
    const first = id === "mango" ? MANGO_FORTUNES[0] : CAT_FORTUNES[0];
    setSpirit(id);
    setFortune(first);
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
              Giải tỏa căng thẳng trước kỳ thi, bảo vệ đồ án và những đêm ôn bài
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
              {spirit === "mango"
                ? "Chuyên độ: thi cử, điểm số, qua môn và nhân phẩm học đường."
                : "Chuyên độ: tài lộc, tình duyên, ví tiền rủng rỉnh và vạn sự hanh thông."}
            </p>
            <div className="mt-4 grid min-h-48 place-items-center">
              {spirit === "mango" ? <MangoMark active={false} /> : <CatMark active={false} />}
            </div>
            <div className="mt-5 flex justify-center">
              <button type="button" className="btn-primary" onClick={castWish}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Thành tâm thắp hương xin vía
              </button>
            </div>
          </section>

          <div className="mt-6 space-y-5 lg:col-span-5 lg:mt-0">
            <section
              key={`${spirit}-${pullId}`}
              className={`rounded-2xl border-2 bg-surface-card p-5 shadow-sm dark:shadow-none ${TIER_BADGE[fortune.level]} ${
                fortune.level === "Thiên Mệnh"
                  ? "rcuet-ur-card rcuet-card-sheen"
                  : fortune.level === "Đại Cát"
                    ? "rcuet-card-sheen rcuet-fortune-reveal"
                    : fortune.level === "Đại Hung"
                      ? "rcuet-shake"
                      : "rcuet-fortune-reveal"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide">Quẻ vía hôm nay</p>
              <p className="mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold">
                {tierOf(fortune.level).stars} {fortune.level}
              </p>
              <p className="mt-3 text-sm leading-6">{fortune.text}</p>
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
      <div className={`fixed inset-0 z-50 h-screen w-screen overflow-hidden text-white ${phase === "reveal" && pending.fortune.level === "Đại Hung" ? "gacha-shake" : ""}`}>
        {phase === "ritual" && (
          <div className="absolute inset-0" onClick={() => setPhase("reveal")}>
            <button
              type="button"
              className="fixed right-6 top-6 z-30 rounded-full border border-white/40 bg-black/30 px-3 py-1.5 text-xs font-semibold tracking-wide text-white"
              onClick={(event) => {
                event.stopPropagation();
                setPhase("reveal");
              }}
            >
              Bỏ qua ⏭
            </button>
            {spirit === "mango" ? (
              <MangoRitual key={pullId} color={pending.tier.colorHex} level={pending.fortune.level} />
            ) : (
              <CatRitual key={pullId} color={pending.tier.colorHex} />
            )}
          </div>
        )}
        {phase === "reveal" && (
          <div key={pullId} className="gacha-splash-zoom relative flex h-full items-center justify-center bg-slate-950/75 px-4">
            <article
              className={`w-full max-w-md rounded-3xl border-2 bg-slate-950/90 p-7 text-center shadow-2xl backdrop-blur-xl ${
                pending.fortune.level === "Thiên Mệnh" ? "gacha-ur-rainbow" : ""
              } ${pending.fortune.level === "Đại Hung" ? "gacha-shake" : ""}`}
              style={{ borderColor: pending.tier.colorHex, boxShadow: `0 0 36px ${pending.tier.colorHex}` }}
            >
              {spirit === "mango" ? <MangoMark active={false} className="mx-auto h-24 w-24" /> : <CatMark active={false} className="mx-auto h-24 w-24" />}
              {starCount > 0 ? (
                <div className="mt-2 flex justify-center gap-1 text-2xl" style={{ color: pending.tier.colorHex }}>
                  {Array.from({ length: starCount }, (_, index) => (
                    <span key={index} className="gacha-star-pop" style={{ animationDelay: `${index * 70}ms` }}>★</span>
                  ))}
                </div>
              ) : (
                <p className={`mx-auto mt-3 inline-flex rounded-full px-3 py-1 text-sm font-bold text-white ${pending.fortune.level === "Đại Hung" ? "bg-red-600" : "bg-orange-600"}`}>
                  {pending.fortune.level === "Đại Hung" ? "Báo động" : "Cảnh báo"}
                </p>
              )}
              <h2 className="mt-3 text-3xl font-bold">{pending.fortune.level}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-100">{pending.fortune.text}</p>
              <div className="mt-8 flex gap-3">
                <button type="button" className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-accent-700 text-sm font-semibold text-white" onClick={castWish}>
                  Xin tiếp
                </button>
                <button type="button" className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-white/40 bg-white/10 text-sm font-semibold text-white" onClick={acceptWish}>
                  Nhận quẻ
                </button>
              </div>
            </article>
          </div>
        )}
      </div>
    )}
    </>
  );
}
