# CP Platform - Backend System Architecture

**Production-Grade Competitive Programming Backend**

## Overview

CP Platform Backend is a scalable, secure Node.js + Express server powering a modern competitive programming platform with:

- **10 Advanced Features** (Code Replay, Battles, Teams, Interview Mode, etc.)
- **Real-time WebSockets** via Socket.IO
- **Code Execution Engine** with timeout/memory limits
- **JWT Authentication** with secure token handling
- **MySQL Database** with optimized schema
- **Rate Limiting & Security** (Helmet, CORS, Input Validation)
- **Professional MVC Architecture** with clean separation of concerns

---

## Project Structure

```
server/
├── config/
│   ├── database.js        # MySQL connection pool
│   ├── jwt.js             # JWT token generation & verification
│   ├── config.js          # Centralized configuration
│   └── schema.sql         # Complete database schema (15 tables)
│
├── controllers/
│   ├── authController.js      # Authentication (signup, login, profile, leaderboard)
│   ├── problemController.js   # Problems & submissions (execute, judge, store)
│   └── advancedController.js  # 10 features (replay, compare, team, battle, interview, etc.)
│
├── routes/
│   └── api.js             # All API endpoints (23 routes)
│
├── models/
│   ├── index.js           # Core models (User, Problem, Submission, TestCase)
│   └── advanced.js        # Advanced feature models (Replay, Battle, Team, Interview)
│
├── middlewares/
│   ├── auth.js            # JWT authentication & optional auth
│   ├── rateLimit.js       # Rate limiting (auth, submit, AI strictest)
│   ├── errorHandler.js    # Centralized error handling
│   └── validation.js      # Input validation & sanitization
│
├── utils/
│   ├── codeRunner.js      # Code execution engine (C++, Python, JS, Java)
│   └── helpers.js         # Utility functions (score calc, metrics, formatting)
│
├── sockets/
│   ├── battleSocket.js    # Real-time battle mode (WebSockets)
│   └── contestSocket.js   # Team contest real-time updates
│
├── temp/                  # Temporary files for code execution (auto-cleanup)
├── index.js               # Server entry point (Express + Socket.IO)
├── package.json           # Dependencies
├── .env.example           # Environment template
└── .gitignore             # Git ignore rules
```

---

## Database Schema (15 Tables)

### Core Tables

#### 1. **users**
- User authentication & profiles
- Columns: id, username, email, password_hash, display_name, avatar_url, bio, rating, rank, problems_solved, submission_count, created_at, updated_at, deleted_at
- Indexes: email, username, rating

#### 2. **problems**
- Coding problems repository
- Columns: id, title, description, difficulty (EASY/MEDIUM/HARD), topic, tags (JSON), time_limit, memory_limit, accepted_count, submission_count, author_id, created_at, updated_at
- Indexes: difficulty, topic

#### 3. **test_cases**
- Problem test cases
- Columns: id, problem_id, input_data (LONGTEXT), expected_output (LONGTEXT), is_hidden, display_order, created_at
- Constraints: Unique (problem_id, display_order)

#### 4. **submissions**
- User code submissions & verdicts
- Columns: id, user_id, problem_id, code (LONGTEXT), language, status (ENUM), verdict, execution_time, memory_used, code_size, compression_score, test_cases_passed, test_cases_total, output, error_message, created_at, updated_at
- Indexes: user_id, problem_id, status, created_at

### Advanced Feature Tables

#### 5. **replay_sessions**
- Code replay metadata
- Columns: id, submission_id, user_id, problem_id, language, total_steps, execution_time, created_at
- Unique: submission_id per record

#### 6. **replay_steps**
- Individual execution steps
- Columns: id, replay_session_id, step_number, line_number, variables (JSON), output, state_dump (JSON), created_at
- Constraint: Unique (replay_session_id, step_number)

#### 7. **battles**
- 1v1 battle records
- Columns: id, problem_id, status (WAITING/IN_PROGRESS/COMPLETED), duration, winner_id, started_at, ended_at, created_at
- Indexes: status, problem_id

#### 8. **battle_participants**
- Battle participant tracking
- Columns: id, battle_id, user_id, submission_id, submission_time, status (WAITING/SUBMITTED/WON/LOST), is_winner, created_at
- Constraint: Unique (battle_id, user_id)

#### 9. **teams**
- Team information
- Columns: id, name, description, owner_id, logo_url, is_public, member_count, score, created_at, updated_at
- Indexes: owner_id, name

