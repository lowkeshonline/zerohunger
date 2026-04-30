# 🥗 ZeroHunger

ZeroHunger is a community-driven food sharing platform designed to reduce food waste by connecting people with excess food (Donors) to those who need it (Receivers). 

## 🌟 Key Features

- **🔐 Robust Authentication**: Dual-layer security with JWT-based sessions and Google OAuth integration.
- **📍 Location-Based Feed**: Users can filter and view food posts specific to their city.
- **🎭 Role-Based Access**: Specialized dashboards for Donors (to manage posts and claims) and Receivers (to browse and track claims).
- **🛡️ Security First**: Implemented Express rate-limiting, Zod schema validation, and secure password hashing.
- **🔔 Real-time Feedback**: Beautiful toast notifications using `sonner` for all major user actions.
- **📱 Modern UI**: Fully responsive design built with React, Tailwind CSS, and Lucide icons.

---

## 🚀 Tech Stack

### Frontend
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router DOM
- **UI Components**: Radix UI / Shadcn
- **Notifications**: Sonner

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Validation**: Zod
- **Authentication**: JWT & Google Auth Library
- **Security**: Express Rate Limit & Bcrypt

---

## 📁 Project Structure

```text
zerohunger/
├── backend/          # Express API, MongoDB models, Auth logic
└── frontend/         # React application, Zustand stores, Tailwind styles
```

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- pnpm (recommended) or npm
- MongoDB Atlas account or local MongoDB instance
- Google Cloud Console account (for OAuth)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Create a `.env` file and add the following:
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   GOOGLE_CLIENT_ID=your_google_client_id
   FRONTEND_URL=http://localhost:5173
   ```
4. Start the development server:
   ```bash
   pnpm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Create a `.env` file and add the following:
   ```env
   VITE_API_URL=http://localhost:3000/api
   VITE_GOOGLE_CLIENT_ID=your_google_client_id
   ```
4. Start the development server:
   ```bash
   pnpm run dev
   ```

---

## 🧭 System Workflow

1. **Sign Up**: Users choose a role (Donor or Receiver) during account creation.
2. **Post Creation**: Donors create food posts which are automatically tagged with their city.
3. **Discovery**: Receivers select their city to view a tailored feed of available food.
4. **Claiming**: Receivers request to claim a post.
5. **Approval**: Donors review claim requests and approve or reject them.
6. **Completion**: Once approved, contact details are shared, and the donor marks the post as completed after pickup.

---

## ⚖️ License
Distributed under the MIT License.
