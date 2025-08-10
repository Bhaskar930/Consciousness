import jwt from 'jsonwebtoken';
export const UserMiddleware = async (req, res, next) => {
    const token = req.headers["authorization"];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded) {
            req.userId = decoded.id;
            next();
        }
        else {
            res.status(401).json({ msg: "Unauthorized" });
        }
    }
    catch (err) {
        res.status(401).json({ msg: "Invalid Token" });
    }
};
//# sourceMappingURL=authMiddleware.js.map