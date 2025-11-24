# Ride Coordination Platform

Full-stack mobile experience for coordinating motorcycle rides with level-based access, capacity-controlled events with waitlists, and live rider location sharing.

## Features
- **Authentication**: Email/password login with JWT tokens persisted on-device.
- **Role & Level Management**: Admins can adjust rider levels and roles from the mobile admin screen.
- **Ride Events**: Riders only see events matching their level. Events enforce capacity and optional waitlist limits.
- **Waitlist Promotion**: Server promotes riders from the waitlist when seats open.
- **Live Tracking**: Riders can share GPS updates during rides via Socket.IO.

## Prerequisites
- Node.js 20+
- npm 10+
- PostgreSQL 14+
- Expo CLI (`npm install -g expo`)

## Environment Setup

### Backend (`server`)
1. Copy the example environment file:
   ```powershell
   cd server
   copy .env.example .env
   ```
2. Update `DATABASE_URL` and `JWT_SECRET` in `.env`.

### Mobile App (`client`)
1. Copy the example environment file:
   ```powershell
   cd client
   copy .env.example .env
   ```
2. Set `EXPO_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_SOCKET_URL` to your backend URL.

## Install Dependencies
```powershell
cd server
npm install
cd ../client
npm install
```

## Running the Stack

### Backend API
```powershell
cd server
npm run dev
```
The server runs on `http://localhost:4000`. Database schema migrations execute automatically on startup.

### Mobile App
```powershell
cd client
npm run start
```
Scan the QR code with Expo Go or launch an emulator. To request live location access, ensure location services are enabled on the device/emulator.

## Testing the Flow
1. Register an account from the mobile app.
2. Promote yourself to admin (via direct database update) to explore admin features or create an initial admin directly in the database.
3. Create ride events with capacity and waitlist limits.
4. Join a ride and observe waitlist/confirmation messaging.
5. Use multiple devices or emulators to see live location updates over Socket.IO.

## Project Structure
- `client/`: Expo React Native application (TypeScript).
- `server/`: Node.js/Express API (TypeScript) using PostgreSQL.
- `.github/copilot-instructions.md`: Workflow checklist managed by Copilot.

## Next Steps
- Harden authentication (password reset, email verification).
- Add push notifications for waitlist promotions.
- Surface richer user info in admin tooling.
