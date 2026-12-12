import { StyleSheet, Text, View } from "react-native";

import { previewStyles, stitchColors } from "./PreviewLayout";
import { exampleAmount, settlementExample } from "./settlementExample";

export function SettlementSummary() {
  return (
    <View style={previewStyles.card}>
      <Text accessibilityRole="header" style={previewStyles.label}>Các khoản chi mẫu</Text>
      {settlementExample.lines.map((line) => (
        <View key={line.name} style={styles.line}>
          <View style={styles.description}>
            <Text style={previewStyles.text}>{line.name}</Text>
            <Text style={previewStyles.detail}>{line.detail}</Text>
          </View>
          <Text style={previewStyles.label}>{exampleAmount(line.amount)}</Text>
        </View>
      ))}
    </View>
  );
}

export function SettlementParties() {
  return <View style={previewStyles.card}>
    <Text accessibilityRole="header" style={previewStyles.label}>Thông tin giao dịch mẫu</Text>
    <View style={styles.parties}>
      {[
        { label: "Người chuyển", name: settlementExample.sender },
        { label: "Người nhận", name: settlementExample.recipient },
      ].map(({ label, name }) => <View key={label} style={styles.party}>
        <Text style={previewStyles.detail}>{label}</Text>
        <Text style={previewStyles.label}>{name}</Text>
      </View>)}
    </View>
    <Text style={previewStyles.detail}>Mã tham chiếu · {settlementExample.reference}</Text>
  </View>;
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, backgroundColor: "#f0f1fb", padding: 12 },
  description: { flex: 1, gap: 4 },
  parties: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  party: { flex: 1, minWidth: 112, padding: 10, borderRadius: 15, gap: 4, backgroundColor: stitchColors.low },
});
