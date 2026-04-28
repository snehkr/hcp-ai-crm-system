# HCP AI-CRM System 🚀

> An AI-First CRM module for Healthcare Professionals powered by LangGraph & Groq

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Python](https://img.shields.io/badge/Python-3.x-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-green.svg)
![React](https://img.shields.io/badge/React-18.x-blue.svg)
![LangGraph](https://img.shields.io/badge/LangGraph-AI-orange.svg)

## 🎯 Project Overview

This is a full-stack AI-powered Customer Relationship Management (CRM) system designed specifically for medical representatives. It streamlines the process of logging interactions with Healthcare Professionals (HCPs) through a strict AI-controlled interface:

1. **AI Populated Live Draft**: A read-only form that updates in real-time as the AI extracts data.
2. **Conversational Chat Interface**: An AI-powered assistant that extracts structured data from natural language and autonomously manages the state.

The system leverages a **LangGraph agent** orchestrated with a **Multi-Model Auto-Fallback Groq LLM architecture** (`70B` -> `Mixtral` -> `8B`) to perform NLP tasks such as entity extraction, sentiment analysis, dynamic IST time management, and database finalization.

---

## 🧠 Core Features

- **Strictly AI-Controlled UI**: The form is read-only, ensuring structured and validated data via the LangGraph state machine.
- **Smart Auto-Fallback LLMs**: LangChain's `with_fallbacks` ensures zero downtime by instantly switching from `llama-3.3-70b` to `mixtral-8x7b` to `llama-3.1-8b` if rate limits are hit.
- **Dynamic IST Time Management**: The backend dynamically injects the exact Indian Standard Time into the system prompt to accurately track logging times.
- **LangGraph Agent Orchestration**: Features 5 dedicated tools managing a strict `InteractionState`:
  - 📝 **Log Interaction**: Extracts hcp_name, date, time, sentiment, and notes.
  - ✏️ **Edit Interaction**: Modifies targeted fields in the draft state.
  - 🔍 **Validate Interaction**: Ensures required fields exist before saving.
  - 💡 **Suggest Next Action**: Generates strategic medical follow-ups.
  - 💾 **Finalize Interaction**: Commits the state to the SQLite database.
- **Clean Modern UI**: Built with React, Tailwind CSS, and a split-screen design.
- **RESTful API**: Fast and robust backend powered by FastAPI.
- **Persistent Storage**: Configured with SQLAlchemy for PostgreSQL/SQLite.

---

## 🏗 Architecture

```text
┌───────────────┐        REST API         ┌────────────────┐
│               │ ◄─────────────────────► │                │
│  React (Vite) │                         │  FastAPI       │
│  Frontend     │                         │  Backend       │
│               │                         │                │
└───────┬───────┘                         └────────┬───────┘
        │                                          │
        │ State Mgt.                               │ AI Agent
        ▼                                          ▼
┌───────────────┐                         ┌────────────────┐
│               │                         │                │
│ Redux Toolkit │                         │ LangGraph +    │
│               │                         │ Groq API       │
└───────────────┘                         └────────┬───────┘
                                                   │
                                                   │ ORM
                                                   ▼
                                          ┌────────────────┐
                                          │                │
                                          │ PostgreSQL /   │
                                          │ SQLite DB      │
                                          └────────────────┘
```

---

## 🧱 Tech Stack

### Frontend

- **Framework**: React (Vite)
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend

- **Framework**: FastAPI
- **ORM**: SQLAlchemy
- **Database**: PostgreSQL (with SQLite fallback)
- **Server**: Uvicorn

### AI Layer

- **Orchestration**: LangGraph (StateGraph, MemorySaver)
- **Primary LLM**: Groq API (`llama-3.3-70b-versatile`)
- **Fallback LLMs**: `mixtral-8x7b-32768`, `llama-3.1-8b-instant`

---

## 📁 Folder Structure

```text
hcp-ai-crm-system/
├── backend/
│   ├── langgraph_agent/
│   │   ├── graph.py          # AI agent setup and routing
│   │   └── tools.py          # 5 core AI tools
│   ├── routes/
│   │   └── api.py            # REST API endpoints
│   ├── services/
│   │   └── interaction_service.py # DB CRUD operations
│   ├── database.py           # DB connection
│   ├── main.py               # FastAPI application entry
│   ├── models.py             # SQLAlchemy models
│   ├── requirements.txt      # Python dependencies
│   └── schemas.py            # Pydantic schemas
└── frontend/
    ├── src/
    ├── components/
    │   ├── ChatInterface.jsx
    │   ├── InteractionForm.jsx
    │   └── InteractionList.jsx
    ├── pages/
    │   └── LogInteractionPage.jsx
    ├── store/
    │   ├── crmSlice.js
    │   └── index.js
    ├── App.jsx
    ├── index.css
    └── main.jsx
    ├── package.json
    ├── postcss.config.js
    └── vite.config.js
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js (v18+)
- Python (3.10+)
- A valid Groq API Key

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create a virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Environment Variables
# Create a .env file in the backend directory
echo "GROQ_API_KEY=your_groq_api_key_here" > .env
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

---

## 🚀 How to Run the Project

1. **Start the Backend Server**:

   ```bash
   cd backend
   python main.py
   ```

   _The API will run on `http://localhost:8000`_

2. **Start the Frontend Server**:
   ```bash
   cd frontend
   npm run dev
   ```
   _The UI will run on `http://localhost:5173`_

---

## 📡 API Endpoints

| Method | Endpoint            | Description                              |
| :----- | :------------------ | :--------------------------------------- |
| `POST` | `/api/log`          | Log an interaction manually              |
| `PUT`  | `/api/edit/{id}`    | Edit an existing interaction             |
| `GET`  | `/api/hcp/{name}`   | Retrieve interaction history by HCP name |
| `GET`  | `/api/interactions` | Get a paginated list of all interactions |
| `POST` | `/api/chat`         | Send a message to the LangGraph AI agent |

---

## 🤖 AI Agent Explanation

The intelligence of the CRM relies on **LangGraph** orchestrating a multi-model **Groq LLM** hierarchy. It manages a strictly typed `InteractionState` using 5 state-modifying tools:

1. `log_interaction_tool`: Takes raw conversational text, extracts HCP name, exact date/time, sentiment, and notes into the draft state.
2. `edit_interaction_tool`: Corrects specific fields in the current draft state.
3. `validate_interaction_tool`: Ensures the draft state is legally valid (has Name and Date).
4. `suggest_next_action_tool`: Uses a secondary LLM pipeline to analyze sentiment/notes and suggest a strategic next action.
5. `finalize_interaction_tool`: Commits the validated draft state into the `crm_v3.db` database.

**Example Prompt**:
_"Met Dr. Smith at 4 PM today. We discussed the new clinical trial. He was very positive. Send him the trial brochure next week."_ -> The agent extracts all entities, applies today's date and IST time, and updates the Live Draft for user approval before saving.

---

## 📸 Screenshots

_(Replace these with actual screenshots of your application)_

|       Form View        |      AI Chat View      |
| :--------------------: | :--------------------: |
| ![](screenshots/1.png) | ![](screenshots/2.png) |

|     Dashboard View     |      History View      |
| :--------------------: | :--------------------: |
| ![](screenshots/3.png) | ![](screenshots/4.png) |

## 🔮 Future Improvements

- Add OAuth2 / JWT Authentication.
- Integrate automated email follow-ups via SendGrid or AWS SES.
- Add data visualization dashboards using Chart.js or Recharts.
- Implement vector search (RAG) for querying extensive historical notes.

---

## 👨‍💻 Author / Credits

Developed as an AI-First CRM solution.  
Leveraging the power of **FastAPI**, **React**, and **LangGraph**.

**Author:** Sneh

**Note:** This project was developed as part of an assignment provided by [AIVOA](https://aivoa.ai/).
