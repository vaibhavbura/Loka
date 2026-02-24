import json
import time
from datetime import datetime, timedelta, timezone
from duckduckgo_search import DDGS
from thefuzz import fuzz
from supabase import create_client, Client
from app.config import logger, SUPABASE_URL, SUPABASE_KEY

# Initialize Supabase client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

class PublishingAgent:
    """
    Enriches with images, Dedupes, and Persists to DB.
    """
    def __init__(self):
        self.image_agent = DDGS()

    def get_image(self, query, category):
        try:
            # Rate limit protection for DDGS
            time.sleep(1) 
            results = list(self.image_agent.images(keywords=f"{query} news india", region="in-en", max_results=1))
            if results: return results[0]['image']
        except Exception as e:
            logger.warning(f"Image search failed: {e}")
        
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
        # Increase history lookback to avoid duplicates from previous cycles
        recent = supabase.table("alerts").select("title").order("timestamp", desc=True).limit(200).execute()
        for item in recent.data:
            # Exact match check first (cheaper)
            if item['title'] == title:
                return True
            # Fuzzy match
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