#### 10. **team_members**
- Team membership
- Columns: id, team_id, user_id, role (OWNER/ADMIN/MEMBER), joined_at
- Constraint: Unique (team_id, user_id)

#### 11. **team_contests**
- Team-based contests
- Columns: id, name, description, problems (JSON), status (UPCOMING/ACTIVE/ENDED), start_time, end_time, duration, created_by, created_at
- Indexes: status, start_time

#### 12. **team_scores**
- Contest scoreboard
- Columns: id, contest_id, team_id, total_score, problems_solved, rank, last_submission_time, updated_at
- Constraint: Unique (contest_id, team_id)

#### 13. **interview_sessions**
- Interview mode sessions
- Columns: id, user_id, status (ACTIVE/COMPLETED/ABANDONED), duration, problems_assigned (JSON), current_problem_index, start_time, end_time, created_at
- Indexes: user_id, status

#### 14. **interview_reports**
- Interview performance analysis
- Columns: id, interview_session_id, user_id, total_problems, problems_solved, total_time, average_time_per_problem, accuracy (DECIMAL), performance_summary (JSON), created_at
- Indexes: user_id, created_at

#### 15. **offline_sync_log**
- Offline submission synchronization
- Columns: id, user_id, submission_id, action, local_timestamp, server_timestamp, sync_status (PENDING/SYNCED/CONFLICT), conflict_data (JSON)
- Indexes: user_id, sync_status

---

## API Endpoints (23 Routes)

### Authentication

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/auth/signup` | - | 5/15min | Create account |
| POST | `/api/auth/login` | - | 5/15min | Login with email & password |
| GET | `/api/auth/profile` | ✓ | - | Get current user profile |
| PUT | `/api/auth/profile` | ✓ | - | Update profile |
| GET | `/api/auth/leaderboard` | - | - | Get top users by rating |

### Problems

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| GET | `/api/problems` | Optional | - | List all problems (paginated) |
| GET | `/api/problems/:id` | Optional | - | Get single problem details |
| POST | `/api/problems` | ✓ | - | Create problem (admin) |
| GET | `/api/problems/:id/test-cases` | ✓ | - | Get test cases (admin) |

### Submissions

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/submissions/submit` | ✓ | 10/min | Submit & judge code |
| GET | `/api/submissions/:problemId` | ✓ | - | Get user submissions for problem |

### Code Replay

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| GET | `/api/replay/:submissionId` | ✓ | - | Get execution trace for replay |

### Code Comparison

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| GET | `/api/submissions/best/:problemId` | ✓ | - | Get top 3 solutions ranked by time/memory/size |

### Code Compression Score

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| GET | `/api/compression/:submissionId` | ✓ | - | Get score breakdown with improvement tips |

### Battle Mode

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/battle/create` | ✓ | - | Create battle room |
| GET | `/api/battle/:battleId` | ✓ | - | Get battle status & participants |

### Teams

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/teams` | ✓ | - | Create team |
| GET | `/api/teams/:teamId` | Optional | - | Get team info & members |
| POST | `/api/teams/:teamId/join` | ✓ | - | Join team |

### Interview Mode

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/interview/start` | ✓ | - | Start 30-min interview with N random problems |
| POST | `/api/interview/:sessionId/submit` | ✓ | - | End interview, generate report |
| GET | `/api/interview/report/:reportId` | ✓ | - | Get interview performance report |

### AI Features

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/ai/explain` | ✓ | 5/min | Get AI explanation of code (stricter limit) |

### Offline Sync

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/sync/submissions` | ✓ | - | Sync offline submissions, handle conflicts |

---

## Socket.IO Events

### Battle Mode Events

**Client → Server:**
- `authenticate` - Authenticate socket connection with JWT token
- `search_battle` - Join battle queue (matchmaking)
- `code_update` - Send code updates to opponent (real-time)
- `battle_submit` - Submit code in battle

**Server → Client:**
- `authenticated` - Token verified
- `battle_searching` - Waiting for opponent
- `battle_matched` - Opponent found, battle started
- `opponent_code_update` - Receive opponent's code changes
- `opponent_submitted` - Opponent submitted solution
- `battle_timeout` - 5-minute timer expired
- `battle_end` - Battle completed with winner

### Contest Events

**Client → Server:**
- `join_contest` - Join team contest room
- `submit_result` - Announce submission result
- `announce_problem` - Admin announces new problem
- `contest_chat` - Send message in contest

**Server → Client:**
- `team_member_joined` - Team member joined
- `standings_update` - Leaderboard updated
- `problem_announced` - New problem available
- `contest_message` - Receive chat message

---

## Core Controllers & Business Logic

### Authentication Controller

```javascript
// Signup with validation
signup(username, email, password) -> JWT token + user data

