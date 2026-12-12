import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
  name: string;
  saved: boolean;
  busy?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onPress: () => void;
};

export function FavoriteAction({ name, saved, busy, disabled, compact, onPress }: Props) {
  const action = saved ? "Bỏ lưu" : "Lưu";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${action} ${name}`}
      accessibilityState={{ busy, disabled, selected: saved }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, saved && styles.saved, compact && styles.compact, disabled && styles.disabled]}
    >
      <Text style={[styles.label, compact && styles.heart]}>{compact ? (busy ? "…" : saved ? "♥" : "♡") : busy ? "Đang cập nhật…" : action}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    backgroundColor: "#e5f2ed",
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  saved: { backgroundColor: "#eef0f3" },
  compact: { backgroundColor: "#ffffff", alignItems: "center", width: 44, paddingHorizontal: 0, borderRadius: 22 },
  heart: { color: "#00685f", fontSize: 24 },
  disabled: { opacity: 0.65 },
  label: { color: "#17342c", fontWeight: "600", fontSize: 15 },
});
