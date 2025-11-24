"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLatestLocationsForEvent = exports.recordLocationUpdate = void 0;
const db_1 = __importDefault(require("../config/db"));
const recordLocationUpdate = async (input) => {
    await db_1.default.query(`INSERT INTO location_updates (event_id, user_id, latitude, longitude, heading, speed)
     VALUES ($1, $2, $3, $4, $5, $6)`, [input.eventId, input.userId, input.latitude, input.longitude, input.heading ?? null, input.speed ?? null]);
};
exports.recordLocationUpdate = recordLocationUpdate;
const getLatestLocationsForEvent = async (eventId) => {
    const { rows } = await db_1.default.query(`SELECT DISTINCT ON (user_id) user_id, latitude, longitude, heading, speed, recorded_at
     FROM location_updates
     WHERE event_id = $1
     ORDER BY user_id, recorded_at DESC`, [eventId]);
    return rows.map((row) => ({
        userId: row.user_id,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        heading: row.heading !== null ? Number(row.heading) : null,
        speed: row.speed !== null ? Number(row.speed) : null,
        recordedAt: row.recorded_at,
    }));
};
exports.getLatestLocationsForEvent = getLatestLocationsForEvent;
//# sourceMappingURL=locationService.js.map