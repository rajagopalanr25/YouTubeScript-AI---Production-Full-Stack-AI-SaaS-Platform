# YouTubeScript AI - Full-Stack AI YouTube Script Writer SaaS

YouTubeScript AI is a production-quality, full-stack AI content studio built specifically for YouTube creators. It automates video scripting, viral hook generation, click-worthy titles, search metadata (SEO), thumbnail visual direction, scene-by-scene production planning, and content calendar scheduling.

---

## 🌟 Key Capabilities & Features

### 1. AI Video Script Generator
- **Multi-parameter generation:** Video topic, target audience (beginners to experts), genre (tutorial, documentary, listicle, commentary, etc.), duration (1 to 30 mins), tone, language, and production format.
- **Structured output:** 5-second attention-grabbing hook, engaging introduction, deep main script with pacing breaks, visual suggestions, scene breakdown, and natural viewer call to action.
- **Word count & duration estimation:** Automatically calculates word count and spoken duration based on standard 140 WPM YouTube cadence.

### 2. Advanced 3-Panel Script Editor
- **Left Panel:** Script outline, section jump navigation, scene list.
- **Center Panel:** Rich editor with markdown formatting (H1, H2, bold, italics, bullet lists), undo/redo history, copy-to-clipboard, autosave with timestamp indicator, and manual save.
- **Right Panel (AI Assistant):** 11+ one-click rewrite commands:
  - Improve Writing
  - Make More Engaging (Pattern interrupts & storytelling)
  - Simplify Language
  - Make Professional
  - Conversational Voice
  - Add Storytelling
  - Shorten / Condense Script
  - Expand & Deep Dive
  - Fix Grammar & Polish
  - Improve Opening Hook
  - Generate Call to Action (CTA)
  - Translate to Spanish, French, German, Hindi, Tamil, Portuguese, Japanese
- **Review & Accept Modal:** AI suggestions are presented in a diff preview so original content is never overwritten without user approval.

### 3. Viral Hook Generator
- Generates 10+ hook variations across proven psychological retention frameworks:
  - Curiosity Hook
  - Question Hook
  - Shocking Fact Hook
  - Story Hook
  - Problem Hook
  - Contrarian Hook
  - Emotional Hook
  - Challenge Hook
  - Direct Hook
  - Mystery Hook
- Includes explanation of why each hook retains viewers and one-click copy.

### 4. High CTR YouTube Title Studio
- Generates 15 categorized title variations:
  - Curiosity-driven
  - SEO-focused
  - Emotional
  - Educational
  - Short and punchy
  - Story-based
- **Title Quality Scoring Analyzer:** Evaluates clarity, curiosity, and SEO score with constructive improvement tips.

### 5. YouTube SEO Studio & Audit Checklist
- Complete video descriptions with dynamic timestamps and CTA links.
- High-volume search tags formatted for one-click copy.
- Relevant trending hashtags.
- Interactive YouTube SEO checklist validating title, description, tags, and timestamps.

### 6. Thumbnail Concept Studio
- 5 distinct visual compositions with layout rules (extreme close-up, before/after split screen, mystery object, rule of thirds).
- Focal subject placement, color contrast scheme, and punchy text overlays.
- Direct Midjourney & DALL-E image prompts ready to copy.

### 7. Scene-by-Scene Production Planner
- Transforms scripts into visual director blueprints.
- Specifies scene number, title, spoken narration, visual framing, B-roll cues, on-screen text graphics, camera lens, and transitions.
- Timeline duration sum and one-click TXT export.

### 8. Content Ideas Brainstorm & Library
- Scout evergreen ideas by channel niche and category.
- Searchable ideas library with difficulty and duration.
- **1-Click Script Conversion:** Directly sends an idea into the script writer.

### 9. Content Publishing Calendar
- Monthly view and List view for editorial planning.
- Content statuses: *Idea, Planning, Scripted, Recording, Editing, Ready to publish, Published*.
- Add, edit, drag, and move video dates with notes.

### 10. Multi-Format Script Export
- Supported file formats: **TXT, Markdown (.md), PDF, and Microsoft Word (.docx)**.
- Options to include or exclude scene breakdowns and SEO metadata.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS + Glassmorphism + Custom Dark Theme
- **Icons:** Lucide React
- **Routing:** React Router v7
- **State & Data Fetching:** TanStack Query v5 + Context API
- **Animations:** Framer Motion
- **Document Generation:** jsPDF & docx

### Backend
- **Runtime:** Node.js + Express.js + TypeScript
- **Architecture:** Modular REST API (Controllers, Services, Routes, Middleware, Validators)
- **Database:** MongoDB + Mongoose (with seamless in-memory resilience for local development)
- **Security:** Helmet, Express Rate Limiter, CORS, Request sanitization
- **AI Integration:** OpenAI API (gpt-4o-mini / gpt-4o) with structured JSON schemas and resilient contextual fallback generators
- **Authentication:** Firebase Authentication & Firebase Admin SDK (with instant 1-click Demo Creator Login fallback)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- npm (v9+)

### 2. Installation
Install dependencies for both backend and frontend:
```bash
# In backend
cd backend
npm install

# In frontend
cd ../frontend
npm install
```

### 3. Environment Setup

#### Backend (`backend/.env`)
Create a `.env` file in `backend/`:
```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# MongoDB Connection String (Atlas or Local)
MONGODB_URI=mongodb://127.0.0.1:27017/youtubescript_ai

# OpenAI API Key (https://platform.openai.com/api-keys)
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini

# Monthly Script Quota per Plan
QUOTA_FREE=5
QUOTA_CREATOR=50
QUOTA_PRO=500
```

#### Frontend (`frontend/.env`)
Create a `.env` file in `frontend/`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Running the Application

In terminal 1 (Backend):
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

In terminal 2 (Frontend):
```bash
cd frontend
npm run dev
# App starts on http://localhost:5173
```

---

## 🔒 Authentication & Demo Access

- **Real Firebase Authentication:** If you provide Firebase credentials, the system authenticates against your Google Cloud / Firebase project.
- **1-Click Demo Login:** To test the application immediately without configuring external credentials, click the **"⚡ 1-Click Demo Login"** button on the Login page. This grants instant access as a demo creator with a full Creator tier plan.

---

## 🚢 Deployment Architecture

- **Frontend:** Deploy to **Vercel** (`npm run build`, output directory `dist`).
- **Backend:** Deploy to **Render** or **Railway** as a Node.js web service (`npm run build`, start command `npm start`).
- **Database:** Connect to **MongoDB Atlas**.
- **Auth:** Connect to **Firebase Authentication**.
