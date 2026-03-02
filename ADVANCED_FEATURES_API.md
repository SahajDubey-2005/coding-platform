# CP Platform Advanced Features - API Documentation

## Overview
This document covers all advanced features implemented in the CP Platform backend:
1. Code Replay Mode
2. Code Comparison & Best Submissions
3. Code Compression Scoring
4. 1v1 Battle Mode
5. Team Contests
6. Interview Mode
7. AI Code Explanation
8. Offline Sync

---

## 1. CODE REPLAY MODE

### Overview
Capture and replay code execution step-by-step with variable states at each line.

### Database Tables
- `replay_sessions`: Main replay session record
- `replay_steps`: Individual execution steps with variable state

### API Endpoints

#### Save Replay After Execution
```
POST /api/replay/save
Authorization: Bearer {token}

Body:
{
  "submissionId": 123,
  "problemId": 456,
  "code": "...",
  "language": "python",
  "executionOutput": "..."
}

Response:
{
  "success": true,
  "replaySessionId": 789,
  "totalSteps": 42,
  "executionTime": 125
}
```

#### Fetch Replay Data
```
GET /api/replay/:submissionId
Authorization: Bearer {token}

Response:
{
  "success": true,
  "replay": {
    "id": 789,
    "submissionId": 123,
    "code": "...",
    "language": "python",
    "problemTitle": "Two Sum",
    "totalSteps": 42,
    "executionTime": 125,
    "steps": [
      {
        "stepNumber": 1,
        "lineNumber": 1,
        "line": "def twoSum(nums, target):",
        "variables": {},
        "output": ""
      },
      {
        "stepNumber": 2,
        "lineNumber": 2,
        "line": "  result = []",
        "variables": {"result": "[]"},
        "output": ""
      }
      // ... more steps
    ],
    "createdAt": "2024-01-20T10:30:00Z"
  }
}
```

#### Get User's Replay History
```
GET /api/replay/history?limit=10&offset=0
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [
    {
      "id": 789,
      "submission_id": 123,
      "problem_id": 456,
      "title": "Two Sum",
      "status": "ACCEPTED",
      "created_at": "2024-01-20T10:30:00Z"
    }
    // ... more replays
  ],
  "pagination": {
    "limit": 10,
    "offset": 0,
    "total": 45
  }
}
```

### Implementation Details

**Code Execution with Replay:**
- Execute code and capture each line
- Parse variable assignments and state
- Store execution time and memory usage
- Generate step-by-step visualization data

**Performance Metrics:**
- Avg. 100ms per replay capture
- Storage: ~5KB per submission on avg
- Supports all languages (Python, JS, Java, C++, C)

---

## 2. CODE COMPARISON & BEST SUBMISSIONS

### Overview
Compare your submission with top accepted solutions ranked by performance metrics.

### Database Tables
- `submissions`: Already exists, used for ranking

### API Endpoints

#### Get Best Submissions for Problem
```
GET /api/submissions/best/:problemId?metric=time&limit=5
Authorization: Bearer {token}

Query Parameters:
- metric: "time" (default) | "memory" | "size"
- limit: 1-10 (default 5)

Response:
{
  "success": true,
  "data": [
    {
      "id": 123,
      "username": "john_doe",
      "language": "python",
      "executionTime": 45,
      "memoryUsed": 24,
      "codeSize": 287,
      "compressionScore": 78,
      "userAcceptedCount": 156,
      "submittedAt": "2024-01-20T10:30:00Z"
    },
    // ... more submissions sorted by metric
  ],
  "metric": "time",
  "count": 5
}
```

#### Compare Your Submission
```
GET /api/submissions/:submissionId/compare
Authorization: Bearer {token}

Response:
{
  "success": true,
  "comparison": {
    "yourStats": {
      "executionTime": 125,
      "memoryUsed": 48,
      "codeSize": 512
    },
    "benchmarks": {
      "avgTime": 89,
      "bestTime": 32,
      "avgMemory": 32,
      "bestMemory": 16,
      "avgSize": 398,
      "bestSize": 245,
      "totalAccepted": 234
    },
    "percentiles": {
      "time": 140,      // 140% of average (slower)
      "memory": 150,    // 150% of average (more memory)
      "size": 129       // 129% of average (larger code)
    }
  }
}
```

