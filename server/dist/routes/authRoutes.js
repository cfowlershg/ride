"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const authService_1 = require("../services/authService");
const router = (0, express_1.Router)();
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    displayName: zod_1.z.string().min(2),
    role: zod_1.z.enum(["rider", "admin"]).optional(),
    level: zod_1.z.number().int().min(1).optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
});
router.post("/register", async (req, res) => {
    try {
        const input = registerSchema.parse(req.body);
        const user = await (0, authService_1.createUser)(input);
        res.status(201).json({ user: (0, authService_1.toPublicUser)(user) });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ message: "Invalid request", details: error.issues });
            return;
        }
        res.status(400).json({ message: error.message });
    }
});
router.post("/login", async (req, res) => {
    try {
        const input = loginSchema.parse(req.body);
        const { token, user } = await (0, authService_1.loginUser)(input.email, input.password);
        res.json({ token, user });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ message: "Invalid request", details: error.issues });
            return;
        }
        res.status(401).json({ message: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=authRoutes.js.map