import { Link, type Href } from "expo-router";
import { Text, View } from "react-native";

import { PreviewButton, previewStyles as styles } from "@/features/stitch-preview/PreviewLayout";
import { formatVnd, type Budget } from "./tripTypes";
import { useTripData } from "./useTripData";
import { formatVnDate } from "@/lib/money";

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
  const { data, error, reload } = useTripData<{ hasStartDate: boolean; periods: Period[] }>(tripId === "demo" ? undefined : tripId, "/holiday-advisories");
  const budget = useTripData<Budget>(tripId === "demo" ? undefined : tripId, "/budget");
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
        <Text style={styles.text}>{formatVnDate(period.startsOn)} – {formatVnDate(period.endsOn)}</Text>
        {rate && <Text style={styles.text}>Mức tăng tham khảo {rate}</Text>}
        <BudgetImpact period={period} budget={budget.data} />
        {period.note && <Text style={styles.detail}>{period.note}</Text>}
        {url && /^https?:\/\//i.test(url) && <Link href={url as Href} style={styles.link}>Xem nguồn</Link>}
      </View>;
    })}
  </View>;
}

/** So dự trù mỗi người (cộng phụ thu dịp lễ) với ngân sách mỗi người. */
function BudgetImpact({ period, budget }: { period: Period; budget?: Budget }) {
  const estimate = budget?.estimatedPerPerson;
  if (!budget || estimate === null || estimate === undefined) return null;
  const low = Math.round(estimate * (1 + (period.surchargePercentMin ?? 0) / 100));
  const high = Math.round(estimate * (1 + (period.surchargePercentMax ?? period.surchargePercentMin ?? 0) / 100));
  const limit = budget.budgetPerPerson;
  const over = limit !== null && high > limit;
  return <View style={over ? styles.errorBanner : styles.successBanner}>
    <Text style={over ? styles.error : styles.success}>
      Dự trù mỗi người {formatVnd(estimate)}; tính phụ thu dịp lễ khoảng {low === high ? formatVnd(low) : `${formatVnd(low)} – ${formatVnd(high)}`}.
      {limit === null ? " Chưa đặt ngân sách mỗi người." : over ? ` Có thể vượt ngân sách ${formatVnd(limit)} tới ${formatVnd(high - limit)}.` : ` Vẫn trong ngân sách ${formatVnd(limit)}.`}
    </Text>
  </View>;
}
