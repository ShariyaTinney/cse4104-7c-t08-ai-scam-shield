# AI Scam Shield

**A Bangla-First Scam Detection and Awareness Training Platform**

CSE 4104 - Software Development III | Team CSE4104-7C-T08 | Section 7C
Northern University of Business & Technology, Khulna - Department of Computer Science & Engineering

AI Scam Shield is a responsive web application for users in Bangladesh. A user submits a suspicious message, link or phone number in Bangla, English or Banglish and receives a risk level (Safe / Suspicious / Scam), a risk score, the red flags found and recommended actions. An AI Scam Trainer lets the user practise against an AI that plays a scammer in local scenarios (for example a fake bKash agent) and gives feedback and a score. Admins manage scenarios and guides and review user-reported scams.

## Features

- Registration, login and logout with role-based access (Guest, User, Admin)
- Scam Checker for messages, links and phone numbers (optional screenshot upload with OCR)
- AI Scam Trainer: scenario-based role-play with feedback and a score
- User Dashboard with scan history, training history and a progress chart
- Report a Scam and Scam Library of short guides
- Admin Panel: review reports, manage scenarios and guides, view statistics

## Technology Stack

|     Layer           |                  Technology                              | Hosting  |
|---------------------|----------------------------------------------------------|----------|
| Frontend            | React.js, Tailwind CSS, Axios                            | Vercel   |
| Backend             | Node.js + Express.js                                     | Render   |
| Database            | PostgreSQL                                               | Supabase |
| Authentication      | JWT + bcrypt, role-based access                          | Backend  |
| AI                  | Google Gemini API (OpenAI API as switchable alternative) |  -       |
| Testing             | Jest, Postman                                            |  -       |
| Design and diagrams | Figma, Draw.io                                           |  -       |

API keys and database credentials stay in backend environment variables. They are never committed to GitHub.

## Repository Structure

```
frontend/        React application
backend/         Express API, security middleware, AI Service Module
database/        PostgreSQL schema and sample data scripts
documentation/   SRS, System Design, UI/UX document, roadmap, task distribution
design/          UI screenshots, wireframes, user flow diagrams
README.md
```

Branches: `main`, `development`, `frontend`, `backend`, `ai-integration`.

## Setup Instructions

### Requirements
- Node.js (LTS) and npm
- A PostgreSQL database (Supabase project)
- A Gemini API key

### 1. Clone the repository
```
git clone https://github.com/ShariyaTinney/cse4104-7c-t08-ai-scam-shield.git
cd cse4104-7c-t08-ai-scam-shield
```

### 2. Database
Create the tables with the SQL script in `database/` (7 tables: users, scans, scenarios, training_sessions, session_messages, scam_reports, library_guides).

### 3. Backend
```
cd backend
npm install
```
Create a `.env` file in `backend/`:
```
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret
GEMINI_API_KEY=your_gemini_api_key
```
Start the server:
```
npm run dev
```

### 4. Frontend
```
cd frontend
npm install
```
Create a `.env` file in `frontend/` with the backend API address, then start the app:
```
npm run dev
```

## Development Roadmap

| Week |                                            Focus                                                      |
|------|-------------------------------------------------------------------------------------------------------|
| 06   | Backend and database: Express setup, PostgreSQL schema, Auth and Profile APIs; React setup            |
| 07   | Frontend development: all screens, English / Bangla toggle; Dashboard, Report, Library and Admin APIs |
| 08   | AI integration: AI Service Module (Gemini), Scam Checker, AI Scam Trainer                             |
| 09   | Feature completion: real dashboard data, admin tools, optional OCR                                    |
| 10   | Testing and debugging: Jest, Postman, AI test set                                                     |
| 11   | Deployment (Vercel, Render, Supabase) and final documentation                                         |

## Team

|        Name       | Student ID  |   Role      |              Main responsibility                                 |
|-------------------|-------------|-------------|------------------------------------------------------------------|
| Shariya Akter     | 11230321546 | Team Leader | AI integration, coordination, documentation; AI testing          |
| Samanta Rahman    | 11230321566 | Team Member | Frontend (React.js), UI design; UI testing                       |
| Suraya Akter Ritu | 11230321533 | Team Member | Backend (Node.js + Express.js), PostgreSQL database; API testing |

Course teacher: Md. Riaz Mahmud, Assistant Professor, Department of Computer Science & Engineering.

## Links

- Figma design: https://empty-ethics-42642708.figma.site/
- UI/UX document: `documentation/CSE4104-7C-T08_UIDesign.pdf`
- Design files: `design/`
- ## Frontend UI & Bilingual Screenshots

### 1. Landing / Home Page & Authentication

| Home Page | Authentication Page |
| :---: | :---: |
| ![Home Page](screenshots/Home.png) | ![Authentication Page](screenshots/Auth.png) |

### 2. Core Detection & Training Modules

| AI Scam Checker | OCR Screenshot Upload |
| :---: | :---: |
| ![Scam Checker](screenshots/Scam%20Checker.png) | ![OCR Upload](screenshots/OCR%20Upload.png) |

| AI Scam Trainer | User Dashboard |
| :---: | :---: |
| ![AI Trainer](screenshots/Ai%20Trainer.png) | ![User Dashboard](screenshots/Dashboard.png) |

### 3. Community, Library & Admin Panel

| Report Scam | Scam Library | Admin Panel |
| :---: | :---: | :---: |
| ![Report Scam](screenshots/Report.png) | ![Scam Library](screenshots/Library.png) | ![Admin Panel](screenshots/Admin.png) |

### 4. Bilingual Support (English & Bangla Toggle)

| English Mode | Bangla Mode |
| :---: | :---: |
| ![English View](screenshots/EN.png) | ![Bangla View](screenshots/BN.png) |

## Run locally

1. Database: run `database/schema.sql` in the Supabase SQL Editor.
2. Backend: create `backend/.env` with `PORT=5000`, `DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY` and optionally `GEMINI_MODEL`. Then `cd backend && npm install && npm start`.
3. Frontend: `cd frontend && npm install && npm run dev`, then open the printed local address.

## API summary

- `POST /api/auth/register`, `/login`, `/logout`
- `GET, PUT /api/profile`
- `POST /api/analyze` (Gemini AI scam analysis)
- `GET, POST /api/scans`
- `GET, POST /api/reports`, `PATCH /api/reports/:id` (admin)

Do not commit `.env`.
