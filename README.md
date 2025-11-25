# Document Anomaly Detection (DAD) Capstone Project

## Overview

This project is a **Document Anomaly Detection** system designed to analyze documents (PDFs and Text files) and identify anomalies using advanced AI agents. It features a modern React-based frontend and a robust FastAPI backend powered by Google's Generative AI.

## Features

-   **Document Upload**: Support for PDF and text file uploads.
-   **AI-Powered Analysis**: Uses an Orchestrator Agent to process documents and detect anomalies.
-   **Interactive Dashboard**: View analysis results in real-time.
-   **Report Generation**: Export anomaly reports as Excel files.
-   **Session Management**: Track analysis sessions.

## Tech Stack

### Backend
-   **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
-   **Server**: [Uvicorn](https://www.uvicorn.org/)
-   **AI/ML**: [Google Generative AI](https://ai.google.dev/)
-   **Data Processing**: Pandas, OpenPyXL, PyPDF
-   **Language**: Python 3.8+

### Frontend
-   **Framework**: [React](https://react.dev/)
-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **HTTP Client**: Axios
-   **Icons**: Lucide React
-   **Animations**: Framer Motion

## Prerequisites

Before you begin, ensure you have the following installed:
-   [Node.js](https://nodejs.org/) (v18 or higher recommended)
-   [Python](https://www.python.org/) (v3.8 or higher)
-   A Google Gemini API Key

## Installation & Setup

### 1. Backend Setup

Navigate to the `backend` directory:

```bash
cd backend
```

Create a virtual environment (recommended):

```bash
# macOS/Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
.\venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

**Environment Configuration:**
Create a `.env` file in the `backend` directory and add your Google API key:

```env
GOOGLE_API_KEY=your_api_key_here
```

Run the backend server:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```
*Note: The API will be available at `http://localhost:8001`. API Docs are at `http://localhost:8001/docs`.*

**Alternative: Using Docker**

If you prefer to run the backend in a Docker container:

Build the Docker image:
```bash
docker build -t dad-backend .
```

Run the container:
```bash
docker run -p 8001:8001 --env-file .env dad-backend
```
*The API will be accessible at `http://localhost:8001`.*

### 2. Frontend Setup

Open a new terminal and navigate to the `frontend` directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```
*The frontend will typically run on `http://localhost:5173`.*

## Project Structure

```
capstone-project-DAD/
├── backend/                # FastAPI Backend
│   ├── agents.py           # AI Agent logic
│   ├── main.py             # API Entry point
│   ├── observability.py    # Monitoring/Logging
│   ├── sessions.py         # Session management
│   └── requirements.txt    # Python dependencies
├── frontend/               # React Frontend
│   ├── src/                # Source code
│   ├── public/             # Static assets
│   ├── package.json        # Node dependencies
│   └── vite.config.js      # Vite configuration
├── .gitignore              # Git ignore rules
└── README.md               # Project documentation
```

## Usage

1.  Start both the backend and frontend servers.
2.  Open the frontend URL in your browser.
3.  Upload a document (PDF or Text).
4.  Wait for the analysis to complete.
5.  View the anomalies and download the report if needed.

## License

[MIT](https://choosealicense.com/licenses/mit/)
