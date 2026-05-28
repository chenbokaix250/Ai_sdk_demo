# 数据分析助手 - 设计规格

## 1. 概述

- **项目名称**: Data Analysis Assistant
- **功能**: 用户上传 CSV/Excel 文件，通过自然语言提问，后端调用 MiniMax M2.7 模型进行分析并返回结果
- **用户群体**: 需要快速分析数据的用户

## 2. 技术栈

### 前端
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS

### 后端
- Python FastAPI
- MiniMax Python SDK

## 3. 架构

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   用户      │────▶│  Next.js    │────▶│  Python     │
│   浏览器    │     │  前端       │     │  后端       │
└─────────────┘     └─────────────┘     └─────────────┘
                          │                    │
                          │                    ▼
                    ┌─────┴─────┐      ┌─────────────┐
                    │  文件解析   │      │ MiniMax SDK │
                    └───────────┘      └─────────────┘
```

## 4. 数据流

1. 用户上传 CSV/Excel 文件
2. 前端使用 Papaparse/xlsx 解析文件为 JSON
3. 前端发送 (数据 + 问题) 到后端 API
4. 后端调用 MiniMax SDK 进行分析
5. 完整结果返回前端并显示

## 5. 前端功能

### 5.1 文件上传
- 拖拽上传区域
- 支持 CSV 和 Excel (.xlsx) 格式
- 文件大小限制：10MB

### 5.2 数据预览
- 显示解析后的数据前 10 行
- 显示数据列名和类型

### 5.3 聊天界面
- 消息列表展示对话历史
- 输入框支持自然语言提问
- 发送按钮提交问题

### 5.4 结果展示
- Markdown 渲染分析结果
- 加载状态指示

## 6. 后端 API

### POST /api/analyze
**请求体**:
```json
{
  "data": [...],           // 解析后的数据
  "question": "string"    // 用户问题
}
```

**响应**:
```json
{
  "result": "string"      // 分析结果
}
```

## 7. 环境变量

### 后端 (.env)
```
MINIMAX_API_KEY=your_api_key
MINIMAX_BASE_URL=https://api.minimax.chat
```

## 8. 项目结构

```
├── app/
│   ├── page.tsx          # 首页
│   └── api/
│       └── analyze/
│           └── route.ts  # 分析 API
├── components/
│   ├── file-upload.tsx   # 文件上传组件
│   ├── data-preview.tsx  # 数据预览组件
│   └── chat-interface.tsx # 聊天界面
├── backend/
│   ├── main.py           # FastAPI 应用
│   └── requirements.txt  # Python 依赖
└── package.json
```

## 9. 依赖

### 前端
- next, react, react-dom
- papaparse (CSV 解析)
- xlsx (Excel 解析)
- tailwindcss

### 后端
- fastapi
- uvicorn
- minimax-python (或直接调用 API)
- python-multipart

## 10. 限制

- 仅支持 CSV 和 Excel 文件
- 文件大小不超过 10MB
- 无用户认证系统