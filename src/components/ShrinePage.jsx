import { useEffect, useRef, useState } from "react";
import { Check, Copy, Sparkles, Trash2 } from "lucide-react";

const POINTS_KEY = "rcuet-shrine-points";
const WISHES_KEY = "rcuet-shrine-wishes";

const OFFERINGS = [
  { id: "tea", label: "Trà sữa full topping" },
  { id: "coffee", label: "☕ Cà phê chạy deadline" },
  { id: "notes", label: "📒 Đề cương đóng gáy" },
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
      <rect x="122" y="28" width="36" height="8" rx="2" fill="#1C1410" />
      <path d="M46 96c36 18 152 18 188 0" fill="none" stroke="#F8FAFC" strokeWidth="8" strokeLinecap="round" />
      <path d="M78 100l10 18M122 108l10 18M168 108l-10 18M206 100l-10 18" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function MangoRitual() {
  const leaves = [
    { left: "18%", x: "-42px", delay: "0ms" },
    { left: "62%", x: "36px", delay: "90ms" },
    { left: "46%", x: "12px", delay: "160ms" },
  ];
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-b from-[#1b1440] via-[#9a4a3a] to-[#14532d]" />
      <svg className="absolute inset-x-0 top-0 h-40 w-full" viewBox="0 0 800 160" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path d="M-10 48c140 36 220 8 300-24 100 46 190 54 320 8 70-22 140-8 210 20" fill="none" stroke="#166534" strokeWidth="16" strokeLinecap="round" />
        <path d="M150 42c34-30 72-22 86 8-30 12-58 8-86-8Z" fill="#22C55E" />
        <path d="M360 28c30-28 70-20 84 8-28 12-56 8-84-8Z" fill="#16A34A" />
        <path d="M560 40c32-30 76-20 90 10-32 12-60 8-90-10Z" fill="#4ADE80" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-emerald-950 via-emerald-800/85 to-transparent" />
      {leaves.map((leaf) => (
        <span
          key={leaf.left}
          className="rcuet-leaf-flutter absolute top-[28%] h-3 w-5 rounded-full bg-emerald-300"
          style={{ left: leaf.left, "--leaf-x": leaf.x, animationDelay: leaf.delay }}
        />
      ))}
      <span className="rcuet-leaf-flutter absolute left-[40%] top-[22%] h-2 w-2 rounded-full bg-amber-200" style={{ "--leaf-x": "16px", animationDelay: "40ms" }} />
      <span className="rcuet-leaf-flutter absolute left-[58%] top-[20%] h-2 w-2 rounded-full bg-yellow-100" style={{ "--leaf-x": "-18px", animationDelay: "130ms" }} />
      <div className="rcuet-mango-drop absolute left-1/2 top-[56%]">
        <MangoMark active={false} className="h-28 w-28" />
      </div>
    </div>
  );
}

function CatRitual({ color }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a1030] via-[#3b2a22] to-[#1c1410]" />
      <div className="absolute left-1/2 top-[16%] -translate-x-1/2">
        <CatMark active={false} className="h-40 w-40" />
      </div>
      <div className="absolute left-1/2 top-[46%] w-64 -translate-x-1/2">
        <div className="rcuet-saisen-impact relative">
          <SaisenBox />
          <span
            className="rcuet-bell-ripple absolute left-1/2 top-6 h-28 w-28 rounded-full border-2"
            style={{ borderColor: color, boxShadow: `0 0 18px ${color}` }}
          />
        </div>
      </div>
      <div className="rcuet-coin-toss absolute left-1/2 top-[44%] h-12 w-12">
        <LuckyCoin />
      </div>
    </div>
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
    setPhase("ritual");
    const timer = window.setTimeout(() => setPhase("reveal"), reduced ? 0 : 1500);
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
        {phase === "ritual" && (
          <button type="button" className="absolute inset-0 z-10 cursor-pointer appearance-none border-0 bg-transparent p-0" aria-label="Bỏ qua nghi thức" onClick={() => setPhase("reveal")}>
            <span className="absolute right-5 top-5 z-20 rounded-full border border-white/40 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-white">
              Bỏ qua ⏭
            </span>
            {spirit === "mango" ? <MangoRitual key={pullId} /> : <CatRitual key={pullId} color={pending.tier.colorHex} />}
          </button>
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
