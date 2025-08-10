import type { NextFunction, Request, Response } from 'express';
interface CustomRequest extends Request {
    userId?: string;
}
export declare const UserMiddleware: (req: CustomRequest, res: Response, next: NextFunction) => Promise<void>;
export {};
//# sourceMappingURL=authMiddleware.d.ts.map