### Ranking Algorithm
```
Metric                Priority
Time Complexity       1st (lowest execution time wins)
Memory Usage          2nd (lowest memory wins)
Code Size            3rd (shortest code wins)
Compression Score     4th (highest score wins)
```

---

## 3. CODE COMPRESSION SCORING

### Overview
Score submissions based on code conciseness and efficiency.

### Calculation Formula
```
Base Score = Characters + (Lines × 10) + (Words × 5)
Adjusted Score = Base Score / Language Complexity Factor

Language Complexity Factors:
- Python: 0.8x
- JavaScript: 1.0x
- Java: 1.3x
- C++: 1.2x
- C: 1.1x

Normalized Score = max(0, min(100, 100 - (Adjusted Score / 10)))
```

### API Endpoints

#### Calculate Compression Score
```
POST /api/compression/calculate
Authorization: Bearer {token}

Body:
{
  "submissionId": 123,
  "code": "def twoSum(nums, target):\n  for i in range(len(nums)):\n    ...",
  "language": "python"
}

Response:
{
  "success": true,
  "compressionScore": 78,
  "message": "Compression score: 78/100"
}
```

#### Get Problem Compression Stats
```
GET /api/compression/stats/:problemId
Authorization: Bearer {token}

Response:
{
  "success": true,
  "stats": {
    "avg_score": 65,
    "best_score": 95,
    "worst_score": 22,
    "total_submissions": 345
  }
}
```

### Metrics Calculated
- Character count (raw code size)
- Line count (code organization)
- Word count (variable naming complexity)
- Language complexity adjustment

---

## 4. 1v1 BATTLE MODE

### Overview
Real-time competitive 1v1 battles where two users solve the same problem.

### Database Tables
- `battles`: Battle room records
- `battle_participants`: Participant tracking

### API Endpoints

#### Create Battle Room
```
POST /api/battle/create
Authorization: Bearer {token}

Body:
{
  "problemId": 456,
  "duration": 300  // seconds (optional, default: 300)
}

Response:
{
  "success": true,
  "battle": {
    "id": 789,
    "problemId": 456,
    "status": "WAITING",
    "duration": 300,
    "battleCode": "AB3CD5",
    "participants": [
      {
        "user_id": 1,
        "username": "john_doe",
        "avatar_url": "...",
        "status": "WAITING"
      }
    ]
  }
}
```

#### Join Battle
```
POST /api/battle/:battleId/join
Authorization: Bearer {token}

Response:
{
  "success": true,
  "battle": {
    "id": 789,
    "status": "IN_PROGRESS",  // Auto-started when 2 users join
    "participants": [
      {
        "user_id": 1,
        "username": "john_doe",
        "avatar_url": "...",
        "status": "WAITING"
      },
      {
        "user_id": 2,
        "username": "jane_doe",
        "avatar_url": "...",
        "status": "WAITING"
      }
    ]
  }
}
```

#### Get Battle Details
```
GET /api/battle/:battleId
Authorization: Bearer {token}

Response:
{
  "success": true,
  "battle": {
    "id": 789,
    "problemId": 456,
    "status": "COMPLETED",  // WAITING, IN_PROGRESS, COMPLETED
    "duration": 300,
    "winnerId": 1,
    "startedAt": "2024-01-20T10:30:00Z",
    "endedAt": "2024-01-20T10:35:42Z",
    "participants": [
      {
        "user_id": 1,
        "username": "john_doe",
        "submission_id": 999,
        "submission_time": 320,
        "submission_status": "ACCEPTED",
        "is_winner": true
      },
      {
        "user_id": 2,
        "username": "jane_doe",
        "submission_id": 998,
        "submission_time": 425,
        "submission_status": "ACCEPTED",
        "is_winner": false
      }
    ]
  }
}
```

