import os
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import anthropic
import aiosqlite

# Load environment variables from .env file
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    data: list
    question: str

class FeedbackRequest(BaseModel):
    question: str
    response: str
    rating: int

DB_PATH = os.path.join(os.path.dirname(__file__), 'feedback.db')

async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question TEXT NOT NULL,
                response TEXT NOT NULL,
                rating INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        await db.commit()

@app.on_event("startup")
async def startup():
    await init_db()

def build_prompt(data: list, question: str) -> str:
    """Build a prompt for MiniMax with the data and question."""
    data_str = json.dumps(data[:100], ensure_ascii=False, indent=2)
    return f"""你是一个数据分析助手。用户上传了一份数据，请根据数据回答用户的问题。

数据（前100行）：
{data_str}

用户问题：{question}

请根据数据给出准确的分析结果。用中文回答。"""

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.post("/analyze")
async def analyze(request: AnalyzeRequest):
    try:
        api_key = os.getenv("ANTHROPIC_API_KEY") or os.getenv("MINIMAX_API_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

        client = anthropic.Anthropic(api_key=api_key)

        prompt = build_prompt(request.data, request.question)

        message = client.messages.create(
            model="MiniMax-M2.7",
            max_tokens=2048,
            system="你是一个数据分析助手。请根据用户提供的数据回答问题。用中文回答。",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        # Extract text from response (skip thinking blocks)
        result_text = ""
        for block in message.content:
            if block.type == "text":
                result_text += block.text

        return {"result": result_text}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/feedback")
async def submit_feedback(request: FeedbackRequest):
    try:
        async with aiosqlite.connect(DB_PATH) as db:
            await db.execute(
                "INSERT INTO feedback (question, response, rating) VALUES (?, ?, ?)",
                (request.question, request.response, request.rating)
            )
            await db.commit()
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)