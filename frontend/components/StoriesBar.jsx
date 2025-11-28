import React, { useRef, useEffect } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  StyleSheet, 
  Image, 
  Animated 
} from "react-native";
import { hp, wp } from "../helpers/common";
import { theme } from "../constants/theme";

const StoriesBar = ({ stories = [], onPress }) => {
  
  // --- Fade In Animation ---
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 350,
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
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => onPress(item)}
            style={styles.storyWrapper}
            activeOpacity={0.8}
          >
            {/* Story Ring */}
            <View style={[styles.outerCircle, item.unread && styles.unread]}>
              <Image source={{ uri: item.image }} style={styles.storyImage} />
            </View>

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
    marginTop: hp(1.2),
    marginBottom: hp(1),
  },

  storyWrapper: {
    alignItems: "center",
    marginRight: wp(4),
  },

  // IG-like ring glow
  outerCircle: {
    width: hp(8),
    height: hp(8),
    borderRadius: hp(4),
    padding: 3,
    borderWidth: 2.5,
    borderColor: "rgba(255,255,255,0.25)",
    backgroundColor: "rgba(255,255,255,0.05)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    justifyContent: "center",
    alignItems: "center",
  },

  unread: {
    borderColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 7,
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
