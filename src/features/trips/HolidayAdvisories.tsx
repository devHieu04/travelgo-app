import { Link, type Href } from "expo-router";
import { Text, View } from "react-native";

import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { useTripData } from "./useTripData";

type Period = {
  id: string; name: string; startsOn: string; endsOn: string;
  surchargePercentMin: number | null; surchargePercentMax: number | null;
  note: string | null; sourceUrl: string | null;
};

function advisoryRate(period: Period): string | null {
  if (!period.sourceUrl) return null;
  const { surchargePercentMin: min, surchargePercentMax: max } = period;
  if (min !== null && max !== null) return min === max ? `${min}%` : `${min}–${max}%`;
  if (min !== null) return `từ ${min}%`;
  if (max !== null) return `đến ${max}%`;
  return null;
}

export function HolidayAdvisories({ tripId }: { tripId: string }) {
  const { data, error, reload } = useTripData<{ hasStartDate: boolean; periods: Period[] }>(tripId, "/holiday-advisories");
  if (error) return <View style={styles.card}>
    <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
    <PreviewButton label="Thử tải lại cảnh báo dịp lễ" secondary onPress={() => void reload()} />
  </View>;
  if (!data) return null;
  if (!data.hasStartDate) return <Text style={styles.detail}>Chưa có ngày khởi hành để đối chiếu dịp lễ.</Text>;
  if (!data.periods.length) return null;
  return <View style={styles.card}>
    <Text accessibilityRole="header" style={styles.label}>Cảnh báo ngân sách dịp lễ</Text>
    <Text style={styles.detail}>Mức tăng chỉ để tham khảo.</Text>
    {data.periods.map((period) => {
      const url = period.sourceUrl;
      const rate = advisoryRate(period);
      return <View key={period.id} style={styles.field}>
        <Text style={styles.label}>{period.name}</Text>
        <Text style={styles.text}>{period.startsOn} đến {period.endsOn}</Text>
        {rate && <Text style={styles.text}>Mức tăng tham khảo {rate}</Text>}
        {period.note && <Text style={styles.detail}>{period.note}</Text>}
        {url && /^https?:\/\//i.test(url) && <Link href={url as Href} style={styles.link}>Xem nguồn</Link>}
      </View>;
    })}
  </View>;
}
