import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Modal,
  Animated,
  Text,
  TouchableWithoutFeedback,
  Pressable,
  StyleSheet,
  Dimensions,
  PanResponder,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { hp, wp } from "../helpers/common";
import { LinearGradient } from 'expo-linear-gradient';
import { fetchStories } from "../services/storiesService";

const { width, height } = Dimensions.get("window");
const PROGRESS_DURATION = 5000;

export default function StoriesViewer({ 
  visible, 
  stories: initialStories = [], 
  startIndex = 0, 
  onClose,
  categories = [], // List of category objects { id, title, ... }
  initialCategoryIndex = 0
}) {
  const [currentStories, setCurrentStories] = useState(initialStories);
  const [categoryIndex, setCategoryIndex] = useState(initialCategoryIndex);
  const [index, setIndex] = useState(startIndex);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(false);

  // Cache for stories: { categoryId: [stories] }
  const storiesCache = useRef({}).current;

  // --- Fade In Animation ---
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current; 

  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      }).start();
      
      // Reset state when opening
      setCategoryIndex(initialCategoryIndex);
      
      const currentId = categories[initialCategoryIndex]?.id;
      let startStories = storiesCache[currentId];

      // If cache is empty or invalid, use the passed initialStories
      if (!startStories || startStories.length === 0) {
        startStories = initialStories;
        // Update cache if we have valid stories
        if (currentId && initialStories.length > 0) {
            storiesCache[currentId] = initialStories;
        }
      }

      setCurrentStories(startStories);
      setIndex(startIndex);

      // Start prefetching next categories
      prefetchNextCategories(initialCategoryIndex);
    }
  }, [visible]);

  // --- Prefetching Logic ---
  const prefetchNextCategories = async (currentIndex) => {
    // Prefetch next 2 categories
    for (let i = 1; i <= 2; i++) {
      const nextIdx = currentIndex + i;
      if (nextIdx < categories.length) {
        const catId = categories[nextIdx].id;
        if (!storiesCache[catId]) {
          try {
            const res = await fetchStories(catId);
            if (res.success && res.data.length > 0) {
              storiesCache[catId] = res.data;
              // Preload images
              const urls = res.data.map(s => s.image).filter(Boolean);
              Image.prefetch(urls);
            }
          } catch (e) {
            console.log("Prefetch failed for", catId);
          }
        }
      }
    }
  };

  // Trigger prefetch when category changes
  useEffect(() => {
    if (visible) {
        prefetchNextCategories(categoryIndex);
    }
  }, [categoryIndex, visible]);

  // --- Progress Bar Logic ---
  const progress = useRef([]).current;
  
  // Ensure progress array matches stories length
  if (progress.length !== currentStories.length) {
    progress.length = 0;
    currentStories.forEach(() => progress.push(new Animated.Value(0)));
  }

  const timerRef = useRef(null);

  // --- Gestures ---
  const pan = useRef(new Animated.ValueXY()).current;
  const swipeDirection = useRef(null);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 15 || Math.abs(g.dy) > 10,

      onPanResponderMove: (_, gesture) => {
        if (Math.abs(gesture.dy) > Math.abs(gesture.dx)) {
          // Vertical swipe (close)
          if (gesture.dy > 0) pan.setValue({ x: 0, y: gesture.dy });
        } else {
          // Horizontal swipe
          if (gesture.dx > 0) swipeDirection.current = "right";
          else swipeDirection.current = "left";
        }
      },

      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > height * 0.15) {
          onClose?.();
          return;
        }

        // Swipe Left (Next Story or Next Category)
        if (swipeDirection.current === "left") {
            if (index < currentStories.length - 1) {
                progress[index].setValue(1);
                setIndex(index + 1);
            } else {
                goToNextCategory();
            }
        }

        // Swipe Right (Prev Story or Prev Category)
        if (swipeDirection.current === "right") {
            if (index > 0) {
                progress[index].setValue(0);
                setIndex(index - 1);
            } else {
                goToPrevCategory();
            }
        }

        swipeDirection.current = null;
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
      },
    })
  ).current;

  // --- Category Navigation ---
  const goToNextCategory = async () => {
    if (categoryIndex < categories.length - 1) {
      const nextCatIdx = categoryIndex + 1;
      const nextCatId = categories[nextCatIdx].id;
      
      // Check cache first
      if (storiesCache[nextCatId]) {
          setCategoryIndex(nextCatIdx);
          setCurrentStories(storiesCache[nextCatId]);
          setIndex(0);
          return;
      }

      // If not in cache, fetch (with loading)
      setLoading(true);
      try {
        const res = await fetchStories(nextCatId);
        if (res.success && res.data.length > 0) {
          storiesCache[nextCatId] = res.data; // Cache it
          setCategoryIndex(nextCatIdx);
          setCurrentStories(res.data);
          setIndex(0);
          
          const urls = res.data.map(s => s.image).filter(Boolean);
          Image.prefetch(urls);
        } else {
            onClose?.(); 
        }
      } catch (e) {
        onClose?.();
      } finally {
        setLoading(false);
      }
    } else {
      onClose?.(); 
    }
  };

  const goToPrevCategory = async () => {
    if (categoryIndex > 0) {
      const prevCatIdx = categoryIndex - 1;
      const prevCatId = categories[prevCatIdx].id;
      
      if (storiesCache[prevCatId]) {
          setCategoryIndex(prevCatIdx);
          setCurrentStories(storiesCache[prevCatId]);
          setIndex(0); 
          return;
      }

      setLoading(true);
      try {
        const res = await fetchStories(prevCatId);
        if (res.success && res.data.length > 0) {
            storiesCache[prevCatId] = res.data;
            setCategoryIndex(prevCatIdx);
            setCurrentStories(res.data);
            setIndex(0);
        }
      } catch (e) {
          // ignore
      } finally {
        setLoading(false);
      }
    }
  };

  // --- Story Progress Effect ---
  useEffect(() => {
    if (!visible || loading) return;

    // Reset all progress bars
    progress.forEach(p => p.setValue(0));
    // Fill previous bars
    for (let i = 0; i < index; i++) progress[i].setValue(1);

    startProgress(index);
    return cleanupTimer;
  }, [index, visible, currentStories, loading]); // Re-run when stories change

  useEffect(() => {
    if (paused) cleanupTimer();
    else startProgress(index);
    return cleanupTimer;
  }, [paused]);

  function cleanupTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function startProgress(i) {
    cleanupTimer();
    if (paused || i >= currentStories.length || loading) return;

    progress[i].setValue(0);
    Animated.timing(progress[i], {
      toValue: 1,
      duration: currentStories[i]?.duration || PROGRESS_DURATION,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (!finished) return;

      if (i < currentStories.length - 1) {
        setIndex(i + 1);
      } else {
        goToNextCategory();
      }
    });
  }

  // --- Tap Navigation ---
  function handleTap(e) {
    const x = e.nativeEvent.locationX;
    const third = width / 3;

    if (x < third) {
      // Prev
      if (index > 0) {
        progress[index].setValue(0);
        setIndex(index - 1);
      } else {
        goToPrevCategory();
      }
    } else {
      // Next
      if (index < currentStories.length - 1) {
        progress[index].setValue(1);
        setIndex(index + 1);
      } else {
        goToNextCategory();
      }
    }
  }

  if (!visible) return null;

  const currentStory = currentStories[index];
  if (!currentStory && !loading) return null;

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
        {loading ? (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#fff" />
            </View>
        ) : (
            <>
                {/* Progress bars */}
                <View style={styles.progressRow}>
                {currentStories.map((_, i) => {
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
                onLongPress={() => { setPaused(true); progress[index].stopAnimation(); }}
                onPressOut={() => { setPaused(false); }}
                >
                <View style={styles.content}>
                    <Image 
                    source={{ uri: currentStory?.image }} 
                    style={styles.image} 
                    contentFit="cover" 
                    transition={200} 
                    cachePolicy="memory-disk"
                    />

                    <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.8)"]}
                    style={styles.gradient}
                    />

                    <Pressable style={styles.closeBtn} onPress={onClose}>
                    <Text style={styles.closeTxt}>✕</Text>
                    </Pressable>

                    {/* Category Label */}
                    <View style={styles.categoryTag}>
                        <Text style={styles.categoryText}>
                            {categories[categoryIndex]?.title || currentStory?.title}
                        </Text>
                    </View>

                    {/* Caption */}
                    <View style={styles.caption}>
                    <Text style={styles.captionSource}>{currentStory?.source || "News"}</Text>
                    <Text style={styles.captionTitle} numberOfLines={4}>
                        {currentStory?.headline}
                    </Text>
                    <Text style={styles.captionDesc} numberOfLines={2}>
                        {currentStory?.description}
                    </Text>
                    </View>
                </View>
                </TouchableWithoutFeedback>
            </>
        )}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  progressRow: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 10,
  },
  progressTrack: {
    flex: 1,
    height: 2,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
    overflow: "hidden",
  },
  progressFill: {
    height: 2,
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
    height: height * 0.4,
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
  categoryTag: {
      position: "absolute",
      top: 60,
      left: 20,
      backgroundColor: "rgba(255,255,255,0.2)",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.3)",
  },
  categoryText: {
      color: "#fff",
      fontSize: hp(1.4),
      fontWeight: "700",
      textTransform: "uppercase",
  },
  caption: {
    position: "absolute",
    bottom: hp(6),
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
    fontSize: hp(2.4),
    fontWeight: "700",
    lineHeight: hp(3.2),
    marginBottom: 8,
  },
  captionDesc: {
      color: "#ccc",
      fontSize: hp(1.6),
      lineHeight: hp(2.2),
  }
});
