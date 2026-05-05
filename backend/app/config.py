import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///../database/finance.db")
    SECRET_KEY = os.getenv("SECRET_KEY", "your-super-secret-key-change-this-in-production-123456789")
    ALGORITHM = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
    
    # File paths
    MEMORY_DATA_PATH = "memory_data"
    UPLOAD_PATH = "uploads"
    LOG_PATH = "logs/app.log"

settings = Settings()