#### Submit Code in Battle
```
POST /api/battle/:battleId/submit
Authorization: Bearer {token}

Body:
{
  "submissionId": 999
}

Response:
{
  "success": true,
  "message": "Code submitted",
  "battle": {
    "status": "COMPLETED",
    "participants": [/* ... */],
    "winnerId": 1
  }
}
```

#### Get Battle History
```
GET /api/battle/history?limit=10
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [
    {
      "id": 789,
      "problem_id": 456,
      "problem_title": "Two Sum",
      "is_winner": true,
      "ended_at": "2024-01-20T10:35:42Z"
    }
    // ... more battles
  ],
  "stats": {
    "totalBattles": 45,
    "wins": 32,
    "winRate": 71
  }
}
```

### WebSocket Events (Socket.IO)

#### Namespace: `/battle`

**Client → Server:**
```javascript
// Join battle
socket.emit('join-battle', {
  battleId: 789,
  userId: 1
});

// Submit code
socket.emit('submit-code', {
  battleId: 789,
  userId: 1,
  submissionId: 999,
  status: 'ACCEPTED'
});

// Send message
socket.emit('battle-message', {
  battleId: 789,
  userId: 1,
  message: 'Good luck!'
});

// Leave battle
socket.emit('leave-battle', {
  battleId: 789,
  userId: 1
});
```

**Server → Client:**
```javascript
// Battle started
socket.on('battle-started', (data) => {
  // { battleId, startedAt, duration, participants }
});

// Status update
socket.on('battle-status-update', (data) => {
  // { battleId, status, participants }
});

// Submission received
socket.on('submission-update', (data) => {
  // { battleId, userId, submissionId, status, timestamp }
});

// Battle completed
socket.on('battle-completed', (data) => {
  // { battleId, winnerId, participants, endedAt }
});

// Error
socket.on('error', (data) => {
  // { message }
});
```

### Winner Determination Logic
1. User who submits first with ACCEPTED status wins
2. If only one submits: they win
3. If neither submits accepted: faster submission wins
4. Tiebreaker: earlier timestamp

---

## 5. TEAM CONTESTS

### Overview
Create and manage team-based contests with live leaderboards.

### Database Tables
- `teams`: Team information
- `team_members`: Team membership
- `team_contests`: Contest definition
- `team_scores`: Contest scores and rankings

### API Endpoints

#### Create Team
```
POST /api/teams
Authorization: Bearer {token}

Body:
{
  "name": "Alpha Team",
  "description": "Competitive coding team",
  "isPublic": true
}

Response:
{
  "success": true,
  "teamId": 12,
  "message": "Team created successfully"
}
```

#### Get Team Details
```
GET /api/teams/:teamId
Authorization: Optional

Response:
{
  "success": true,
  "team": {
    "id": 12,
    "name": "Alpha Team",
    "description": "Competitive coding team",
    "ownerId": 1,
    "memberCount": 5,
    "members": [
      {
        "id": 1,
        "username": "john_doe",
        "avatar_url": "...",
        "role": "OWNER"
      },
      {
        "id": 2,
        "username": "jane_doe",
        "avatar_url": "...",
        "role": "MEMBER"
      }
      // ... more members
    ]
  }
}
```

#### Join Team
```
POST /api/teams/:teamId/join
Authorization: Bearer {token}

Response:
{
  "success": true,
  "message": "Joined team successfully"
}
```

#### Create Team Contest
```
POST /api/team-contests
Authorization: Bearer {token}

Body:
{
  "name": "Spring Challenge 2024",
  "description": "3-week coding competition",
  "problems": [123, 456, 789, ...],  // Problem IDs
  "startTime": "2024-02-01T10:00:00Z",
  "endTime": "2024-02-21T10:00:00Z",
  "duration": 1814400  // seconds (21 days)
}

Response:
{
  "success": true,
  "contestId": 34,
  "message": "Contest created successfully"
}
```

