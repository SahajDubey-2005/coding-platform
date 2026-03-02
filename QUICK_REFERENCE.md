# CP Platform Advanced Features - Quick Reference

## 📁 File Structure

```
server/
├── models/
│   └── advancedModels.js              ← 8 models with 40+ functions
├── controllers/
│   └── advancedController.js          ← 32 endpoint handlers
├── routes/
│   └── advancedRoutes.js              ← 32 API routes
├── sockets/
│   ├── battleSocket_advanced.js       ← Battle real-time events
│   └── contestSocket_advanced.js      ← Contest real-time events
├── utils/
│   └── advancedUtils.js               ← 6 utility modules
├── middlewares/
│   └── advancedValidation.js          ← 10 validation functions
└── config/
    └── schema.sql                     ← 15 database tables
```

## 🔑 Key Classes & Models

### ReplayModel
```javascript
createReplaySession()      // Create replay record
saveReplayStep()          // Save execution step
getReplaySession()        // Fetch complete replay
getUserReplays()          // Get user's replay history
```

### ComparisonModel
```javascript
getBestSubmissions()      // Get top solutions
getComparisonStats()      // Compare with benchmarks
calculatePercentile()     // Calculate percentile ranking
```

### CompressionModel
```javascript
calculateAndSaveScore()   // Calculate code compression score
calculateScore()          // Scoring algorithm
getCompressionStats()     // Problem-wide statistics
```

### BattleModel
```javascript
createBattle()            // Create battle room
joinBattle()              // Add participant
submitBattleCode()        // Submit solution
completeBattle()          // End battle and determine winner
getBattle()               // Get battle details
getUserBattles()          // Get battle history
```

### TeamModel
```javascript
createTeam()              // Create team
addTeamMember()           // Add to team
createContest()           // Create contest
recordTeamSubmission()    // Record submission
getContestLeaderboard()   // Get leaderboard
getTeam()                 // Get team info
```

### InterviewModel
```javascript
startSession()            // Begin interview
submitSolution()          // Submit to interview
generateReport()          // Create performance report
getSession()              // Get session info
getReport()               // Get interview report
```

### OfflineSyncModel
```javascript
logOfflineSubmission()    // Log offline action
syncSubmissions()         // Sync offline data
resolveConflict()         // Resolve conflicts
getSyncHistory()          // Get sync history
```

## 🔌 API Endpoints (32 total)

### Code Replay (3 endpoints)
```
POST   /api/replay/save                 Save replay data
GET    /api/replay/:submissionId        Get replay
GET    /api/replay/history              Get history
```

### Code Comparison (2 endpoints)
```
GET    /api/submissions/best/:problemId Best solutions
GET    /api/submissions/:submissionId/compare Compare
```

### Compression Scoring (2 endpoints)
```
POST   /api/compression/calculate       Calculate score
GET    /api/compression/stats/:problemId Get stats
```

### Battle Mode (5 endpoints)
```
POST   /api/battle/create               Create battle
POST   /api/battle/:battleId/join       Join battle
GET    /api/battle/:battleId            Get battle
POST   /api/battle/:battleId/submit     Submit code
GET    /api/battle/history              Get history
```

### Teams (3 endpoints)
```
POST   /api/teams                       Create team
GET    /api/teams/:teamId               Get team
POST   /api/teams/:teamId/join          Join team
```

### Team Contests (2 endpoints)
```
POST   /api/team-contests               Create contest
GET    /api/team-contests/:contestId/leaderboard Leaderboard
```

### Interview Mode (3 endpoints)
```
POST   /api/interview/start             Start interview
POST   /api/interview/:sessionId/submit Submit solution
GET    /api/interview/report/:reportId  Get report
```

### AI Explanation (1 endpoint)
```
POST   /api/ai/explain                  Explain code
```

### Offline Sync (3 endpoints)
```
POST   /api/sync/submissions            Sync offline
POST   /api/sync/conflicts/:logId/resolve Resolve conflict
GET    /api/sync/history                Get history
```

### Status (1 endpoint)
```
GET    /api/advanced/status             Feature status
```

## 🔌 WebSocket Events

### Battle Namespace: `/battle`

**Client → Server**
```javascript
socket.emit('join-battle', { battleId, userId })
socket.emit('submit-code', { battleId, userId, submissionId, status })
socket.emit('battle-message', { battleId, userId, message })
socket.emit('leave-battle', { battleId, userId })
```

**Server → Client**
```javascript
socket.on('join-success', data)
socket.on('battle-status-update', data)
socket.on('battle-started', data)
socket.on('submission-update', data)
socket.on('battle-completed', data)
socket.on('message-received', data)
socket.on('participant-left', data)
socket.on('error', data)
```

### Contest Namespace: `/contest`

**Client → Server**
```javascript
socket.emit('join-contest', { contestId, teamId, userId })
socket.emit('contest-submission', { contestId, teamId, problemId, submissionId, isAccepted })
socket.emit('team-message', { teamId, userId, userName, message })
socket.emit('request-leaderboard', { contestId })
socket.emit('leave-contest', { contestId, userId })
```

