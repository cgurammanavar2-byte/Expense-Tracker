import { Text, type TextProps } from "react-native";

import { useTheme } from "@/hooks/useTheme";
import { Typography } from "@/constants/theme";

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?:
    | "largeTitle"
    | "title"
    | "headline"
    | "body"
    | "callout"
    | "subheadline"
    | "footnote"
    | "caption"
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "small"
    | "link";
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = "body",
  ...rest
}: ThemedTextProps) {
  const { theme, isDark } = useTheme();

  const getColor = () => {
    if (isDark && darkColor) {
      return darkColor;
    }

    if (!isDark && lightColor) {
      return lightColor;
    }

    if (type === "link") {
      return theme.link;
    }

    return theme.text;
  };

  const getTypeStyle = () => {
    switch (type) {
      case "largeTitle":
        return Typography.largeTitle;
      case "title":
        return Typography.title;
      case "headline":
        return Typography.headline;
      case "callout":
        return Typography.callout;
      case "subheadline":
        return Typography.subheadline;
      case "footnote":
        return Typography.footnote;
      case "caption":
        return Typography.caption;
      case "h1":
        return Typography.h1;
      case "h2":
        return Typography.h2;
      case "h3":
        return Typography.h3;
      case "h4":
        return Typography.h4;
      case "body":
        return Typography.body;
      case "small":
        return Typography.small;
      case "link":
        return Typography.link;
      default:
        return Typography.body;
    }
  };

  return (
    <Text style={[{ color: getColor() }, getTypeStyle(), style]} {...rest} />
  );
}
