<div align="center">

# 🧠 Repo Mind

**From Sketch to Starter Code in 60 Seconds**

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![Gemini](https://img.shields.io/badge/Gemini-3.0_Flash-orange)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)

[Demo Video](#) • [Live Demo](#) • [Report Bug](https://github.com/alokjgeorge5/repo-mind/issues)

</div>

---

## 🎯 What is Repo Mind?

Repo Mind is a **vision-powered architecture planner** that transforms UI sketches into production-ready starter code using Gemini 3's autonomous execution capabilities.

Upload a wireframe → Get a complete tech stack, architecture diagram, and verified code.

### ✨ Key Features

- **🎨 Vision Analysis** - Upload hand-drawn sketches or screenshots, Gemini Vision detects components
- **🔍 Autonomous OSS Discovery** - Searches GitHub/NPM for the best tools automatically
- **📐 Architecture Generation** - Creates Mermaid diagrams showing system design
- **⚡ Code Generation** - Produces package.json, README, and starter components
- **✅ Verification Loops** - Auto-checks syntax and dependency compatibility
- **🔄 Dual Modes** - Dream Weaver (autonomous) + Repo Hunter (manual exploration)

---

## 🚀 How It Works

```mermaid
graph LR
    A[Upload Wireframe] --> B[Gemini Vision]
    B --> C[Detect Components]
    C --> D[Search GitHub/NPM]
    D --> E[Generate Architecture]
    E --> F[Create Code]
    F --> G[Verify & Download]
```

**Example:** Upload an Instagram screenshot → Get a full architecture using Supabase, Centrifugo, Matrix Protocol, and Flutter, with verified starter code.

---

## 📦 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.9+
- Gemini API key ([Get one here](https://ai.google.dev/))

### Installation

```bash
# Clone the repository
git clone https://github.com/alokjgeorge5/repo-mind.git
cd repo-mind

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
pip install -r requirements.txt

# Set up environment variables
cp .env.local.example .env.local
# Add your GEMINI_API_KEY to .env.local
```

### Run Locally

```bash
# Terminal 1: Start backend
cd backend
python marathon.py

# Terminal 2: Start frontend
npm run dev
```

Visit `http://localhost:5173`

---

## 🏗️ Architecture

### Tech Stack

**Frontend**
- React 18 + TypeScript
- Vite (build tool)
- Lucide Icons
- Framer Motion (animations)

**Backend**
- FastAPI (Python)
- Gemini 3 Flash Preview API
- GitHub REST API

**Services**
- Vision analysis (Gemini Vision)
- OSS discovery (GitHub search)
- Architecture generation (structured outputs)
- Code generation with verification

### Project Structure

```
repo-mind/
├── components/          # React components
│   ├── DreamWeaver.tsx  # Vision-powered workflow
│   └── RepoHunter.tsx   # Manual GitHub exploration
├── services/            # API integrations
│   ├── gemini.ts        # Gemini API client
│   └── github.ts        # GitHub API client
├── backend/             # FastAPI server
│   └── marathon.py      # Agent orchestration
└── types.ts             # TypeScript definitions
```

---

## 🎬 Demo

**Input:** Instagram UI screenshot

**Output:**
- ✅ Detected 9 components (navigation, stories, feed, reels, shop, messaging)
- ✅ Identified 7 backend services (auth, CDN, real-time messaging, recommendations, e-commerce)
- ✅ Generated architecture using Supabase + Centrifugo + Matrix Protocol
- ✅ Created verified package.json, README, and App.tsx

**Time:** 58 seconds

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Built with [Gemini 3 Flash Preview](https://ai.google.dev/)
- Inspired by the "Action Era" of AI agents
- Created for the Google AI Hackathon 2026

---

<div align="center">

**Made with ❤️ using Gemini 3**

[⬆ Back to Top](#-repo-mind)

</div>
