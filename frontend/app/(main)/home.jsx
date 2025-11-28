import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Animated,
  StatusBar,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import ScreenWrapper from "../../components/ScreenWrapper";
import { getCurrentLocation, getReadableLocation } from "../../helpers/location";
import { hp, wp } from "../../helpers/common";
import { theme } from "../../constants/theme";
import Avatar from "../../components/Avatar";
import UserIcon from "../../assets/icons/User";
import { useRouter } from "expo-router";
import { fetchAlerts } from "../../services/alertService";
import StoriesBar from "../../components/StoriesBar";
import { fetchStories } from "../../services/storiesService";
import StoriesViewer from "../../components/StoriesViewer";

import PostCard from "../../components/PostCard";
import ExpandedAlertModal from "../../components/ExpandedAlertModal";
import Icon from "../../assets/icons";

// Global Language Context
import { useLanguage } from "../../contexts/LanguageContext";

const AnimatedFlatList = Animated.createAnimatedComponent(
  require("react-native").FlatList
);

const Home = () => {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();

  const [location, setLocation] = useState("Detecting...");
  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Stories
  const [viewerVisible, setViewerVisible] = useState(false);
  const [activeStories, setActiveStories] = useState([]);

  const openStories = async (story) => {
    const res = await fetchStories(story.id);
    if (res.success) {
      setActiveStories(res.data);
      setViewerVisible(true);
    }
  };

  const listRef = useRef(null);
  const listAnim = useRef(new Animated.Value(0)).current;

  // Static story icons
  const storiesData = [
    {
      id: "national",
      title: "India",
      image: "https://i.imgur.com/jQZQqQk.png",
      unread: true,
    },
    {
      id: "international",
      title: "World",
      image: "https://i.imgur.com/ukxwOAJ.png",
      unread: true,
    },
    {
      id: "space",
      title: "Space",
      image: "https://i.imgur.com/OhZsMVR.png",
      unread: true,
    },
    {
      id: "stocks",
      title: "Market",
      image: "https://i.imgur.com/eRRX8U5.png",
      unread: true,
    },
    {
      id: "tech",
      title: "Tech",
      image: "https://i.imgur.com/aLhi8qS.png",
      unread: true,
    },
  ];

  useEffect(() => {
    getAlerts();
    loadLocation();

    Animated.timing(listAnim, {
      toValue: 1,
      duration: 550,
      useNativeDriver: true,
    }).start();
  }, []);

  const getAlerts = async () => {
    let res = await fetchAlerts("goregaon_nesco", 50);
    if (res.success) setAlerts(res.data);
  };

  const loadLocation = async () => {
    const loc = await getCurrentLocation();
    if (loc.success) {
      const readable = await getReadableLocation(loc.lat, loc.lon);
      setLocation(readable);
    } else setLocation("Location unavailable");
  };

  // FEED TOP SECTION
  const ListTopContent = () => {
    const fade = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(fade, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    }, []);

    return (
      <Animated.View style={[styles.topContent, { opacity: fade }]}>
        <View style={styles.feedHeaderRow}>
          <Text style={styles.sectionTitle}>Local Updates</Text>

          {/* GLOBAL LANGUAGE SELECTOR */}
          <View style={styles.langSelector}>
            <Pressable
              onPress={() => setLanguage("en")}
              style={[
                styles.langBtn,
                language === "en" && styles.activeLangBtn,
              ]}
            >
              <Text style={styles.langBtnText}>EN</Text>
            </Pressable>

            <Pressable
              onPress={() => setLanguage("hi")}
              style={[
                styles.langBtn,
                language === "hi" && styles.activeLangBtn,
              ]}
            >
              <Text style={styles.langBtnText}>HI</Text>
            </Pressable>

            <Pressable
              onPress={() => setLanguage("mr")}
              style={[
                styles.langBtn,
                language === "mr" && styles.activeLangBtn,
              ]}
            >
              <Text style={styles.langBtnText}>MR</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.chip}>
          <View style={styles.dot} />
          <Text style={styles.chipText}>Live Feed</Text>
        </View>
      </Animated.View>
    );
  };

  return (
    <ScreenWrapper bg="#f7f8fb">
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>Current Location</Text>

          <View style={styles.locationRow}>
            <Icon
              name="location"
              size={20}
              color={theme.colors.primary}
              strokeWidth={2.5}
            />
            <Text numberOfLines={1} style={styles.headerLocation}>
              {location}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push("profile")}
          style={styles.avatarWrapper}
        >
          <Avatar uri={UserIcon?.image} size={hp(5)} rounded={999} />
        </Pressable>
      </View>

      {/* STORIES */}
      <StoriesBar stories={storiesData} onPress={openStories} />

      <StoriesViewer
        visible={viewerVisible}
        stories={activeStories}
        startIndex={0}
        onClose={() => setViewerVisible(false)}
      />

      {/* FEED LIST */}
      <AnimatedFlatList
        ref={listRef}
        data={alerts}
        ListHeaderComponent={<ListTopContent />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listStyle}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <PostCard
            alert={item}
            onPress={() => {
              setSelectedAlert(item);
              setModalVisible(true);
            }}
          />
        )}
        style={{
          opacity: listAnim,
          transform: [
            {
              translateY: listAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }),
            },
          ],
        }}
      />

      {/* MODAL */}
      <ExpandedAlertModal
        visible={modalVisible}
        alert={selectedAlert}
        onClose={() => setModalVisible(false)}
      />
    </ScreenWrapper>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.5),
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginTop: hp(1),
    marginBottom: hp(1),
    elevation: 2,
  },

  headerLabel: {
    fontSize: hp(1.4),
    color: "#7d7d7d",
    fontWeight: "600",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 3,
  },

  headerLocation: {
    fontSize: hp(2.2),
    fontWeight: "800",
    color: theme.colors.textDark,
    maxWidth: wp(55),
  },

  avatarWrapper: {
    backgroundColor: "#fff",
    padding: 3,
    borderRadius: 999,
    elevation: 3,
  },

  // Stories + Updates
  topContent: {
    marginTop: hp(2),
    marginBottom: hp(2),
  },

  feedHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    fontSize: hp(2.4),
    fontWeight: "800",
    color: theme.colors.textDark,
  },

  // Language selector UI
  langSelector: {
    flexDirection: "row",
    gap: 6,
  },

  langBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: "#eaeaea",
    borderRadius: 10,
  },

  activeLangBtn: {
    backgroundColor: theme.colors.primary,
  },

  langBtnText: {
    fontWeight: "700",
    color: "#000",
  },

  chip: {
    marginTop: 8,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(11,132,255,0.1)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary,
  },

  chipText: {
    color: theme.colors.primary,
    fontWeight: "700",
    fontSize: hp(1.5),
  },

  listStyle: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(10),
  },
});
