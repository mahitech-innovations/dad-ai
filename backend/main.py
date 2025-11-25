from fastapi import FastAPI, UploadFile, File, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from typing import List
import uvicorn
import os
import traceback
from dotenv import load_dotenv
from agents import OrchestratorAgent
from sessions import SessionManager

load_dotenv()

app = FastAPI(title="Document Anomaly Detection API")

# CORS Configuration
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Orchestrator and Session Manager
orchestrator = OrchestratorAgent()
session_manager = SessionManager()

class AnalysisResponse(BaseModel):
    session_id: str
    text: str
    anomalies: List[dict]

class ReportRequest(BaseModel):
    session_id: str

@app.post("/upload", response_model=AnalysisResponse)
async def upload_document(file: UploadFile = File(...)):
    try:
        content = await file.read()

        if file.filename.endswith(".pdf"):
            import io
            from pypdf import PdfReader

            try:
                pdf_file = io.BytesIO(content)
                reader = PdfReader(pdf_file)
                text = ""
                for page in reader.pages:
                    text += page.extract_text() + "\n"
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Error reading PDF: {str(e)}")
        else:
            # Assume text file
            try:
                text = content.decode("utf-8")
            except UnicodeDecodeError:
                raise HTTPException(status_code=400, detail="Could not decode file. Please upload a text file or PDF.")

        anomalies = await orchestrator.process_document(text)

        # Create session and store results
        session_id = session_manager.create_session()
        session_manager.update_session(session_id, "text", text)
        session_manager.update_session(session_id, "anomalies", anomalies)

        return AnalysisResponse(session_id=session_id, text=text, anomalies=anomalies)
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/report")
async def generate_report(request: ReportRequest):
    try:
        # Retrieve anomalies from session
        anomalies = session_manager.get_session(request.session_id)
        if anomalies is None:
             raise HTTPException(status_code=404, detail="Session not found")

        # The session stores a dict, we need the "anomalies" key
        anomalies_list = anomalies.get("anomalies", [])

        excel_file = orchestrator.create_report(anomalies_list)
        return Response(
            content=excel_file,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": "attachment; filename=anomaly_report.xlsx"}
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
