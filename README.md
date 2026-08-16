# Devil's Advocate

> **Challenge your thinking, not just your answer.**

**Devil's Advocate** is a polished, production-quality AI-powered debate, reasoning analysis, critical-thinking training, and structured discussion platform. It acts as a rigorous debate opponent, coach, and analyst, helping users identify logical flaws, build better arguments, and track their critical thinking skills over time.

---

## Features

1. **Debate Intelligence Engine**: Genuinely opposes the user's claims based on parameters:
   * **Devil's Advocate Mode**: Aggressively challenges positions.
   * **Socratic Mode**: Asks questions to expose assumptions.
   * **Steelman Mode**: Strengthens the user's argument first, then challenges it.
   * **Expert Cross-Examination**: Behaves like a domain expert.
2. **Adaptive Difficulty**: Adapts from *Beginner* to *Nightmare* ( relentless adversarial questioning).
3. **Argument Analysis Engine**: Real-time evaluation of:
   * Logical fallacies (circular reasoning, hasty generalizations, etc.).
   * Claims and sub-claims extraction.
   * Evidence quality (Strong, Moderate, Weak, Anecdotal, Unsupported).
   * Causal consistency tracking.
4. **Interactive Argument Map**: Dynamic, zoomable, and pannable node-edge graph showing argument hierarchies, assumptions, evidence, and fallacies, built using React Flow.
5. **Steelman My Argument Drawer**: A built-in coach that transforms draft arguments into their strongest logical formulation and shows anticipated counter-objections.
6. **Voice Debates**: Built-in speech-to-text (STT) and text-to-speech (TTS) utilizing browser-native Web Speech APIs.
7. **Gamified progression**: Leveling system (Novice &rarr; Master Debater) based on XP earned through logic accuracy, avoiding fallacies, and nightmare completions. Lockable achievement badges.

---

## Tech Stack

* **Framework**: Next.js 14 (App Router)
* **Language**: TypeScript
* **Styling**: Vanilla CSS (CSS Modules)
* **Database**: Prisma ORM with SQLite (local) and PostgreSQL (production)
* **Graph Rendering**: `@xyflow/react` (React Flow)
* **Voice Engine**: Web Speech API (`SpeechRecognition` & `SpeechSynthesis`)
* **AI Provider**: Google Gemini API SDK (`@google/generative-ai`) and OpenAI API (`openai`)

---

## Setup Instructions

### Prerequisites
* Node.js v18+ and npm installed on your machine.

### Installation

1. Navigate to the project directory:
   ```bash
   cd devils-advocate
   ```

2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

3. Open `.env` and configure your API key:
   ```env
   GEMINI_API_KEY="your-google-ai-studio-api-key"
   ```

4. Install dependencies:
   ```bash
   npm install
   ```

5. Initialize the database and run migrations:
   ```bash
   npx prisma db push
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

7. Open the application:
   Navigate to `http://localhost:3000` in your browser.

---

## Database Schema

The database consists of the following relational tables:
* `User`: Stores credential hashes, registration date, level, and XP.
* `Debate`: Tracks the topic, modes, parameters, completion status, and overall score.
* `DebateRound`: Represents transcript messages exchanged between `USER` and `AI`.
* `ArgumentAnalysis`: Stores logic/evidence scores, claims, and assumptions.
* `Fallacy`: Details of logical fallacies identified per round.
* `EvidenceItem`: Categories and sources of evidence referenced.
* `ArgumentRelationship`: Maps relationships (supports, attacks, contradicts) for the React Flow map.
* `DebateMetric`: Breakdown of score averages.
* `Achievement` & `UserAchievement`: Progress badges.

---

## API Documentation

* `POST /api/auth/register`: Create user account.
* `POST /api/auth/login`: Authenticate and set cookie.
* `POST /api/auth/logout`: Clear token cookie.
* `GET /api/auth/me`: Get current user details.
* `POST /api/debates`: Start a new debate.
* `GET /api/debates`: List previous debates (supports filtering).
* `GET /api/debates/:id`: Get detailed transcript for a debate.
* `POST /api/debates/:id/rounds`: Submit a user argument, generating the opponent response and parsing the analysis.
* `GET /api/debates/:id/analysis`: Retrieve final Judge Report.
* `GET /api/debates/:id/argument-map`: Retrieve Nodes & Edges layout.
* `POST /api/debates/:id/steelman`: Generate steelman version of a draft text.
* `GET /api/user/progress`: Aggregate XP, levels, and badges.

---

## Testing

Run unit and integration tests using:
```bash
node tests/runner.js
```

---

## Deployment

* **Frontend & Backend API**: Deploy on **Vercel** or **Render**. Ensure you configure environment variables on the provider settings dashboard.
* **Database**: Swap `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma` and supply the `DATABASE_URL` for PostgreSQL.
