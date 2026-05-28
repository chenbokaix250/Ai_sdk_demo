import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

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
        api_key = os.getenv("MINIMAX_API_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="MINIMAX_API_KEY not configured")

        import requests

        url = "https://api.minimax.chat/v1/text/chatcompletion_pro"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

        prompt = build_prompt(request.data, request.question)

        payload = {
            "model": "MiniMax-Text-01",
            "messages": [
                {"role": "user", "content": prompt}
            ],
            "max_tokens": 2048
        }

        response = requests.post(url, headers=headers, json=payload)

        if response.status_code != 200:
            raise HTTPException(status_code=500, detail=f"MiniMax API error: {response.text}")

        result = response.json()
        return {"result": result['choices'][0]['message']['content']}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)