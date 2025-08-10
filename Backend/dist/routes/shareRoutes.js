import express from 'express';
import { getBrainBySharedLink, shareBrain } from '../controller/shareController.js';
import { UserMiddleware } from '../middleware/authMiddleware.js';
const shareRouter = express.Router();
shareRouter.post('/', UserMiddleware, shareBrain);
shareRouter.get('/:shareLink', UserMiddleware, getBrainBySharedLink);
export default shareRouter;
//# sourceMappingURL=shareRoutes.js.map