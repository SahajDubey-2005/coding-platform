# CP Platform Advanced Features - Implementation Guide

## Architecture Overview

```
server/
├── models/
│   ├── advancedModels.js          # All database models for advanced features
│   └── index.js                    # Export all models
├── controllers/
│   └── advancedController.js       # All endpoint handlers
├── routes/
│   └── advancedRoutes.js           # All API routes
├── sockets/
│   ├── battleSocket_advanced.js    # Battle WebSocket handlers
│   └── contestSocket_advanced.js   # Contest WebSocket handlers
├── middlewares/
│   └── advancedValidation.js       # Input validation for advanced features
├── utils/
│   └── advancedUtils.js            # Helper utilities and algorithms
└── config/
    └── schema.sql                  # Database schema with all tables
```

## Step-by-Step Implementation

### Step 1: Database Setup

#### 1.1 Create Database and Tables
```bash
mysql -u root -p < server/config/schema.sql
```

#### 1.2 Verify Tables Created
```sql
USE cp_platform;
SHOW TABLES;

-- Should show:
-- battle_participants
-- battles
-- interview_reports
-- interview_sessions
-- offline_sync_log
-- replay_sessions
-- replay_steps
-- team_contests
-- team_members
-- team_scores
-- teams
-- (plus existing tables: users, problems, submissions, test_cases)
```

#### 1.3 Add Indexes (already in schema.sql)
```sql
-- Performance indexes are auto-created by schema
-- Key ones:
-- - replay_sessions (user_id, submission_id)
-- - battles (status, problem_id)
-- - team_contests (status, start_time)
-- - interview_sessions (user_id, status)
```

### Step 2: Update Dependencies

```bash
cd server
npm install axios  # For AI service calls
npm list           # Verify all packages
```

### Step 3: Update Main Server File

Update `server/index.js` to import and use advanced routes and socket handlers:

```javascript
import advancedRoutes from './routes/advancedRoutes.js';
import setupBattleSocketHandlers from './sockets/battleSocket_advanced.js';
import setupContestSocketHandlers from './sockets/contestSocket_advanced.js';

// ... existing middleware ...

// Add advanced routes (add after existing routes)
app.use('/api', advancedRoutes);

// Initialize WebSocket handlers
setupBattleSocketHandlers(io);
setupContestSocketHandlers(io);
```

### Step 4: Update Existing Routes File

Merge advanced routes into main API routes (`server/routes/api.js`):

```javascript
// At the top
import advancedRoutes from './advancedRoutes.js';

// ... existing routes ...

// At the bottom, before export
router.use(advancedRoutes);

export default router;
```

### Step 5: Update Rate Limiting

Add new limiters to `server/middlewares/rateLimit.js`:

```javascript
import rateLimit from 'express-rate-limit';

export const battleLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many battle creations, please try again later',
});

export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'AI explanation limit reached, try again in 1 hour',
});
```

### Step 6: Update Configuration

Add to `server/config/config.js`:

```javascript
// AI Service
aiService: {
  url: process.env.AI_SERVICE_URL || 'https://api.openai.com/v1/chat/completions',
  apiKey: process.env.AI_API_KEY || '',
},

// Advanced Features
advanced: {
  enableReplay: process.env.ENABLE_REPLAY !== 'false',
  enableBattle: process.env.ENABLE_BATTLE !== 'false',
  enableInterview: process.env.ENABLE_INTERVIEW !== 'false',
  enableOfflineSync: process.env.ENABLE_OFFLINE_SYNC !== 'false',
  enableAI: process.env.ENABLE_AI !== 'false',
},
```

### Step 7: Update Environment Variables

Create/update `.env`:

```env
# Existing
PORT=4000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=cp_platform
JWT_SECRET=your_super_secret_key
AI_API_KEY=sk-your-openai-api-key
AI_SERVICE_URL=https://api.openai.com/v1/chat/completions

# New
ENABLE_REPLAY=true
ENABLE_BATTLE=true
ENABLE_INTERVIEW=true
ENABLE_OFFLINE_SYNC=true
ENABLE_AI=true
BATTLE_DURATION_MIN=300
INTERVIEW_DURATION_MIN=1800
MAX_SYNC_SUBMISSIONS=100
```

### Step 8: Start Server and Test

```bash
cd server
npm start

# Should see:
# ╔════════════════════════════════════════╗
# ║  CP Platform Backend Server            ║
# ║  Running on http://localhost:4000     ║
# ║  Environment: DEVELOPMENT             ║
# ╚════════════════════════════════════════╝
```

### Step 9: Test Each Feature

