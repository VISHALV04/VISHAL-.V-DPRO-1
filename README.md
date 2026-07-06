# HomeAssist - Home Service Management System

A full-stack web application for managing home services with role-based authentication for Admin, Users, and Service Providers.

## Tech Stack

- **Frontend**: React.js with Vite
- **Backend**: Node.js with Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)

## Project Structure

```
HOMEASSIST/
├── homeassist/          # React frontend
├── backend/             # Node.js backend
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB Compass or MongoDB installed locally
- Git

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start MongoDB (make sure MongoDB is running on localhost:27017)

4. Start the backend server:
   ```bash
   npm run dev
   ```
   
   The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd homeassist
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   
   The frontend will run on `http://localhost:5173`

## Features

### Authentication System
- **User Registration**: Users can sign up as Admin, User, or Service Provider
- **User Login**: Secure login with JWT tokens
- **Role-based Access**: Different dashboards for different user roles

### User Roles

1. **Admin Dashboard**
   - Manage Users
   - Manage Service Providers
   - System Settings
   - Reports

2. **User Dashboard**
   - Book Services
   - View Bookings
   - Service History
   - Profile Settings

3. **Service Provider Dashboard**
   - View Service Requests
   - Manage Services
   - Schedule Management
   - Earnings Tracking

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

## Environment Variables

Create a `.env` file in the backend directory:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/homeassist
JWT_SECRET=your_jwt_secret_key_here
```

## Usage

1. Start both backend and frontend servers
2. Open `http://localhost:5173` in your browser
3. Register as a new user or login with existing credentials
4. Access role-specific dashboards based on your user type

## Next Steps

- Implement service booking functionality
- Add service provider management
- Create admin panel features
- Add payment integration
- Implement real-time notifications