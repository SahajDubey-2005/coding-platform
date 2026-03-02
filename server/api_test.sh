#!/bin/bash
# CP Platform Backend - API Testing Script
# Usage: bash api_test.sh

API_URL="http://localhost:4000"
TOKEN=""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}CP Platform Backend - API Testing${NC}\n"

# 1. HEALTH CHECK
echo -e "${YELLOW}[1] Health Check${NC}"
curl -s -X GET "$API_URL/health" | jq '.'
echo -e "\n"

# 2. SIGNUP
echo -e "${YELLOW}[2] Signup${NC}"
SIGNUP_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser'$(date +%s)'",
    "email": "test'$(date +%s)'@example.com",
    "password": "Test12345",
    "confirmPassword": "Test12345"
  }')

echo "$SIGNUP_RESPONSE" | jq '.'

# Extract token from signup response
TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.data.token')
USER_ID=$(echo "$SIGNUP_RESPONSE" | jq -r '.data.userId')
EMAIL=$(echo "$SIGNUP_RESPONSE" | jq -r '.data.email')

echo -e "Token: ${GREEN}$TOKEN${NC}"
echo -e "UserID: ${GREEN}$USER_ID${NC}"
echo -e "\n"

# 3. LOGIN
echo -e "${YELLOW}[3] Login${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "'$EMAIL'",
    "password": "Test12345"
  }')

echo "$LOGIN_RESPONSE" | jq '.'
TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token')
echo -e "Token: ${GREEN}$TOKEN${NC}\n"

# 4. GET PROFILE
echo -e "${YELLOW}[4] Get User Profile${NC}"
curl -s -X GET "$API_URL/api/auth/profile" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 5. UPDATE PROFILE
echo -e "${YELLOW}[5] Update User Profile${NC}"
curl -s -X PUT "$API_URL/api/auth/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "displayName": "Test User Pro",
    "bio": "Competitive programmer and coder"
  }' | jq '.'
echo -e "\n"

# 6. GET LEADERBOARD
echo -e "${YELLOW}[6] Get Leaderboard${NC}"
curl -s -X GET "$API_URL/api/auth/leaderboard?limit=5&offset=0" | jq '.'
echo -e "\n"

# 7. GET ALL PROBLEMS
echo -e "${YELLOW}[7] Get All Problems${NC}"
curl -s -X GET "$API_URL/api/problems?limit=10&offset=0" | jq '.'
echo -e "\n"

# 8. CREATE PROBLEM (Admin)
echo -e "${YELLOW}[8] Create Problem${NC}"
PROBLEM_RESPONSE=$(curl -s -X POST "$API_URL/api/problems" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Simple Sum",
    "description": "Add two numbers and return the result",
    "difficulty": "EASY",
    "topic": "Math",
    "tags": ["basic", "math"],
    "timeLimit": 1000,
    "memoryLimit": 256,
    "testCases": [
      {
        "input": "1\n2",
        "output": "3"
      },
      {
        "input": "10\n20",
        "output": "30"
      }
    ]
  }')

echo "$PROBLEM_RESPONSE" | jq '.'
PROBLEM_ID=$(echo "$PROBLEM_RESPONSE" | jq -r '.data.id')
echo -e "Problem ID: ${GREEN}$PROBLEM_ID${NC}\n"

# 9. GET SINGLE PROBLEM
echo -e "${YELLOW}[9] Get Single Problem${NC}"
curl -s -X GET "$API_URL/api/problems/$PROBLEM_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 10. GET TEST CASES (Admin)
echo -e "${YELLOW}[10] Get Test Cases${NC}"
curl -s -X GET "$API_URL/api/problems/$PROBLEM_ID/test-cases" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 11. SUBMIT CODE (C++)
echo -e "${YELLOW}[11] Submit C++ Code${NC}"
SUBMISSION_RESPONSE=$(curl -s -X POST "$API_URL/api/submissions/submit" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "problemId": '$PROBLEM_ID',
    "code": "#include<iostream>\nusing namespace std;\nint main() {\n    int a, b;\n    cin >> a >> b;\n    cout << (a + b);\n    return 0;\n}",
    "language": "cpp"
  }')

echo "$SUBMISSION_RESPONSE" | jq '.'
SUBMISSION_ID=$(echo "$SUBMISSION_RESPONSE" | jq -r '.data.submissionId')
STATUS=$(echo "$SUBMISSION_RESPONSE" | jq -r '.data.status')
echo -e "Submission ID: ${GREEN}$SUBMISSION_ID${NC}"
echo -e "Status: ${GREEN}$STATUS${NC}\n"

# 12. SUBMIT CODE (Python)
echo -e "${YELLOW}[12] Submit Python Code${NC}"
PYTHON_SUBMISSION=$(curl -s -X POST "$API_URL/api/submissions/submit" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "problemId": '$PROBLEM_ID',
    "code": "a = int(input())\nb = int(input())\nprint(a + b)",
    "language": "python"
  }')

