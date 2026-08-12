#!/usr/bin/env python3
"""
Start script for QuizGenius Backend
Initializes database and starts the server
"""

from app.database import init_db
from app.main import app
import uvicorn
import os

if __name__ == "__main__":
    init_db()
    print("Database initialized")
    port = int(os.getenv("PORT", 8000))
    reload = os.getenv("RELOAD", "true").lower() == "true"
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=reload)
