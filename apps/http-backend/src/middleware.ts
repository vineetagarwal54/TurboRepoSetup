import { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken"
import { JWT_SECRET } from "./config"

export function middleware(req: Request, res:Response, next: NextFunction) {
    // @ts-ignore
    const token  = req.headers["authorization"] ?? "";
    const decoded = jwt.verify(token, JWT_SECRET)

    if(decoded) {
        // @ts-ignore
        req.user = decoded.userId;
        next();
    } else {
        // @ts-ignore
        res.status(401).json({ message: "Unauthorized" });
    }
}