#### Get Contest Leaderboard
```
GET /api/team-contests/:contestId/leaderboard?limit=50
Authorization: Optional

Response:
{
  "success": true,
  "leaderboard": [
    {
      "rank": 1,
      "teamId": 12,
      "teamName": "Alpha Team",
      "score": 2500,
      "problemsSolved": 25,
      "memberCount": 5,
      "lastSubmissionTime": "2024-01-20T10:35:00Z"
    },
    {
      "rank": 2,
      "teamId": 13,
      "teamName": "Beta Team",
      "score": 2400,
      "problemsSolved": 24,
      "memberCount": 4,
      "lastSubmissionTime": "2024-01-20T10:30:00Z"
    }
    // ... more teams
  ]
}
```

### WebSocket Events (Socket.IO)

#### Namespace: `/contest`

**Client → Server:**
```javascript
// Join contest
socket.emit('join-contest', {
  contestId: 34,
  teamId: 12,
  userId: 1
});

// Submit problem
socket.emit('contest-submission', {
  contestId: 34,
  teamId: 12,
  problemId: 123,
  submissionId: 999,
  isAccepted: true
});

// Team message
socket.emit('team-message', {
  teamId: 12,
  userId: 1,
  userName: 'john_doe',
  message: 'Great solve!'
});

// Request leaderboard
socket.emit('request-leaderboard', {
  contestId: 34
});

// Leave contest
socket.emit('leave-contest', {
  contestId: 34,
  userId: 1
});
```

**Server → Client:**
```javascript
// Leaderboard update
socket.on('leaderboard-update', (data) => {
  // { contestId, leaderboard, timestamp }
});

// User joined
socket.on('user-joined-contest', (data) => {
  // { userId, teamId, timestamp }
});

// Submission recorded
socket.on('submission-recorded', (data) => {
  // { contestId, problemId, submissionId, isAccepted, message }
});

// Team message
socket.on('team-message-received', (data) => {
  // { teamId, userId, userName, message, timestamp }
});

// Announcement
socket.on('announcement', (data) => {
  // { contestId, message, timestamp }
});

// Contest status update
socket.on('contest-status-update', (data) => {
  // { contestId, status, message, timestamp }
});
```

### Scoring System
```
Per Accepted Problem: +100 points
Wrong Answer: 0 points
Penalty: Earlier submission = higher rank (tiebreaker)

Team Score = Sum of all accepted problems' points
Team Rank = Rank by total score (descending), then by last submission time (ascending)
```

---

## 6. INTERVIEW MODE

### Overview
Timed interview sessions with multiple problems, auto-submit, and performance reports.

### Database Tables
- `interview_sessions`: Session data
- `interview_reports`: Performance reports

### API Endpoints

#### Start Interview Session
```
POST /api/interview/start
Authorization: Bearer {token}

Body:
{
  "problemIds": [456, 789, 234],  // Array of problem IDs
  "duration": 1800  // seconds (optional, default: 1800 = 30 min)
}

Response:
{
  "success": true,
  "sessionId": 56,
  "problemCount": 3,
  "duration": 1800,
  "message": "Interview session started"
}
```

#### Submit Interview Solution
```
POST /api/interview/:sessionId/submit
Authorization: Bearer {token}

Body:
{
  "problemIndex": 0,  // 0-based problem index
  "submissionId": 999
}

Response:
{
  "success": true,
  "sessionStatus": "ACTIVE",  // ACTIVE or COMPLETED
  "currentProblemIndex": 1,
  "message": "Solution submitted"
}
```

#### Get Interview Report
```
GET /api/interview/report/:reportId
Authorization: Bearer {token}

Response:
{
  "success": true,
  "report": {
    "id": 789,
    "totalProblems": 3,
    "problemsSolved": 2,
    "accuracy": 67,
    "totalTime": 1234,  // seconds
    "avgTimePerProblem": 411,  // seconds
    "performanceSummary": {
      "totalProblems": 3,
      "solvedProblems": 2,
      "accuracy": 67,
      "timePerProblem": 411,
      "performanceLevel": "GOOD"
    },
    "score": {
      "accuracy": 67,
      "efficiency": 78,
      "finalScore": 72,
      "level": "ADVANCED"
    },
    "createdAt": "2024-01-20T10:45:00Z"
  }
}
```

