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
export declare const toPublicUser: (user: UserRecord) => PublicUser;
export declare const findUserByEmail: (email: string) => Promise<UserRecord | null>;
export declare const findUserById: (id: string) => Promise<UserRecord | null>;
export declare const createUser: (input: CreateUserInput) => Promise<UserRecord>;
export declare const loginUser: (email: string, password: string) => Promise<LoginResult>;
export declare const updateUserLevel: (userId: string, level: number, role?: string) => Promise<PublicUser>;
export {};
//# sourceMappingURL=authService.d.ts.map