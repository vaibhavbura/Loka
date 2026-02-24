import { supabase } from "../lib/supabase";

export const createOrUpdateAlert = async (alert) => {
  try {
    const { data, error } = await supabase
      .from("alerts")
      .upsert(alert)
      .select()
      .single();

    if (error) {
      console.log("createAlert error:", error);
      return { success: false, msg: "Could not create alert" };
    }

    return { success: true, data };
  } catch (err) {
    console.log("createAlert catch error:", err);
    return { success: false, msg: "Could not create alert" };
  }
};


export const fetchAlerts = async (zone_ids, limit = 20) => {
  try {
    let query = supabase
      .from("alerts")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(limit);

    if (Array.isArray(zone_ids)) {
      query = query.in("zone_id", zone_ids);
    } else {
      query = query.eq("zone_id", zone_ids);
    }

    const { data, error } = await query;

    if (error) {
      console.log("fetchAlerts error:", error);
      return { success: false, msg: "Could not fetch alerts" };
    }

    return { success: true, data };
  } catch (err) {
    console.log("fetchAlerts catch error:", err);
    return { success: false, msg: "Could not fetch alerts" };
  }
};


export const triggerLocationScrape = async (locationName) => {
  try {
    // Replace with your backend URL (use LAN IP if on physical device)
    const API_URL = "http://localhost:8000"; 
    
    const res = await fetch(`${API_URL}/monitor/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ location: locationName }),
    });
    
    return await res.json();
  } catch (err) {
    console.log("Trigger scrape error:", err);
    return null;
  }
};
