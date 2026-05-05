from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS - Allow everything for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
@app.get("/health")
async def health():
    return {"status": "healthy", "message": "Backend is running"}

@app.post("/api/auth/register")
async def register(email: str, username: str, password: str, full_name: str = ""):
    return {
        "id": 1,
        "email": email,
        "username": username,
        "full_name": full_name,
        "message": "Registration successful"
    }

@app.post("/api/auth/login") 
async def login(username: str, password: str):
    return {
        "access_token": "fake_token_123",
        "token_type": "bearer"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)