import { PoolClient } from "pg";
import pool, { withTransaction } from "../config/db";
import { hashPassword, comparePassword } from "../utils/password";
import { signToken } from "../utils/jwt";

export type UserRecord = {
  id: string;
  email: string;
  display_name: string;
  role: string;
  level: number;
  password_hash: string;
};

export type PublicUser = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  level: number;
};

type CreateUserInput = {
  email: string;
  password: string;
  displayName: string;
  role?: string | undefined;
  level?: number | undefined;
};

type LoginResult = {
  token: string;
  user: PublicUser;
};

const mapUser = (row: any): UserRecord => ({
  id: row.id,
  email: row.email,
  display_name: row.display_name,
  role: row.role,
  level: row.level,
  password_hash: row.password_hash,
});

export const toPublicUser = (user: UserRecord): PublicUser => ({
  id: user.id,
  email: user.email,
  displayName: user.display_name,
  role: user.role,
  level: user.level,
});

export const findUserByEmail = async (email: string): Promise<UserRecord | null> => {
  const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return rows[0] ? mapUser(rows[0]) : null;
};

export const findUserById = async (id: string): Promise<UserRecord | null> => {
  const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return rows[0] ? mapUser(rows[0]) : null;
};

export const createUser = async (input: CreateUserInput): Promise<UserRecord> => {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new Error("Email already registered");
  }

  const passwordHash = await hashPassword(input.password);
  const { rows } = await pool.query(
    `INSERT INTO users (email, password_hash, display_name, role, level)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      input.email,
      passwordHash,
      input.displayName,
      input.role ?? "rider",
      input.level ?? 1,
    ]
  );

  return mapUser(rows[0]);
};

export const loginUser = async (email: string, password: string): Promise<LoginResult> => {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new Error("Invalid credentials");
  }

  const matches = await comparePassword(password, user.password_hash);
  if (!matches) {
    throw new Error("Invalid credentials");
  }

  const token = signToken({ userId: user.id, role: user.role, level: user.level });
  return { token, user: toPublicUser(user) };
};

export const updateUserLevel = async (
  userId: string,
  level: number,
  role?: string
): Promise<PublicUser> => {
  return withTransaction(async (client: PoolClient) => {
    const { rows } = await client.query(
      `UPDATE users SET level = $2, role = COALESCE($3, role), updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [userId, level, role ?? null]
    );

    if (!rows[0]) {
      throw new Error("User not found");
    }

    const mapped = mapUser(rows[0]);
    return toPublicUser(mapped);
  });
};
