from fastapi import FastAPI, HTTPException
from contextlib import asynccontextmanager
from pydantic import BaseModel
from app.config import logger
from app.districts import load_districts
from app.agents.orchestrator import DistrictOrchestrator
from app.agents.web_search import WebSearchAgent

# Global storage for orchestrators
orchestrators = {}

class SearchRequest(BaseModel):
    location: str

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Load districts and start orchestrators
    districts_config = load_districts()
    
    if not districts_config:
        logger.warning("No district configurations found!")
    
    for name, config in districts_config.items():
        if name not in orchestrators:
            orch = DistrictOrchestrator(name, config)
            orchestrators[name] = orch
            orch.start()
            
    yield
    
    # Shutdown: Stop all orchestrators
    logger.info("Shutting down... stopping agents.")
    for orch in orchestrators.values():
        orch.stop()

app = FastAPI(title="Loka Agents API", lifespan=lifespan)

@app.get("/")
def home():
    return {"status": "running", "active_districts": list(orchestrators.keys())}

@app.get("/districts")
def list_districts():
    return {
        "districts": [
            {"name": name, "running": orch.running, "nodes": len(orch.nodes_config)}
            for name, orch in orchestrators.items()
        ]
    }

@app.post("/districts/{name}/start")
def start_district(name: str):
    if name not in orchestrators:
         raise HTTPException(status_code=404, detail="District not found or not loaded.")
    
    orch = orchestrators[name]
    if orch.running:
        return {"message": f"District {name} is already running."}
    
    orch.start()
    return {"message": f"Started district {name}"}

@app.post("/districts/{name}/stop")
def stop_district(name: str):
    if name not in orchestrators:
        raise HTTPException(status_code=404, detail="District not found.")
    
    orchestrators[name].stop()
    return {"message": f"Stopped district {name}"}

@app.post("/monitor/search")
def monitor_search(request: SearchRequest):
    location = request.location
    
    # 1. Check if already running in orchestrators
    for name, orch in orchestrators.items():
        if location.lower() in name.lower() or name.lower() in location.lower():
            if orch.running:
                return {"status": "exists", "message": f"Location '{location}' is likely covered by existing district '{name}'."}

    # 2. Trigger On-Demand Search
    try:
        agent = WebSearchAgent()
        count = agent.search_and_publish(location)
        return {"status": "success", "found_articles": count, "message": f"Scraped {count} articles for {location}."}
    except Exception as e:
        logger.error(f"Search failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
