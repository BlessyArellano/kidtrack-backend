# KidTrack: An Elementary Student Attendance Monitoring System

KidTrack is a backend REST API for monitoring elementary student attendance.
Teachers manage class sections, enroll students (manually or by spreadsheet upload), and record daily attendance. Parents link their child by Student ID and view the child's attendance history. Parents are emailed automatically when their child is marked late, absent, or excused.

Course project for ITEC 116 - IT Elective 4 (Systems Integration and Architecture 2).

## Tech Stack

| Component | Technology |
|---|---|
| Backend framework | NestJS |
| ORM | TypeORM |
| Database | MySQL |
| Authentication | JWT with bcrypt password hashing |
| Email notifications | Nodemailer (Gmail) |
| API testing | Postman |
| Version control | Git and GitHub |

## How to Run Locally

**Prerequisites:** Node.js (LTS) and MySQL installed.

1. Create the database in MySQL:
   ```sql
   CREATE DATABASE kidtrack_db;
   ```
2. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/BlessyArellano/kidtrack-backend.git
   cd kidtrack-backend
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your own values
   (MySQL password, a long random `JWT_SECRET`, and a Gmail app password for emails).
4. Start the server:
   ```bash
   npm run start:dev
   ```
5. The API is available at `http://localhost:3000/api/v1`. The tables are created
   automatically on the first run.

Import the Postman collection included with the project to try the endpoints.
Register a teacher and a parent with `POST /api/v1/users`, then log in with
`POST /api/v1/tokens` to get a JWT and send it as `Authorization: Bearer <token>`.