# MCQ Quiz App — React + Spring Boot + PostgreSQL

A full-stack quiz application with JWT authentication, user/admin roles, MCQ tests, and result tracking.

## Tech Stack
- **Frontend**: React 18, Vite, React Router v6, Axios
- **Backend**: Spring Boot 3, Spring Security, JPA/Hibernate, jjwt
- **Database**: PostgreSQL 16
- **Auth**: JWT (Bearer token)

---

## Setup

### 1. PostgreSQL — Create the database
```sql
CREATE DATABASE mcqdb;
```

### 2. Backend — Configure & Run
Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=postgres
spring.datasource.password=yourpassword
jwt.secret=yourSuperSecretKeyAtLeast32CharsLong
```
Then run:
```bash
cd backend
mvn spring-boot:run
```
The API starts at `http://localhost:8080`.
Spring JPA will auto-create all tables (`spring.jpa.hibernate.ddl-auto=update`).

### 3. Frontend — Install & Run
```bash
cd frontend
npm install
npm run dev
```
The app opens at `http://localhost:5173`.

---

## Create an Admin User

After registering a user via the UI, update their role directly in the database:
```sql
UPDATE users SET role = 'ROLE_ADMIN' WHERE username = 'admin';
```

---

## API Endpoints

### Auth (public)
| Method | URL | Body |
|--------|-----|------|
| POST | `/api/auth/register` | `{ username, email, password }` |
| POST | `/api/auth/login` | `{ username, password }` |

Both return: `{ token, username, role }`

### Quiz (authenticated)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/quiz/questions` | Get all questions |
| POST | `/api/quiz/submit` | Submit answers |

### Results (authenticated)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/results/my` | Current user's attempts |
| GET | `/api/results/{id}` | Single attempt detail |

### Admin (ROLE_ADMIN only)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/admin/users` | All users |
| GET/POST | `/api/admin/questions` | List / Add questions |
| PUT | `/api/admin/questions/{id}` | Update question |
| DELETE | `/api/admin/questions/{id}` | Delete question |
| GET | `/api/admin/results` | All user results |

---

## Database Schema

```
users            questions          quiz_attempts       user_answers
──────────────   ──────────────     ─────────────────   ────────────────
id (PK)          id (PK)            id (PK)             id (PK)
username         questionText       user_id (FK)        attempt_id (FK)
email            optionA            attempted_at        question_id (FK)
password         optionB            totalQuestions      selectedAnswer
role             optionC            correctAnswers      isCorrect
created_at       optionD            score
                 correctAnswer
                 category
                 marks
```

---

## Features
- Register / Login with JWT
- Users: take quiz, see results with per-question review
- Admin: manage questions (CRUD), view all participant results with search
- Role-based route protection (frontend + backend)
- Answers validated server-side — no cheating possible
