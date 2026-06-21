#!/usr/bin/env python3
"""
Start script for QuizGenius Backend
Initializes database and starts the server
"""

from app.database import init_db
from app.main import app
import uvicorn

if __name__ == "__main__":
    init_db()
    print("Database initialized")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
