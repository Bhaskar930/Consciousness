export interface YouTubeMetadata {
    title: string;
    description: string;
    thumbnailUrl: string;
}
export interface TwitterMetadata {
    text: string;
    author: string;
    mediaUrls: string[];
}
interface ContentMetadata {
    title: string;
    content: string;
    thumbnail: string | null;
}
export declare const handleNote: (title: string, content: string) => Promise<ContentMetadata>;
export declare const fetchYouTube: (url: string) => Promise<ContentMetadata>;
export declare const fetchTwitter: (url: string) => Promise<ContentMetadata>;
export declare const fetchWebsite: (url: string) => Promise<ContentMetadata>;
export declare const getYoutubeMetadata: (videoUrl: string) => Promise<YouTubeMetadata>;
export declare const getTwitterMetadata: (tweetUrl: string) => Promise<TwitterMetadata>;
export {};
//# sourceMappingURL=mediaHandler.d.ts.map