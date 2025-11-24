"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const authService_1 = require("../services/authService");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const updateSchema = zod_1.z.object({
    level: zod_1.z.number().int().min(1),
    role: zod_1.z.enum(["rider", "admin"]).optional(),
});
router.use(auth_1.authenticate, (0, auth_1.requireRole)(["admin"]));
router.get("/users/:id", async (req, res) => {
    try {
        const userId = String(req.params.id);
        const user = await (0, authService_1.findUserById)(userId);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }
        res.json({ user: (0, authService_1.toPublicUser)(user) });
    }
    catch (error) {
        res.status(500).json({ message: "Failed to fetch user" });
    }
});
router.patch("/users/:id/level", async (req, res) => {
    try {
        const payload = updateSchema.parse(req.body);
        const userId = String(req.params.id);
        const updated = await (0, authService_1.updateUserLevel)(userId, payload.level, payload.role);
        res.json({ user: updated });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ message: "Invalid request", details: error.issues });
            return;
        }
        res.status(400).json({ message: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=adminRoutes.js.map