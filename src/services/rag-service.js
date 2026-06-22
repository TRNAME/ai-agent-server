import { searchDocs } from "./chroma-client.js";
import { llm } from "./ollama-client.js";

export async function ragAnswer(question, context = "") {
    const { documents, metadatas } = await searchDocs(question, 3);

    if (documents.length === 0) {
        return {
            answer: "根据现有资料无法回答",
            sources: []
        };
    }

    const docContext = documents.join("\n\n");

    const prompt = `你是 Node.js 技术专家。基于以下参考资料回答问题：

        参考资料：
        ${docContext}
        
        用户问题：${question}
        
        请根据参考资料回答。如果资料中没有相关信息，请说"根据现有资料无法回答"。
        ${context ? `\n对话上下文：${context}` : ""}`;

    const answer = await llm.invoke(prompt);

    return {
        answer,
        sources: metadatas.map(m => m.source || "未知")
    };
}