import { Router } from "express";
import { z } from "zod";
import { authenticate, requireRole, AuthenticatedRequest } from "../middleware/auth";
import {
  createEvent,
  getEventById,
  joinEvent,
  listEventParticipants,
  listEventsForLevel,
  promoteFromWaitlist,
  toEventDto,
} from "../services/eventService";
import { getLatestLocationsForEvent } from "../services/locationService";

const router = Router();

const createEventSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  rideDate: z.string(),
  meetupLocation: z.string().min(3),
  minLevel: z.number().int().min(1),
  capacity: z.number().int().min(1),
  waitlistLimit: z.number().int().min(0).optional(),
});

router.use(authenticate);

router.get("/", async (req: AuthenticatedRequest, res) => {
  try {
    const level = req.user?.level ?? 1;
    const events = await listEventsForLevel(level);
    res.json({ events: events.map(toEventDto) });
  } catch (error) {
    res.status(500).json({ message: "Failed to load events" });
  }
});

router.get("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const eventId = String(req.params.id);
    const event = await getEventById(eventId);
    if (!event) {
      res.status(404).json({ message: "Event not found" });
      return;
    }

    const participants = await listEventParticipants(event.id);
    res.json({ event: toEventDto(event), participants });
  } catch (error) {
    res.status(500).json({ message: "Failed to load event" });
  }
});

router.post("/:id/join", async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const eventId = String(req.params.id);
    const result = await joinEvent(eventId, req.user.userId);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
});

router.post("/:id/promote", requireRole(["admin"]), async (req, res) => {
  try {
    const eventId = String(req.params.id);
    await promoteFromWaitlist(eventId);
    res.json({ message: "Promotion processed" });
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
});

router.post("/", requireRole(["admin"]), async (req: AuthenticatedRequest, res) => {
  try {
    const payload = createEventSchema.parse(req.body);
    const event = await createEvent(payload, req.user!.userId);
    res.status(201).json({ event: toEventDto(event) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: "Invalid request", details: error.issues });
      return;
    }

    res.status(400).json({ message: (error as Error).message });
  }
});

router.get("/:id/locations", async (req, res) => {
  try {
    const eventId = String(req.params.id);
    const locations = await getLatestLocationsForEvent(eventId);
    res.json({ locations });
  } catch (error) {
    res.status(500).json({ message: "Failed to load locations" });
  }
});

export default router;
