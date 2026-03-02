#!/bin/bash
# CP Platform Backend - File Verification Script

echo "=========================================="
echo "CP Platform Backend - File Verification"
echo "=========================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

SERVER_DIR="server"
CREATED_FILES=0
MISSING_FILES=0

# Array of expected files
FILES=(
    # Config
    "config/database.js"
    "config/jwt.js"
    "config/config.js"
    "config/schema.sql"
    
    # Controllers
    "controllers/authController.js"
    "controllers/problemController.js"
    "controllers/advancedController.js"
    
    # Models
    "models/index.js"
    "models/advanced.js"
    
    # Middlewares
    "middlewares/auth.js"
    "middlewares/rateLimit.js"
    "middlewares/errorHandler.js"
    "middlewares/validation.js"
    
    # Utils
    "utils/codeRunner.js"
    "utils/helpers.js"
    
    # Routes
    "routes/api.js"
    
    # Sockets
    "sockets/battleSocket.js"
    "sockets/contestSocket.js"
    
    # Root
    "index.js"
    "package.json"
    ".env.example"
    ".gitignore"
    
    # Documentation
    "BACKEND_ARCHITECTURE.md"
    "QUICK_START.md"
    "IMPLEMENTATION_SUMMARY.md"
    "api_test.sh"
    
    # Directories
    "temp"
)

echo -e "${YELLOW}Checking Backend Files...${NC}\n"

for file in "${FILES[@]}"; do
    if [ -f "$SERVER_DIR/$file" ] || [ -d "$SERVER_DIR/$file" ]; then
        echo -e "${GREEN}✓${NC} $file"
        ((CREATED_FILES++))
    else
        echo -e "${RED}✗${NC} $file (MISSING)"
        ((MISSING_FILES++))
    fi
done

echo ""
echo "=========================================="
echo -e "Summary:"
echo -e "  Created: ${GREEN}$CREATED_FILES${NC}"
echo -e "  Missing: ${RED}$MISSING_FILES${NC}"
echo "=========================================="
echo ""

if [ $MISSING_FILES -eq 0 ]; then
    echo -e "${GREEN}✓ All backend files verified!${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. cd server"
    echo "  2. npm install"
    echo "  3. mysql < config/schema.sql"
    echo "  4. cp .env.example .env"
    echo "  5. npm run dev"
else
    echo -e "${RED}✗ Some files are missing!${NC}"
    echo "Please check the file paths."
fi

echo ""
