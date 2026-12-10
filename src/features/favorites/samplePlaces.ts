import type { Place } from "./types";

const samplePlaces: readonly Place[] = [
  { id: "sample:my-khe", name: "Bãi biển Mỹ Khê", destination: "Đà Nẵng", category: "Tham quan", hours: "05:00–23:00" },
  { id: "sample:cau-rong", name: "Cầu Rồng", destination: "Đà Nẵng", category: "Tham quan", hours: "Cả ngày" },
  { id: "sample:ca-phe-da-nang", name: "Cà phê Phố Cũ", destination: "Đà Nẵng", category: "Cà phê", hours: "07:00–22:00" },
  { id: "sample:ca-phe-hoi-an", name: "Cà phê Phố Cũ", destination: "Hội An", category: "Cà phê", hours: "08:00–21:00" },
  { id: "sample:pho-co", name: "Phố cổ Hội An", destination: "Hội An", category: "Tham quan", hours: "Cả ngày" },
];

export const catalog = process.env.EXPO_PUBLIC_FAVORITES_DEMO === "1"
  ? samplePlaces
  : undefined;
