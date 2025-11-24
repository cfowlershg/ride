import pool from "../config/db";

export type LocationInput = {
  eventId: string;
  userId: string;
  latitude: number;
  longitude: number;
  heading?: number | null;
  speed?: number | null;
};

export type LocationRecord = {
  userId: string;
  latitude: number;
  longitude: number;
  heading: number | null;
  speed: number | null;
  recordedAt: string;
};

export const recordLocationUpdate = async (input: LocationInput): Promise<void> => {
  await pool.query(
    `INSERT INTO location_updates (event_id, user_id, latitude, longitude, heading, speed)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [input.eventId, input.userId, input.latitude, input.longitude, input.heading ?? null, input.speed ?? null]
  );
};

export const getLatestLocationsForEvent = async (eventId: string): Promise<LocationRecord[]> => {
  const { rows } = await pool.query(
    `SELECT DISTINCT ON (user_id) user_id, latitude, longitude, heading, speed, recorded_at
     FROM location_updates
     WHERE event_id = $1
     ORDER BY user_id, recorded_at DESC`,
    [eventId]
  );

  return rows.map((row) => ({
    userId: row.user_id as string,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    heading: row.heading !== null ? Number(row.heading) : null,
    speed: row.speed !== null ? Number(row.speed) : null,
    recordedAt: row.recorded_at,
  }));
};
