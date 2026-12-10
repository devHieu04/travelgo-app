import { StyleSheet, Text, View } from "react-native";

import { previewStyles } from "./PreviewLayout";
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

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, backgroundColor: "#f0f1fb", padding: 12 },
  description: { flex: 1, gap: 4 },
});
