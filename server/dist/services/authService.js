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
exports.updateUserLevel = exports.loginUser = exports.createUser = exports.findUserById = exports.findUserByEmail = exports.toPublicUser = void 0;
const db_1 = __importStar(require("../config/db"));
const password_1 = require("../utils/password");
const jwt_1 = require("../utils/jwt");
const mapUser = (row) => ({
    id: row.id,
    email: row.email,
    display_name: row.display_name,
    role: row.role,
    level: row.level,
    password_hash: row.password_hash,
});
const toPublicUser = (user) => ({
    id: user.id,
    email: user.email,
    displayName: user.display_name,
    role: user.role,
    level: user.level,
});
exports.toPublicUser = toPublicUser;
const findUserByEmail = async (email) => {
    const { rows } = await db_1.default.query("SELECT * FROM users WHERE email = $1", [email]);
    return rows[0] ? mapUser(rows[0]) : null;
};
exports.findUserByEmail = findUserByEmail;
const findUserById = async (id) => {
    const { rows } = await db_1.default.query("SELECT * FROM users WHERE id = $1", [id]);
    return rows[0] ? mapUser(rows[0]) : null;
};
exports.findUserById = findUserById;
const createUser = async (input) => {
    const existing = await (0, exports.findUserByEmail)(input.email);
    if (existing) {
        throw new Error("Email already registered");
    }
    const passwordHash = await (0, password_1.hashPassword)(input.password);
    const { rows } = await db_1.default.query(`INSERT INTO users (email, password_hash, display_name, role, level)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`, [
        input.email,
        passwordHash,
        input.displayName,
        input.role ?? "rider",
        input.level ?? 1,
    ]);
    return mapUser(rows[0]);
};
exports.createUser = createUser;
const loginUser = async (email, password) => {
    const user = await (0, exports.findUserByEmail)(email);
    if (!user) {
        throw new Error("Invalid credentials");
    }
    const matches = await (0, password_1.comparePassword)(password, user.password_hash);
    if (!matches) {
        throw new Error("Invalid credentials");
    }
    const token = (0, jwt_1.signToken)({ userId: user.id, role: user.role, level: user.level });
    return { token, user: (0, exports.toPublicUser)(user) };
};
exports.loginUser = loginUser;
const updateUserLevel = async (userId, level, role) => {
    return (0, db_1.withTransaction)(async (client) => {
        const { rows } = await client.query(`UPDATE users SET level = $2, role = COALESCE($3, role), updated_at = NOW()
       WHERE id = $1 RETURNING *`, [userId, level, role ?? null]);
        if (!rows[0]) {
            throw new Error("User not found");
        }
        const mapped = mapUser(rows[0]);
        return (0, exports.toPublicUser)(mapped);
    });
};
exports.updateUserLevel = updateUserLevel;
//# sourceMappingURL=authService.js.map