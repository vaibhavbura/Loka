import React, { useRef, useEffect } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  Animated 
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from 'expo-linear-gradient';
import { hp, wp } from "../helpers/common";
import { theme } from "../constants/theme";

const StoriesBar = ({ stories = [], onPress }) => {
  
  // --- Fade In Animation ---
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <FlatList
        data={stories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: wp(3) }}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            onPress={() => onPress && onPress(index)}
            style={styles.storyWrapper}
            activeOpacity={0.8}
          >
            {/* Gradient Ring */}
            <LinearGradient
              colors={item.unread !== false ? ['#F9CE34', '#EE2A7B', '#6228D7'] : ['#ddd', '#bbb']}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientRing}
            >
              <View style={styles.innerCircle}>
                <Image 
                  source={{ uri: item.image }} 
                  style={styles.storyImage} 
                  transition={200} 
                  contentFit="cover" 
                />
              </View>
            </LinearGradient>

            <Text numberOfLines={1} style={styles.label}>
              {item.title}
            </Text>
          </TouchableOpacity>
        )}
      />
    </Animated.View>
  );
};

export default StoriesBar;

const styles = StyleSheet.create({
  container: {
    marginTop: hp(1.5),
    marginBottom: hp(1.5),
  },

  storyWrapper: {
    alignItems: "center",
    marginRight: wp(4),
  },

  gradientRing: {
    width: hp(8.5),
    height: hp(8.5),
    borderRadius: hp(4.25),
    padding: 2.5, // Thickness of the ring
    justifyContent: "center",
    alignItems: "center",
  },

  innerCircle: {
    flex: 1,
    width: "100%",
    height: "100%",
    borderRadius: hp(4),
    backgroundColor: "#fff", // Gap between ring and image
    padding: 2.5, // Gap width
    justifyContent: "center",
    alignItems: "center",
  },

  storyImage: {
    width: "100%",
    height: "100%",
    borderRadius: hp(4),
    backgroundColor: "#e0e0e0",
  },

  label: {
    marginTop: 6,
    fontSize: hp(1.3),
    color: theme.colors.textDark,
    maxWidth: wp(18),
    textAlign: "center",
    fontWeight: "500",
  },
});
