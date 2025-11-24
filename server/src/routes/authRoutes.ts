import { Router } from "express";
import { z } from "zod";
import { createUser, loginUser, toPublicUser } from "../services/authService";

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(2),
  role: z.enum(["rider", "admin"]).optional(),
  level: z.number().int().min(1).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post("/register", async (req, res) => {
  try {
    const input = registerSchema.parse(req.body);
    const user = await createUser(input);
    res.status(201).json({ user: toPublicUser(user) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: "Invalid request", details: error.issues });
      return;
    }

    res.status(400).json({ message: (error as Error).message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const input = loginSchema.parse(req.body);
    const { token, user } = await loginUser(input.email, input.password);
    res.json({ token, user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: "Invalid request", details: error.issues });
      return;
    }

    res.status(401).json({ message: (error as Error).message });
  }
});

export default router;
