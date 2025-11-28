import React, { useEffect, useRef } from "react";
import { View, Text, Image, Pressable, Animated, StyleSheet } from "react-native";
import { hp } from "../helpers/common";

export default function PostCard({ alert, onPress, index = 0 }) {
  // Entrance Animation (Fade/Slide in)
  const anim = useRef(new Animated.Value(0)).current;
  // Press Interaction Animation
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 400,
      delay: Math.min(index * 100, 500),
      useNativeDriver: true,
    }).start();
  }, []);

  // Instant Press Feedback
  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.96, // Subtle shrink
      duration: 100, // Very fast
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
        {
          marginBottom: 20,
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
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
            styles.card,
            {
              transform: [{ scale: scaleAnim }], // Bind press animation here
            },
          ]}
        >
          {alert.image_url ? (
            <Image source={{ uri: alert.image_url }} style={styles.image} />
          ) : (
            <View style={[styles.image, { backgroundColor: "#f0f0f0" }]} />
          )}

          <View style={styles.body}>
            <View style={styles.contentWrapper}>
              <Text numberOfLines={2} style={styles.title}>
                {alert.title}
              </Text>

              <Text numberOfLines={3} style={styles.desc}>
                {alert.description}
              </Text>
            </View>

            <View style={styles.footer}>
              <Text style={styles.cat}>#{alert.category || "General"}</Text>
              {/* <View style={[styles.badge, getBadgeStyle()]}>
                <Text style={[styles.badgeText, getBadgeTextStyle()]}>
                  {(alert.severity || "Info").toUpperCase()}
                </Text>
              </View> */}
            </View>
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    marginHorizontal: 2,
  },

  image: {
    width: "100%",
    height: hp(22),
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: "#f2f2f2",
  },

  body: {
    paddingHorizontal: 18,
    paddingVertical: 16,
  },

  contentWrapper: {
    marginBottom: 14,
  },

  title: {
    fontSize: hp(2.1),
    fontWeight: "700",
    color: "#1a1a1a",
    letterSpacing: 0.3,
    marginBottom: 6,
  },

  desc: {
    color: "#666666",
    fontSize: hp(1.7),
    lineHeight: hp(2.4),
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#f4f4f4",
  },

  cat: {
    color: "#0B84FF",
    fontWeight: "600",
    fontSize: hp(1.6),
    backgroundColor: "rgba(11,132,255,0.08)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
  },

  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  badgeHigh: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECaca",
  },
  badgeMed: {
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  badgeLow: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },

  badgeText: {
    fontSize: hp(1.4),
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  badgeTextHigh: { color: "#DC2626" },
  badgeTextMed: { color: "#D97706" },
  badgeTextLow: { color: "#16A34A" },
});