#### Test Code Replay
```bash
curl -X POST http://localhost:4000/api/replay/save \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "submissionId": 1,
    "problemId": 1,
    "code": "print(\"hello\")",
    "language": "python",
    "executionOutput": "hello\n"
  }'
```

#### Test Battle Creation
```bash
curl -X POST http://localhost:4000/api/battle/create \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"problemId": 1, "duration": 300}'
```

#### Test Team Creation
```bash
curl -X POST http://localhost:4000/api/teams \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alpha Team",
    "description": "Test team",
    "isPublic": true
  }'
```

#### Test AI Explanation
```bash
curl -X POST http://localhost:4000/api/ai/explain \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "print(\"hello\")",
    "language": "python"
  }'
```

## Feature Implementation Details

### 1. Code Replay Mode
- **Location**: `server/models/advancedModels.js` (ReplayModel)
- **Utils**: `server/utils/advancedUtils.js` (ExecutionWithReplay)
- **Controller**: `server/controllers/advancedController.js` (saveReplay, getReplayData)
- **Database**: `replay_sessions`, `replay_steps`

**Key Functions**:
- Execute code and capture steps
- Parse variable state at each line
- Store execution metrics 
- Retrieve and reconstruct execution flow

### 2. Code Comparison
- **Location**: `server/models/advancedModels.js` (ComparisonModel)
- **Controller**: `server/controllers/advancedController.js` (getBestSubmissions, compareSubmission)
- **Database**: Uses existing `submissions` table

**Key Functions**:
- Rank by execution time, memory, size
- Calculate percentiles
- Generate benchmark stats
- Compare user vs best solutions

### 3. Compression Scoring
- **Location**: `server/models/advancedModels.js` (CompressionModel)
- **Utils**: `server/utils/advancedUtils.js` (CodeAnalyzer)
- **Controller**: `server/controllers/advancedController.js` (calculateCompressionScore)
- **Formula**: Based on characters, lines, complexity

**Key Functions**:
- Calculate compression score (0-100)
- Language-specific adjustments
- Problem-wide stats calculation

### 4. Battle Mode
- **Location**: `server/models/advancedModels.js` (BattleModel)
- **Utils**: `server/utils/advancedUtils.js` (BattleUtils)
- **Controller**: `server/controllers/advancedController.js` (createBattle, joinBattle, etc.)
- **WebSocket**: `server/sockets/battleSocket_advanced.js`
- **Database**: `battles`, `battle_participants`

**Key Functions**:
- Create battle rooms
- Manage participants
- Determine winners
- Broadcast real-time updates via WebSocket

### 5. Team Contests
- **Location**: `server/models/advancedModels.js` (TeamModel)
- **Controller**: `server/controllers/advancedController.js` (createTeam, createTeamContest, etc.)
- **WebSocket**: `server/sockets/contestSocket_advanced.js`
- **Database**: `teams`, `team_members`, `team_contests`, `team_scores`

**Key Functions**:
- Create teams and contests
- Manage memberships
- Record submissions
- Generate leaderboards

### 6. Interview Mode
- **Location**: `server/models/advancedModels.js` (InterviewModel)
- **Utils**: `server/utils/advancedUtils.js` (PerformanceCalc)
- **Controller**: `server/controllers/advancedController.js` (startInterview, submitInterview)
- **Database**: `interview_sessions`, `interview_reports`

**Key Functions**:
- Create sessions with problem lists
- Track submission progress
- Generate performance reports
- Calculate scores and levels

### 7. AI Code Explanation
- **Location**: `server/utils/advancedUtils.js` (AIExplainer, CodeAnalyzer)
- **Controller**: `server/controllers/advancedController.js` (explainCode)
- **External API**: OpenAI or equivalent

**Key Functions**:
- Build prompts for AI
- Call external API
- Analyze code metrics
- Return explanations with analysis

### 8. Offline Sync
- **Location**: `server/models/advancedModels.js` (OfflineSyncModel)
- **Controller**: `server/controllers/advancedController.js` (syncSubmissions, resolveConflict)
- **Database**: `offline_sync_log`

**Key Functions**:
- Log offline submissions
- Detect conflicts
- Resolve conflicts (keep local/server/merge)
- Sync history tracking

## Security Implementation

### Input Validation
- All inputs validated in `server/middlewares/advancedValidation.js`
- Code size limits (1MB max)
- SQL injection prevention via parameterized queries
- XSS prevention via input sanitization

### Authorization
- All endpoints require JWT authentication
- User ownership verification on private data
- Role-based access (OWNER, ADMIN, MEMBER for teams)
- WebSocket authentication via handshake

