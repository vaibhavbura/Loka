import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Animated,
  StatusBar,
  TextInput,
  RefreshControl,
} from "react-native";
import { Image } from "expo-image";
import React, { useEffect, useRef, useState } from "react";
import ScreenWrapper from "../../components/ScreenWrapper";
import {
  getCurrentLocation,
  getReadableLocation,
  getLocationAddress,
} from "../../helpers/location";
import { hp, wp } from "../../helpers/common";
import { theme } from "../../constants/theme";
import Avatar from "../../components/Avatar";
import UserIcon from "../../assets/icons/User";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { fetchAlerts, triggerLocationScrape } from "../../services/alertService";
import StoriesBar from "../../components/StoriesBar";
import { fetchStories } from "../../services/storiesService";
import StoriesViewer from "../../components/StoriesViewer";

import PostCard from "../../components/PostCard";
import ExpandedAlertModal from "../../components/ExpandedAlertModal";
import Icon from "../../assets/icons";
import Card from "../../components/ui/Card";
import Chip from "../../components/ui/Chip";
import SegmentControl from "../../components/ui/SegmentControl";
import { t } from "../../helpers/i18n";

// Global Language Context
import { useLanguage } from "../../contexts/LanguageContext";

const AnimatedFlatList = Animated.createAnimatedComponent(
  require("react-native").FlatList
);
const getLocalizedDescription = (item, lang) => {
  let d = item.description;

  // If string, parse JSON
  if (typeof d === "string" && d.trim().startsWith("{")) {
    try {
      d = JSON.parse(d);
    } catch (e) {
      return item.description; // return raw string fallback
    }
  }

  // If still not an object → return raw
  if (typeof d !== "object") {
    return d || "";
  }

  // Pick language → fallback to EN → fallback to empty
  return d?.[lang]?.description || d?.en?.description || "";
};

