# DineSpot — Modern Bistro Ordering Web Application

> **"Good food, great company, zero hassle."**

DineSpot is a full-stack MERN restaurant ordering application featuring an olive-green and warm cream modern bistro design, interactive menu filtering and dish customizations, persistent cart state, Cash on Delivery checkout, JWT + bcrypt customer authentication, and a protected customer dashboard.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router, Axios, Lucide Icons, Custom CSS
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database:** MongoDB Atlas (database: `food`, collections: `menu_data`, `users`, `orders`)

---

## Project Structure

```text
Restaurant App 2/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   ├── db.js
│   │   └── seedMenu.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── menuController.js
│   │   └── orderController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Menu.js
│   │   ├── Order.js
│   │   └── User.js
│   └── routes/
│       ├── authRoutes.js
│       ├── menuRoutes.js
│       └── orderRoutes.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   └── images/
    │       ├── dish-fallback.svg
    │       └── hero-bistro.jpg
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        ├── context/
        ├── pages/
        ├── services/
        └── styles/
```

---

## Setup Instructions

### 1. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:

```bash
cd backend
cp .env.example .env
```

Update `backend/.env` with your MongoDB Atlas connection string (targeting database `food`) and a strong random `JWT_SECRET`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/food?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

Optionally create `frontend/.env` from `frontend/.env.example` (defaults to `http://localhost:5000/api` if omitted):

```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies (Already Installed in Initial Setup)

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Seed Menu Data (Once Atlas `MONGO_URI` Is Configured)

```bash
cd backend
npm run seed
```

This populates the `menu_data` collection inside the `food` database with initial Starters, Main Course, Snacks, and Desserts.

### 4. Run Locally

Open two terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm run dev
```

```bash
# Terminal 2 — Frontend Dev Server (http://localhost:5173)
cd frontend
npm run dev
```

---

## API Overview

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & database connection status |
| `GET` | `/api/menu` | Public | List available menu items (`?category=`, `?dietary=`, `?search=`) |
| `GET` | `/api/menu/featured` | Public | Fetch featured dishes |
| `GET` | `/api/menu/:id` | Public | Fetch single menu item |
| `POST` | `/api/auth/register` | Public | Register customer account (bcrypt + JWT) |
| `POST` | `/api/auth/login` | Public | Authenticate customer and issue JWT |
| `GET` | `/api/auth/profile` | Protected | Get logged-in customer profile |
| `PUT` | `/api/auth/profile` | Protected | Update customer name, phone, or delivery address |
| `POST` | `/api/orders` | Protected | Place Cash on Delivery order (server-computed totals) |
| `GET` | `/api/orders/my-orders` | Protected | List orders belonging to the authenticated customer |
| `GET` | `/api/orders/:id` | Protected | Fetch single order (owner-verified) |
