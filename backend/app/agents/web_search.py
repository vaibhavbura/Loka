import urllib.parse
import feedparser
from app.config import logger
from app.agents.sprint import SprintAgent
from app.agents.editing import EditingAgent
from app.agents.publishing import PublishingAgent

class WebSearchAgent:
    """
    On-demand agent that searches for specific location news.
    """
    def __init__(self):
        self.sprint = SprintAgent()
        self.editor = EditingAgent()
        self.publisher = PublishingAgent()

    def search_and_publish(self, location_name):
        logger.info(f"🔎 Global Search requested for: {location_name}")
        
        # 1. Fetch
        # We reuse SprintAgent but might need to customize the query slightly
        # For general locations, we just pass coordinates as (0,0) or approximate if possible.
        # Ideally, we should Geocode first, but for now we trust the name.
        
        # Create a dummy zone_id for ad-hoc searches
        zone_id = f"ad_hoc_{location_name.lower().replace(' ', '_')}"
        
        # Use SprintAgent logic but override query slightly in fetching if needed
        # Actually SprintAgent takes zone_name and makes a query "{zone_name} news"
        # This fits perfectly.
        
        # Dummy coords for now (or could use a Geocoding service in future)
        # Choosing a center point for Maharashtra as a fallback if we can't get real coords
        # But SprintAgent asks for coords. Let's pass (0,0) and let EditingAgent jitter them?
        # Better: let's try to pass None and handle it.
        
        raw_data = self.sprint.fetch_zone(f"{location_name} Maharashtra", (19.7515, 75.7139), zone_id)
        
        success_count = 0
        for item in raw_data:
            # 2. Edit
            clean_item = self.editor.summarize_intelligently(item)
            
            if clean_item:
                # 3. Publish
                if self.publisher.persist(clean_item):
                    success_count += 1
                    
        return success_count
