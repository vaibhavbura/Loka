<<<<<<< HEAD
# Loka

Loka is a hyperlocal, AI-driven news and alert platform designed to provide city-specific, hyper-relevant updates to users in Maharashtra (and beyond). 

The project is split into two major components:
- **Backend (Python/FastAPI)**: An agentic server utilizing **Ollama** (phi3:mini) for intelligent local editing, and **Supabase** for robust storage. Multi-agent supervisors monitor specific zones (e.g., Dharampeth in Nagpur, Andheri in Mumbai) and proactively fetch, filter, summarize, and publish relevant alerts.
- **Frontend (Expo/React Native)**: A sleek, map-centric mobile application that intelligently determines user location and streams targeted news and alerts directly to them.

## 🚀 Getting Started

### Prerequisites
- Node.js (for Expo frontend)
- Python 3.9+ (for FastAPI backend)
- [Ollama](https://ollama.com/) (running locally)
- A Supabase Project

### Backend Setup
1. Navigate to the `backend` directory.
   ```bash
   cd backend
   ```
2. Create a virtual environment and install dependencies.
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. Set up your environment variables.
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` and add your `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.*
4. Ensure Ollama is running the `phi3:mini` model locally.
   ```bash
   ollama run phi3:mini
   ```
5. Start the backend server.
   ```bash
   ./start_backend.bat  # Or run: uvicorn app.main:app --reload
   ```

### Frontend Setup
1. Navigate to the `frontend` directory.
   ```bash
   cd frontend
   ```
2. Install dependencies.
   ```bash
   npm install
   ```
3. Set up environment variables.
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` and add your Supabase connection strings.*
4. Start the Expo development server.
   ```bash
   npx expo start
   ```

## 🤝 Contributing
We love community contributions! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) strictly before submitting pull requests to ensure our codebase remains clean and consistent. 

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
=======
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

>>>>>>> a58f64147643e261d4afc0062466815bee00aca8
