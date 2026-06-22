import { Ollama } from "@langchain/ollama";
import { config } from "../config/index.js";

export const llm = new Ollama({
    model: config.ollama.model,
    baseUrl: config.ollama.host,
    temperature: 0.1
});

export async function getEmbedding(text) {
    const response = await fetch(`${config.ollama.host}/api/embeddings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: config.ollama.embeddingModel,
            prompt: text
        })
    });

    const data = await response.json();
    return data.embedding;
}