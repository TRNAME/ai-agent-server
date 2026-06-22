import { addDocuments } from "../services/chroma-client.js";

const nodejsDocs = [
    {
        content: "Node.js 是一个基于 Chrome V8 引擎的 JavaScript 运行时环境。它使用事件驱动、非阻塞 I/O 模型，使其轻量且高效。",
        metadata: { source: "nodejs-overview", category: "基础概念" }
    },
    {
        content: "Express 是 Node.js 的 Web 应用框架，提供了一系列强大特性帮助你创建各种 Web 应用和 API。",
        metadata: { source: "express-intro", category: "框架" }
    },
    {
        content: "NestJS 是一个用于构建高效、可扩展的 Node.js 服务器端应用的框架。它使用渐进式 JavaScript，支持 TypeScript。",
        metadata: { source: "nestjs-intro", category: "框架" }
    },
    {
        content: "Koa 是由 Express 原班人马打造的，致力于成为一个更小、更富有表现力、更健壮的 Web 框架。",
        metadata: { source: "koa-intro", category: "框架" }
    }
];

async function init() {
    console.log("初始化知识库...");
    const ids = await addDocuments(nodejsDocs);
    console.log(`成功上传 ${ids.length} 篇文档`);
    process.exit(0);
}

init().catch(err => {
    console.error("初始化失败:", err);
    process.exit(1);
});