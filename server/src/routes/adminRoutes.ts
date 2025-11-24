import { Router } from "express";
import { z } from "zod";
import { updateUserLevel, findUserById, toPublicUser } from "../services/authService";
import { authenticate, requireRole, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

const updateSchema = z.object({
  level: z.number().int().min(1),
  role: z.enum(["rider", "admin"]).optional(),
});

router.use(authenticate, requireRole(["admin"]));

router.get("/users/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const userId = String(req.params.id);
    const user = await findUserById(userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.json({ user: toPublicUser(user) });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user" });
  }
});

router.patch("/users/:id/level", async (req, res) => {
  try {
    const payload = updateSchema.parse(req.body);
    const userId = String(req.params.id);
    const updated = await updateUserLevel(userId, payload.level, payload.role);
    res.json({ user: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: "Invalid request", details: error.issues });
      return;
    }

    res.status(400).json({ message: (error as Error).message });
  }
});

export default router;
