import re
import random
import requests
from bs4 import BeautifulSoup
from app.config import logger, OPENAI_API_BASE, MODEL_NAME

CAT_MAP = {
    "Weather": ["rain", "monsoon", "heat", "weather", "storm", "imd", "alert", "aqi", "smog"],
    "Traffic": ["traffic", "jam", "block", "train", "flight", "delay", "cancel", "metro", "bridge"],
    "Crime": ["police", "arrest", "murder", "theft", "scam", "fraud", "seized", "raid", "drug"],
    "Civic": ["water", "cut", "power", "bmc", "tmc", "garbage", "road", "pothole", "demolition"],
    "Business": ["sensex", "nifty", "market", "stock", "rupee", "bank", "ipo"]
}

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
        
        # Default fallback: Use the RSS summary (cleaned) instead of just the title!
        # This addresses "description is same as title" when LLM is offline.
        final_text = self.clean_text(clean_snippet) 
        if len(final_text) < 20: final_text = self.clean_text(raw_item['title'])
        
        try:
            logger.info(f"🤖 Asking AI to summarize: {raw_item['title'][:30]}...")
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
                logger.info(f"✅ AI Summary Success: {final_text[:50]}...")
            else:
                logger.error(f"❌ AI Error {resp.status_code}: {resp.text}")
        except Exception as e:
            logger.error(f"❌ AI Connection Failed: {e}")
            # Fallback will be used (clean_snippet)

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

        from datetime import datetime, timezone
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
