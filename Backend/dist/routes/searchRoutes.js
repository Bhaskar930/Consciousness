import express from 'express';
import { UserMiddleware } from '../middleware/authMiddleware.js';
import { Search } from '../controller/searchController.js';
const searchRouter = express.Router();
searchRouter.post("/", UserMiddleware, Search);
export default searchRouter;
//# sourceMappingURL=searchRoutes.js.map