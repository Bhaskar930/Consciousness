import { type Request, type Response } from 'express';
export interface YouTubeMetadata {
    title: string;
    description: string;
    thumbnailUrl: string;
}
export declare const addContent: (req: Request, res: Response) => Promise<void>;
export declare const getContent: (req: Request, res: Response) => Promise<void>;
export declare const deleteContent: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=contentController.d.ts.map