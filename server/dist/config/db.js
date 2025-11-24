"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.withTransaction = void 0;
const pg_1 = require("pg");
const env_1 = __importDefault(require("./env"));
const pool = new pg_1.Pool({ connectionString: env_1.default.databaseUrl });
const withTransaction = async (fn) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await fn(client);
        await client.query("COMMIT");
        return result;
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
exports.withTransaction = withTransaction;
exports.default = pool;
//# sourceMappingURL=db.js.map