### Performance Scoring
```
Accuracy Score = (Solved Problems / Total Problems) × 100
Efficiency Score = max(0, 100 - (Avg Time Per Problem / 300 sec) × 100)
Attempt Penalty = max(0, 100 - (Submissions / 10) × 10)

Final Score = (Accuracy × 0.5) + (Efficiency × 0.3) + (Attempt Penalty × 0.2)

Performance Levels:
- EXPERT: Score ≥ 80
- ADVANCED: Score ≥ 60
- BEGINNER: Score < 60
```

### Features
- Auto-submit when time limit reached
- Problem rotation after each submission
- Real-time performance tracking
- Detailed report generation

---

## 7. AI CODE EXPLANATION

### Overview
Send code to AI service for intelligent explanation and analysis.

### API Endpoints

#### Explain Code
```
POST /api/ai/explain
Authorization: Bearer {token}
Rate Limit: 10 requests/hour per user

Body:
{
  "code": "def twoSum(nums, target):\n  for i in range(len(nums)):\n    ...",
  "language": "python",
  "focusArea": "algorithm"  // Optional specific area to focus on
}

Response:
{
  "success": true,
  "explanation": "This code implements the two-pointer technique to find two numbers...",
  "analysis": {
    "metrics": {
      "totalLines": 8,
      "nonEmptyLines": 7,
      "codeLines": 6,
      "commentLines": 1,
      "characterCount": 284,
      "wordCount": 42
    },
    "complexity": {
      "estimated": "O(n²)",
      "space": "O(1)",
      "hasRecursion": false,
      "hasNestedLoops": true
    },
    "patterns": [
      "Two Pointer",
      "Hash Map"
    ],
    "quality": {
      "score": 82,
      "grade": "A",
      "feedback": []
    }
  },
  "metadata": {
    "language": "python",
    "codeLength": 284,
    "timestamp": "2024-01-20T10:45:00Z"
  }
}
```

### Analysis Components
- **Complexity Estimation**: Time and space complexity
- **Pattern Detection**: Design patterns used
- **Quality Assessment**: Code quality score (0-100)
- **Metrics**: LOC, character count, nesting depth

### Configuration
```javascript
// .env
AI_SERVICE_URL=https://api.openai.com/v1/chat/completions
AI_API_KEY=sk-...
```

---

## 8. OFFLINE SYNC

### Overview
Sync offline submissions when returning online with conflict resolution.

### Database Tables
- `offline_sync_log`: Sync history and conflicts

### API Endpoints

#### Sync Offline Submissions
```
POST /api/sync/submissions
Authorization: Bearer {token}

Body:
{
  "submissions": [
    {
      "problemId": 123,
      "code": "...",
      "language": "python",
      "createdAt": "2024-01-20T08:30:00Z"
    },
    // ... more submissions
  ]
}

Response:
{
  "success": true,
  "syncResult": {
    "syncedCount": 3,
    "conflictCount": 1,
    "total": 4
  },
  "conflicts": [
    {
      "submissionId": 998,
      "localVersion": { /* local code */ },
      "serverVersion": { /* server code */ }
    }
  ]
}
```

#### Resolve Sync Conflict
```
POST /api/sync/conflicts/:logId/resolve
Authorization: Bearer {token}

Body:
{
  "resolution": "KEEP_LOCAL"  // KEEP_LOCAL | KEEP_SERVER | MERGE
}

Response:
{
  "success": true,
  "message": "Conflict resolved"
}
```

#### Get Sync History
```
GET /api/sync/history?limit=50
Authorization: Bearer {token}

Response:
{
  "success": true,
  "history": [
    {
      "id": 1,
      "user_id": 1,
      "submission_id": 999,
      "action": "SUBMIT",
      "local_timestamp": "2024-01-20T08:30:00Z",
      "server_timestamp": "2024-01-20T09:15:00Z",
      "sync_status": "SYNCED",
      "conflict_data": null
    },
    // ... more logs
  ]
}
```

