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
 * Thêm 3–6 đánh giá trích nguyên văn từ Google Maps (giữ nguyên tên hiển thị của khách).
 * Không bịa đặt đánh giá và không gắn Schema AggregateRating theo hướng dẫn Google.
 */
export const VERBATIM_GOOGLE_REVIEWS: GoogleReviewItem[] = [];