echo "$PYTHON_SUBMISSION" | jq '.'
PYTHON_SUB_ID=$(echo "$PYTHON_SUBMISSION" | jq -r '.data.submissionId')
echo -e "\n"

# 13. GET USER SUBMISSIONS
echo -e "${YELLOW}[13] Get User Submissions for Problem${NC}"
curl -s -X GET "$API_URL/api/submissions/$PROBLEM_ID?limit=5" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 14. GET REPLAY DATA
echo -e "${YELLOW}[14] Get Code Replay Data${NC}"
curl -s -X GET "$API_URL/api/replay/$SUBMISSION_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 15. GET BEST SUBMISSIONS
echo -e "${YELLOW}[15] Get Best Submissions for Problem${NC}"
curl -s -X GET "$API_URL/api/submissions/best/$PROBLEM_ID?limit=3" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 16. GET COMPRESSION SCORE
echo -e "${YELLOW}[16] Get Compression Score${NC}"
curl -s -X GET "$API_URL/api/compression/$SUBMISSION_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 17. CREATE TEAM
echo -e "${YELLOW}[17] Create Team${NC}"
TEAM_RESPONSE=$(curl -s -X POST "$API_URL/api/teams" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Competitive Coders",
    "description": "Team of passionate programmers"
  }')

echo "$TEAM_RESPONSE" | jq '.'
TEAM_ID=$(echo "$TEAM_RESPONSE" | jq -r '.data.teamId')
echo -e "Team ID: ${GREEN}$TEAM_ID${NC}\n"

# 18. GET TEAM
echo -e "${YELLOW}[18] Get Team${NC}"
curl -s -X GET "$API_URL/api/teams/$TEAM_ID" | jq '.'
echo -e "\n"

# 19. CREATE BATTLE
echo -e "${YELLOW}[19] Create Battle${NC}"
BATTLE_RESPONSE=$(curl -s -X POST "$API_URL/api/battle/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "problemId": '$PROBLEM_ID'
  }')

echo "$BATTLE_RESPONSE" | jq '.'
BATTLE_ID=$(echo "$BATTLE_RESPONSE" | jq -r '.data.battleId')
echo -e "Battle ID: ${GREEN}$BATTLE_ID${NC}\n"

# 20. GET BATTLE
echo -e "${YELLOW}[20] Get Battle Status${NC}"
curl -s -X GET "$API_URL/api/battle/$BATTLE_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 21. START INTERVIEW
echo -e "${YELLOW}[21] Start Interview Mode${NC}"
INTERVIEW_RESPONSE=$(curl -s -X POST "$API_URL/api/interview/start" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "duration": 1800,
    "problemCount": 3
  }')

echo "$INTERVIEW_RESPONSE" | jq '.'
INTERVIEW_ID=$(echo "$INTERVIEW_RESPONSE" | jq -r '.data.sessionId')
echo -e "Interview Session ID: ${GREEN}$INTERVIEW_ID${NC}\n"

# 22. SUBMIT INTERVIEW
echo -e "${YELLOW}[22] Submit Interview${NC}"
REPORT_RESPONSE=$(curl -s -X POST "$API_URL/api/interview/$INTERVIEW_ID/submit" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}')

echo "$REPORT_RESPONSE" | jq '.'
REPORT_ID=$(echo "$REPORT_RESPONSE" | jq -r '.data.reportId')
echo -e "Report ID: ${GREEN}$REPORT_ID${NC}\n"

# 23. GET INTERVIEW REPORT
echo -e "${YELLOW}[23] Get Interview Report${NC}"
curl -s -X GET "$API_URL/api/interview/report/$REPORT_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo -e "\n"

# 24. EXPLAIN CODE
echo -e "${YELLOW}[24] Explain Code${NC}"
curl -s -X POST "$API_URL/api/ai/explain" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "int main() { cout << \"Hello\"; return 0; }",
    "language": "cpp"
  }' | jq '.'
echo -e "\n"

# 25. SYNC OFFLINE SUBMISSIONS
echo -e "${YELLOW}[25] Sync Offline Submissions${NC}"
curl -s -X POST "$API_URL/api/sync/submissions" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "submissions": [
      {
        "id": "'$PYTHON_SUB_ID'",
        "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'"
      }
    ]
  }' | jq '.'
echo -e "\n"

echo -e "${GREEN}✓ All API tests completed!${NC}"
echo -e "\nSummary:"
echo -e "  - User ID: ${GREEN}$USER_ID${NC}"
echo -e "  - Token: ${GREEN}${TOKEN:0:20}...${NC}"
echo -e "  - Problem ID: ${GREEN}$PROBLEM_ID${NC}"
echo -e "  - Submission ID: ${GREEN}$SUBMISSION_ID${NC}"
echo -e "  - Team ID: ${GREEN}$TEAM_ID${NC}"
echo -e "  - Battle ID: ${GREEN}$BATTLE_ID${NC}"
echo -e "  - Interview ID: ${GREEN}$INTERVIEW_ID${NC}"
