import { ChromaClient } from "chromadb";
import { config } from "../config/index.js";
import { getEmbedding } from "./ollama-client.js";

const client = new ChromaClient({
    host: config.chroma.host,
    port: config.chroma.port
});

const ollamaEmbed = {
    generate: async (texts) => {
        const embeddings = [];
        for (const text of texts) {
            const embedding = await getEmbedding(text);
            embeddings.push(embedding);
        }
        return embeddings;
    }
};

export async function getCollection() {
    return client.getOrCreateCollection({
        name: config.chroma.collectionName,
        embeddingFunction: ollamaEmbed
    });
}

export async function addDocuments(docs) {
    const collection = await getCollection();
    const ids = docs.map((_, i) => `doc_${Date.now()}_${i}`);

    await collection.add({
        ids,
        documents: docs.map(d => d.content),
        metadatas: docs.map(d => d.metadata || {})
    });

    return ids;
}

export async function searchDocs(query, nResults = 3) {
    const collection = await getCollection();

    const results = await collection.query({
        queryTexts: [query],
        nResults
    });

    return {
        documents: results.documents[0] || [],
        metadatas: results.metadatas[0] || []
    };
}