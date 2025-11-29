import os
import time
import json
import logging
import re
from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any, Optional
import feedparser
import requests
from bs4 import BeautifulSoup
import openai
from dateutil import parser as dateparser
from dotenv import load_dotenv
import random

# Load .env
load_dotenv()


#Supabase

from supabase import create_client, Client

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


openai.api_base = "http://localhost:11434/v1"
openai.api_key = "ollama"  
MODEL_NAME = "phi3:mini"

OUTPUT_FILE = "mumbai_final_articles.json"
FRESH_LIMIT_HOURS = 48
LLM_SLEEP_SECONDS = 0.3


# Location  

LOCATION_MAP = {
    "goregaon": { "city": "Goregaon", "district": "Mumbai Suburban",
        "bbox": {"min_lat": 19.140, "max_lat": 19.170, "min_lon": 72.820, "max_lon": 72.870}},
    "andheri": { "city": "Andheri", "district": "Mumbai Suburban",
        "bbox": {"min_lat": 19.100, "max_lat": 19.140, "min_lon": 72.810, "max_lon": 72.880}},
    "malad": { "city": "Malad", "district": "Mumbai Suburban",
        "bbox": {"min_lat": 19.160, "max_lat": 19.200, "min_lon": 72.810, "max_lon": 72.860}},
    "borivali": { "city": "Borivali", "district": "Mumbai Suburban",
        "bbox": {"min_lat": 19.200, "max_lat": 19.250, "min_lon": 72.830, "max_lon": 72.870}},
}

DEFAULT_BBOX = {"min_lat": 19.00, "max_lat": 19.20, "min_lon": 72.80, "max_lon": 72.95}


ZONE_MAP = {
    "goregaon": "goregaon_nesco",
    "nesco": "goregaon_nesco",
    "filmcity": "goregaon_filmcity",
    "gokuldham": "goregaon_gokuldham",
    "andheri": "andheri_east",
    "malad": "malad_west",
    "borivali": "borivali_west",
}


#Logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("agentic_pipeline")


def classify_location(text_content: str):
    if not text_content:
        return {"city": "Mumbai", "district": "Mumbai", "bbox": DEFAULT_BBOX}

    text_lower = text_content.lower()

    for key, info in LOCATION_MAP.items():
        if key in text_lower:
            return info

    return {"city": "Mumbai", "district": "Mumbai", "bbox": DEFAULT_BBOX}


def get_zone_id(text_content: str):
    """Detect zone_id based on area keywords."""
    text_lower = text_content.lower()

    for key, zone in ZONE_MAP.items():
        if key in text_lower:
            return zone

    return "unknown"


def generate_random_point(box):
    lat = random.uniform(box["min_lat"], box["max_lat"])
    lon = random.uniform(box["min_lon"], box["max_lon"])
    return lat, lon


def parse_date(date_str: str) -> Optional[datetime]:
    try:
        dt = dateparser.parse(date_str)
        if dt and dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except:
        return None


def clean_html_summary(summary_html: str):
    soup = BeautifulSoup(summary_html or "", "html.parser")
    for s in soup(["script", "style"]):
        s.decompose()
    text = soup.get_text(" ", strip=True)
    img = soup.find("img")
    img_url = img.get("src") if img else None
    return text, img_url


def dedupe_articles(articles: List[Dict[str, Any]]):
    seen = set()
    out = []
    for a in articles:
        key = (a.get("title", "")[:200], a.get("url", ""))
        if key not in seen:
            seen.add(key)
            out.append(a)
    return out


def safe_json_from_text(text: str):
    try:
        return json.loads(text)
    except:
        return None


def llm_call(prompt: str, max_tokens=300):
    try:
        resp = openai.ChatCompletion.create(
            model=MODEL_NAME,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=max_tokens,
            temperature=0.0,
        )
        return resp["choices"][0]["message"]["content"].strip()
    except:
        return "{}"


# RSS Sources

RSS_SOURCES = {
    "toi_mumbai": "https://timesofindia.indiatimes.com/rssfeeds/-2128838597.cms",
    "midday": "https://www.mid-day.com/Resources/midday/rss/mumbai-news.xml",
    "indianexpress": "https://indianexpress.com/section/cities/mumbai/feed/",
    "abp": "https://marathi.abplive.com/news/mumbai/feed",
    "ndtv": "https://feeds.feedburner.com/NDTV-LatestNews",
}


