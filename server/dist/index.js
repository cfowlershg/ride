"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const socket_io_1 = require("socket.io");
const env_1 = __importDefault(require("./config/env"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const eventRoutes_1 = __importDefault(require("./routes/eventRoutes"));
const migrations_1 = require("./db/migrations");
const jwt_1 = require("./utils/jwt");
const locationService_1 = require("./services/locationService");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});
app.use("/auth", authRoutes_1.default);
app.use("/admin", adminRoutes_1.default);
app.use("/events", eventRoutes_1.default);
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: { origin: env_1.default.socketCorsOrigin, methods: ["GET", "POST"] },
});
io.use((socket, next) => {
    const token = (socket.handshake.auth?.token ?? socket.handshake.headers.authorization ?? "");
    const bearer = token.startsWith("Bearer ") ? token.slice("Bearer ".length) : token;
    try {
        const payload = (0, jwt_1.verifyToken)(bearer);
        socket.user = payload;
        next();
    }
    catch (error) {
        next(new Error("Unauthorized"));
    }
});
io.on("connection", (socket) => {
    const user = socket.user;
    if (!user) {
        socket.disconnect(true);
        return;
    }
    socket.on("join:event", async (eventId) => {
        socket.join(`event:${eventId}`);
        const locations = await (0, locationService_1.getLatestLocationsForEvent)(eventId);
        socket.emit("location:seed", locations);
    });
    socket.on("location:update", async (payload) => {
        if (!payload?.eventId) {
            return;
        }
        await (0, locationService_1.recordLocationUpdate)({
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
    });
});
const bootstrap = async () => {
    await (0, migrations_1.runMigrations)();
    server.listen(env_1.default.port, () => {
        console.log(`API listening on port ${env_1.default.port}`);
    });
};
bootstrap().catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map