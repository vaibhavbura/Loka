# Loka – Misinformation Detection, Local News Aggregation & Agentic AI Alert System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Loka is an AI‑powered local news aggregation and misinformation‑handling platform designed to help users stay accurately informed about events happening around them. By combining trusted RSS feeds, web‑scraped sources, and an agentic AI verification pipeline, Loka detects, filters, and summarizes local news—reducing misinformation and delivering reliable, real‑time alerts.

## 🔍 Problem Statement

In today's fast‑moving digital world, *misinformation spreads faster than verified news*, especially at the local level. Traditional news apps often:

* Lack real‑time local relevance
* Fail to filter false or low‑credibility sources
* Provide overwhelming, unverified information

**Loka solves this by integrating agentic AI systems that automatically analyze, verify, summarize, and classify local news content while sending alerts only for credible and relevant information.**

## ✨ Key Features

### 📰 **Local News Aggregation**

Aggregates news from multiple RSS feeds, local news portals, and community sources.

### 🤖 **Agentic AI Verification Pipeline**

A multi‑step autonomous AI workflow that:

* Extracts news content
* Performs credibility scoring
* Checks cross‑source agreement
* Flags suspicious or unverified claims
* Classifies news into *Verified*, *Likely True*, *Uncertain*, or *Potential Misinformation*

### 🧠 **AI‑Powered Summarization**

Generates concise, context‑aware summaries of verified articles.

### 📍 **Location‑Based Filtering**

Automatically categorizes news by district, city, or neighborhood.

### 🚨 **Real‑time Alert System**

Notifies users instantly about:

* Verified breaking news
* Public safety alerts
* Potential misinformation spikes in their region

### 🔐 **Secure Authentication**

Powered by Supabase Auth.

## 🚀 Tech Stack

### Frontend

* React Native (Expo)
* Expo Router
* React Native Paper
* Supabase Auth

### Backend

* Python
* Supabase (Database + Auth)
* BeautifulSoup (Scraping)
* RSS Feed Parser
* Agentic AI Verification System
* Custom Summarization Model

## 🛠️ Prerequisites

* Node.js v16+
* npm or yarn
* Python 3.8+
* Supabase account
* Expo CLI (`npm install -g expo-cli`)

## 🚦 Getting Started

### Frontend Setup

```bash
git clone https://github.com/vaibhavbura/Loka.git
cd Loka/frontend
npm install
# or
yarn
```

Create a `.env` file:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

Start the app:

```bash
npx expo start
```

---

### Backend Setup

```bash
cd ../backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

Run backend service:

```bash
python local.py
```

## 📱 Running the App

* **iOS:** `npx expo run:ios`
* **Android:** `npx expo run:android`
* **Web:** `npx expo start --web`

## 🤝 Contributing

1. Fork the project
2. Create your feature branch:

```bash
git checkout -b feature/AmazingFeature
```

3. Commit your changes:

```bash
git commit -m "Add some AmazingFeature"
```

4. Push the branch:

```bash
git push origin feature/AmazingFeature
```

5. Open a Pull Request

## 📄 License

MIT License

## 🙏 Acknowledgments

* Expo for cross‑platform development
* Supabase for authentication + database
* React Native for mobile UI
* Python scraping + AI tools

