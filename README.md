# ShetiMitra AI (शेतमित्र AI)

An agricultural decision-support project for Indian farmers. It provides crop-leaf image screening, scan-aware follow-up chat, weather information, and Marathi, Hindi, and English assistance. Predictions are not confirmed diagnoses; advice is limited to the supported local reference guide.

---

## Architecture Overview

```
ShetiMitraAI/
├── client/                     # Frontend Application (React 19, Vite 8, TailwindCSS v4)
│   ├── src/
│   │   ├── components/         # Shared layout (AppLayout, Icons, PageHeading, StatusPanel)
│   │   ├── lib/api.js          # Unified API client (fetch wrapper with credentials & error handling)
│   │   ├── pages/              # 7 Core views (ScanPage, GuidancePage, WeatherPage, HistoryPage, etc.)
│   │   ├── i18n.jsx            # Trilingual context (Marathi / Hindi / English)
│   │   └── translations.js     # Comprehensive agricultural phrase dictionary
│   ├── .env.example            # Frontend environment variable template
│   └── package.json
│
├── backend/                    # Backend API Service (Node.js ES Modules, Express 4, MongoDB/Mongoose 8)
│   ├── src/
│   │   ├── config/             # Environment, Database (Mongoose), and Cloudinary configuration
│   │   ├── controllers/        # Request handlers (auth, detections, crops, weather)
│   │   ├── middleware/         # Security (Helmet, CORS), Auth (JWT), Upload (Multer), Rate Limiters
│   │   ├── models/             # Mongoose schemas (User, Detection, Crop)
│   │   ├── routes/             # RESTful API endpoints (/api/v1/*)
│   │   ├── services/           # Local inference, disease guide, Gemini, Cloudinary, OpenWeatherMap
│   │   ├── utils/              # Standardized ApiResponse, ApiError, asyncHandler
│   │   ├── validators/         # Zod schemas for input validation
│   │   ├── app.js              # Express app initialization & security pipeline
│   │   └── server.js           # Server startup & graceful shutdown lifecycle
│   ├── seeds/                  # Database seed scripts (diseases.seed.js)
│   ├── tests/                  # Automated integration & unit tests (Jest, Supertest)
│   ├── .env.example            # Backend environment variable template
│   └── package.json
│
└── docs/
    └── backend-analysis.md     # Detailed architecture analysis and specification document
```

---

## Technology Stack

### Frontend
- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4 + Mobile-First CSS modules
- **Routing**: React Router v7
- **Voice & Speech**: Web Speech Synthesis API & Web Speech Recognition
- **Multilingual Support**: Marathi (`mr`), Hindi (`hi`), English (`en`)

### Backend
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js 4
- **Database**: MongoDB Atlas via Mongoose 8
- **Authentication**: JWT stored in HttpOnly cookies + Bearer token support
- **Password Hashing**: bcryptjs (12 salt rounds)
- **Input Validation**: Zod
- **Image Storage**: Cloudinary (optional; local/in-memory fallback)
- **AI Inference Engine**: Local Tomato, Potato, and Cotton MobileNetV3 checkpoints; optional Gemini fallback for supported crops and chat
- **Weather Service**: OpenWeatherMap API with practical guidance based on reported current conditions
- **Security**: Helmet, express-rate-limit, cors with exact origin matching
- **Testing**: Jest 29 + Supertest

---

## Quick Start & Setup

### Prerequisites
- Node.js >= 18.x
- npm >= 9.x
- Python 3 and the packages in `ml-model/requirements.txt` for image validation and local inference
- (Optional) MongoDB Atlas, Cloudinary, Google Gemini API key, OpenWeatherMap key

---

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
```

Open `backend/.env` and configure your credentials:

```ini
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Database (Required in production)
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/shetimitra?retryWrites=true&w=majority

# Authentication
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
JWT_EXPIRES_IN=7d

# Cloudinary Image Storage (Optional)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# OpenWeatherMap (Optional)
WEATHER_API_KEY=

# Gemini AI for Leaf Disease Detection and Scan Chat (Optional; backend only)
AI_PROVIDER=gemini
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.6-flash
GEMINI_REQUEST_TIMEOUT_MS=60000

# Local inference / validation
DISEASE_CONFIDENCE_THRESHOLD_PCT=65
# Optional override; defaults to ml-model\.venv\Scripts\python.exe on Windows
ML_PYTHON_EXECUTABLE=
```
`AI_API_KEY` and `AI_MODEL` remain supported as legacy aliases. The Gemini request deadline must be between 1000 and 120000 milliseconds. Never put `GEMINI_API_KEY` in the client environment. The confidence cutoff is configurable from 0 to 100, but is not calibrated as a disease probability.

Create the Python environment from the repository root before starting the backend:
```powershell
python -m venv ml-model\.venv
ml-model\.venv\Scripts\python -m pip install -r ml-model\requirements.txt
```
For local predictions, ensure the crop checkpoint files exist under `ml-model/artifacts/`. If local inference is unavailable, the backend uses Gemini only when configured; without either provider, it returns an explicit unavailable error instead of fabricating a result.

#### Run Database Seed Script
To seed the crop disease advisory knowledge base (Tomato, Cotton, Potato):
```bash
npm run seed
```

#### Start Development Server
```bash
npm run dev
```
The API server will listen on `http://localhost:5000`. Test health at `http://localhost:5000/api/v1/health`.

