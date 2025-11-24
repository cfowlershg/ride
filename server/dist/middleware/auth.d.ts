import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "../utils/jwt";
export type AuthenticatedRequest = Request & {
    user?: JwtPayload;
};
export declare const authenticate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export declare const requireRole: (roles: string[]) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map