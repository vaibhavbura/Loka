import React from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
} from "react-native";
import { theme } from "../constants/theme";
import { hp, wp } from "../helpers/common";

const CustomAlert = ({ visible, title, message, onClose }) => {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>

        <View style={styles.box}>
          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Button */}
          <Pressable style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>OK</Text>
          </Pressable>
        </View>

      </View>
    </Modal>
  );
};

export default CustomAlert;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  box: {
    width: wp(80),
    backgroundColor: "white",
    borderRadius: theme.radius.xl,
    paddingVertical: hp(3),
    paddingHorizontal: wp(6),
    alignItems: "center",
    gap: 14,
    elevation: 10,
  },

  title: {
    fontSize: hp(2.4),
    fontWeight: theme.fonts.bold,
    color: theme.colors.textDark,
    textAlign: "center",
  },

  message: {
    fontSize: hp(1.8),
    color: theme.colors.textLight,
    textAlign: "center",
    lineHeight: hp(2.4),
  },

  button: {
    marginTop: 10,
    backgroundColor: theme.colors.primary,
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(18),
    borderRadius: theme.radius.lg,
    borderCurve: "continuous",
  },

  buttonText: {
    color: "white",
    fontSize: hp(2),
    fontWeight: theme.fonts.bold,
  },
});
