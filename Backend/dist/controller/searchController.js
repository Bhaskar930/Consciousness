import z from "zod";
import { getEmbedding, model } from "../services/embeddings.js";
import { getPineconeIndex } from "../config/pinecone.js";
import { Content } from "../models/contentmodel.js";
import { match } from "assert";
const SearchSchema = z.object({
    query: z.string().min(1, { message: "Search query is required" })
});
export const Search = async (req, res) => {
    const validation = SearchSchema.safeParse(req.body);
    if (!validation.success) {
        res.status(400).json({
            msg: "Search Query is Required"
        });
        return;
    }
    const { query } = validation.data;
    //@ts-ignore
    const userId = req.userId;
    try {
        const queryEmbedding = await getEmbedding(query);
        const pineconeIndex = getPineconeIndex();
        const searchResponse = await pineconeIndex.query({
            vector: queryEmbedding,
            //@ts-ignore
            topK: 5,
            includeMetadata: true,
            filter: {
                userId: userId?.toString() || "",
            }
        });
        const contentIds = searchResponse.matches.map((match) => match.id);
        const releventContent = await Content.find({
            _id: { $in: contentIds },
            userId: userId
        });
        const contentWithScores = releventContent
            .map((content) => {
            const match = searchResponse.matches.find((m) => m.id === content._id.toString());
            return {
                ...content.toObject(),
                similarityScore: match ? match.score : 0,
            };
        })
            .sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 2);
        if (contentWithScores.length === 0) {
            res.json({
                msg: "No relevent content found in your secound brain for this query",
                result: []
            });
            return;
        }
        let context = "Below is the relevent information from the user's secound brain :\n\n";
        contentWithScores.forEach((item, index) => {
            context += `[content ${index + 1}] \n Title:${item.title}\nType:${item.type} \n`;
            if (item.link)
                context += `Link:${item.link}\n`;
            context += `Content:${item.content}\n\n`;
        });
        const prompt = `${context}\n\nUser query: "${query}"\n\nBased on the information above from the user's second brain, please provide a helpful and concise response to their query. If the information doesn't contain a direct answer, try to extract relevant insights that might be helpful. if any is questions asked, try to answer it with your knowledege also.`;
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
        });
        const answer = result?.response?.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No response generated.";
        res.json({
            message: "Search results found",
            relevantContent: contentWithScores,
            answer: answer,
        });
    }
    catch (error) {
        console.error("Search error:", error);
        res.status(500).json({ message: "Error processing search request" });
    }
};
//# sourceMappingURL=searchController.js.map