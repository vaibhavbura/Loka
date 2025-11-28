import * as Location from "expo-location";

export const getCurrentLocation = async () => {
  try {
    let { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      return { success: false, msg: "Permission denied" };
    }

    let loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });

    return {
      success: true,
      lat: loc.coords.latitude,
      lon: loc.coords.longitude,
    };
  } catch (error) {
    console.log("Location Error:", error);
    return { success: false, msg: error.message };
  }
};

export const getReadableLocation = async (lat, lon) => {
  try {
    let geo = await Location.reverseGeocodeAsync({
      latitude: lat,
      longitude: lon,
    });

    if (!geo || geo.length === 0) return "Unknown Area";

    let place = geo[0];

    // Extract only useful information
    const locality =
      place.suburb ||
      place.district ||
      place.name ||
      place.city ||
      place.subregion;

    const city =
      place.city ||
      place.district ||
      place.subregion;

    
    if (locality && city) {
      return `${locality}, ${city}`;
    }

    return locality || city || "Unknown Area";
  } catch (err) {
    console.log("Reverse Geocode Error:", err);
    return "Unknown Area";
  }
};

