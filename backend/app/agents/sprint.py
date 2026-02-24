import urllib.parse
import feedparser
from app.config import logger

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
