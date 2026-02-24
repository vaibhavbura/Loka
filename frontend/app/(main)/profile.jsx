import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Modal,
  TextInput,
  Share,
} from "react-native";
import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useAuth } from "../../contexts/AuthContext";
import { hp, wp } from "../../helpers/common";
import Icon from "../../assets/icons";
import { theme } from "../../constants/theme";
import { supabase } from "../../lib/supabase";
import Avatar from "../../components/Avatar";
import {
  getCurrentLocation,
  getReadableLocation,
} from "../../helpers/location";
import Header from "../../components/Header";
import { LinearGradient } from "expo-linear-gradient";

const Profile = () => {
  const { user } = useAuth();
  const [location, setLocation] = useState("Loading...");
  const [displayName, setDisplayName] = useState(user?.name || "");
  const [stats, setStats] = useState({
    posts: 0,
    followers: 0,
    following: 0,
  });
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [tempName, setTempName] = useState(user?.name || "");
  const [tempCity, setTempCity] = useState("");

  useEffect(() => {
    loadLocation();
    loadProfileData();
  }, [user?.id]);

  const loadLocation = async () => {
    const loc = await getCurrentLocation();

    if (loc?.success && loc.lat) {
      const readable = await getReadableLocation(loc.lat, loc.lon);
      setLocation(readable);
    } else {
      setLocation("Location unavailable");
    }
  };

  const loadProfileData = async () => {
    try {
      if (!user?.id) return;

      // Stats
      const statsKey = `profile_stats_v2_${user.id}`;
      const stored = await AsyncStorage.getItem(statsKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setStats((prev) => ({ ...prev, ...parsed }));
      }

      // City
      const cityKey = `profile_city_${user.id}`;
      const storedCity = await AsyncStorage.getItem(cityKey);
      if (storedCity) {
        setLocation(storedCity);
      }

      // Display name
      const nameKey = `profile_name_${user.id}`;
      const storedName = await AsyncStorage.getItem(nameKey);
      if (storedName) {
        setDisplayName(storedName);
      } else if (user?.name) {
        setDisplayName(user.name);
      }
    } catch (e) {
      // ignore storage errors for UI
    }
  };

  const saveStats = async (nextStats) => {
    try {
      if (!user?.id) return;
      const key = `profile_stats_v2_${user.id}`;
      await AsyncStorage.setItem(key, JSON.stringify(nextStats));
    } catch (e) {
      // ignore
    }
  };

  const handleLogout = async () => {
    Alert.alert("Confirm", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        onPress: async () => {
          const { error } = await supabase.auth.signOut();
          if (error) Alert.alert("Error", "Unable to logout.");
        },
        style: "destructive",
      },
    ]);
  };

  const handleEditProfile = () => {
    setTempName(displayName);
    setEditModalVisible(true);
  };

  const handleShareProfile = () => {
    const summary = `Check out my Loka profile:\n\nName: ${
      displayName || user?.name || "Anonymous"
    }\nLocation: ${location}\nPosts: ${stats.posts}\nFollowers: ${
      stats.followers
    }\nFollowing: ${stats.following}`;

    Share.share({
      message: summary,
    }).catch(() => {});
  };

  const handleSetCity = () => {
    if (!user?.id) return;
    setTempCity(location === "Location unavailable" ? "" : location);
    setCityModalVisible(true);
  };

  return (
    <ScreenWrapper bg="#ffffff">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER WITH BACK BUTTON + GRADIENT */}
        <LinearGradient
          colors={[theme.colors.primary, "#4f46e5"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerBg}
        >
          <View style={{ paddingHorizontal: wp(4), paddingTop: hp(3) }}>
            <Header title="Profile" showBackButton={true} mb={0} />
          </View>
        </LinearGradient>

        {/* AVATAR + BASIC INFO */}
        <View style={styles.topSection}>
          <Avatar
            uri={user?.image}
            size={hp(14)}
            rounded={theme.radius.xxl * 4}
          />

          <Text style={styles.name}>{displayName || user?.name}</Text>
          <Text style={styles.locationText}>{location}</Text>
        </View>

        {/* STATS ROW (Instagram-like, real-time from local state) */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.posts}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.followers}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.following}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>

        {/* QUICK ACTIONS (shadcn button row style) */}
        <View style={styles.actionsRow}>
          <Pressable
            style={[styles.actionPill, styles.actionPrimary]}
            onPress={handleEditProfile}
          >
            <Text style={[styles.actionText, styles.actionTextPrimary]}>
              Edit profile
            </Text>
          </Pressable>

          <Pressable
            style={[styles.actionPill, styles.actionSecondary]}
            onPress={handleShareProfile}
          >
            <Icon
              name="share"
              size={16}
              color={theme.colors.textDark}
              strokeWidth={2.1}
            />
            <Text style={styles.actionText}>Share</Text>
          </Pressable>

          <Pressable
            style={[styles.actionPill, styles.actionSecondary]}
            onPress={handleSetCity}
          >
            <Icon
              name="location"
              size={16}
              color={theme.colors.textDark}
              strokeWidth={2.1}
            />
            <Text style={styles.actionText}>Set city</Text>
          </Pressable>
        </View>

        {/* INFO CARD (shadcn card-inspired) */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account</Text>

          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Icon name="mail" size={18} color={theme.colors.primaryDark} />
            </View>
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Email</Text>
              <Text style={styles.rowText}>{user?.email}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Icon name="user" size={18} color={theme.colors.primaryDark} />
            </View>
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Display name</Text>
              <Text style={styles.rowText}>{user?.name}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Icon name="location" size={18} color={theme.colors.primaryDark} />
            </View>
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Location</Text>
              <Text style={styles.rowText}>{location}</Text>
            </View>
          </View>
        </View>

        {/* DANGER ZONE */}
        <View style={styles.dangerCard}>
          <Text style={styles.dangerTitle}>Danger zone</Text>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Icon name="logout" color="white" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: hp(6) }} />
      </ScrollView>

      {/* Edit profile modal */}
      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit profile</Text>
            <Text style={styles.modalLabel}>Display name</Text>
            <TextInput
              value={tempName}
              onChangeText={setTempName}
              placeholder="Your name"
              style={styles.modalInput}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonGhost]}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalButtonGhostText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={async () => {
                  const trimmed = tempName.trim();
                  const finalName = trimmed || displayName || user?.name || "";
                  setDisplayName(finalName);
                  if (user?.id) {
                    await AsyncStorage.setItem(
                      `profile_name_${user.id}`,
                      finalName
                    ).catch(() => {});
                  }
                  setEditModalVisible(false);
                }}
              >
                <Text style={styles.modalButtonPrimaryText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Set city modal */}
      <Modal visible={cityModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Set city</Text>
            <Text style={styles.modalLabel}>City / Area</Text>
            <TextInput
              value={tempCity}
              onChangeText={setTempCity}
              placeholder="Enter your city"
              style={styles.modalInput}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonGhost]}
                onPress={() => setCityModalVisible(false)}
              >
                <Text style={styles.modalButtonGhostText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={async () => {
                  const trimmed = tempCity.trim();
                  const cityToSave = trimmed || "Unknown City";
                  setLocation(cityToSave);
                  if (user?.id) {
                    await AsyncStorage.setItem(
                      `profile_city_${user.id}`,
                      cityToSave
                    ).catch(() => {});
                  }
                  setCityModalVisible(false);
                }}
              >
                <Text style={styles.modalButtonPrimaryText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

export default Profile;

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: hp(4),
  },

  headerBg: {
    height: hp(16),
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: "hidden",
    marginHorizontal: wp(2),
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },

  topSection: {
    alignItems: "center",
    marginTop: -hp(8),
    marginBottom: hp(2.5),
  },

  name: {
    fontSize: hp(2.6),
    fontWeight: "700",
    marginTop: 8,
    color: theme.colors.textDark,
  },

  locationText: {
    fontSize: hp(1.6),
    color: "#6b7280",
    marginTop: 4,
  },

  statsCard: {
    marginHorizontal: wp(4),
    marginBottom: hp(1.8),
    borderRadius: 20,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.3)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: hp(1.6),
    paddingHorizontal: wp(6),
  },

  statItem: {
    alignItems: "center",
    justifyContent: "center",
  },

  statValue: {
    color: theme.colors.textDark,
    fontSize: hp(2.4),
    fontWeight: "700",
  },

  statLabel: {
    marginTop: 2,
    fontSize: hp(1.4),
    color: "#6b7280",
  },

  statDivider: {
    width: 1,
    height: "70%",
    backgroundColor: "rgba(148,163,184,0.4)",
  },

  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: wp(4),
    marginBottom: hp(2.2),
  },

  actionPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    gap: 6,
  },

  actionPrimary: {
    flex: 1.2,
    backgroundColor: "#f9fafb",
  },

  actionSecondary: {
    flex: 1,
    marginLeft: 8,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.7)",
  },

  actionText: {
    color: theme.colors.textDark,
    fontSize: hp(1.6),
    fontWeight: "600",
  },

  actionTextPrimary: {
    color: "#111827",
  },

  card: {
    marginHorizontal: wp(4),
    backgroundColor: "#ffffff",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(226,232,240,1)",
    gap: 14,
    marginBottom: hp(2.2),
  },

  cardTitle: {
    fontSize: hp(2),
    fontWeight: "600",
    color: theme.colors.textDark,
    marginBottom: 6,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },

  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
  },

  rowContent: {
    flex: 1,
  },

  rowLabel: {
    fontSize: hp(1.4),
    color: "#6b7280",
    marginBottom: 2,
  },

  rowText: {
    fontSize: hp(1.8),
    color: theme.colors.textDark,
  },

  dangerCard: {
    marginHorizontal: wp(4),
    marginTop: hp(0.5),
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
  },

  dangerTitle: {
    fontSize: hp(1.7),
    fontWeight: "600",
    color: "#b91c1c",
    marginBottom: 10,
  },

  logoutButton: {
    marginTop: hp(0.5),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#dc2626",
    gap: 10,
    shadowColor: "#b91c1c",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },

  logoutText: {
    color: "white",
    fontSize: hp(1.9),
    fontWeight: "600",
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: wp(6),
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 18,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  modalTitle: {
    fontSize: hp(2.2),
    fontWeight: "700",
    color: theme.colors.textDark,
    marginBottom: 10,
  },
  modalLabel: {
    fontSize: hp(1.5),
    color: "#6b7280",
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: hp(1.8),
    color: theme.colors.textDark,
    marginBottom: 14,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
  },
  modalButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  modalButtonGhost: {
    backgroundColor: "#f3f4f6",
  },
  modalButtonGhostText: {
    color: "#4b5563",
    fontSize: hp(1.7),
    fontWeight: "500",
  },
  modalButtonPrimary: {
    backgroundColor: theme.colors.primary,
  },
  modalButtonPrimaryText: {
    color: "#ffffff",
    fontSize: hp(1.7),
    fontWeight: "600",
  },
});
