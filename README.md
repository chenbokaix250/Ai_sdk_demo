# Data Analysis Assistant

一个基于 MiniMax M2.7 模型的数据分析助手。用户可以上传 CSV/Excel 文件，通过自然语言提问获取数据分析结果，并提供反馈帮助优化。

## 功能特性

### 核心功能
- **文件上传**：支持 CSV 和 Excel (XLSX/XLS) 文件
- **智能分析**：通过自然语言提问，AI 自动分析数据并返回结果
- **反馈系统**：用户可以对 AI 的回答 👍/👎，反馈数据用于后续优化
- **数据预览**：上传后显示数据预览表格
- **复制下载**：支持复制回答内容和下载为 Markdown 文件

### 设计特点
- Anthropic 主题风格界面，温暖米白色 + 铜金色配色
- Instrument Sans 字体
- 流畅的动画和微交互
- 响应式布局

## 技术栈

### 前端
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + CSS Variables
- **File Parsing**: Papaparse (CSV), xlsx (Excel)
- **Markdown**: react-markdown + remark-gfm
- **Icons**: lucide-react

### 后端
- **Framework**: Python FastAPI
- **AI SDK**: Anthropic SDK (MiniMax M2.7 模型兼容)
- **Database**: SQLite (aiosqlite)
- **Server**: Uvicorn

## 项目结构

```
├── app/
│   ├── api/
│   │   ├── analyze/
│   │   │   └── route.ts      # 分析 API 代理
│   │   └── feedback/
│   │       └── route.ts      # 反馈 API 代理
│   ├── layout.tsx             # 根布局
│   ├── page.tsx               # 主页面
│   ├── globals.css            # 全局样式
│   └── globals.css
├── components/
│   ├── file-upload.tsx        # 文件上传组件
│   ├── data-preview.tsx       # 数据预览组件
│   └── chat-interface.tsx     # 聊天界面组件
├── backend/
│   ├── main.py                # FastAPI 应用
│   ├── requirements.txt       # Python 依赖
│   ├── feedback.db            # 反馈数据库 (自动生成)
│   └── .env                   # 环境变量
├── docs/
│   └── superpowers/
│       ├── specs/             # 设计文档
│       └── plans/             # 实现计划
├── package.json
└── README.md
```

## 快速开始

### 1. 安装前端依赖

```bash
npm install
```

### 2. 配置后端

```bash
cd backend
python3 -m venv ~/.venv/data-analysis-backend
source ~/.venv/data-analysis-backend/bin/activate
pip install -r requirements.txt
pip install anthropic httpx[socks] python-dotenv

# 配置 API Key
echo "ANTHROPIC_API_KEY=your_api_key_here" > .env
```

### 3. 启动服务

**终端 1 - 后端**
```bash
source ~/.venv/data-analysis-backend/bin/activate
cd backend
python main.py
# 运行在 http://localhost:8000
```

**终端 2 - 前端**
```bash
npm run dev
# 运行在 http://localhost:3000
```

### 4. 使用

1. 打开 http://localhost:3000
2. 上传 CSV 或 Excel 文件
3. 在右侧聊天框提问
4. 对 AI 回答点击 👍 或 👎 提供反馈

## API 接口

### POST /api/analyze

分析数据。

**请求**
```json
{
  "data": [{"column1": "value1", "column2": 123}],
  "question": "这份数据有多少行？"
}
```

**响应**
```json
{
  "result": "根据提供的数据，该数据共有 10 行。"
}
```

### POST /api/feedback

提交反馈。

**请求**
```json
{
  "question": "这份数据有多少行？",
  "response": "根据提供的数据，该数据共有 10 行。",
  "rating": 1
}
```

**响应**
```json
{
  "success": true
}
```

### GET /api/health

健康检查。

**响应**
```json
{
  "status": "ok"
}
```

## 环境变量

### backend/.env
```
ANTHROPIC_API_KEY=your_api_key_here
```

### .env.example
```
BACKEND_URL=http://localhost:8000
```

## 数据库

反馈数据存储在 `backend/feedback.db` (SQLite)。

**表结构**
```sql
CREATE TABLE feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    response TEXT NOT NULL,
    rating INTEGER NOT NULL,      -- 1 = thumbs up, 0 = thumbs down
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**查看反馈数据**
```bash
sqlite3 backend/feedback.db "SELECT * FROM feedback;"
```

## 技术细节

### 前端文件解析
- CSV 使用 Papaparse 解析
- Excel 使用 xlsx 库解析
- 数据前 100 行发送给 API

### MiniMax M2.7 模型
通过 Anthropic SDK 调用 MiniMax API：
- 模型: `MiniMax-M2.7`
- 支持 thinking 和 text 两种响应类型
- 系统提示: "你是一个数据分析助手"

### 代理配置
如果遇到网络代理问题，需安装 `httpx[socks]`：
```bash
pip install 'httpx[socks]'
```

## 构建生产版本

```bash
npm run build
npm start
```

## 开发相关

### 代码检查
```bash
npm run lint
```

### 提交规范
```bash
git commit -m "feat: description"
```

## License

MIT