import React from "react";
import { View, Pressable, Text, StyleSheet } from "react-native";

// Simple segmented control (shadcn-like ToggleGroup)
const SegmentControl = ({ options, value, onChange }) => {
  return (
    <View style={styles.container}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 2,
    borderRadius: 999,
    backgroundColor: "#f2f2f4",
  },
  segment: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  segmentActive: {
    backgroundColor: "#ffffff",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6b7280",
  },
  labelActive: {
    color: "#0B84FF",
  },
});

export default SegmentControl;


