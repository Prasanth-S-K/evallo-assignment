HRMS – Human Resource Management System
A full-stack HRMS application used for managing organisations, employees, teams, and activity logs. Built with React, Node.js, Express, Sequelize, and MySQL.

====================================================
FEATURES
====================================================

Organisation Management:

- Multi-tenant structure
- Register organisations with admin accounts

Employee Management:

- Full CRUD operations
- Search & filtering

Team Management:

- Create teams
- Add/remove employees from teams (Many-to-Many)

Authentication:

- JWT-based secure login
- Role-based access

Audit Logging:

- Tracks all user activity
- Filter logs by date, user, category

UI:

- Modern, responsive React frontend (Vite)

====================================================
TECH STACK
====================================================

Frontend: React, Vite, React Router  
Backend: Node.js, Express.js, Sequelize ORM  
Database: MySQL  
Authentication: JWT, bcrypt

====================================================
QUICK START
====================================================

1. Clone the Repository

---

git clone https://github.com/Prasanth-S-K/evallo-assignment.git
cd hrms

2. Backend Setup

---

cd backend
npm install

Create environment file:
cp .env.example .env

Edit .env:
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_password
DB_NAME=hrms_db
JWT_SECRET=your_jwt_secret

Run migrations and seed:
npm run db:setup

Start backend server:
npm run dev

3. Frontend Setup

---

cd frontend
npm install
npm run dev

4. Access the Application

---

Frontend: http://localhost:5173
Backend API: http://localhost:5000

====================================================
DEFAULT LOGIN CREDENTIALS
====================================================

Email: admin@evallo.com  
Password: admin123

====================================================
ENVIRONMENT VARIABLES
====================================================

Backend (.env):
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_password
DB_NAME=hrms_db
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development

Frontend (.env):
VITE_API_BASE_URL=http://localhost:5000/api

====================================================
AVAILABLE SCRIPTS
====================================================

Backend:
npm run dev # Development server
npm start # Production server
npm run db:setup # Create DB, run migrations, seed data
npm run db:reset # Drop + recreate + migrate + seed

Frontend:
npm run dev
npm run build

====================================================
API ENDPOINTS (SUMMARY)
====================================================

AUTH
POST /api/auth/register
POST /api/auth/login

EMPLOYEES
GET /api/employees
POST /api/employees
PUT /api/employees/:id
DELETE /api/employees/:id

TEAMS
GET /api/teams
POST /api/teams
PUT /api/teams/:id
DELETE /api/teams/:id
POST /api/teams/:id/assign
DELETE /api/teams/:id/unassign

LOGS
GET /api/logs
GET /api/logs/stats

====================================================
PROJECT STRUCTURE
====================================================

hrms/
├── backend/
│ ├── src/
│ │ ├── config/
│ │ ├── middlewares/
│ │ ├── models/
│ │ ├── routes/
│ │ ├── utils/
│ │ ├── db.js
│ │ └── index.js
│ ├── config/
│ │ └── config.json
│ ├── database/
│ │ └── init.sql
│ ├── models/
│ │ └── index.js
│ ├── seeders/
│ │ └── seedData.js
│ ├── .env
│ ├── .env.example
│ ├── .gitignore
│ ├── package.json
│ └── package-lock.json
│
├── frontend/
│ ├── src/
│ │ ├── assets/
│ │ ├── components/
│ │ ├── pages/
│ │ ├── services/
│ │ ├── App.jsx
│ │ ├── App.css
│ │ ├── main.jsx
│ │ └── index.css
│ ├── .gitignore
│ ├── package.json
│ ├── package-lock.json
│ └── README.md
│
└── README.md

====================================================
DEVELOPMENT
====================================================

Backend development:
cd backend
npm run dev

Frontend development:
cd frontend
npm run dev

====================================================
DATABASE MANAGEMENT
====================================================

Create a migration:
npx sequelize-cli migration:generate --name migration-name

Create a seeder:
npx sequelize-cli seed:generate --name seeder-name
