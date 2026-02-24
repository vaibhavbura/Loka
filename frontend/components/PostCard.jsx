import React, { useEffect, useRef } from "react";
import { View, Text, Image, Pressable, Animated, StyleSheet, Platform } from "react-native";
import { hp } from "../helpers/common";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { theme } from "../constants/theme";
import { useLanguage } from "../contexts/LanguageContext";
import { t } from "../helpers/i18n";


const getLocalizedDescription = (item, lang) => {
  let d = item.description;

  if (typeof d === "string" && d.trim().startsWith("{")) {
    try {
      d = JSON.parse(d);
    } catch (e) {
      return item.description || "";
    }
  }

  if (typeof d !== "object") return d || "";

  return (
    d?.[lang]?.description ||
    d?.en?.description ||
    item.description ||
    ""
  );
};

const getLocalizedTitle = (item, lang) => {
  let d = item.description;

  if (typeof d === "string" && d.trim().startsWith("{")) {
    try {
      d = JSON.parse(d);
    } catch (e) {
      return item.title;
    }
  }

  if (typeof d !== "object") return item.title;

  return (
    d?.[lang]?.title ||
    d?.en?.title ||
    item.title
  );
};

export default function PostCard({ alert, onPress, index = 0 }) {
  const { language } = useLanguage();

  const anim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Extract localized values
  const localizedTitle = getLocalizedTitle(alert, language);
  const localizedDesc = getLocalizedDescription(alert, language);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 500,
      delay: Math.min(index * 120, 600),
      useNativeDriver: true,
    }).start();
  }, []);

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [60, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Pressable
        onPress={() => onPress(alert)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{ flex: 1 }}
      >
        <Animated.View
          style={[
            styles.cardWrapper,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <BlurView intensity={Platform.OS === "ios" ? 40 : 100} tint="light" style={styles.blurView}>
            {alert.image_url ? (
              <Image source={{ uri: alert.image_url }} style={styles.image} />
            ) : (
              <View style={[styles.image, { backgroundColor: "rgba(255,255,255,0.5)" }]} />
            )}

            <View style={styles.body}>
              <View style={styles.contentWrapper}>
                <Text numberOfLines={2} style={styles.title}>
                  {localizedTitle}
                </Text>

                <Text numberOfLines={3} style={styles.desc}>
                  {localizedDesc}
                </Text>
              </View>

              <View style={styles.footer}>
                <View style={styles.readMore}>
                  <Text style={styles.readMoreText}>Read more</Text>
                </View>
              </View>
            </View>
          </BlurView>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    shadowColor: theme.colors.primaryDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  cardWrapper: {
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.8)",
  },
  blurView: {
    width: "100%",
  },
  image: {
    width: "100%",
    height: hp(22),
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  contentWrapper: {
    marginBottom: 16,
  },
  title: {
    fontSize: hp(2.2),
    fontWeight: "800",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  desc: {
    color: "#4a5568",
    fontSize: hp(1.75),
    lineHeight: hp(2.5),
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.04)",
  },
  readMore: {
    flexDirection: "row",
    alignItems: "center",
  },
  readMoreText: {
    fontSize: hp(1.5),
    fontWeight: "600",
    color: theme.colors.textLight,
  },
});
