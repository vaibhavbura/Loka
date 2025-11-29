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


export const fetchAlerts = async (zone_id, limit = 20) => {
  try {
    const { data, error } = await supabase
      .from("alerts")
      .select("*")
      .eq("zone_id", zone_id)
      .order("timestamp", { ascending: false })
      .limit(limit);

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
