export const getZoneFromCoordinates = (lat, lon) => {
  // Kalwa / Thane
  if (lat > 19.17 && lat < 19.26 && lon > 72.97 && lon < 73.05)
    return "kalwa_thane";

  // Airoli
  if (lat > 19.13 && lat < 19.20 && lon > 72.98 && lon < 73.05)
    return "airoli";

  // Ghatkopar / Vikhroli
  if (lat > 19.07 && lat < 19.13 && lon > 72.90 && lon < 72.98)
    return "ghatkopar";

  // Powai
  if (lat > 19.09 && lat < 19.15 && lon > 72.90 && lon < 72.99)
    return "powai";

  // Andheri
  if (lat > 19.10 && lat < 19.14 && lon > 72.81 && lon < 72.88)
    return "andheri_east";

  // Goregaon
  if (lat > 19.14 && lat < 19.17 && lon > 72.82 && lon < 72.87)
    return "goregaon_nesco";

  // Malad
  if (lat > 19.16 && lat < 19.20 && lon > 72.81 && lon < 72.86)
    return "malad_west";

  // Borivali
  if (lat > 19.20 && lat < 19.25 && lon > 72.83 && lon < 72.87)
    return "borivali_west";

  return "unknown";
};