// Login with bcrypt comparison
login(email, password) -> JWT token + user stats

// Get authenticated user profile
getProfile() -> user data with stats

// Update profile (avatar, bio, etc.)
updateProfile(displayName, bio, avatarUrl) -> updated user

// Get global leaderboard
getLeaderboard(limit=100, offset=0) -> top users ranked by rating
```

### Problem Controller

```javascript
// Fetch all problems with filters
getAllProblems(limit, offset, difficulty, topic) -> problem list

// Get problem with description (no test case inputs)
getProblemById(id) -> problem details + test case count

// Submit code & judge
submitCode(problemId, code, language) -> verdict + score + execution trace

// Execute against all test cases
// Returns: ACCEPTED | WRONG_ANSWER | COMPILATION_ERROR | TIME_LIMIT_EXCEEDED | RUNTIME_ERROR

// Calculate compression score (0-100)
calculateCompressionScore(charCount, lineCount, time, memory) -> score

// Store execution trace for replay
saveReplaySession(submission) -> replay_session_id
```

### Code Execution Engine

```javascript
// Supports: C++, Python, JavaScript, Java
executeCode(code, language, input, timeout) -> {
  success: boolean,
  output: string,
  error: string,
  executionTime: number
}

// Compare outputs with normalization
compareOutput(actual, expected, language) -> {
  match: boolean,
  message: string
}

// Future: Docker sandbox for untrusted code
// Docker sandbox isolation prevents:
// - Infinite loops (timeout)
// - Memory exhaustion (memory limit)
// - File system access
// - Network access
// - Process spawning
```

### Advanced Features Controllers

#### Code Replay
- Stores execution trace (step-by-step)
- Tracks variable states per line
- Allows playback at variable speeds
- Security: Only accessible to submission owner

#### Code Comparison
- Ranks best solutions by:
  1. Execution time (fastest)
  2. Memory usage (least memory)
  3. Code size (shortest)
- Returns top 3 solutions
- Shows metrics comparison

#### Compression Score
- Calculates quality score (0-100)
- Breakdown by: simplicity, efficiency, readability, test coverage
- Provides improvement tips based on weak areas

#### Battle Mode
- Real-time 1v1 matchmaking
- Both players solve same problem
- Code synced in real-time via WebSocket
- 5-minute timer
- Winner: First to solve + optimal code

#### Team Contests
- Create/manage teams
- Join contests
- Real-time leaderboard updates
- Scoring: Sum of accepted submissions

#### Interview Mode
- 30-minute session
- 3+ random problems
- Auto-submit on timeout
- Performance report: accuracy, time per problem, attempt count

---

## Security Architecture

### Authentication & Authorization

```
Client Login
    ↓
Bcrypt Hash Comparison
    ↓
JWT Token Generation (RS256 recommended for production)
    ↓
Store in Authorization header: "Bearer <token>"
    ↓
Middleware Verification on Protected Routes
    ↓
socket.userId attached to request object
```

### Rate Limiting

```
Route Type           | Limit          | Window
────────────────────┼────────────────┼──────────
Auth (signup/login)  | 5 requests     | 15 min
Code Submission      | 10 requests    | 1 min
AI Requests          | 5 requests     | 1 min (strictest)
General API          | 100 requests   | 15 min
```

### Code Execution Safety

```
// Current: child_process with timeout
- Timeout: 5 seconds (prevents infinite loops)
- Output limit: 10KB (prevents memory bombs)
- File cleanup: Automatic (prevents disk full)

// Future: Docker Sandbox
- Isolated container per execution
- Memory limit: 256MB
- Time limit: 5 seconds
- Network: Disabled
- File system: Read-only temp directory
- Process limit: 1 (no spawning)
```

### Database Security

```
Practices:
- Parameterized queries (prevent SQL injection)
- Password hashing (bcrypt 10 rounds)
- Soft deletes (data retention)
- Timestamps (audit trail)
- Foreign key constraints (data integrity)
- Unique indexes (prevent duplicates)
```

### API Security

```
Applied Headers (Helmet.js):
- Content-Security-Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security
- Referrer-Policy

