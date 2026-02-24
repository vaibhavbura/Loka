import os
import time
import json
import logging
import random
import urllib.parse
import re
import requests
import heapq
from datetime import datetime, timedelta, timezone

# Third-party
import feedparser
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from supabase import create_client, Client
from duckduckgo_search import DDGS
from thefuzz import fuzz

load_dotenv()

# --- CONFIGURATION ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S"
)
logger = logging.getLogger("LokaAgents")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
OPENAI_API_BASE = "http://localhost:11434/v1"
OPENAI_API_KEY = "ollama"
MODEL_NAME = "phi3:mini" 

if not all([SUPABASE_URL, SUPABASE_KEY]):
    logger.error("Missing Keys.")
    exit(1)

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# --- MMR NODES (Initial State) ---
# Format: "Name": (Lat, Lon, ZoneID, BasePriority)
# BasePriority: Higher = More frequent scraping
MMR_NODES = {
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

CAT_MAP = {
    "Weather": ["rain", "monsoon", "heat", "weather", "storm", "imd", "alert", "aqi", "smog"],
    "Traffic": ["traffic", "jam", "block", "train", "flight", "delay", "cancel", "metro", "bridge"],
    "Crime": ["police", "arrest", "murder", "theft", "scam", "fraud", "seized", "raid", "drug"],
    "Civic": ["water", "cut", "power", "bmc", "tmc", "garbage", "road", "pothole", "demolition"],
    "Business": ["sensex", "nifty", "market", "stock", "rupee", "bank", "ipo"]
}

# --- AGENT 1: SUPERVISOR AGENT ---
class SupervisorAgent:
    """
    Decides WHO to scrape and WHEN.
    Uses a dynamic priority queue based on 'News Yield'.
    """
    def __init__(self):
        self.zone_stats = {} # Stores last_scrape_time and current_priority
        for name, data in MMR_NODES.items():
            self.zone_stats[name] = {
                "coords": (data[0], data[1]),
                "zone_id": data[2],
                "base_priority": data[3],
                "current_priority": data[3], # Dynamic Score
                "last_scraped": 0
            }

    def get_next_batch(self, batch_size=3):
        """Returns the zones with the highest current priority score."""
        # Calculate 'Urgency Score' = Current Priority + (Time Since Last Scrape * Factor)
        now = time.time()
        candidates = []
        
        for name, stats in self.zone_stats.items():
            time_factor = (now - stats["last_scraped"]) / 600 # Increases score every 10 mins
            urgency = stats["current_priority"] + time_factor
            candidates.append((urgency, name))
        
        # Sort descending by urgency
        candidates.sort(reverse=True, key=lambda x: x[0])
        
        # Return top N names
        selected_names = [x[1] for x in candidates[:batch_size]]
        
        # Mark as scraped now
        for name in selected_names:
            self.zone_stats[name]["last_scraped"] = now
            
        return selected_names

    def feedback_loop(self, zone_name, news_count):
        """
        Adjusts priority based on results.
        If we found news, scrape sooner. If empty, scrape later.
        """
        if news_count > 0:
            # Found news? Boost priority!
            self.zone_stats[zone_name]["current_priority"] = min(20, self.zone_stats[zone_name]["current_priority"] + 2)
            logger.info(f"📈 {zone_name} is HOT ({news_count} news). Priority increased.")
        else:
            # No news? Decay priority slowly back to base
            base = self.zone_stats[zone_name]["base_priority"]
            current = self.zone_stats[zone_name]["current_priority"]
            if current > base:
                self.zone_stats[zone_name]["current_priority"] -= 1

# --- AGENT 2: SPRINT AGENT ---
class SprintAgent:
    """
    The Scraper. Hits the road (Web) to find raw data.
    """
    def fetch_zone(self, zone_name, coords, zone_id):
        query = urllib.parse.quote(f"{zone_name} news")
        rss_url = f"https://news.google.com/rss/search?q={query}&hl=en-IN&gl=IN&ceid=IN:en"
        
        raw_items = []
        try:
            feed = feedparser.parse(rss_url)
            logger.info(f"📍 Sprinting to {zone_name}...")
            
            # Grab raw items, don't process yet
            for entry in feed.entries[:3]:
                raw_items.append({
                    "title": entry.title,
                    "link": entry.link,
                    "summary": entry.description,
                    "zone_name": zone_name,
                    "coords": coords,
                    "zone_id": zone_id
                })
        except Exception as e:
            logger.error(f"Sprint Failed for {zone_name}: {e}")
            
        return raw_items

# --- AGENT 3: EDITING AGENT ---
class EditingAgent:
    """
    Summarizes, cleans, and performs Quality Assurance (QA).
    """
    def clean_text(self, text):
        if not text: return ""
        cleaned = re.split(r'\s+[-|:]\s+(?:Times of India|Hindustan Times|NDTV|Free Press Journal|Mid-day|The Hindu|Indian Express|News18|Business Standard).*$', text, flags=re.IGNORECASE)[0]
        ban_patterns = [r",? as reported by.*", r",? according to.*", r"\(.*Times.*\)", r"\(.*Express.*\)"]
        for pattern in ban_patterns:
            cleaned = re.sub(pattern, "", cleaned, flags=re.IGNORECASE)
        return cleaned.strip().strip('"').strip("'")

    def summarize_intelligently(self, raw_item):
        """Uses LLM to rewrite. Returns None if Quality Check fails."""
        clean_snippet = BeautifulSoup(raw_item['summary'], "html.parser").get_text()
        raw_input = f"{raw_item['title']}. {clean_snippet}"[:800]

        prompt = f"""
        Act as a strict news editor. Rewrite this into a high-quality 4-5 sentence summary.
        Rules:
        1. Fact-based only. No opinions.
        2. No source mentions (e.g. Times of India).
        3. Clear English.
        Input: {raw_input}
        Output:
        """
        
        final_text = self.clean_text(raw_item['title']) # Default fallback
        
        try:
            payload = {
                "model": MODEL_NAME,
                "messages": [{"role": "user", "content": prompt}],
                "max_tokens": 200,
                "temperature": 0.1,
                "stream": False
            }
            resp = requests.post(f"{OPENAI_API_BASE}/chat/completions", json=payload, timeout=30)
            if resp.status_code == 200:
                ai_text = resp.json()["choices"][0]["message"]["content"].strip()
                final_text = self.clean_text(ai_text)
        except Exception:
            pass # Fallback to title

        # QA Check
        if len(final_text) < 20: 
            return None # Reject garbage data
            
        # Categorize
        category = "General"
        title_lower = raw_item['title'].lower()
        for cat, keywords in CAT_MAP.items():
            if any(k in title_lower for k in keywords):
                category = cat
                break

        # Jitter Coords
        lat, lon = raw_item['coords']
        jitter_lat = lat + random.uniform(-0.003, 0.003)
        jitter_lon = lon + random.uniform(-0.003, 0.003)

        return {
            "title": self.clean_text(raw_item['title']),
            "url": raw_item['link'],
            "description": final_text,
            "category": category,
            "lat": jitter_lat,
            "lon": jitter_lon,
            "zone_id": raw_item['zone_id'],
            "location_name": raw_item['zone_name'],
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

# --- AGENT 4: PUBLISHING AGENT ---
class PublishingAgent:
    """
    Enriches with images, Dedupes, and Persists to DB.
    """
    def __init__(self):
        self.image_agent = DDGS()

    def get_image(self, query, category):
        try:
            results = list(self.image_agent.images(keywords=f"{query} news india", region="in-en", max_results=1))
            if results: return results[0]['image']
        except:
            pass
        
        # Static Fallback
        static_map = {
            "Weather": "https://images.unsplash.com/photo-1561484930-998b6a7b22e8?w=600", 
            "Traffic": "https://images.unsplash.com/photo-1565514020176-892eb6a369e4?w=600", 
            "Crime": "https://images.unsplash.com/photo-1453873419066-956220540869?w=600",
            "Civic": "https://images.unsplash.com/photo-1517094776840-74977462cc71?w=600",
            "General": "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600"
        }
        return static_map.get(category, static_map["General"])

    def is_duplicate(self, title, url):
        # 1. URL Check
        if supabase.table("alerts").select("id").eq("url", url).execute().data:
            return True
        
        # 2. Semantic/Fuzzy Check
        recent = supabase.table("alerts").select("title").order("timestamp", desc=True).limit(50).execute()
        for item in recent.data:
            if fuzz.token_sort_ratio(item['title'].lower(), title.lower()) > 85:
                return True
        return False

    def persist(self, clean_item):
        # Dedupe check
        if self.is_duplicate(clean_item['title'], clean_item['url']):
            logger.info(f"🗑️ Duplicate rejected: {clean_item['title'][:20]}...")
            return False

        # Enrich with Image (Expensive, do only if unique)
        image_url = self.get_image(clean_item['title'], clean_item['category'])

        payload = {
            "title": clean_item['title'],
            "url": clean_item['url'],
            "description": json.dumps({"en": {"title": clean_item['title'], "description": clean_item['description']}, "hi":{}, "mr":{}}),
            "category": clean_item['category'],
            "lat": clean_item['lat'],
            "lon": clean_item['lon'],
            "timestamp": clean_item['timestamp'],
            "expires_at": (datetime.now(timezone.utc) + timedelta(days=2)).isoformat(),
            "zone_id": clean_item['zone_id'],
            "image_url": image_url
        }

        try:
            supabase.table("alerts").insert(payload).execute()
            logger.info(f" PUB: {clean_item['location_name']} | {clean_item['title'][:30]}...")
            return True
        except Exception as e:
            logger.error(f"DB Error: {e}")
            return False

# --- ORCHESTRATOR ---
def run_agentic_pipeline():
    print("\n🚀 Starting Loka Multi-Agent System...")
    
    # Initialize Agents
    supervisor = SupervisorAgent()
    sprint = SprintAgent()
    editor = EditingAgent()
    publisher = PublishingAgent()
    
    while True:
        # 1. Supervisor decides zones
        target_zones = supervisor.get_next_batch(batch_size=2)
        logger.info(f"👑 Supervisor selected: {target_zones}")
        
        for zone in target_zones:
            node_data = supervisor.zone_stats[zone]
            
            # 2. Sprint Agent scrapes
            raw_data = sprint.fetch_zone(zone, node_data['coords'], node_data['zone_id'])
            
            success_count = 0
            for item in raw_data:
                # 3. Editor Agent cleans/summarizes
                clean_item = editor.summarize_intelligently(item)
                
                if clean_item:
                    # 4. Publisher Agent dedupes and saves
                    if publisher.persist(clean_item):
                        success_count += 1
            
            # 5. Feedback Loop -> Update Supervisor
            supervisor.feedback_loop(zone, success_count)
            
            # Rate limiting
            time.sleep(2)
        
        logger.info("💤 Cycle done. Agents resting...")
        time.sleep(30) # Short sleep because Supervisor calculates priorities dynamically

if __name__ == "__main__":
    run_agentic_pipeline()