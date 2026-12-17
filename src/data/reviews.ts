export interface GoogleReviewItem {
  author: string;
  rating: number;
  dateLabel: string;
  text: string;
}

export const GOOGLE_MAPS_SUMMARY = {
  rating: "5.0",
  reviewCount: 150,
} as const;

/**
 * Đánh giá trích nguyên văn từ hồ sơ Google Maps Conic Computer (giữ nguyên tên hiển thị).
 * Không gắn Schema AggregateRating theo hướng dẫn của Google.
 */
export const VERBATIM_GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    author: "Trâm Bùi",
    rating: 5,
    dateLabel: "Tháng 11/2026",
    text: "Chủ tiệm nhiệt tình . Sửa máy rất tốt",
  },
  {
    author: "Vincent Handsome",
    rating: 5,
    dateLabel: "Tháng 11/2026",
    text: "Vệ sinh sạch sẽ, giá ngon bổ rẻ",
  },
  {
    author: "khôi minh",
    rating: 5,
    dateLabel: "Tháng 11/2026",
    text: "Dịch vụ rất tốt, sửa máy tính tận nhà có tâm. Cần hỗ trợ nhỏ là hỗ trợ miễn phí không lấy tiền luôn",
  },
];
