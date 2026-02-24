import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ScreenWrapper = ({ children, bg = "#ffffff", includeSafeArea = true }) => {
  const { top } = useSafeAreaInsets();

  // add padding only if needed
  const paddingTop = includeSafeArea ? (top ? top + 5 : 30) : 0;

  return (
    <View style={{ flex: 1, paddingTop, backgroundColor: bg }}>
      {children}
    </View>
  );
};

export default ScreenWrapper;
