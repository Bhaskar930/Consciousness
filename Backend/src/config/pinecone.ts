import { Index, Pinecone } from "@pinecone-database/pinecone";

let pineconeIndex: Index;

export const initPinecone = async (): Promise<Index> => {
  try {
    const apiKey = process.env.PINECONE_API_KEY;
    const indexName = process.env.PINECONE_INDEX_NAME;

    if (!apiKey || !indexName) {
      throw new Error("Missing Pinecone API key or Index name.");
    }

    const pinecone = new Pinecone({ apiKey });
    pineconeIndex = pinecone.index(indexName);
    console.log("Connected to Pinecone index:", indexName);

    return pineconeIndex;
  } catch (error) {
    console.error("Error connecting to Pinecone:", error);
    throw error;
  }
};

export const getPineconeIndex = (): Index => {
  if (!pineconeIndex) {
    throw new Error("Pinecone index not initialized.");
  }
  return pineconeIndex;
};
