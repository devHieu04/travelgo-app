import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

import { previewStyles as styles, stitchColors } from "@/features/stitch-preview/PreviewLayout";

export function AccountField({ label, hint, error, secureTextEntry, ...input }: TextInputProps & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);

  return <View style={styles.field}>
    <View style={local.labelRow}>
      <Text style={styles.label}>{label}</Text>
      {hint && <Text style={styles.detail}>{hint}</Text>}
    </View>
    <View style={local.inputRow}>
      <TextInput accessibilityLabel={label} placeholderTextColor="#55646b" autoCorrect={false}
        secureTextEntry={secureTextEntry && !visible} style={[styles.input, secureTextEntry && local.passwordInput]} {...input} />
      {secureTextEntry && <Pressable accessibilityRole="button" accessibilityLabel={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        onPress={() => setVisible((current) => !current)} style={local.toggle}>
        <Text style={local.toggleText}>{visible ? "Ẩn" : "Hiện"}</Text>
      </Pressable>}
    </View>
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </View>;
}

const local = StyleSheet.create({
  labelRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 4 },
  inputRow: { justifyContent: "center" },
  passwordInput: { paddingRight: 76 },
  toggle: { position: "absolute", right: 8, minHeight: 44, minWidth: 56, alignItems: "center", justifyContent: "center" },
  toggleText: { color: stitchColors.primary, fontWeight: "700" },
});