CORS Configuration:
- Whitelist origin: http://localhost:5173 (frontend)
- Allow credentials: true
- Allowed methods: GET, POST, PUT, DELETE
```

---

## Performance Optimizations

### Database

```
Indexes:
- users: (email), (username), (rating)
- problems: (difficulty), (topic)
- submissions: (user_id), (problem_id), (status), (created_at)
- battles: (status), (problem_id)

Query Optimization:
- Connection pooling (10 connections)
- SELECT only needed columns
- Pagination (limit, offset)
- JOIN optimization (indexed foreign keys)
```

### Caching (Future)

```
Redis Cache Strategy:
- User leaderboard (1 hour TTL)
- Popular problems (1 day TTL)
- Problem test cases (never expire)
- Session storage (JWT blacklist)
```

### Code Execution

```
Optimizations:
- Parallel test case execution (multiple workers)
- Compilation caching (bytecode storage)
- Memory pooling (pre-allocated execution environments)
- Process reuse (container instances)
```

---

## Deployment Guide

### Local Development

```bash
# 1. Setup database
mysql -u root < server/config/schema.sql

# 2. Configure environment
cp server/.env.example server/.env
# Edit .env with local credentials

# 3. Install dependencies
npm install

# 4. Start development server
npm run dev
# Server runs at http://localhost:4000
```

### Production Deployment (Docker)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 4000
CMD ["node", "index.js"]
```

```bash
# Build & run
docker build -t cp-platform-backend .
docker run -p 4000:4000 --env-file .env cp-platform-backend
```

### Environment Variables

```bash
# Server
PORT=4000
NODE_ENV=production

# Database
DB_HOST=mysql-server
DB_USER=cp_user
DB_PASSWORD=secure_password
DB_NAME=cp_platform
DB_PORT=3306

# JWT
JWT_SECRET=your_super_secret_key_256_chars_minimum
JWT_EXPIRE=7d

# Code Execution
CODE_EXECUTION_TIMEOUT=5000
MAX_OUTPUT_SIZE=10000

# AI Service
AI_API_KEY=openai_key_here

# CORS
CLIENT_URL=https://cp-platform.vercel.app

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name api.cp-platform.com;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Testing

### Unit Tests (Jest)

```bash
npm test
```

### API Testing (Postman/Insomnia)

```bash
# Health check
GET http://localhost:4000/health

# Signup
POST http://localhost:4000/api/auth/signup
Content-Type: application/json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "Test1234",
  "confirmPassword": "Test1234"
}

# Login
POST http://localhost:4000/api/auth/login
{
  "email": "test@example.com",
  "password": "Test1234"
}

# Submit code
POST http://localhost:4000/api/submissions/submit
Authorization: Bearer <token>
{
  "problemId": 1,
  "code": "int main() { ... }",
  "language": "cpp"
}
```

---

## Scalability Roadmap

### Phase 1 (Current)
- ✓ MySQL database
- ✓ Node.js single instance
- ✓ Socket.IO with polling fallback
- ✓ File-based temp storage

### Phase 2 (Next)
- Docker containerization
- Kubernetes orchestration
- Redis caching layer
- Message queue (RabbitMQ)
- Microservices split

### Phase 3 (Advanced)
- Docker sandbox for code execution
- Kubernetes cluster auto-scaling
- Prometheus metrics monitoring
- ELK stack logging
- CDN for static content

---

## Monitoring & Logging

```javascript
// Request logging
morgan('combined') - All HTTP requests

// Error logging
console.error() - Centralized error tracking

// Future:
- Sentry (error tracking)
- Datadog (APM)
- CloudWatch (AWS logs)
- ELK Stack (local)
```

---

## Contributing Guidelines

```
Code Standards:
1. ES6+ async/await (not callbacks)
2. Centralized error handling
3. Input validation before DB queries
4. Constants in UPPERCASE
5. JSDoc comments for public functions
6. Test coverage > 80%
7. Follow MVC pattern

PR Requirements:
1. Pass all tests
2. No console.logs (use logger)
3. Code review from 2 maintainers
4. Update documentation
5. Squash commits before merge
```

---

## License

MIT - See LICENSE file

---

## Support

For issues, feature requests, or questions:
1. GitHub Issues
2. Email: support@cp-platform.com
3. Discord: https://discord.gg/cp-platform
