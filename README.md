# Local intelligent customer service

A local AI agent service based on Node.js+LangChain.js+Ollama, supporting RAG knowledge base, tool calling, and multi round dialogue memory.

---

#### Language: [中文](README_zh.md) | English 

---

## Functional characteristics

-  🤖  Local Large Model Reasoning (Ollama) with zero API fees
-  📚  Enhanced generation of RAG retrieval, based on local knowledge base Q&A
-  🛠️  Tool call (check weather, etc.)
-  💬  Multi round dialogue memory, supporting session persistence
-  🐳  Docker One Click Deployment

---

## Quick Start

### Pre requirements

- Docker + Docker Compose
- Ollama (local run)

### Start up

```bash
docker-compose up -d
```