export const config = {
    port: process.env.PORT || 3000,
    ollama: {
        host: process.env.OLLAMA_HOST || "http://host.docker.internal:11434",
        model: "qwen2.5:7b",
        embeddingModel: "nomic-embed-text"
    },
    chroma: {
        host: process.env.CHROMA_HOST || "chroma",
        port: process.env.CHROMA_PORT || 8000,
        collectionName: "nodejs_docs"
    },
    session: {
        maxMessages: 20,
        filePath: process.env.SESSION_FILE || "./sessions.json"
    }
};