
const TOPICS = [
  "Giá Vàng SJC Tăng Sốc",
  "Trà Sữa Hành Lá",
  "Sơn Tùng MTP Comeback",
  "Nắng nóng 50 độ C",
  "Kẹt xe ở Ngã Tư Sở",
  "Vụ Án Vạn Thịnh Phát",
  "Review quán ăn bị chửi",
  "Sao kê từ thiện",
  "Drama Showbiz mới nhất",
  "Giá xăng lại tăng",
  "Chủ tịch lùa gà",
  "AI cướp việc làm"
];

const COUNTS = [
  "1.2M Bài viết",
  "500K Bài viết",
  "10.5K Bài viết",
  "2 Tỷ Bài viết",
  "3 bài viết"
]

export const generateTrends = () => {
  // Shuffle and pick 5
  return TOPICS
    .sort(() => 0.5 - Math.random())
    .slice(0, 5)
    .map(topic => ({
      topic,
      count: COUNTS[Math.floor(Math.random() * COUNTS.length)]
    }));
};
