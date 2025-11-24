import { SignOptions } from "jsonwebtoken";
export type JwtPayload = {
    userId: string;
    role: string;
    level: number;
};
export declare const signToken: (payload: JwtPayload, expiresIn?: SignOptions["expiresIn"]) => string;
export declare const verifyToken: (token: string) => JwtPayload;
//# sourceMappingURL=jwt.d.ts.map