**Server → Client**
```javascript
socket.on('leaderboard-update', data)
socket.on('user-joined-contest', data)
socket.on('submission-recorded', data)
socket.on('team-message-received', data)
socket.on('announcement', data)
socket.on('contest-status-update', data)
socket.on('error', data)
```

## 📊 Database Tables (15)

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| replay_sessions | Replay metadata | submission_id, user_id, total_steps |
| replay_steps | Execution steps | replay_session_id, step_number, variables |
| battles | Battle records | problem_id, status, winner_id |
| battle_participants | Battle players | battle_id, user_id, submission_id |
| teams | Team info | name, owner_id, member_count |
| team_members | Membership | team_id, user_id, role |
| team_contests | Contests | name, problems, status, duration |
| team_scores | Leaderboard | contest_id, team_id, total_score |
| interview_sessions | Interview data | user_id, problems_assigned, status |
| interview_reports | Performance | interview_session_id, accuracy, score |
| offline_sync_log | Sync history | user_id, submission_id, sync_status |

## 🔐 Validation Rules

### Code Input
- Max size: 1MB
- Required fields: code, language
- Languages: python, javascript, java, cpp, c

### Battle Creation
- problemId: required, must exist
- duration: 60-3600 seconds

### Team Input
- name: 1-100 characters
- description: max 500 characters
- isPublic: boolean

### Contest Input
- name: 1-150 characters
- problems: array, min 1
- duration: 300-2592000 seconds (5min-30days)

### Interview
- problemIds: array, max 10 problems
- duration: 300-7200 seconds (5min-2hrs)

### AI Explanation
- code: max 10KB
- language: required

## 🛡️ Rate Limits

| Feature | Limit | Window |
|---------|-------|--------|
| Battle Creation | 20 | 15 min |
| AI Explanation | 10 | 1 hour |
| Submissions | 10 | 1 hour |
| General API | 100 | 15 min |

## 🚀 Deployment

### 1. Database
```bash
mysql -u root -p < server/config/schema.sql
```

### 2. Environment Variables
```env
AI_API_KEY=sk-...
AI_SERVICE_URL=https://api.openai.com/v1/chat/completions
ENABLE_REPLAY=true
ENABLE_BATTLE=true
ENABLE_INTERVIEW=true
ENABLE_OFFLINE_SYNC=true
ENABLE_AI=true
```

### 3. Start Server
```bash
cd server
npm install
npm start
```

### 4. Verify
```bash
curl http://localhost:4000/api/advanced/status
```

## 💡 Usage Examples

### Create Battle
```javascript
const response = await fetch('/api/battle/create', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    problemId: 123,
    duration: 300
  })
});
const { battle } = await response.json();
```

### Explain Code
```javascript
const response = await fetch('/api/ai/explain', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    code: 'def hello(): print("world")',
    language: 'python'
  })
});
const { explanation, analysis } = await response.json();
```

### WebSocket Battle
```javascript
const socket = io('http://localhost:4000/battle', {
  auth: { userId: user.id }
});

// Join battle
socket.emit('join-battle', { battleId: 789, userId: user.id });

// Listen for battle start
socket.on('battle-started', (data) => {
  console.log('Battle started:', data);
});

// Submit code
socket.emit('submit-code', {
  battleId: 789,
  userId: user.id,
  submissionId: 999,
  status: 'ACCEPTED'
});
```

### Interview Mode
```javascript
const response = await fetch('/api/interview/start', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    problemIds: [1, 2, 3],
    duration: 1800
  })
});
const { sessionId } = await response.json();
```

## 📈 Performance Targets

| Operation | Target Time |
|-----------|-------------|
| GET endpoint | < 200ms |
| POST endpoint | < 500ms |
| WebSocket event | < 100ms |
| Leaderboard update | < 1s |
| Replay retrieval | < 500ms |

## 🐛 Common Errors

| Error | Solution |
|-------|----------|
| 401 Unauthorized | Check JWT token |
| 403 Forbidden | Verify user ownership |
| 404 Not Found | Resource doesn't exist |
| 400 Bad Request | Check validation errors |
| 429 Too Many Requests | Rate limit exceeded, wait before retry |
| 500 Server Error | Check server logs |

## 📚 Documentation

- **API Docs**: [ADVANCED_FEATURES_API.md](./ADVANCED_FEATURES_API.md) (1500+ lines)
- **Setup Guide**: [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) (800+ lines)
- **Integration**: [INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)

## ⚡ Quick Wins

### Enable Feature
Set in `.env`:
```env
ENABLE_BATTLE=true
ENABLE_AI=true
```

### Test Endpoint
```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/api/advanced/status
```

### Monitor WebSocket
```javascript
io.on('connection', (socket) => {
  console.log('Connected:', socket.id);
  socket.on('disconnect', () => console.log('Disconnected'));
});
```

### Debug Validation
Check `server/middlewares/advancedValidation.js` for all rules

---

**Last Updated**: January 2024
**Version**: 1.0.0
**Status**: Production Ready ✅
