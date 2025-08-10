import express from 'express';
import { UserMiddleware } from '../middleware/authMiddleware.js';
import { addContent, deleteContent, getContent } from '../controller/contentController.js';
const contentRouter = express.Router();
contentRouter.post("/add", UserMiddleware, addContent);
contentRouter.get("/get", UserMiddleware, getContent);
contentRouter.delete("/delete/:contentId", UserMiddleware, deleteContent);
export default contentRouter;
//# sourceMappingURL=contentRoutes.js.map