### Rate Limiting
- Battle creation: 20/15min per user
- AI explanation: 10/hour per user
- General API: 100/15min per IP
- Submission: 10/hour per user

### Error Handling
- Comprehensive error messages
- No sensitive data in responses
- Proper HTTP status codes
- Error logging for debugging

## Performance Optimization

### Database
- Indexed frequently-queried columns
- Compound indexes for complex queries
- Connection pooling via database.js
- Query optimization for leaderboards

### WebSocket
- Room-based broadcasting
- Namespace separation (/battle, /contest)
- Auto-cleanup of inactive rooms
- Limited data per broadcast

### Caching
- Leaderboard updates: 30s TTL
- Best submissions: 1h TTL
- Team data: 5min TTL
- User profile: 10min TTL

### Code Execution
- Timeout: 5 seconds max
- Memory limit: 256MB default
- Output size: 10MB max
- Temporary file cleanup

## Monitoring & Logging

### Key Metrics to Monitor
```javascript
// Track in logs
- Replay creation success rate
- Battle average completion time
- Contest leaderboard update frequency
- Interview session completion rate
- AI API response time
- Offline sync conflict rate
- Code execution success rate
```

### Suggested Monitoring Stack
```bash
# Application Performance
- Winston for logging
- Sentry for error tracking
- New Relic for APM

# Infrastructure
- PM2 for process management
- Prometheus for metrics
- Grafana for dashboards
```

## Scaling Considerations

### Single Server
- Suitable for <1000 concurrent users
- All features work out-of-box
- No additional configuration

### Multi-Server Deployment
```javascript
// 1. Use Redis adapter for Socket.IO
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient();
const subClient = pubClient.duplicate();

io.adapter(createAdapter(pubClient, subClient));

// 2. Use shared database (already configured)
// 3. Use Redis for cache layer
// 4. Use load balancer (nginx/HAProxy)
```

### Database Optimization
```sql
-- For high volume, consider partitioning:
ALTER TABLE submissions 
PARTITION BY RANGE (YEAR(created_at)) (
  PARTITION p2023 VALUES LESS THAN (2024),
  PARTITION p2024 VALUES LESS THAN (2025),
  PARTITION p2025 VALUES LESS THAN (2026)
);
```

## Troubleshooting

### WebSocket Connection Issues
```javascript
// Check Socket.IO setup
// Verify CORS configuration
// Check auth middleware
// Monitor socket logs
```

### Slow Leaderboard Queries
```sql
-- Add compound index
CREATE INDEX idx_contest_score 
ON team_scores (contest_id, total_score DESC, last_submission_time ASC);
```

### Out-of-Memory Errors
```javascript
// Reduce code execution timeout
// Limit replay step storage
// Archive old interview reports
```

### AI API Rate Limiting
```javascript
// Implement request queue
// Add exponential backoff
// Use caching for similar requests
```

## Deployment Checklist

- [ ] Database tables created and verified
- [ ] Environment variables configured
- [ ] Dependencies installed (npm install)
- [ ] All validation middlewares applied
- [ ] WebSocket authentication enabled
- [ ] Rate limiting enabled
- [ ] Error logging configured
- [ ] CORS settings correct
- [ ] SSL/TLS certificates installed
- [ ] AI API keys configured
- [ ] Database backups configured
- [ ] Monitoring/alerting set up
- [ ] Load testing completed
- [ ] Documentation updated
- [ ] Client code updated for new endpoints

## Client Integration

### Example Client Usage

```javascript
// React example
import io from 'socket.io-client';

// Battle Mode
const battleSocket = io('http://localhost:4000/battle', {
  auth: { token: userToken }
});

battleSocket.emit('join-battle', { battleId, userId });
battleSocket.on('battle-started', handleBattleStart);

// API calls
async function explainCode() {
  const response = await fetch('/api/ai/explain', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ code, language })
  });
  return response.json();
}

// Offline sync
async function syncOfflineSubmissions(submissions) {
  const response = await fetch('/api/sync/submissions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ submissions })
  });
  return response.json();
}
```

## Support & Documentation

- Full API documentation: [ADVANCED_FEATURES_API.md](./ADVANCED_FEATURES_API.md)
- Database schema: [server/config/schema.sql](./server/config/schema.sql)
- Controller implementations: [server/controllers/advancedController.js](./server/controllers/advancedController.js)
- Model definitions: [server/models/advancedModels.js](./server/models/advancedModels.js)
- Utility functions: [server/utils/advancedUtils.js](./server/utils/advancedUtils.js)

## Version & Support
- Version: 1.0.0
- Node.js: 16.0+
- MySQL: 5.7+
- Socket.IO: 4.0+
- Last Updated: January 2024