#### Run Backend Automated Tests
```bash
npm test
```
The standalone connectivity check makes a real Gemini request and is intentionally not part of the automated suite:
```bash
npm run test:gemini
```
Run it from `backend/` after setting a valid backend Gemini key.

---

### 2. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Configure environment
cp .env.example .env
```

Ensure `client/.env` points to your backend instance:
```ini
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

#### Start Development Server
```bash
npm run dev
```
Access the application in your browser at `http://localhost:5173`.

#### Build for Production
```bash
npm run build
```

### Local crop models

The backend uses existing MobileNetV3 checkpoints for Tomato, Potato, and Cotton. Chilli is not supported because there is no corresponding checkpoint. Missing/invalid images are rejected before inference; uploads are limited to 5 MB and JPEG, PNG, or WebP.

The crop-specific MobileNetV3 models can be trained separately. For example:

```powershell
python -m venv ml-model\.venv
ml-model\.venv\Scripts\python -m pip install -r ml-model\requirements.txt
ml-model\.venv\Scripts\python ml-model\train_crop.py --crop potato
ml-model\.venv\Scripts\python ml-model\predict_crop.py <leaf-image> --crop potato --checkpoint ml-model\artifacts\potato_mobilenetv3_best.pth
```

The potato command uses `Potato___*` folders and writes
`artifacts/potato_mobilenetv3_best.pth` and
`reports/potato_training_metrics.json`. Cotton can be trained with:

```powershell
ml-model\.venv\Scripts\python ml-model\train_crop.py --crop cotton --data "Data set\Cotton Disease"
```

Training writes crop checkpoints and metrics under `ml-model/artifacts/`
and `ml-model/reports/`. Training or dataset validation metrics are not a
measure of real-world diagnostic accuracy; the Tomato report includes
duplicate images across its train/validation splits.

---

## API Reference

All endpoints are prefixed with `/api/v1`.

### 1. System Health
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Returns service status, version, and server timestamp |

### 2. Authentication (`/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register new user account with name, email, password |
| `POST` | `/auth/login` | Public | Authenticate user, returns JWT and sets HttpOnly cookie |
| `GET` | `/auth/me` | Protected | Returns authenticated user profile |
| `POST` | `/auth/logout` | Public | Clears authentication cookie |

### 3. Leaf Disease Detection (`/detections`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/detections` | Optional | Upload JPEG/PNG/WebP (max 5 MB); returns a scan ID and prediction |
| `GET` | `/detections` | Protected | List user's historical detection scans (paginated) |
| `POST` | `/detections/chat` | Protected | Ask which disease is meant when no scan is active |
| `GET` | `/detections/:id` | Protected | Retrieve full diagnostic details of a scan |
| `GET` | `/detections/:scanId/chat` | Protected owner | Retrieve conversation saved for that scan |
| `POST` | `/detections/:scanId/chat` | Protected owner | Ask a question with scan context; saves the conversation |
| `DELETE` | `/detections/:id` | Protected | Soft-delete a diagnostic record |

### 4. Crop Disease Knowledge Base (`/crops`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/crops` | Public | List all diseases (supports `?crop=tomato` filter) |
| `GET` | `/crops/:id` | Public | Get the bundled reference entry for a specific disease |

### 5. Agro-Meteorological Weather (`/weather`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/weather?location=Pune` | Public | Get live weather conditions and forecast (requires `WEATHER_API_KEY`) |

---

## Graceful Fallback Strategy (Offline / Demo Mode)

The application uses explicit fallbacks instead of inventing outputs:
1. **Disease screening**: Tomato, Potato, and Cotton local models work without Gemini. The configurable confidence threshold is uncalibrated, not a probability; low-confidence or unsupported results are labelled as such. If inference is unavailable, the API returns an error rather than saving a fabricated scan. Cloudinary is optional.
2. **Scan chat**: Saved scans are owner-checked. Common supported disease questions use the local guide; unsupported questions return an explicit unavailable response if Gemini cannot answer. Chat is stored separately for each scan.
3. **Weather Data**: Live weather requires `WEATHER_API_KEY`; missing/invalid provider configuration is shown as unavailable rather than live data.
4. **Scan History**: If the user is unauthenticated or the backend database is offline, scan records and user preferences are stored in browser `localStorage`.
5. **Disease Directory**: Guidance can use the locally bundled reference guide if the backend database has not been seeded yet.

---

## License & Agricultural Safety Disclaimer

> **Important Agricultural Disclaimer**: Model outputs are screening suggestions, not confirmed diagnoses, and the displayed score is uncalibrated. The app does not provide pesticide names or dosages. Consult a local agricultural extension officer or Krishi Vigyan Kendra (KVK) for diagnosis and treatment decisions.

