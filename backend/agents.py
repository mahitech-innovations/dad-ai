import os
import json
import io
import pandas as pd
import google.generativeai as genai
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from typing import List, Optional
from observability import AgentLogger
import time

# Initialize Logger
logger = AgentLogger()

load_dotenv()

# --- Configuration ---
api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise ValueError("GOOGLE_API_KEY not found. Please set it in your .env file.")

genai.configure(api_key=api_key)

# --- Data Models ---
class Anomaly(BaseModel):
    original_snippet: str = Field(description="The exact text segment containing the anomaly.")
    corrected_snippet: str = Field(description="The suggested correction.")
    type: str = Field(description="The type: 'spelling', 'grammar', or 'vocabulary'.")
    explanation: str = Field(description="Brief explanation of the error.")
    # We make indices optional here because we will calculate them in Python
    index_start: int = Field(description="Start char index.")
    index_end: int = Field(description="End char index.")

class ReviewResult(BaseModel):
    anomalies: List[Anomaly]

# --- Agents ---

class ReviewerAgent:
    def __init__(self):
        # Using gemini-flash-latest as it is explicitly listed in available models.
        self.model = genai.GenerativeModel(
            'gemini-flash-latest',
            generation_config={
                "response_mime_type": "application/json",
                "response_schema": ReviewResult
            }
        )

    def _calculate_real_indices(self, text: str, anomalies: List[Anomaly]) -> List[Anomaly]:
        """
        LLMs are bad at math. This helper finds the REAL indices of the snippets
        to ensure the React UI highlights the correct words.
        """
        validated_anomalies = []
        search_start_idx = 0 # Optimization: search forward only to handle duplicate words

        for anomaly in anomalies:
            snippet = anomaly.original_snippet

            # Find the snippet in the text
            start_idx = text.find(snippet, search_start_idx)

            if start_idx != -1:
                # Found it! Update the indices.
                anomaly.index_start = start_idx
                anomaly.index_end = start_idx + len(snippet)
                validated_anomalies.append(anomaly)

                # Move search pointer forward to avoid finding the same word twice
                # (Simple logic; for complex docs, might need smarter fuzzy matching)
                search_start_idx = start_idx + 1
            else:
                print(f"Warning: Could not find snippet '{snippet}' in text. Skipping.")

        return validated_anomalies

    async def analyze_document(self, text: str) -> List[dict]:
        start_time = time.time()
        logger.log_start("ReviewerAgent", f"Analyzing document of length {len(text)}")

        prompt = f"""
        You are an expert Document Anomaly Detector. Analyze the text for:
        1. Spelling (typos)
        2. Grammar (syntax, passive voice)
        3. Vocabulary (jargon, weak words)

        Return a JSON object with a list of 'anomalies'.

        IMPORTANT:
        - The 'original_snippet' MUST match the text EXACTLY.
        - If no errors, return an empty list.

        TEXT TO ANALYZE:
        {text}
        """

        try:
            # Make the call asynchronous to not block FastAPI
            response = await self.model.generate_content_async(prompt)

            # Parse output
            data = json.loads(response.text)

            # Convert to Pydantic models
            anomalies_data = data.get("anomalies", [])
            anomalies_objects = [Anomaly(**a) for a in anomalies_data]

            # FIX INDICES (Critical Step)
            final_anomalies = self._calculate_real_indices(text, anomalies_objects)

            # Return as dicts for JSON serialization
            result = [a.dict() for a in final_anomalies]

            duration = (time.time() - start_time) * 1000
            logger.log_end("ReviewerAgent", f"Found {len(result)} anomalies", duration)
            return result

        except Exception as e:
            logger.log_error("ReviewerAgent", str(e))
            return []

class ReportAgent:
    def generate_excel_report(self, anomalies: List[dict]) -> bytes:
        """Generates an Excel file in memory."""
        start_time = time.time()
        logger.log_start("ReportAgent", f"Generating report for {len(anomalies)} anomalies")

        if not anomalies:
            # Create an empty dataframe with columns if no anomalies
            df = pd.DataFrame(columns=["Type", "Original", "Correction", "Explanation"])
        else:
            df = pd.DataFrame(anomalies)
            # Clean up columns for the report
            df = df[["type", "original_snippet", "corrected_snippet", "explanation", "index_start"]]

        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Findings')

        duration = (time.time() - start_time) * 1000
        logger.log_end("ReportAgent", "Report generated successfully", duration)
        return output.getvalue()

class OrchestratorAgent:
    def __init__(self):
        self.reviewer = ReviewerAgent()
        self.reporter = ReportAgent()

    async def process_document(self, text: str) -> List[dict]:
        """
        Orchestrates the review process.
        """
        logger.log_start("OrchestratorAgent", "Starting document processing flow")
        anomalies = await self.reviewer.analyze_document(text)
        logger.log_end("OrchestratorAgent", "Flow completed", 0)
        return anomalies

    def create_report(self, anomalies: List[dict]) -> bytes:
        """
        Orchestrates the report generation.
        """
        return self.reporter.generate_excel_report(anomalies)