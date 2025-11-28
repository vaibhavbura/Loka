import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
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

const Profile = () => {
  const { user } = useAuth();
  const [location, setLocation] = useState("Loading...");

  useEffect(() => {
    loadLocation();
  }, []);

  const loadLocation = async () => {
    const loc = await getCurrentLocation();

    if (loc?.success && loc.lat) {
      const readable = await getReadableLocation(loc.lat, loc.lon);
      setLocation(readable);
    } else {
      setLocation("Location unavailable");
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

  return (
  <ScrollView showsVerticalScrollIndicator={false}>
    
    {/* HEADER WITH BACK BUTTON */}
    <View style={styles.headerBg}>
      <View style={{ paddingHorizontal: wp(4), paddingTop: hp(4) }}>
        <Header title="Profile" showBackButton={true} mb={0} />
      </View>
    </View>

    <View style={styles.topSection}>
      <Avatar
        uri={user?.image}
        size={hp(14)}
        rounded={theme.radius.xxl * 4}
      />

      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.locationText}>{location}</Text>
    </View>


      <View style={styles.card}>
        <View style={styles.row}>
          <Icon name="mail" size={22} color={theme.colors.primaryDark} />
          <Text style={styles.rowText}>{user?.email}</Text>
        </View>

        

        
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Icon name="logout" color="white" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={{ height: hp(6) }} />
    </ScrollView>
  );
};

export default Profile;

// Replace styles block in profile.jsx with this improved version
const styles = StyleSheet.create({
  headerBg: {
    height: hp(14),                      // reduce header height
    backgroundColor: theme.colors.primary,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },

  topSection: {
    alignItems: "center",
    marginTop: -hp(6),                   // reduce overlap
    marginBottom: hp(2),
  },

  name: {
    fontSize: hp(2.6),
    fontWeight: "700",
    marginTop: 8,
    color: theme.colors.textDark,
  },

  locationText: {
    fontSize: hp(1.6),
    color: theme.colors.textLight,
    marginTop: 4,
  },

  card: {
    marginHorizontal: wp(4),
    backgroundColor: "white",
    paddingVertical: 14,                 // reduced
    paddingHorizontal: 14,
    borderRadius: 12,
    elevation: 6,
    gap: 12,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  rowText: {
    fontSize: hp(1.9),
    color: theme.colors.textDark,
  },

  logoutButton: {
    marginTop: hp(3),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: wp(18),
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#E64A4A",          // softer destructive red
    gap: 10,
    shadowColor: "#E64A4A",
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },

  logoutText: {
    color: "white",
    fontSize: hp(1.9),
    fontWeight: "600",
  },
});
