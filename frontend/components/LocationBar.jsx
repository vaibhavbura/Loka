import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "../assets/icons";
import { hp, wp } from "../helpers/common";
import { theme } from "../constants/theme";

export default function LocationBar({ location, onPress }) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {/* Location Icon */}
      <View style={styles.iconWrapper}>
        <Icon name="location" size={22} color={theme.colors.primaryDark} />
      </View>

      {/* Location Text */}
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>Your Location</Text>
        <Text style={styles.locationText} numberOfLines={1}>
          {location || "Detecting..."}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,

    paddingVertical: hp(1.8),
    paddingHorizontal: wp(5),

    backgroundColor: "rgba(255,255,255,0.92)",
    borderTopWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",

    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
  },

  iconWrapper: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.05)",
    justifyContent: "center",
    alignItems: "center",
  },

  label: {
    fontSize: hp(1.25),
    color: "#777",
    marginBottom: 2,
  },

  locationText: {
    fontSize: hp(2),
    color: theme.colors.textDark,
    fontWeight: "700",
  },
});
