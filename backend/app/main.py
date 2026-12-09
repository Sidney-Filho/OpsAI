import os
from typing import Optional, Any
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from app.orchestrator import AIOrchestrator 

load_dotenv()

# Global singleton for the agent
agent: Optional[AIOrchestrator] = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manages the app lifecycle (replaces startup_event)."""
    global agent
    try:
        print("🚀 Initializing AI Orchestrator...")
        agent = AIOrchestrator()
        print("✅ AI agent ready")
        yield
    except Exception as e:
        print(f"❌ Critical error during startup: {e}")
        raise e
    finally:
        # Close connections here if needed
        print("Shutting down...")

app = FastAPI(
    title="Business Intelligence AI API",
    description="API for operational KPIs and data analysis using LangChain agents",
    version="1.0.0",
    lifespan=lifespan
)

# --- Middleware CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Schemas ---
class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    success: bool
    error: Optional[str] = None

# --- Endpoints ---
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "agent_ready": agent is not None
    }

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    if agent is None:
        raise HTTPException(status_code=503, detail="Agent not initialized")

    try:
        # handle_message is synchronous: it makes several HTTP calls to the
        # LLM (Groq) and the database, which can take seconds. Calling it
        # directly inside an "async" function would block the event loop and
        # freeze the whole server (no other request, not even /health, would
        # be served). run_in_threadpool runs it in a worker thread and frees
        # the event loop while we wait for the result.
        response = await run_in_threadpool(agent.handle_message, request.message)

        return ChatResponse(
            response=response,
            success=True
        )

    except Exception as e:
        print(f"❌ Error processing message: {e}")
        return ChatResponse(
            response="Sorry, something went wrong while processing your question.",
            success=False,
            error=str(e)
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)