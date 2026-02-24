import time
import threading
from app.config import logger
from app.agents.supervisor import SupervisorAgent
from app.agents.sprint import SprintAgent
from app.agents.editing import EditingAgent
from app.agents.publishing import PublishingAgent

class DistrictOrchestrator:
    def __init__(self, district_name, nodes_config):
        self.district_name = district_name
        self.nodes_config = nodes_config
        self.running = False
        self.thread = None
        
        # Initialize Agents
        self.supervisor = SupervisorAgent(nodes_config)
        self.sprint = SprintAgent()
        self.editor = EditingAgent()
        self.publisher = PublishingAgent()

    def start(self):
        if self.running:
            logger.warning(f"Orchestrator for {self.district_name} is already running.")
            return
        
        self.running = True
        self.thread = threading.Thread(target=self._loop, daemon=True)
        self.thread.start()
        logger.info(f"🚀 Started Orchestrator for {self.district_name}")

    def stop(self):
        self.running = False
        if self.thread:
            self.thread.join(timeout=5)
        logger.info(f"🛑 Stopped Orchestrator for {self.district_name}")

    def _loop(self):
        while self.running:
            try:
                # 1. Supervisor decides zones (batch size smaller to keep it responsive)
                target_zones = self.supervisor.get_next_batch(batch_size=2)
                logger.info(f"[{self.district_name}] 👑 Supervisor selected: {target_zones}")
                
                for zone in target_zones:
                    if not self.running: break
                    
                    node_data = self.supervisor.zone_stats[zone]
                    
                    # 2. Sprint Agent scrapes
                    raw_data = self.sprint.fetch_zone(zone, node_data['coords'], node_data['zone_id'])
                    
                    success_count = 0
                    for item in raw_data:
                        # 3. Editor Agent cleans/summarizes
                        clean_item = self.editor.summarize_intelligently(item)
                        
                        if clean_item:
                            # 4. Publisher Agent dedupes and saves
                            if self.publisher.persist(clean_item):
                                success_count += 1
                    
                    # 5. Feedback Loop -> Update Supervisor
                    self.supervisor.feedback_loop(zone, success_count)
                    
                    # Rate limiting with jitter
                    time.sleep(2 + (hash(self.district_name) % 3)) 
                
                logger.info(f"[{self.district_name}] 💤 Cycle done. Agents resting...")
                # Sleep in small chunks to check self.running
                # Add random jitter to prevent thundering herd
                import random
                sleep_time = 30 + random.randint(0, 10)
                for _ in range(sleep_time):
                    if not self.running: break
                    time.sleep(1)
                    
            except Exception as e:
                logger.error(f"[{self.district_name}] Loop Error: {e}")
                time.sleep(10)
