import fs from "fs";
import { config } from "../config/index.js";

const sessions = new Map();

function loadFromFile() {
    try {
        if (fs.existsSync(config.session.filePath)) {
            const data = JSON.parse(fs.readFileSync(config.session.filePath, "utf-8"));
            for (const [id, session] of Object.entries(data)) {
                sessions.set(id, session);
            }
        }
    } catch (e) {
        // 忽略加载错误
    }
}

function saveToFile() {
    const data = Object.fromEntries(sessions);
    fs.writeFileSync(config.session.filePath, JSON.stringify(data, null, 2));
}

loadFromFile();

export function getSession(sessionId) {
    if (!sessions.has(sessionId)) {
        sessions.set(sessionId, {
            messages: [],
            createdAt: Date.now()
        });
    }
    return sessions.get(sessionId);
}

export function addMessage(sessionId, role, content) {
    const session = getSession(sessionId);
    session.messages.push({
        role,
        content,
        timestamp: Date.now()
    });

    // 限制消息数量
    if (session.messages.length > config.session.maxMessages) {
        session.messages = session.messages.slice(-config.session.maxMessages);
    }

    saveToFile();
}

export function getHistory(sessionId) {
    const session = getSession(sessionId);
    return session.messages
        .map(m => `${m.role === "user" ? "用户" : "助手"}：${m.content}`)
        .join("\n");
}

export function clearSession(sessionId) {
    sessions.delete(sessionId);
    saveToFile();
}