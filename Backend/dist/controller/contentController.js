//@ts-ignore
import express, {} from 'express';
import { getPineconeIndex } from "../config/pinecone.js";
import { Content } from "../models/contentmodel.js";
import { getEmbedding } from "../services/embeddings.js";
import { fetchTwitter, fetchWebsite, fetchYouTube, handleNote, } from "../services/mediaHandler.js";
import { isNamedTupleMember } from "typescript";
import mongoose from "mongoose";
export const addContent = async (req, res) => {
    const { link, title, content } = req.body;
    try {
        let contentToSave = content || "";
        let titleToSave = title || "";
        let imageurl = null;
        let metadata;
        if (link) {
            if (/youtube\.com|youtu\.be/i.test(link)) {
                metadata = await fetchYouTube(link);
            }
            else if (/twitter\.com|x\.com/i.test(link)) {
                metadata = await fetchTwitter(link);
            }
            else {
                metadata = await fetchWebsite(link);
            }
            titleToSave = titleToSave || metadata?.title;
            contentToSave = metadata?.content || "";
            imageurl = metadata?.thumbnail || null;
        }
        else {
            metadata = await handleNote(titleToSave, contentToSave);
            titleToSave = metadata.title;
            contentToSave = metadata.content;
        }
        const timestamp = new Date().toLocaleString();
        const textForEmbedding = `Title: ${titleToSave}\nDate: ${timestamp}\nContent: ${contentToSave}`;
        const newContent = await Content.create({
            title: titleToSave,
            link: link || null,
            type: link ? "URL" : "Note",
            content: contentToSave,
            imageurl,
            tag: [],
            userId: req.userId,
            createdAt: new Date(),
        });
        const embedding = await getEmbedding(textForEmbedding);
        const pineconeIndex = getPineconeIndex();
        await pineconeIndex.upsert([
            {
                id: newContent._id.toString(),
                values: embedding,
                metadata: {
                    userId: req.userId?.toString() || "",
                    title: titleToSave,
                    contentType: link ? "URL" : "Note",
                    timestamp,
                    snippet: contentToSave.substring(0, 100),
                    image: imageurl || "",
                },
            },
        ]);
        res.status(200).json({
            message: "Content added successfully",
            contentId: newContent._id,
            imageurl,
        });
    }
    catch (err) {
        console.error("Error adding content:", err);
        res.status(500).json({ message: "Internal server error" });
    }
};
export const getContent = async (req, res) => {
    // @ts-ignore
    const userId = req.userId;
    try {
        const content = await Content.find({ userId }).populate("userId", "username");
        if (content.length === 0) {
            res.json({
                content: [
                    {
                        _id: "default-1",
                        type: "Note",
                        title: "Welcome to Conscious!",
                        content: "This is your default content. Start exploring now! Click on Add Memory to add more content",
                        imageurl: null,
                        createdAt: Date.now(),
                    },
                ],
            });
            return;
        }
        res.status(200).json({
            content: content.map((item) => ({
                _id: item._id,
                title: item.title,
                type: item.type,
                content: item.content,
                link: item.link || null,
                imageurl: item.imageurl || null,
                userId: item.userId,
                createdAt: item.createdAt,
            })),
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error" });
    }
};
export const deleteContent = async (req, res) => {
    const { contentId } = req.params;
    if (!contentId || !mongoose.Types.ObjectId.isValid(contentId)) {
        res.status(400).json({ error: "Invalid or missing content ID" });
        return;
    }
    try {
        await Content.deleteOne({ _id: contentId,
            //@ts-ignore
            userId: req.userId });
        const pineconeIndex = getPineconeIndex();
        await pineconeIndex.deleteOne(contentId);
        res.json({ message: "Content Deleted Successfully" });
    }
    catch (error) {
        console.error("Error deleting content:", error);
        res.status(500).json({ message: "Error deleting content" });
    }
};
//# sourceMappingURL=contentController.js.map