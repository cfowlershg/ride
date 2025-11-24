import { Pool, PoolClient } from "pg";
declare const pool: Pool;
export declare const withTransaction: <T>(fn: (client: PoolClient) => Promise<T>) => Promise<T>;
export default pool;
//# sourceMappingURL=db.d.ts.map