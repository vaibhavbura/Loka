import importlib
import os
import pkgutil
from app.config import logger

def load_districts():
    """
    Discovers district configuration files in the current package directory.
    Returns a dictionary: { "district_name": nodes_config_dict }
    """
    districts = {}
    package_path = os.path.dirname(__file__)
    
    # User request: Focus on Mumbai, Pune, Thane only.
    # Note: 'mumbai' config likely contains Thane.
    ALLOWED_DISTRICTS = ["mumbai", "pune", "thane"]
    
    for _, name, _ in pkgutil.iter_modules([package_path]):
        if name == "config": continue
        if name not in ALLOWED_DISTRICTS: continue # Skip others for now
        
        try:
            module = importlib.import_module(f"app.districts.{name}")
            if hasattr(module, "NODES"):
                districts[name] = module.NODES
                logger.info(f"✅ Loaded district: {name}")
        except Exception as e:
            logger.error(f"❌ Failed to load district {name}: {e}")
            
    return districts
