import React from "react";
import { View, StyleSheet } from "react-native";

// Simple shadcn-inspired Card for React Native
const Card = ({ children, style, padded = true, ...rest }) => {
  return (
    <View
      style={[
        styles.card,
        padded && styles.padded,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  padded: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
});

export default Card;


