# Loka – AI Local News Aggregation

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Loka is an AI‑powered application that provides hyperlocal news perfectly tailored to the user's surrounding locality. By combining trusted RSS feeds, localized web-scraping, and an autonomous AI agent pipeline, Loka ensures users get concise, relevant, and heavily targeted local news minus the noise of generalized, national aggregators.

## ✨ Key Features

### 📰 **Hyperlocal News Aggregation**
Dynamically aggregates news from multiple portals specific to cities, districts, and even individual neighborhoods (e.g., Dharampeth in Nagpur, Andheri in Mumbai).

### 🤖 **Agentic AI Pipeline**
A multi‑step autonomous AI workflow powered by **Ollama (phi3:mini)** that:
* Fetches and filters news content based on exact geographical coordinates.
* Intelligently summarizes articles into crisp, fact-based snippets.
* Categorizes news into sectors like Traffic, Weather, Civic, Crime, and Business.
* Persists the cleaned data to a Supabase backend for the frontend to consume.

### 📍 **Smart Location-Based Delivery**
The mobile app leverages the device's exact location to automatically determine the correct underlying "zone", fetching alerts and news specific to the user's immediate vicinity.

### 🚨 **Real-time Alert System**
Users receive real-time updates and breaking alerts about their exact neighborhood.

## 🚀 Tech Stack

### Frontend
* React Native (Expo)
* Expo Router
* Supabase JS Client

### Backend
* Python (FastAPI)
* Supabase (Database + Storage)
* Ollama (phi3:mini for local LLM inference)
* BeautifulSoup (Web Scraping)
* Multi-Agent Orchestration (Sprint, Editing, Publishing, and Supervisor agents)

## 🛠️ Prerequisites

* Node.js v16+
* npm or yarn
* Python 3.9+
* [Ollama](https://ollama.com/) (running locally with `phi3:mini`)
* A Supabase project

## 🚦 Getting Started

### 1. Backend Setup

```bash
git clone https://github.com/vaibhavbura/Loka.git
cd Loka/backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (macOS/Linux)
# source venv/bin/activate

pip install -r requirements.txt
```

Create exactly `.env` file from the `.env.example`:
```bash
cp .env.example .env
```
*Edit `.env` and add your `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.*

Ensure Ollama is running:
```bash
ollama run phi3:mini
```

Start the backend service:
```bash
./start_backend.bat  
# Or explicitly: python -m uvicorn app.main:app --reload
```

---

### 2. Frontend Setup

```bash
cd ../frontend
npm install
```

Create exactly `.env` file from the `.env.example`:
```bash
cp .env.example .env
```
*Edit `.env` and add your `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.*

Start the app:
```bash
npx expo start
```

## 📱 Running the App

* **iOS:** `npx expo run:ios`
* **Android:** `npx expo run:android`
* **Web:** `npx expo start --web`

## 🤝 Contributing

We love community contributions! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) strictly before submitting pull requests. We enforce **Conventional Commits** (e.g., `feat:`, `fix:`, `chore:`) to ensure our codebase remains clean and consistent. 

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes using conventional guidelines (`git commit -m "feat: add some AmazingFeature"`)
4. Push the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
