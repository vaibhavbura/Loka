import os
import logging
from dotenv import load_dotenv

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
    # In a real app we might not want to exit immediately on import, but for now we warn
