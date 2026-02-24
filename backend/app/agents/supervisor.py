import time
from app.config import logger

class SupervisorAgent:
    """
    Decides WHO to scrape and WHEN.
    Uses a dynamic priority queue based on 'News Yield'.
    """
    def __init__(self, nodes_config):
        self.zone_stats = {} # Stores last_scrape_time and current_priority
        for name, data in nodes_config.items():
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
