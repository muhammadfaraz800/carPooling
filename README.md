# UniRide 🚗

UniRide is a modern, mobile-first carpooling platform designed exclusively for university students. Built to make commuting safer, cheaper, and more efficient, it connects student drivers with passengers traveling along similar routes using smart geospatial matching.

### ✨ Key Features
- **University-Exclusive Access:** Secure authentication restricted to specific university domains (e.g., `@isbstudent.comsats.edu.pk`).
- **Smart Route Matching:** Geolocation-based ride searching that matches passengers with drivers looking for similar routes.
- **Real-Time Location & Safety:** Live location streaming via Socket.IO, and a dedicated SOS emergency broadcast system.
- **Transparent Cost Engine:** Fair price calculation based on admin-configurable fuel prices and distance traveled.
- **Interactive Maps:** Ride creation and tracking powered by Leaflet and native MongoDB `2dsphere` geospatial queries.

### 🛠️ Tech Stack
- **Frontend:** Next.js 14+ (React 19), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- **Backend:** Next.js App Router API, Node.js, Socket.IO
- **Database:** MongoDB (with Mongoose schemas & GeoJSON indexing)
- **Maps:** Leaflet & React-Leaflet

### 🚀 Getting Started

1. Clone the repository
2. Run `npm install` to install dependencies
3. Set up your `.env` file with MongoDB URI and other variables
4. Run `npm run dev` to start the development server
