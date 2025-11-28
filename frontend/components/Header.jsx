import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { useRouter } from "expo-router";
import BackButton from "./BackButton";
import { hp, wp } from "../helpers/common";
import { theme } from "../constants/theme";

const Header = ({ title, showBackButton = true, mb = 12 }) => {
  const router = useRouter();

  return (
    <View style={[styles.container, { marginBottom: mb }]}>
      {showBackButton && (
        <View style={styles.backButtonWrapper}>
          <BackButton router={router} />
        </View>
      )}

      <Text numberOfLines={1} style={styles.title}>
        {title || ""}
      </Text>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp(1.2),
    paddingHorizontal: wp(4),
  },

  title: {
    fontSize: hp(3),
    fontWeight: theme.fonts.bold,
    color: theme.colors.textDark,
    letterSpacing: 0.2,
  },

  backButtonWrapper: {
    position: "absolute",
    left: wp(2),
    height: "100%",
    justifyContent: "center",
  },
});
