# 🏸 Sportify Club - Server Side

This is the backend server for the **Sportify Club** — a full-stack web application for managing court bookings, payments, announcements, and more for a sports club. This server is built using **Node.js**, **Express.js**, **MongoDB**, and **Stripe** for payment integration.

---

## 🚀 Features

- ✅ JWT-based Authentication and Role Management (User, Member, Admin)
- ✅ Court CRUD with pagination
- ✅ Court Booking with time slots and payment
- ✅ Stripe Payment Integration
- ✅ Booking Approval System (Admin)
- ✅ Announcement System (Admin)
- ✅ Coupon Management (Admin)
- ✅ Secure RESTful API structure

---

## ⚙️ Tech Stack

- **Backend Framework**: Node.js, Express.js
- **Database**: MongoDB (using native driver or Mongoose)
- **Authentication**: Firebase Auth or JWT
- **Payments**: Stripe Integration
- **Environment**: Vercel / Render Deployment

---

## 📁 Folder Structure

server/
│
├── routes/
│ ├── auth.routes.js
│ ├── user.routes.js
│ ├── court.routes.js
│ ├── booking.routes.js
│ ├── payment.routes.js
│ └── announcement.routes.js
│
├── controllers/
├── middlewares/
├── utils/
├── .env
├── server.js
└── package.json

yaml
Copy
Edit

---

## 📦 Installation & Run Locally

1. **Clone the Repository**

```bash
git clone https://github.com/Programming-Hero-Web-Course4/b11a12-server-side-dhanubor
cd sportify-club-server
Install Dependencies


npm install
Set Environment Variables

Create a .env file in the root directory and add:


PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
STRIPE_SECRET_KEY=your_stripe_secret_key
Run the Server


npm run dev
Server will run on http://localhost:5000.

🔐 API Overview
Auth
Method	Route	Description
POST	/api/auth/token	Generate JWT Token
GET	/api/users/role/:email	Get user role

Courts
Method	Route	Description
GET	/api/courts	Get paginated court list
POST	/api/courts	Add new court (Admin)
PATCH	/api/courts/:id	Update court info (Admin)
DELETE	/api/courts/:id	Delete court (Admin)

Bookings
Method	Route	Description
POST	/api/bookings	Create new booking
GET	/api/bookings/user/:email	Get user's bookings
GET	/api/bookings/admin/pending	Get all pending bookings
PATCH	/api/bookings/:id/approve	Approve booking (Admin)
DELETE	/api/bookings/:id	Cancel or Reject booking

Payments
Method	Route	Description
POST	/api/create-payment-intent	Stripe intent creation
POST	/api/payments	Save payment after Stripe
GET	/api/payment?email=	Get user’s paid bookings

Announcements
Method	Route	Description
GET	/api/announcements	Get all announcements
POST	/api/announcements	Add new announcement
PATCH	/api/announcements/:id	Update announcement
DELETE	/api/announcements/:id	Delete announcement

🔒 Security
All POST, PATCH, DELETE routes require JWT token verification.

Admin-only routes are protected by role-check middleware.

📤 Deployment (Vercel / Render)
You can deploy this backend on Vercel (with serverless functions) or Render.com.

Don’t forget to set the .env variables in the deployment dashboard.

🤝 Contributing
Feel free to fork and contribute. Pull requests are welcome!

🧑‍💻 Author
Dhanu Bor Mondal