
# MMR NODES (Initial State)
# Format: "Name": (Lat, Lon, ZoneID, BasePriority)
# BasePriority: Higher = More frequent scraping
NODES = {
    # High Priority Hubs
    "Mumbai Airport": (19.09, 72.87, "airport_zone", 10),
    "Bandra": (19.06, 72.83, "mumbai_western", 9),
    "Andheri": (19.11, 72.83, "mumbai_western", 9),
    "Thane": (19.21, 72.97, "thane_city", 8),
    
    # Medium Priority
    "Borivali": (19.23, 72.85, "mumbai_western", 7),
    "Dadar": (19.02, 72.84, "mumbai_city", 7),
    "Vashi": (19.07, 72.99, "navi_mumbai", 6),
    "Panvel": (18.98, 73.10, "panvel_raigad", 6),
    
    # Standard Priority
    "Virar": (19.47, 72.80, "vasai_virar", 5),
    "Vasai": (19.39, 72.82, "vasai_virar", 5),
    "Kalyan": (19.24, 73.13, "kalyan_dombivli", 5),
    "Dombivli": (19.21, 73.08, "kalyan_dombivli", 5),
    "Malad": (19.18, 72.84, "mumbai_western", 5),
    "Ghatkopar": (19.08, 72.90, "mumbai_central", 5),
    "Kurla": (19.07, 72.88, "mumbai_central", 5),
}
