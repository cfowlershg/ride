type SocketUser = {
    userId: string;
    role: string;
    level: number;
};
declare module "socket.io" {
    interface Socket {
        user?: SocketUser;
    }
}
export {};
//# sourceMappingURL=index.d.ts.map