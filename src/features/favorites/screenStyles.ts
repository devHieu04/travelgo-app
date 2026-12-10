import { StyleSheet } from "react-native";

export const screenStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f6f8f7" },
  content: { width: "100%", maxWidth: 680, alignSelf: "center", padding: 24, gap: 14 },
  nav: { flexDirection: "row", flexWrap: "wrap", gap: 24 },
  link: { color: "#0c6051", fontWeight: "700", minHeight: 44, paddingVertical: 12 },
  title: { color: "#152a24", fontSize: 32, fontWeight: "700" },
  text: { color: "#40544d", fontSize: 16 },
  input: { borderColor: "#81958e", borderWidth: 1, backgroundColor: "#fff", color: "#152a24", borderRadius: 10, padding: 12, fontSize: 16 },
  card: { backgroundColor: "#fff", borderColor: "#d8e1dd", borderWidth: 1, borderRadius: 14, padding: 16, gap: 8 },
  name: { color: "#152a24", fontSize: 18, fontWeight: "700" },
  status: { color: "#40544d", fontWeight: "600" },
  error: { color: "#922919", fontSize: 15 },
  chip: { paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, backgroundColor: "#e8efeb", borderRadius: 12 },
  selected: { backgroundColor: "#bbdacf" },
});
