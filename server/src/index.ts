import http from "http";
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import env from "./config/env";
import authRoutes from "./routes/authRoutes";
import adminRoutes from "./routes/adminRoutes";
import eventRoutes from "./routes/eventRoutes";
import { runMigrations } from "./db/migrations";
import { verifyToken } from "./utils/jwt";
import { recordLocationUpdate, getLatestLocationsForEvent } from "./services/locationService";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/events", eventRoutes);

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: env.socketCorsOrigin, methods: ["GET", "POST"] },
});

type SocketUser = { userId: string; role: string; level: number };

declare module "socket.io" {
  interface Socket {
    user?: SocketUser;
  }
}

io.use((socket, next) => {
  const token = (socket.handshake.auth?.token ?? socket.handshake.headers.authorization ?? "") as string;
  const bearer = token.startsWith("Bearer ") ? token.slice("Bearer ".length) : token;

  try {
    const payload = verifyToken(bearer);
    socket.user = payload;
    next();
  } catch (error) {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const user = socket.user;
  if (!user) {
    socket.disconnect(true);
    return;
  }

  socket.on("join:event", async (eventId: string) => {
    socket.join(`event:${eventId}`);
    const locations = await getLatestLocationsForEvent(eventId);
    socket.emit("location:seed", locations);
  });

  socket.on(
    "location:update",
    async (payload: { eventId: string; latitude: number; longitude: number; heading?: number; speed?: number }) => {
      if (!payload?.eventId) {
        return;
      }

      await recordLocationUpdate({
        eventId: payload.eventId,
        userId: user.userId,
        latitude: payload.latitude,
        longitude: payload.longitude,
        heading: payload.heading ?? null,
        speed: payload.speed ?? null,
      });

      io.to(`event:${payload.eventId}`).emit("location:update", {
        userId: user.userId,
        latitude: payload.latitude,
        longitude: payload.longitude,
        heading: payload.heading ?? null,
        speed: payload.speed ?? null,
        recordedAt: new Date().toISOString(),
      });
    }
  );
});

const bootstrap = async () => {
  await runMigrations();

  server.listen(env.port, () => {
    console.log(`API listening on port ${env.port}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