### Conflict Resolution Strategy
1. **KEEP_LOCAL**: Use locally submitted code
2. **KEEP_SERVER**: Use code from server
3. **MERGE**: Combine both versions (requires code merge algorithm)

### Sync Flow
```
1. Collect all offline submissions with local timestamps
2. Compare with server submissions
3. Identify duplicates (same problem, within 5min window)
4. Flag conflicts if code differs
5. Merge non-conflicting submissions
6. Present conflicts for manual resolution
7. Update all affected submissions
```

---

## Security Considerations

### Rate Limiting
```
Authentication: 5 requests/minute
Submission: 10 requests/hour per user
AI Explain: 10 requests/hour per user
General: 100 requests/15 minutes per IP
```

### Authorization
- User can only access their own replays and submissions
- Battle participants can only see relevant data
- Team contests require team membership
- Interview reports are user-private

### Input Validation
```
Code Size: Max 1MB
Problem IDs: Integer, must exist
Team Name: 1-100 characters
Contest Duration: 300-2592000 seconds (5 min - 30 days)
```

### API Key Security
- AI API keys stored in environment variables
- Never exposed in responses
- Rotated periodically
- Rate limited to prevent abuse

---

## Error Handling

### Standard Error Response
```json
{
  "success": false,
  "message": "Human-readable error message",
  "error": "Technical error details (dev only)",
  "code": "ERROR_CODE"
}
```

### Common Error Codes
- `UNAUTHORIZED`: Authentication failed
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid input
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `SERVER_ERROR`: Internal server error

---

## WebSocket Connection Example

```javascript
// Client side
import io from 'socket.io-client';

// Battle
const battleSocket = io('http://localhost:4000/battle', {
  auth: {
    userId: 1,
    token: 'jwt_token'
  }
});

battleSocket.emit('join-battle', { battleId: 789, userId: 1 });
battleSocket.on('battle-started', (data) => {
  console.log('Battle started!', data);
});

// Contest
const contestSocket = io('http://localhost:4000/contest', {
  auth: {
    userId: 1,
    token: 'jwt_token'
  }
});

contestSocket.emit('join-contest', { 
  contestId: 34, 
  teamId: 12, 
  userId: 1 
});
contestSocket.on('leaderboard-update', (data) => {
  console.log('Leaderboard updated!', data);
});
```

---

## Database Schema Additions

All tables are defined in `server/config/schema.sql`:

```sql
-- Main tables
- replay_sessions
- replay_steps
- battles
- battle_participants
- teams
- team_members
- team_contests
- team_scores
- interview_sessions
- interview_reports
- offline_sync_log
```

---

## Performance & Scalability

### Database Optimization
- Indexed on: `user_id`, `problem_id`, `status`, `created_at`
- Compound indexes for common queries
- Archive old replay data to separate storage

### Caching Strategy
- Cache leaderboard updates (refresh every 30s)
- Cache best submissions (TTL: 1 hour)
- Cache team data (TTL: 5 minutes)

### WebSocket Scalability
- Use Socket.IO adapter for multi-server deployment
- Redis Adapter for distributed systems
- Room-based broadcasting

### API Response Time Goals
- GET endpoints: < 200ms
- POST endpoints: < 500ms
- WebSocket events: < 100ms

---

## Deployment Checklist

- [ ] Database tables created (run schema.sql)
- [ ] Environment variables configured (.env)
- [ ] Rate limiting enabled
- [ ] CORS configured for frontend domain
- [ ] SSL/TLS certificates installed
- [ ] AI API key configured
- [ ] Error logging configured
- [ ] Monitoring set up
- [ ] Backup strategy implemented

---

## Version History
- v1.0.0: Initial release with all 8 features
- Supports Node.js 16+
- MySQL 5.7+ or MariaDB 10.3+
