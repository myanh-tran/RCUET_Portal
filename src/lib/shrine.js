// Góc xin vía: tiers, fortunes and the draw. No UI here.

export const POINTS_KEY = "rcuet-shrine-points";
export const WISHES_KEY = "rcuet-shrine-wishes";
export const LAST_KEY = "rcuet-shrine-last";

// ink: color printed on the cream card. glow: light that bursts behind it at the reveal.
export const DROP_WEIGHTS = [
  { level: "Thiên Mệnh", weight: 3, rarity: "UR", stars: 6, ink: "#A16207", glow: "#FDE68A", stamp: ["THIÊN", "MỆNH"], sparkles: 16, rays: true, foil: true },
  { level: "Đại Cát", weight: 12, rarity: "SSR", stars: 5, ink: "#B91C1C", glow: "#FBBF24", stamp: ["ĐẠI", "CÁT"], sparkles: 12, rays: true },
  { level: "Thượng Cát", weight: 20, rarity: "SR", stars: 4, ink: "#9D174D", glow: "#C084FC", stamp: ["THƯỢNG", "CÁT"], sparkles: 8 },
  { level: "Trung Cát", weight: 30, rarity: "R", stars: 3, ink: "#17525C", glow: "#38BDF8", stamp: ["TRUNG", "CÁT"], sparkles: 0 },
  { level: "Bình An", weight: 20, rarity: "N", stars: 2, ink: "#3F6212", glow: "#34D399", stamp: ["BÌNH", "AN"], sparkles: 0 },
  { level: "Tiểu Hung", weight: 10, rarity: "Cảnh báo", stars: 0, ink: "#92400E", glow: "#FB923C", stamp: ["TIỂU", "HUNG"], sparkles: 0, worry: true },
  { level: "Đại Hung", weight: 5, rarity: "Báo động", stars: 0, ink: "#1F2937", glow: "#EF4444", stamp: ["ĐẠI", "HUNG"], sparkles: 0, worry: true, shake: true },
];

export const SPIRITS = {
  mango: { id: "mango", name: "Xoài Thần", topic: "Thi cử, điểm số, qua môn và nhân phẩm học đường." },
  cat: { id: "cat", name: "Mèo Thần", topic: "Tài lộc, tình duyên, ví tiền và vạn sự hanh thông." },
};

export const MANGO_FORTUNES = [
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

export const CAT_FORTUNES = [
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

export function rollTier() {
  const total = DROP_WEIGHTS.reduce((sum, tier) => sum + tier.weight, 0);
  let roll = Math.random() * total;
  for (const tier of DROP_WEIGHTS) {
    roll -= tier.weight;
    if (roll < 0) return tier;
  }
  return DROP_WEIGHTS[DROP_WEIGHTS.length - 1];
}

export function drawGachaFortune(list, decks, previousText) {
  const tier = rollTier();
  const pool = list.filter((item) => item.level === tier.level);
  const source = pool.length ? pool : list;
  if (!decks[tier.level]) decks[tier.level] = [];
  return { fortune: drawFortune(source, decks[tier.level], previousText), tier };
}

export function tierOf(level) {
  return DROP_WEIGHTS.find((tier) => tier.level === level) || DROP_WEIGHTS[0];
}

export function readPoints() {
  try {
    const value = Number(localStorage.getItem(POINTS_KEY));
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

export function readWishes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(WISHES_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.text === "string" && item.id);
  } catch {
    return [];
  }
}

export function readLast() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LAST_KEY) || "null");
    if (!parsed || typeof parsed.text !== "string" || !DROP_WEIGHTS.some((tier) => tier.level === parsed.level)) return null;
    return {
      spirit: parsed.spirit === "cat" ? "cat" : "mango",
      level: parsed.level,
      text: parsed.text,
      number: Number(parsed.number) || 1,
    };
  } catch {
    return null;
  }
}

export function fortunesOf(spirit) {
  return spirit === "cat" ? CAT_FORTUNES : MANGO_FORTUNES;
}
