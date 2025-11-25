import uuid
from typing import Dict, Any, Optional
from datetime import datetime

class SessionManager:
    def __init__(self):
        # In-memory storage: session_id -> session_data
        self._sessions: Dict[str, Dict[str, Any]] = {}

    def create_session(self) -> str:
        """Creates a new session and returns the session ID."""
        session_id = str(uuid.uuid4())
        self._sessions[session_id] = {
            "created_at": datetime.now(),
            "data": {}
        }
        return session_id

    def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        """Retrieves session data by ID."""
        session = self._sessions.get(session_id)
        if session:
            return session["data"]
        return None

    def update_session(self, session_id: str, key: str, value: Any):
        """Updates a specific key in the session data."""
        if session_id in self._sessions:
            self._sessions[session_id]["data"][key] = value
        else:
            raise KeyError(f"Session {session_id} not found")

    def delete_session(self, session_id: str):
        """Removes a session."""
        if session_id in self._sessions:
            del self._sessions[session_id]
