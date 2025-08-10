import type { Request, Response } from "express";
import z from "zod";
export declare const shareSchema: z.ZodObject<{
    share: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    share: boolean;
}, {
    share: boolean;
}>;
export declare const shareBrain: (req: Request, res: Response) => Promise<void>;
export declare const getBrainBySharedLink: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=shareController.d.ts.map