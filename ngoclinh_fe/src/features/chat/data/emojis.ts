export interface ChatEmoji {
  emoji: string;
  label: string;
}

function entries(value: string): ChatEmoji[] {
  return value.split(';').map((entry) => {
    const [emoji, label] = entry.trim().split('|');
    return { emoji, label };
  });
}

export const EMOJI_GROUPS = [
  {
    id: 'faces', label: 'Cảm xúc',
    items: entries('😀|Cười vui;😃|Vui vẻ;😄|Cười tươi;😁|Cười rạng rỡ;😆|Cười híp mắt;😅|Cười ngại;😂|Cười ra nước mắt;🤣|Cười lăn lộn;😊|Mỉm cười;🙂|Cười nhẹ;🙃|Mặt ngược;😉|Nháy mắt;😍|Mắt trái tim;🥰|Yêu thương;😘|Gửi nụ hôn;😗|Hôn;😋|Ngon miệng;😛|Lè lưỡi;😜|Tinh nghịch;🤪|Vui nhộn;😎|Ngầu kính đen;🤓|Chăm học;🧐|Suy xét;🤔|Suy nghĩ;🤭|Che miệng cười;🤫|Im lặng;🤗|Ôm;🥳|Tiệc tùng;😇|Thiên thần;🥺|Năn nỉ;🥹|Xúc động;😌|Nhẹ nhõm;😴|Buồn ngủ;🥱|Ngáp;😢|Buồn khóc;😭|Khóc lớn;😤|Giận dỗi;😡|Tức giận;😱|Hoảng hốt;😮|Ngạc nhiên;😳|Đỏ mặt;😬|Bối rối;🙄|Đảo mắt;😐|Bình thường;🤐|Giữ bí mật;🤒|Ốm sốt;🤧|Hắt hơi;😷|Khẩu trang'),
  },
  {
    id: 'gestures', label: 'Cử chỉ',
    items: entries('👍|Thích đồng ý;👎|Không đồng ý;👏|Vỗ tay;🙌|Hoan hô;👐|Dang tay;🤲|Đón nhận;🙏|Cảm ơn cầu nguyện;🤝|Bắt tay;💪|Cố lên mạnh mẽ;👋|Vẫy tay chào;🤚|Giơ tay;✋|Dừng lại;👌|Được ổn;🤌|Chụm ngón tay;✌️|Chiến thắng;🤞|May mắn;🤟|Yêu bạn;🤘|Rock;🤙|Gọi điện;👈|Chỉ trái;👉|Chỉ phải;👆|Chỉ lên;👇|Chỉ xuống;☝️|Chú ý;✍️|Viết bài;💅|Sơn móng;🤳|Chụp ảnh;🫶|Tay trái tim'),
  },
  {
    id: 'hearts', label: 'Tình cảm',
    items: entries('❤️|Trái tim đỏ yêu;🧡|Trái tim cam;💛|Trái tim vàng;💚|Trái tim xanh lá;💙|Trái tim xanh dương;💜|Trái tim tím;🖤|Trái tim đen;🤍|Trái tim trắng;🤎|Trái tim nâu;🩷|Trái tim hồng;🩵|Trái tim xanh nhạt;💔|Tan vỡ;❤️‍🔥|Yêu cháy bỏng;❤️‍🩹|Chữa lành;💕|Hai trái tim;💞|Tim xoay;💓|Tim đập;💗|Tim lớn;💖|Tim lấp lánh;💘|Trúng tiếng sét;💝|Quà tình yêu;💟|Trang trí tim;💌|Thư tình;💋|Nụ hôn'),
  },
  {
    id: 'nature', label: 'Thiên nhiên',
    items: entries('🐾|Dấu chân;🐶|Chó;🐱|Mèo;😺|Mèo vui;😸|Mèo cười;😹|Mèo cười ra nước mắt;😻|Mèo yêu;🐰|Thỏ;🐻|Gấu;🐼|Gấu trúc;🐨|Gấu koala;🐯|Hổ;🦁|Sư tử;🐷|Heo;🐸|Ếch;🐵|Khỉ;🙈|Khỉ che mắt;🙉|Khỉ che tai;🙊|Khỉ che miệng;🐥|Gà con;🐧|Chim cánh cụt;🦄|Kỳ lân;🦋|Bướm;🐝|Ong;🐢|Rùa;🐬|Cá heo;🌸|Hoa anh đào;🌷|Hoa tulip;🌻|Hoa hướng dương;🌹|Hoa hồng;🍀|Cỏ may mắn;🌱|Mầm cây;🌈|Cầu vồng;☀️|Mặt trời;🌙|Mặt trăng;⭐|Ngôi sao;🌟|Sao sáng;✨|Lấp lánh;🔥|Lửa;❄️|Tuyết'),
  },
  {
    id: 'food', label: 'Ăn uống',
    items: entries('☕|Cà phê;🧋|Trà sữa;🍵|Trà;🥤|Nước uống;🧃|Nước ép;🥛|Sữa;🧊|Đá lạnh;🍎|Táo;🍊|Cam;🍋|Chanh;🍉|Dưa hấu;🍇|Nho;🍓|Dâu tây;🍒|Anh đào;🥭|Xoài;🍍|Dứa;🥑|Bơ;🍌|Chuối;🍔|Bánh hamburger;🍟|Khoai tây chiên;🍕|Pizza;🌭|Xúc xích;🥪|Bánh mì;🍜|Mì phở;🍚|Cơm;🍣|Sushi;🍱|Cơm hộp;🥗|Rau salad;🍰|Bánh ngọt;🎂|Bánh sinh nhật;🍩|Bánh vòng;🍪|Bánh quy;🍫|Sô cô la;🍬|Kẹo;🍦|Kem;🍿|Bỏng ngô'),
  },
  {
    id: 'activities', label: 'Hoạt động',
    items: entries('🎉|Chúc mừng;🎊|Pháo giấy;🎈|Bóng bay;🎁|Quà tặng;🎀|Nơ;🏆|Cúp chiến thắng;🥇|Huy chương vàng;🏅|Thành tích;🎯|Mục tiêu;⚽|Bóng đá;🏀|Bóng rổ;🏸|Cầu lông;🎾|Quần vợt;🏓|Bóng bàn;🏊|Bơi;🚴|Đạp xe;🏃|Chạy bộ;🧘|Thiền yoga;🎮|Trò chơi;🎲|Xúc xắc;🎨|Vẽ tranh;🎵|Âm nhạc;🎶|Nốt nhạc;🎤|Hát;🎧|Tai nghe;🎸|Đàn guitar;🎹|Piano;🎬|Phim'),
  },
  {
    id: 'travel', label: 'Đi lại',
    items: entries('🏠|Nhà;🏡|Nhà vườn;🏫|Trường học;🏢|Văn phòng;🏥|Bệnh viện;🏖️|Bãi biển;🏕️|Cắm trại;⛰️|Núi;🌍|Trái đất;🗺️|Bản đồ;🚗|Ô tô;🚕|Taxi;🚌|Xe buýt;🚲|Xe đạp;🛵|Xe máy;🚆|Tàu hỏa;✈️|Máy bay;🚀|Tên lửa;🛸|Đĩa bay;⛵|Thuyền buồm;🚦|Đèn giao thông;⛽|Xăng;🧳|Vali;🌅|Bình minh'),
  },
  {
    id: 'objects', label: 'Đồ vật',
    items: entries('📚|Sách học tập;📖|Đọc sách;📒|Sổ ghi chép;📝|Ghi chú;✏️|Bút chì;🖊️|Bút viết;📏|Thước kẻ;🎓|Tốt nghiệp;🎒|Cặp sách;💡|Ý tưởng;📅|Lịch;⏰|Đồng hồ báo thức;⏳|Đợi chờ;📌|Ghim;📍|Vị trí;📎|Đính kèm;📂|Thư mục;💻|Máy tính;📱|Điện thoại;📷|Máy ảnh;💬|Tin nhắn;📣|Thông báo;🔔|Chuông;🔒|Khóa bảo mật;🔑|Chìa khóa;💰|Tiền;💸|Chi tiền học phí;💳|Thẻ thanh toán;✅|Hoàn thành đúng;❌|Sai hủy;❓|Câu hỏi;❗|Chú ý quan trọng;💯|Một trăm điểm;🔄|Làm lại;💤|Ngủ;💥|Bùng nổ'),
  },
];

export function normalizeEmojiSearch(value: string): string {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
}
