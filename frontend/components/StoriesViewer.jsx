import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Modal,
  Animated,
  Text,
  Image,
  TouchableWithoutFeedback,
  Pressable,
  StyleSheet,
  Dimensions,
  PanResponder,
  StatusBar,
} from "react-native";
import { hp, wp } from "../helpers/common";
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get("window");
const PROGRESS_DURATION = 5000;

export default function StoriesViewer({ visible, stories = [], startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex);
  const [paused, setPaused] = useState(false);

  // Fade-in animation
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      }).start();
    }
  }, [visible]);

  // Progress bar values
  const progress = useRef([]).current;
  if (progress.length !== stories.length) {
    progress.length = 0;
    stories.forEach(() => progress.push(new Animated.Value(0)));
  }

  const timerRef = useRef(null);

  // Swipe down + left/right
  const pan = useRef(new Animated.ValueXY()).current;
  const swipeDirection = useRef(null);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,

      onMoveShouldSetPanResponder: (_, g) => {
        return Math.abs(g.dx) > 15 || Math.abs(g.dy) > 10;
      },

      onPanResponderMove: (_, gesture) => {
        if (Math.abs(gesture.dy) > Math.abs(gesture.dx)) {
          // vertical = swipe down to close
          if (gesture.dy > 0) pan.setValue({ x: 0, y: gesture.dy });
        } else {
          // horizontal swipe
          if (gesture.dx > 0) swipeDirection.current = "right";
          else swipeDirection.current = "left";
        }
      },

      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > height * 0.15) {
          onClose?.();
          return;
        }

        // Swipe Left → Next Story
        if (swipeDirection.current === "left" && index < stories.length - 1) {
          progress[index].setValue(1);
          setIndex(index + 1);
        }

        // Swipe Right → Previous Story
        if (swipeDirection.current === "right" && index > 0) {
          progress[index].setValue(0);
          setIndex(index - 1);
        }

        swipeDirection.current = null;

        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  // Reset & start story progress
  useEffect(() => {
    if (!visible) return;

    setIndex(startIndex);
    progress.forEach((p) => p.setValue(0));

    for (let i = 0; i < startIndex; i++) progress[i].setValue(1);

    startProgress(startIndex);

    return cleanupTimer;
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    startProgress(index);
    return cleanupTimer;
  }, [index, paused]);

  function cleanupTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function startProgress(i) {
    cleanupTimer();
    if (paused || i >= stories.length) return;

    progress[i].setValue(0);
    Animated.timing(progress[i], {
      toValue: 1,
      duration: stories[i]?.duration || PROGRESS_DURATION,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (!finished) return;

      if (i < stories.length - 1) setIndex(i + 1);
      else onClose?.();
    });
  }

  // Tap navigation
  function handleTap(e) {
    const x = e.nativeEvent.locationX;
    const third = width / 3;

    if (x < third) {
      // Prev
      if (index > 0) {
        progress[index].setValue(0);
        setIndex(index - 1);
      } else {
        progress[index].setValue(0);
        startProgress(index);
      }
    } else {
      // Next
      if (index < stories.length - 1) {
        progress[index].setValue(1);
        setIndex(index + 1);
      } else {
        onClose?.();
      }
    }
  }

  function handlePressIn() {
    setPaused(true);
    progress[index].stopAnimation();
    cleanupTimer();
  }

  function handlePressOut() {
    setPaused(false);
    progress[index].stopAnimation((value) => {
      const remaining = 1 - (value ?? 0);
      Animated.timing(progress[index], {
        toValue: 1,
        duration: (stories[index]?.duration || PROGRESS_DURATION) * remaining,
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (finished) {
          if (index < stories.length - 1) setIndex(index + 1);
          else onClose?.();
        }
      });
    });
  }

  if (!visible || !stories[index]) return null;

  const current = stories[index];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <StatusBar barStyle="light-content" backgroundColor="black" />

      <Animated.View
        style={[
          styles.overlay,
          {
            opacity: fadeAnim,
            transform: pan.getTranslateTransform(),
          },
        ]}
        {...panResponder.panHandlers}
      >
        {/* Progress bars */}
        <View style={styles.progressRow}>
          {stories.map((_, i) => {
            const widthAnim = progress[i].interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            });

            return (
              <View key={i} style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, { width: widthAnim }]} />
              </View>
            );
          })}
        </View>

        <TouchableWithoutFeedback
          onPress={handleTap}
          onLongPress={handlePressIn}
          onPressOut={handlePressOut}
        >
          <View style={styles.content}>
            <Image source={{ uri: current.image }} style={styles.image} />

            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.7)"]}
              style={styles.gradient}
            />

            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeTxt}>✕</Text>
            </Pressable>

            {/* Caption */}
            <View style={styles.caption}>
              <Text style={styles.captionSource}>{current.title}</Text>
              <Text style={styles.captionTitle} numberOfLines={3}>
                {current.headline}
              </Text>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#000",
  },
  progressRow: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 10,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
    overflow: "hidden",
  },
  progressFill: {
    height: 3,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
  },
  image: {
    width,
    height,
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    height: height * 0.35,
    width,
  },
  closeBtn: {
    position: "absolute",
    top: 55,
    right: 20,
    zIndex: 50,
  },
  closeTxt: {
    color: "#fff",
    fontSize: hp(3),
    fontWeight: "900",
  },
  caption: {
    position: "absolute",
    bottom: hp(7),
    left: 20,
    right: 20,
  },
  captionSource: {
    color: "#ddd",
    fontSize: hp(1.6),
    fontWeight: "600",
    marginBottom: 6,
  },
  captionTitle: {
    color: "#fff",
    fontSize: hp(2.3),
    fontWeight: "700",
    lineHeight: hp(3),
  },
});
