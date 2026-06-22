# 本地智能客服服务

基于 Node.js + LangChain.js + Ollama 的本地 AI Agent 服务，支持 RAG 知识库、工具调用、多轮对话记忆。

---

#### 语言: 中文 | [English](README.md)

---

## 功能特性

- 🤖 本地大模型推理（Ollama），零 API 费用
- 📚 RAG 检索增强生成，基于本地知识库问答
- 🛠️ 工具调用（查天气等）
- 💬 多轮对话记忆，支持会话持久化
- 🐳 Docker 一键部署

---

## 快速开始

### 前置要求

- Docker + Docker Compose
- Ollama（本地运行）

### 启动

```bash
docker-compose up -d
```