import jwt, { SignOptions } from "jsonwebtoken";
import env from "../config/env";

export type JwtPayload = {
  userId: string;
  role: string;
  level: number;
};

export const signToken = (
  payload: JwtPayload,
  expiresIn: SignOptions["expiresIn"] = "12h"
): string => {
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, env.jwtSecret, options);
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
};
