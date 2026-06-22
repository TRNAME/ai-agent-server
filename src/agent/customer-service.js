import { llm } from "../services/ollama-client.js";
import { ragAnswer } from "../services/rag-service.js";
import { getWeather } from "../tools/weather.js";
import { addMessage, getHistory } from "../memory/session-store.js";
import { withRetry } from "../utils/retry.js";
import { logger } from "../utils/logger.js";

async function safeLlmInvoke(prompt) {
    return withRetry(
        () => llm.invoke(prompt),
        {
            maxAttempts: 3,
            delay: 1000,
            shouldRetry: (err) => {
                const msg = (err?.message || "").toLowerCase();
                return msg.includes("fetch failed") || msg.includes("timeout");
            }
        }
    );
}

function parseToolCall(response) {
    const index = response.indexOf('TOOL_CALL:');
    if (index === -1) return null;
    const jsonStr = response.substring(index + 'TOOL_CALL:'.length).trim();

    try {
        return JSON.parse(jsonStr);
    } catch (e) {
        console.log('JSON解析失败，原始内容:', jsonStr);
        return null;
    }
}

export async function handleChat(sessionId, userInput) {
    // 记录用户消息
    addMessage(sessionId, "user", userInput);

    // 获取历史
    const history = getHistory(sessionId);

    // 第一步：判断意图
    const intentPrompt = `你是智能客服助手。分析用户意图，选择处理方式：

用户输入：${userInput}
历史对话：${history}

规则：
1. 如果用户问技术问题（Node.js、Express、NestJS等），输出：ROUTE: RAG
2. 如果用户问天气，输出：TOOL_CALL: {"name": "getWeather", "parameters": {"city": "城市名"}}
3. 其他问题，直接回答

请输出：`;

    const intentResponse = await safeLlmInvoke(intentPrompt);
    logger.info("意图识别结果", { intent: intentResponse.substring(0, 100) });

    let finalAnswer;
    let usedTool = null;

    const toolCall = parseToolCall(intentResponse);

    // 检查是否需要调工具
    if(userInput.match(/(.+?)天气/) && toolCall && toolCall.name === "getWeather") {
        const weatherResult = await getWeather(toolCall.parameters.city);

        const finalPrompt = `用户问天气，查询结果：${weatherResult}。请自然回答。`;
        finalAnswer = await safeLlmInvoke(finalPrompt);
        usedTool = "getWeather";
    }
    // 检查是否需要 RAG
    else if (intentResponse.includes("ROUTE: RAG") || /什么是|怎么|如何|区别|介绍/.test(userInput)) {
        const ragResult = await ragAnswer(userInput, history);
        finalAnswer = ragResult.answer;
        usedTool = "RAG";
    }
    // 直接回答
    else {
        const chatPrompt = `你是智能客服助手。友好回答用户。
                历史对话：
                ${history}
                用户：${userInput}
                助手：`;
        finalAnswer = await safeLlmInvoke(chatPrompt);
        usedTool = "direct";
    }

    // 记录助手回复
    addMessage(sessionId, "assistant", finalAnswer);

    return {
        sessionId,
        answer: finalAnswer,
        usedTool,
        historyLength: getHistory(sessionId).split("\n").length
    };
}