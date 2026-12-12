import { router, type Href } from "expo-router";
import type { ReactNode } from "react";
import { Text, type StyleProp, type TextStyle } from "react-native";

type InternalLinkProps = {
  href: Href;
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  replace?: boolean;
  dismiss?: boolean;
};

/**
 * Keeps in-app links on the Expo Router stack on web and native.
 * This avoids browser document navigation for child actions inside a tab.
 */
export function InternalLink({ href, children, style, accessibilityLabel, replace = false, dismiss = false }: InternalLinkProps) {
  return (
    <Text
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        if (dismiss) router.dismissTo(href);
        else if (replace) router.replace(href);
        else router.push(href);
      }}
      style={style}
    >
      {children}
    </Text>
  );
}
