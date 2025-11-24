"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const auth_1 = require("../middleware/auth");
const eventService_1 = require("../services/eventService");
const locationService_1 = require("../services/locationService");
const router = (0, express_1.Router)();
const createEventSchema = zod_1.z.object({
    title: zod_1.z.string().min(3),
    description: zod_1.z.string().min(10),
    rideDate: zod_1.z.string(),
    meetupLocation: zod_1.z.string().min(3),
    minLevel: zod_1.z.number().int().min(1),
    capacity: zod_1.z.number().int().min(1),
    waitlistLimit: zod_1.z.number().int().min(0).optional(),
});
router.use(auth_1.authenticate);
router.get("/", async (req, res) => {
    try {
        const level = req.user?.level ?? 1;
        const events = await (0, eventService_1.listEventsForLevel)(level);
        res.json({ events: events.map(eventService_1.toEventDto) });
    }
    catch (error) {
        res.status(500).json({ message: "Failed to load events" });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const eventId = String(req.params.id);
        const event = await (0, eventService_1.getEventById)(eventId);
        if (!event) {
            res.status(404).json({ message: "Event not found" });
            return;
        }
        const participants = await (0, eventService_1.listEventParticipants)(event.id);
        res.json({ event: (0, eventService_1.toEventDto)(event), participants });
    }
    catch (error) {
        res.status(500).json({ message: "Failed to load event" });
    }
});
router.post("/:id/join", async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }
        const eventId = String(req.params.id);
        const result = await (0, eventService_1.joinEvent)(eventId, req.user.userId);
        res.json(result);
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
router.post("/:id/promote", (0, auth_1.requireRole)(["admin"]), async (req, res) => {
    try {
        const eventId = String(req.params.id);
        await (0, eventService_1.promoteFromWaitlist)(eventId);
        res.json({ message: "Promotion processed" });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
router.post("/", (0, auth_1.requireRole)(["admin"]), async (req, res) => {
    try {
        const payload = createEventSchema.parse(req.body);
        const event = await (0, eventService_1.createEvent)(payload, req.user.userId);
        res.status(201).json({ event: (0, eventService_1.toEventDto)(event) });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ message: "Invalid request", details: error.issues });
            return;
        }
        res.status(400).json({ message: error.message });
    }
});
router.get("/:id/locations", async (req, res) => {
    try {
        const eventId = String(req.params.id);
        const locations = await (0, locationService_1.getLatestLocationsForEvent)(eventId);
        res.json({ locations });
    }
    catch (error) {
        res.status(500).json({ message: "Failed to load locations" });
    }
});
exports.default = router;
//# sourceMappingURL=eventRoutes.js.map