const Home = () => {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();

  const [location, setLocation] = useState(t(language, "detecting"));
  const [zoneId, setZoneId] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadLocation();
    if (zoneId) {
      await getAlerts(zoneId);
    }
    setRefreshing(false);
  }, [zoneId]);

  // Stories
  const [viewerVisible, setViewerVisible] = useState(false);
  const [activeStories, setActiveStories] = useState([]);
  const [storyThumbs, setStoryThumbs] = useState({});
  const [trendingActive, setTrendingActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchVisible, setSearchVisible] = useState(false);

  const openStories = async (index) => {
    const story = storiesData[index];
    const res = await fetchStories(story.id);
    if (res.success) {
      setActiveStories(res.data);
      setViewerVisible(true);
      // Pass the index so viewer knows which category we are on
      setViewerCategoryIndex(index);

      // Prefetch all images in this story batch
      if (res.data?.length) {
        const urls = res.data.map(s => s.image).filter(Boolean);
        Image.prefetch(urls);
      }

      // update thumbnail for this category using first story image
      if (res.data?.[0]?.image) {
        setStoryThumbs((prev) => ({
          ...prev,
          [story.id]: res.data[0].image,
        }));
      }
    }
  };

  const [viewerCategoryIndex, setViewerCategoryIndex] = useState(0);

  const listRef = useRef(null);
  const listAnim = useRef(new Animated.Value(0)).current;

  // Static story icons - India is first and active (blue circle)
  const storiesData = [
    {
      id: "national",
      title: "India",
      image: "https://flagcdn.com/w320/in.png",
      unread: false, 
    },
    {
      id: "sports",
      title: "Sports",
      image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=300&q=80", // Sports image
      unread: false,
    },
    {
      id: "international",
      title: "World",
      image: "https://i.imgur.com/ukxwOAJ.png",
      unread: false,
    },
    {
      id: "space",
      title: "Space",
      image: "https://i.imgur.com/OhZsMVR.png",
      unread: false,
    },
    {
      id: "stocks",
      title: "Market",
      image: "https://i.imgur.com/eRRX8U5.png",
      unread: false,
    },
    {
      id: "tech",
      title: "Tech",
      image: "https://i.imgur.com/aLhi8qS.png",
      unread: false,
    },
  ];

  useEffect(() => {
    if (zoneId) {
      getAlerts(zoneId);
    }
  }, [zoneId]);

  useEffect(() => {
    loadLocation();

    Animated.timing(listAnim, {
      toValue: 1,
      duration: 550,
      useNativeDriver: true,
    }).start();

    // Prefetch story thumbnails so circles show unique first-image covers
    (async () => {
      try {
        for (const story of storiesData) {
          const res = await fetchStories(story.id);
          if (res.success && res.data?.[0]?.image) {
            const imgUrl = res.data[0].image;
            Image.prefetch(imgUrl); // Prefetch thumbnail
            
            setStoryThumbs((prev) => ({
              ...prev,
              [story.id]: imgUrl,
            }));
          }
        }
      } catch (e) {
        // swallow errors to avoid breaking UI on network issues
      }
    })();
  }, []);

  const getAlerts = async (zones) => {
    // zones is now an array like ["andheri_east", "mumbai_city"]
    let res = await fetchAlerts("pune_city");
    if (res.success) {
      // Client-side sort: Prioritize locality matches over generic city matches
      const sorted = res.data.sort((a, b) => {
        const aScore = zones.indexOf(a.zone_id);
        const bScore = zones.indexOf(b.zone_id);
        // Lower index in 'zones' array = higher priority (because we push locality first)
        // If zone_id not in list (shouldn't happen with .in()), treat as low priority
        return (aScore === -1 ? 999 : aScore) - (bScore === -1 ? 999 : bScore);
      });
      setAlerts(sorted);
    }
  };

  const loadLocation = async () => {
    const loc = await getCurrentLocation();
    if (loc.success) {
      const readable = await getReadableLocation(loc.lat, loc.lon);
      setLocation(readable);

      const address = await getLocationAddress(loc.lat, loc.lon);
      if (address) {
        const locality = (address.suburb || address.name || "").toLowerCase();
        const city = (address.city || address.district || "mumbai").toLowerCase();
        
        let zones = [];
        
        // Known mappings
        if (city.includes("mumbai")) zones.push("mumbai_city");
        else if (city.includes("thane")) zones.push("thane_city");
        else if (city.includes("navi")) zones.push("navi_mumbai_vashi");
        else if (city.includes("pune")) zones.push("pune_city");
        else if (city.includes("nagpur")) zones.push("nagpur_city");
        else if (city.includes("nashik")) zones.push("nashik_city");
        else if (city.includes("aurangabad") || city.includes("sambhajinagar")) zones.push("aurangabad_city");
        
        // If we found a known city, we also try to add locality specificity
        if (zones.length > 0 && locality) {
             zones.push(locality.replace(/\s+/g, "_"));
        }

        // If NO known zone found, this is a new location!
        if (zones.length === 0) {
            console.log("New location detected:", city);
            // 1. Use city as zone_id (sanitized) to try fetching existing alerts
            const newZoneId = city.replace(/\s+/g, "_");
            zones.push(newZoneId);
            
            // 2. Trigger backend to scrape this location
            triggerLocationScrape(city).then(res => {
                if(res?.found_articles > 0) {
                    // If we found new stuff, refresh alerts
                    getAlerts([newZoneId]);
                }
            });
        }

        // Remove duplicates and filter empty
        const uniqueZones = [...new Set(zones)].filter(Boolean);
        setZoneId(uniqueZones); 
      }
    } else {
      setLocation(t(language, "location_unavailable"));
      setZoneId(["mumbai_city"]);
    }
  };

  const handleSearchPress = () => {
    setSearchVisible((prev) => !prev);
    if (listRef.current) {
      listRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  };

  const cycleLanguage = () => {
    const order = ["en", "hi", "mr"];
    const currentIndex = order.indexOf(language);
    const nextIndex = (currentIndex + 1) % order.length;
    setLanguage(order[nextIndex]);
  };

  // FEED TOP SECTION (shadcn-like header with chips)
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
      <View style={{ paddingBottom: 10 }}>
        {/* SEARCH BAR (Moved here) */}
        {searchVisible && (
          <Animated.View entering={require("react-native-reanimated").FadeInUp} style={{ marginBottom: 10 }}>
            <Card style={styles.searchCard} padded={true}>
              <View style={styles.searchInputContainer}>
                <Icon name="search" size={18} color="#9ca3af" strokeWidth={2} />
                <TextInput
                  placeholder={t(language, "home_search_placeholder") || "Search news..."}
                  placeholderTextColor="#9ca3af"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  style={styles.searchInput}
                  autoFocus={true}
                />
              </View>
            </Card>
          </Animated.View>
        )}

        {/* Location Surface (Moved here) */}
        <Card style={styles.header} padded={true}>
          <View style={styles.locationContent}>
            <View>
              <Text style={styles.headerLabel}>{t(language, "home_current_location")}</Text>
              <View style={styles.locationRow}>
                <Icon name="location" size={18} color={theme.colors.primary} strokeWidth={2.2} />
                <Text numberOfLines={1} style={styles.headerLocation}>{location}</Text>
              </View>
            </View>
            <View style={styles.locationPill}>
              <View style={styles.locationDot} />
              <Text style={styles.locationPillText}>{t(language, "home_live")}</Text>
            </View>
          </View>
        </Card>

        {/* STORIES (Moved here) */}
        <StoriesBar
          stories={storiesData.map((s) => ({
            ...s,
            image: storyThumbs[s.id] || s.image,
          }))}
          onPress={openStories}
        />

        <Animated.View style={[styles.topContent, { opacity: fade }]}>
          <View style={styles.feedHeaderRow}>
            <Text style={styles.sectionTitle}>{t(language, "home_today")}</Text>
          </View>

          <View style={styles.chipRow}>
            <Chip
              label={t(language, "home_live_feed")}
              icon={<View style={styles.dot} />}
              variant="primary"
              onPress={() => Haptics.selectionAsync()}
            />

            <Chip
              label={t(language, "home_trending")}
              variant="outline"
              active={trendingActive}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setTrendingActive((prev) => !prev);
              }}
              icon={
                <Icon
                  name="search"
                  size={14}
                  color={theme.colors.primary}
                  strokeWidth={2}
                />
              }
            />
          </View>
        </Animated.View>
      </View>
    );
  };

  const filteredAlerts = (trendingActive ? alerts.slice(0, 10) : alerts).filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    
   const parsedDesc = getLocalizedDescription(item, language);
