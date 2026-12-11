import type { Place } from "./types";

const samplePlaces: readonly Place[] = [
  { id: "sample:my-khe", name: "Bãi biển Mỹ Khê", destination: "Đà Nẵng", category: "Tham quan", hours: "05:00–23:00", address: "Võ Nguyên Giáp, Phước Mỹ, Sơn Trà, Đà Nẵng", description: "Một trong sáu bãi biển quyến rũ nhất hành tinh với bãi cát trắng mịn và nhiều hoạt động thể thao biển.", estimatedPrice: 0, rating: 4.8, reviewCount: 1420 },
  { id: "sample:nam-danh", name: "Hải sản Năm Đảnh", destination: "Đà Nẵng", category: "Ăn uống", hours: "10:00–21:30", address: "K139/H59/38 Trần Quang Khải, Thọ Quang, Sơn Trà, Đà Nẵng", description: "Quán hải sản trứ danh với hải sản tươi sống và mức giá hợp lý.", estimatedPrice: 150000, rating: 4.6, reviewCount: 890 },
  { id: "sample:ut-tich", name: "Cà phê Út Tịch (Phố xưa)", destination: "Đà Nẵng", category: "Cà phê", hours: "06:30–22:30", address: "102 Bạch Đằng, Hải Châu, Đà Nẵng", description: "Không gian cà phê hoài niệm ven sông Hàn, nổi tiếng với cà phê muối.", estimatedPrice: 45000, rating: 4.7, reviewCount: 530 },
  { id: "sample:ba-na", name: "Sun World Bà Nà Hills & Cầu Vàng", destination: "Đà Nẵng", category: "Tham quan", hours: "08:00–17:30", address: "Thôn An Sơn, Hòa Ninh, Hòa Vang, Đà Nẵng", description: "Tổ hợp công viên giải trí trên đỉnh núi Chúa với Cầu Vàng nổi tiếng.", estimatedPrice: 900000, rating: 4.9, reviewCount: 3200 },
  { id: "sample:sala", name: "Khách sạn Sala Danang Beach Hotel", destination: "Đà Nẵng", category: "Lưu trú", hours: "Mở cửa cả ngày", address: "36–38 Lâm Hoành, Phước Mỹ, Sơn Trà, Đà Nẵng", description: "Khách sạn 4 sao sát biển Mỹ Khê với hồ bơi vô cực trên tầng thượng.", estimatedPrice: 850000, rating: 4.8, reviewCount: 420 },
  { id: "sample:cho-han", name: "Chợ Hàn Đà Nẵng (Đặc sản & Mua sắm)", destination: "Đà Nẵng", category: "Mua sắm", hours: "06:00–19:00", address: "119 Trần Phú, Hải Châu 1, Hải Châu, Đà Nẵng", description: "Khu chợ truyền thống sầm uất với đặc sản và quà lưu niệm miền Trung.", estimatedPrice: 200000, rating: 4.5, reviewCount: 1100 },
  { id: "sample:ca-phe-hoi-an", name: "Cà phê Phố Cũ", destination: "Hội An", category: "Cà phê", hours: "08:00–21:00", address: "Phố cổ Hội An, Quảng Nam", description: "Không gian cà phê yên bình trong lòng phố cổ Hội An.", estimatedPrice: 60000, rating: 4.6, reviewCount: 320 },
];

export const catalog = process.env.EXPO_PUBLIC_FAVORITES_DEMO === "1"
  ? samplePlaces
  : undefined;
