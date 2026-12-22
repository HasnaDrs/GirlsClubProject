# GirlsClub – University Girls Club Website

## 1. Project Description

BloomTech is a women's technology club. Its goal is to help female students learn technology skills and build a supportive community together.

The club is officially approved by the Ministry of Youth and is part of the National Youth Leadership Capacity-Development Program **DZ YOUNG LEADERS 2026**.

The website provides:
- User registration and login.
- Display of events and workshops.
- Workshop registration and cancellation.
- Sharing, displaying, editing, and deleting educational resources.
- An About page.

## 2. Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js
- MySQL
- mysql2
- JWT (JSON Web Tokens)
- bcrypt
- dotenv
- CORS

## 3. Project Structure

```text
GirlsClub/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   ├── girls_club_pictures/
│   ├── girls_club.sql
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
│
├── frontend/
│   └── bloomtechhhhhhhh/
│       ├── HTML files
│       ├── css/
│       ├── js/
│       └── pic/
│
├── .gitignore
└── README.md
```

## 4. Requirements

Before running the project, install:

- Node.js and npm.
- MySQL Server.
- A code editor such as IntelliJ IDEA.

## 5. Database Setup

1. Start MySQL Server.
2. Create a database named `girls_club`.
3. Import the provided `backend/girls_club.sql` file into the database.
4. Configure your database connection using the environment variables described in `backend/.env.example`.

The SQL file contains the database structure and the included test data. It does not contain the original personal user records.

## 6. Backend Setup and Execution

1. Open a terminal inside the `backend` folder.
2. Install the dependencies:

```bash
npm install
```

3. Create a `.env` file in the backend folder using `.env.example` as a reference.
4. Fill in your own MySQL connection details.
5. Start the backend server:

```bash
npm start
```

The backend server runs at:

```text
http://localhost:3000
```

## 7. Frontend Setup and Execution

1. Open the `frontend/bloomtechhhhhhhh` folder in IntelliJ IDEA.
2. Open `index.html` using IntelliJ's built-in web server.
3. The frontend communicates with the backend through HTTP API requests at `http://localhost:3000`.

Make sure MySQL Server and the backend are running before using the website.

## 8. Important Notes

- Never upload your actual `.env` file or database credentials.
- Install backend dependencies using `npm install`.
- The frontend and backend are separate parts of the same project: the frontend sends requests to the backend, and the backend communicates with MySQL.
- This repository contains the source code and database export. It is not a deployed website.

---

**GirlsClub – University Girls Club Project**