const parsedTitle =
  typeof item.description === "string" && item.description.trim().startsWith("{")
    ? JSON.parse(item.description)?.[language]?.title ||
      JSON.parse(item.description)?.en?.title ||
      item.title
    : item.title;

const title = parsedTitle.toLowerCase();
const desc = parsedDesc.toLowerCase();


    return (
      title.includes(q) ||
      desc.includes(q)
    );
  });



  const ListEmptyComponent = () => (
    <View style={{ alignItems: "center", justifyContent: "center", marginTop: hp(10), paddingHorizontal: wp(10) }}>
      <Icon name="location" size={hp(6)} color="#cbd5e1" strokeWidth={1.5} />
      <Text style={{ 
        marginTop: hp(2), 
        color: "#94a3b8", 
        fontSize: hp(1.8), 
        textAlign: "center",
        lineHeight: hp(2.6),
        fontWeight: "500"
      }}>
        {t(language, "we are not your location we will coming soon for your location soon") || "we are not your location we will coming soon for your location soon"}
      </Text>
    </View>
  );
  return (
    <ScreenWrapper bg="#f9fafb" includeSafeArea={false}>
      <StatusBar barStyle="dark-content" />

      {/* Background Gradient */}
      <LinearGradient
        colors={["#e0f2fe", "#f0f9ff", "#f9fafb"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Sticky Glass Header */}
      <BlurView intensity={90} tint="light" style={styles.stickyHeader}>
        <View style={styles.appBar}>
          <View style={styles.brandRow}>
            <Image 
              source={require("../../assets/images/welcome.png")} 
              style={{ width: hp(11), height: hp(5) }} 
              
            />
            {/* <View style={styles.brandDot} /> */}
          </View>

          <View style={styles.appBarActions}>
            {/* <Pressable 
              style={styles.langPill} 
              onPress={() => {
                Haptics.selectionAsync();
                cycleLanguage();
              }}
            >
              <Text style={styles.langPillText}>{language.toUpperCase()}</Text>
            </Pressable> */}

            <Pressable 
              style={styles.iconPill} 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onRefresh();
              }}
            >
              <Icon
                name="refresh" // Ensure you have a refresh icon or use valid icon name
                size={18}
                color={theme.colors.textDark}
                strokeWidth={2.2}
              />
            </Pressable>

            {/* <Pressable 
              style={styles.iconPill} 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleSearchPress();
              }}
            >
              <Icon
                name="search"
                size={18}
                color={theme.colors.textDark}
                strokeWidth={2.2}
              />
            </Pressable> */}

            <Pressable
              style={styles.iconPill}
              // onPress={() => router.push("profile")}
            >
              <Avatar uri={UserIcon?.image} size={hp(3.4)} rounded={999} />
            </Pressable>
          </View>
        </View>
      </BlurView>

      <StoriesViewer
        visible={viewerVisible}
        stories={activeStories}
        startIndex={0}
        onClose={() => setViewerVisible(false)}
        categories={storiesData}
        initialCategoryIndex={viewerCategoryIndex}
      />

      {/* FEED LIST */}
      <AnimatedFlatList
        ref={listRef}
        data={filteredAlerts}
        ListHeaderComponent={<ListTopContent />}
        ListEmptyComponent={!refreshing && <ListEmptyComponent />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.listStyle, { paddingTop: hp(12), minHeight: hp(100) }]}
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
        alerts={filteredAlerts}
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
    width: "100%",
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.4),
    borderRadius: 18,
    marginTop: hp(1.2),
    marginBottom: hp(1.4),
    backgroundColor: "rgba(255,255,255,0.96)",
    elevation: 4,
    shadowColor: "#020617",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    borderWidth: 1,
    borderColor: "rgba(226,232,240,0.9)",
  },

  headerLabel: {
    fontSize: hp(1.4),
    color: "#7d7d7d",
    fontWeight: "600",
  },

  locationContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },

  headerLocation: {
    fontSize: hp(2.2),
    fontWeight: "800",
    color: theme.colors.textDark,
    maxWidth: wp(55),
  },

  locationPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(16,185,129,0.08)",
  },
  locationDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#10b981",
    marginRight: 6,
  },
  locationPillText: {
    fontSize: hp(1.4),
    fontWeight: "600",
    color: "#047857",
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
    backgroundColor: "#f2f2f4",
    padding: 2,
    borderRadius: 999,
  },

  langBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
  },

  activeLangBtn: {
    backgroundColor: "#ffffff",
    elevation: 2,
  },

  langBtnText: {
    fontWeight: "700",
    color: "#5f6470",
    fontSize: hp(1.5),
  },

  activeLangBtnText: {
    color: theme.colors.primary,
  },

  chipRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  chip: {
    marginTop: 8,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(11,132,255,0.12)",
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

  chipMuted: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "rgba(11,132,255,0.12)",
  },

  chipMutedText: {
    color: "#4b5563",
  },

  listStyle: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(10),
  },

  

  stickyHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    paddingTop: hp(6), // Safe area
    paddingBottom: hp(1.5),
    paddingHorizontal: wp(4),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.3)",
  },

  appBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  brandText: {
    fontSize: hp(3),
    fontWeight: "800",
    letterSpacing: 0.4,
    color: theme.colors.textDark,
  },

  brandDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
  },

  appBarActions: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },

  iconPill: {
    width: hp(4.2),
    height: hp(4.2),
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.9)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  langPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.9)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  langPillText: {
    fontSize: hp(1.5),
    fontWeight: "700",
    color: theme.colors.textDark,
  },

  // Search bar styles
  searchCard: {
    width: "100%",
    marginTop: hp(0.5),
    marginBottom: hp(0.8),
    backgroundColor: "rgba(255,255,255,0.96)",
    elevation: 3,
    shadowColor: "#020617",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    borderWidth: 1,
    borderColor: "rgba(226,232,240,0.9)",
  },

  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: wp(2),
  },

  searchInput: {
    flex: 1,
    fontSize: hp(1.8),
    color: theme.colors.textDark,
    paddingVertical: hp(0.8),
  },
});
