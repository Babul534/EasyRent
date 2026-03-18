# 🚗 EasyRent – Vehicle Rental System

A full-stack vehicle rental web application built with Node.js, Express, MongoDB, and Vanilla JavaScript.

---

## 📁 Project Structure

```
EasyRent/
├── server.js                   ← App entry point
├── package.json
├── .env.example                ← Copy to .env before running
├── config/
│   └── db.js                   ← MongoDB connection
├── models/
│   ├── User.js
│   ├── Vehicle.js
│   └── Booking.js
├── controllers/
│   ├── authController.js
│   ├── vehicleController.js
│   └── bookingController.js
├── middleware/
│   ├── authMiddleware.js       ← JWT verify + role check
│   └── uploadMiddleware.js     ← Multer image upload
├── routes/
│   ├── authRoutes.js
│   ├── vehicleRoutes.js
│   └── bookingRoutes.js
|
|──photos/                      ← photos of all pages
|   |──img1.png          
|   |──img2.png
|   |──img3.png
|   |──img4.png
|
└── public/
    ├── index.html              ← Home page
    ├── signup.html
    ├── signin.html
    ├── user.html               ← User dashboard
    ├── owner.html              ← Owner dashboard
    ├── css/style.css
    ├── js/script.js
    └── uploads/                ← Vehicle images saved here
```

---

## 🚀 How to Run
### Step 1 – Install dependencies
```bash
cd EasyRent
npm install
```

### Step 2 – Set up environment variables
```bash
# Windows
copy .env.example .env

# Mac / Linux
cp .env.example .env
```

Open `.env` and set your values:
```
PORT=3000
MONGO_URI=mongodb://localhost:27017/easyrent
JWT_SECRET=any_long_random_string_here
```

If using MongoDB Atlas, replace MONGO_URI with your Atlas connection string.

### Step 3 – Start the server
```bash
# Normal start
node server.js

# OR with auto-restart on file changes (recommended during development)
npm run dev
```

### Step 4 – Open the app
Visit: **http://localhost:3000/index.html**

---

## 📸 Screenshots

### Home Page
![Home](photos/img1.png)

### Login Page
![Login](photos/img2.png)

### Dashboard - owner section
![Dashboard](photos/img3.png)

### Dashboard - user section
![Dashboard](photos/img4.png)


## ✅ Features

### Authentication
- Sign Up with name, email, password, and role (user / owner)
- Sign In with email and password
- JWT tokens stored in localStorage
- Protected routes with middleware

### Vehicle Management (Owner)
- Add vehicles with image upload (or URL)
- Edit vehicle details
- Delete vehicles
- Toggle availability on/off

### Booking System
- Browse available vehicles
- Search by name/brand, filter by type and price
- Book vehicles with start/end date selection
- Live price preview (pricePerDay × days)
- View booking history with status
- Cancel pending/confirmed bookings

### Rating System
- Users rate vehicles (1–5 stars) after completing a booking
- Vehicle average rating updates automatically

### Dashboards
- **User Dashboard** – Browse, book, view history, cancel, rate
- **Owner Dashboard** – Manage listings, view bookings, confirm/reject/complete, see earnings

---

## 🔌 API Endpoints

| Method | Endpoint                        | Access        |
|--------|---------------------------------|---------------|
| POST   | /api/auth/signup                | Public        |
| POST   | /api/auth/login                 | Public        |
| GET    | /api/auth/me                    | Private       |
| GET    | /api/vehicles                   | Public        |
| POST   | /api/vehicles                   | Owner only    |
| PUT    | /api/vehicles/:id               | Owner only    |
| DELETE | /api/vehicles/:id               | Owner only    |
| GET    | /api/vehicles/owner/my-vehicles | Owner only    |
| POST   | /api/vehicles/:id/review        | User (completed booking) |
| POST   | /api/bookings                   | User          |
| GET    | /api/bookings/user              | User          |
| GET    | /api/bookings/owner             | Owner         |
| PUT    | /api/bookings/:id/status        | Owner         |
| DELETE | /api/bookings/:id               | User          |

---

## 🧪 Testing the App

1. **Sign up as Owner** → Add 2–3 vehicles
2. **Sign up as User** (different email) → Browse → Book a vehicle
3. **Sign in as Owner** → Bookings tab → Confirm the booking → Mark as Completed
4. **Sign in as User** → My Bookings → Rate the completed booking

---

## 🔧 Tech Stack

| Layer     | Technology           |
|-----------|----------------------|
| Backend   | Node.js + Express.js |
| Database  | MongoDB + Mongoose   |
| Auth      | JWT + bcryptjs       |
| Upload    | Multer               |
| Frontend  | HTML + CSS + Vanilla JS |
| Fonts     | Google Fonts (Outfit) |

---



*Built as a student project to demonstrate full-stack development skills.*
