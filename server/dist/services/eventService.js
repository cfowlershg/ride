"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.listEventParticipants = exports.promoteFromWaitlist = exports.joinEvent = exports.createEvent = exports.getEventById = exports.listEventsForLevel = exports.toEventDto = void 0;
const db_1 = __importStar(require("../config/db"));
const mapEvent = (row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    ride_date: row.ride_date,
    meetup_location: row.meetup_location,
    min_level: row.min_level,
    capacity: row.capacity,
    waitlist_limit: row.waitlist_limit,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
});
const toEventDto = (event) => ({
    id: event.id,
    title: event.title,
    description: event.description,
    rideDate: event.ride_date,
    meetupLocation: event.meetup_location,
    minLevel: event.min_level,
    capacity: event.capacity,
    waitlistLimit: event.waitlist_limit,
    createdBy: event.created_by,
    createdAt: event.created_at,
    updatedAt: event.updated_at,
});
exports.toEventDto = toEventDto;
const listEventsForLevel = async (level) => {
    const { rows } = await db_1.default.query(`SELECT * FROM events
     WHERE min_level <= $1
     ORDER BY ride_date ASC`, [level]);
    return rows.map(mapEvent);
};
exports.listEventsForLevel = listEventsForLevel;
const getEventById = async (eventId) => {
    const { rows } = await db_1.default.query(`SELECT * FROM events WHERE id = $1`, [eventId]);
    return rows[0] ? mapEvent(rows[0]) : null;
};
exports.getEventById = getEventById;
const createEvent = async (input, creatorId) => {
    const { rows } = await db_1.default.query(`INSERT INTO events (title, description, ride_date, meetup_location, min_level, capacity, waitlist_limit, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`, [
        input.title,
        input.description,
        input.rideDate,
        input.meetupLocation,
        input.minLevel,
        input.capacity,
        input.waitlistLimit ?? 0,
        creatorId,
    ]);
    return mapEvent(rows[0]);
};
exports.createEvent = createEvent;
const joinEvent = async (eventId, userId) => {
    return (0, db_1.withTransaction)(async (client) => {
        const eventResult = await client.query(`SELECT * FROM events WHERE id = $1 FOR UPDATE`, [eventId]);
        if (!eventResult.rows[0]) {
            throw new Error("Event not found");
        }
        const event = mapEvent(eventResult.rows[0]);
        const existing = await client.query(`SELECT status FROM event_registrations WHERE event_id = $1 AND user_id = $2 FOR UPDATE`, [eventId, userId]);
        if (existing.rows[0]?.status === "confirmed") {
            return { status: "confirmed" };
        }
        const confirmedCountResult = await client.query(`SELECT COUNT(*) FROM event_registrations WHERE event_id = $1 AND status = 'confirmed'`, [eventId]);
        const confirmedCount = Number(confirmedCountResult.rows[0].count);
        if (confirmedCount < event.capacity) {
            await client.query(`INSERT INTO event_registrations (event_id, user_id, status, waitlist_position)
         VALUES ($1, $2, 'confirmed', NULL)
         ON CONFLICT (event_id, user_id)
         DO UPDATE SET status = 'confirmed', waitlist_position = NULL, created_at = NOW()`, [eventId, userId]);
            return { status: "confirmed" };
        }
        const waitlistLimit = event.waitlist_limit;
        if (waitlistLimit === 0) {
            throw new Error("Event is full with no waitlist available");
        }
        const positionResult = await client.query(`SELECT COALESCE(MAX(waitlist_position), 0) + 1 AS next_position
       FROM event_registrations
       WHERE event_id = $1 AND status = 'waitlisted'`, [eventId]);
        const waitlistPosition = Number(positionResult.rows[0].next_position);
        if (waitlistLimit > 0 && waitlistPosition > waitlistLimit) {
            throw new Error("Waitlist is full");
        }
        await client.query(`INSERT INTO event_registrations (event_id, user_id, status, waitlist_position)
       VALUES ($1, $2, 'waitlisted', $3)
       ON CONFLICT (event_id, user_id)
       DO UPDATE SET status = 'waitlisted', waitlist_position = $3, created_at = NOW()`, [eventId, userId, waitlistPosition]);
        return { status: "waitlisted", waitlistPosition };
    });
};
exports.joinEvent = joinEvent;
const promoteFromWaitlist = async (eventId) => {
    await (0, db_1.withTransaction)(async (client) => {
        const capacityResult = await client.query(`SELECT capacity FROM events WHERE id = $1 FOR UPDATE`, [eventId]);
        if (!capacityResult.rows[0]) {
            return;
        }
        const capacity = Number(capacityResult.rows[0].capacity);
        const confirmedCountResult = await client.query(`SELECT COUNT(*) FROM event_registrations WHERE event_id = $1 AND status = 'confirmed'`, [eventId]);
        const confirmedCount = Number(confirmedCountResult.rows[0].count);
        if (confirmedCount >= capacity) {
            return;
        }
        const nextWaitlisted = await client.query(`SELECT user_id FROM event_registrations
       WHERE event_id = $1 AND status = 'waitlisted'
       ORDER BY waitlist_position ASC
       LIMIT 1 FOR UPDATE`, [eventId]);
        if (!nextWaitlisted.rows[0]) {
            return;
        }
        await client.query(`UPDATE event_registrations
       SET status = 'confirmed', waitlist_position = NULL, created_at = NOW()
       WHERE event_id = $1 AND user_id = $2`, [eventId, nextWaitlisted.rows[0].user_id]);
        await client.query(`WITH reordered AS (
         SELECT user_id, ROW_NUMBER() OVER (ORDER BY waitlist_position) AS new_position
         FROM event_registrations
         WHERE event_id = $1 AND status = 'waitlisted'
       )
       UPDATE event_registrations er
       SET waitlist_position = reordered.new_position
       FROM reordered
       WHERE er.event_id = $1 AND er.user_id = reordered.user_id`, [eventId]);
    });
};
exports.promoteFromWaitlist = promoteFromWaitlist;
const listEventParticipants = async (eventId) => {
    const confirmedResult = await db_1.default.query(`SELECT user_id FROM event_registrations WHERE event_id = $1 AND status = 'confirmed'`, [eventId]);
    const waitlistedResult = await db_1.default.query(`SELECT user_id, waitlist_position FROM event_registrations
     WHERE event_id = $1 AND status = 'waitlisted'
     ORDER BY waitlist_position ASC`, [eventId]);
    return {
        confirmed: confirmedResult.rows.map((row) => row.user_id),
        waitlisted: waitlistedResult.rows.map((row) => ({
            userId: row.user_id,
            position: Number(row.waitlist_position),
        })),
    };
};
exports.listEventParticipants = listEventParticipants;
//# sourceMappingURL=eventService.js.map