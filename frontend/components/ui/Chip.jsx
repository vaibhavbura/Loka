import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";

// Shadcn-like chip / badge
const Chip = ({
  label,
  icon,
  variant = "primary",
  active = false,
  onPress,
  style,
  textStyle,
}) => {
  const baseStyles = [styles.base, styles[variant], active && styles.active, style];

  const textStyles = [
    styles.text,
    styles[`${variant}Text`],
    active && styles.activeText,
    textStyle,
  ];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        baseStyles,
        pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
      ]}
    >
      {icon ? <View style={styles.iconWrapper}>{icon}</View> : null}
      <Text style={textStyles}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
  },
  primary: {
    backgroundColor: "rgba(11,132,255,0.12)",
  },
  primaryText: {
    color: "#0B84FF",
    fontWeight: "600",
  },
  outline: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.08)",
  },
  outlineText: {
    color: "#111827",
    fontWeight: "600",
  },
  subtle: {
    backgroundColor: "rgba(148,163,184,0.12)",
  },
  subtleText: {
    color: "#374151",
  },
  active: {
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.16)",
    backgroundColor: "rgba(15,23,42,0.04)",
  },
  activeText: {
    fontWeight: "700",
  },
  iconWrapper: {
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 12,
  },
});

export default Chip;


