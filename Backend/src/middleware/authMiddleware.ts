import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

// Extend Request to include `userId`
interface CustomRequest extends Request {
  userId?: string;
}

export const UserMiddleware = async (req: CustomRequest, res: Response, next: NextFunction) => {
  const token = req.headers["authorization"];

  try {
    const decoded = jwt.verify(token as string, process.env.JWT_SECRET as string) as { id: string };

    if (decoded) {
      req.userId = decoded.id;
      next();
    } else {
      res.status(401).json({ msg: "Unauthorized" });
    }
  } catch (err) {
    res.status(401).json({ msg: "Invalid Token" });
  }
};