# SUPABASE UPLOAD
def upload_to_supabase(article):
    """Insert news into Supabase alerts table (safe schema)."""

    try:
        payload = {
            "title": article["title"],
            "description": article["summary"][0] if article["summary"] else "",
            "category": article["category"],
            "lat": article["lat"],
            "lon": article["lon"],
            "timestamp": article["published_at"],
            "expires_at": (datetime.fromisoformat(article["published_at"]) + timedelta(hours=24)).isoformat(),
            "zone_id": article["zone_id"],
            "image_url": article["image_urls"][0] if article["image_urls"] else None,
        }

        # Prevent duplicates
        exists = (
            supabase.table("alerts")
            .select("id")
            .eq("title", payload["title"])
            .eq("timestamp", payload["timestamp"])
            .execute()
        )

        if exists.data:
            print(f"Already exists → {payload['title']}")
            return

        supabase.table("alerts").insert(payload).execute()
        print(f"Uploaded → {payload['title']}")

    except Exception as e:
        print("Supabase error:", e)


#supervisor agent
def supervisor_decision(article):
    prompt = f"""
You are the Supervisor Agent for 'Loka'.
Title: {article['title']}
Snippet: {article['clean_text'][:1500]}

Rules:
- DISCARD → Not Mumbai/Thane
- VERIFY → Unconfirmed
- PUBLISH → Factual

Return strict JSON {{ "decision": "...", "reason": "..." }}
"""
    resp = llm_call(prompt)
    parsed = safe_json_from_text(resp)
    return parsed or {"decision": "PUBLISH", "reason": "fallback"}


#summarizer agent
def summarize_article(article):
    prompt = f"""
Summarize Mumbai news:

Title: {article['title']}
Text: {article['clean_text'][:3000]}

Return JSON:
{{
  "title": "{article['title']}",
  "summary": ["bullet 1", "bullet 2"],
  "category": "Traffic|Crime|Civic|Politics|Weather|Health|Business|Entertainment|Sports|Other",
  "location": "Area"
}}
"""
    resp = llm_call(prompt)
    parsed = safe_json_from_text(resp)

    if parsed:
        return parsed

    return {
        "title": article["title"],
        "summary": [article["clean_text"][:150] + "..."],
        "category": "Other",
        "location": "Mumbai",
    }


def run_pipeline():
    print("Running Loka Agentic Pipeline...\n")

    feed_articles = []
    for name, url in RSS_SOURCES.items():
        try:
            feed = feedparser.parse(url)
            entries = feed.entries or []
            for item in entries:
                pub_dt = parse_date(item.get("published") or item.get("updated"))
                clean_text, img_url = clean_html_summary(item.get("summary", ""))

                feed_articles.append({
                    "title": item.get("title", "").strip(),
                    "url": item.get("link"),
                    "published_at": pub_dt.isoformat() if pub_dt else datetime.now(timezone.utc).isoformat(),
                    "source": name,
                    "clean_text": clean_text,
                    "image_urls": [img_url] if img_url else [],
                    "raw_html": item.get("summary", ""),
                    "fetched_at": datetime.now(timezone.utc).isoformat()
                })
        except:
            pass

    feed_articles = dedupe_articles(feed_articles)

    for art in feed_articles:
        time.sleep(LLM_SLEEP_SECONDS)

        decision = supervisor_decision(art)
        if decision["decision"] == "DISCARD":
            continue

        processed = summarize_article(art)

        search_text = f"{processed['title']} {processed['summary'][0]} {art['clean_text']}"

        loc_info = classify_location(search_text)
        lat, lon = generate_random_point(loc_info["bbox"])

        zone_id = get_zone_id(search_text)

        final_doc = {
            "title": processed["title"],
            "url": art["url"],
            "published_at": art["published_at"],
            "source": art["source"],
            "summary": processed["summary"],
            "category": processed["category"],
            "city": loc_info["city"],
            "district": loc_info["district"],
            "lat": lat,
            "lon": lon,
            "zone_id": zone_id,   # ← FIXED ✔
            "location": processed["location"],
            "image_urls": art.get("image_urls", []),
            "is_verified": (decision["decision"] == "PUBLISH"),
            "verification_note": decision["reason"],
            "raw_excerpt": art["clean_text"][:300],
            "fetched_at": art["fetched_at"],
        }

        upload_to_supabase(final_doc)

    print("Pipeline complete.\n")


#agentic 30 min loop
if __name__ == "__main__":
    while True:
        try:
            run_pipeline()
            print("⏳ Sleeping 30 minutes...\n")
            time.sleep(1800)
        except Exception as e:
            print("Pipeline crashed:", e)
            print("Retrying in 60 sec...\n")
            time.sleep(60)
