import logging
import time
from typing import Any, Dict, Optional
import json

class AgentLogger:
    def __init__(self, name: str = "AgentSystem"):
        self.logger = logging.getLogger(name)
        self.logger.setLevel(logging.INFO)

        # Create console handler with formatting
        handler = logging.StreamHandler()
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        handler.setFormatter(formatter)

        # Avoid adding duplicate handlers
        if not self.logger.handlers:
            self.logger.addHandler(handler)

    def log_event(self, agent_name: str, event_type: str, details: Dict[str, Any]):
        """
        Logs a structured event for an agent.
        """
        log_entry = {
            "agent": agent_name,
            "event": event_type,
            "details": details,
            "timestamp": time.time()
        }
        # Log as JSON string for easy parsing by observability tools
        self.logger.info(json.dumps(log_entry))

    def log_start(self, agent_name: str, task_description: str):
        self.log_event(agent_name, "START", {"task": task_description})

    def log_end(self, agent_name: str, result_summary: str, duration_ms: float):
        self.log_event(agent_name, "END", {
            "summary": result_summary,
            "duration_ms": duration_ms
        })

    def log_error(self, agent_name: str, error_msg: str):
        self.logger.error(json.dumps({
            "agent": agent_name,
            "event": "ERROR",
            "error": error_msg,
            "timestamp": time.time()
        }))
