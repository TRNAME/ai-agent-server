import express from "express";
import { handleChat } from "./agent/customer-service.js";
import { addDocuments } from "./services/chroma-client.js";
import { globalErrorHandler, AppError } from "./utils/error-handler.js";
import { logger } from "./utils/logger.js";

const app = express();
app.use(express.json({ limit: "10mb" }));

// 健康检查
app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// 聊天接口
app.post("/chat", async (req, res, next) => {
    try {
        const { message, sessionId = "default" } = req.body;

        // 边界1：空输入
        if (!message || typeof message !== "string" || message.trim().length === 0) {
            throw new AppError("消息不能为空", 400, "VALIDATION_ERROR");
        }

        // 边界2：消息过长
        if (message.length > 2000) {
            throw new AppError("消息过长，最多2000字", 400, "VALIDATION_ERROR");
        }

        // 边界3：Session ID 格式
        if (sessionId && typeof sessionId !== "string") {
            throw new AppError("sessionId 必须是字符串", 400, "VALIDATION_ERROR");
        }

        logger.info("收到聊天请求", {
            sessionId,
            messageLength: message.length
        });

        const result = await handleChat(sessionId, message.trim());

        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
});

// 上传文档接口（用于初始化知识库）
app.post("/admin/upload-docs", async (req, res, next) => {
    try {
        const { documents } = req.body;

        if (!Array.isArray(documents) || documents.length === 0) {
            throw new AppError("documents 必须是数组且不为空", 400, "VALIDATION_ERROR");
        }

        const ids = await addDocuments(documents);

        res.json({
            success: true,
            data: { uploadedCount: ids.length, ids }
        });
    } catch (error) {
        next(error);
    }
});

// 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "接口不存在" }
    });
});

// 全局错误处理
app.use(globalErrorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    logger.info("智能客服服务启动", { port: PORT });
});