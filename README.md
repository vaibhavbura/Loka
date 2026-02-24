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
