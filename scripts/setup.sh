#!/bin/bash

# Setup script for Moose Lodge #620 Event Calendar System
# This script verifies environment configuration and helps with initial setup

set -e  # Exit on error

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Moose Lodge #620 Calendar Setup${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Check if .env.local exists
check_env_file() {
    echo -e "${BLUE}Checking environment configuration...${NC}"

    if [ ! -f "$PROJECT_ROOT/.env.local" ]; then
        echo -e "${YELLOW}Warning: .env.local file not found${NC}"
        echo -e "Creating .env.local from .env.example..."

        if [ -f "$PROJECT_ROOT/.env.example" ]; then
            cp "$PROJECT_ROOT/.env.example" "$PROJECT_ROOT/.env.local"
            echo -e "${GREEN}Created .env.local${NC}"
            echo -e "${YELLOW}Please edit .env.local with your configuration before proceeding${NC}"
            exit 1
        else
            echo -e "${RED}Error: .env.example not found${NC}"
            exit 1
        fi
    else
        echo -e "${GREEN}✓ .env.local found${NC}"
    fi
}

# Load environment variables
load_env() {
    if [ -f "$PROJECT_ROOT/.env.local" ]; then
        export $(cat "$PROJECT_ROOT/.env.local" | grep -v '^#' | xargs)
    fi
}

# Check required environment variables
check_env_vars() {
    echo -e "\n${BLUE}Checking required environment variables...${NC}"

    local missing_vars=()

    # Check MONGODB_URI
    if [ -z "$MONGODB_URI" ]; then
        missing_vars+=("MONGODB_URI")
    else
        echo -e "${GREEN}✓ MONGODB_URI is set${NC}"
    fi

    # Check NEXTAUTH_URL
    if [ -z "$NEXTAUTH_URL" ]; then
        missing_vars+=("NEXTAUTH_URL")
    else
        echo -e "${GREEN}✓ NEXTAUTH_URL is set${NC}"
    fi

    # Check NEXTAUTH_SECRET
    if [ -z "$NEXTAUTH_SECRET" ]; then
        missing_vars+=("NEXTAUTH_SECRET")
    else
        echo -e "${GREEN}✓ NEXTAUTH_SECRET is set${NC}"

        # Check if it's the default value
        if [[ "$NEXTAUTH_SECRET" == *"your-secret-key-here"* ]]; then
            echo -e "${YELLOW}  Warning: NEXTAUTH_SECRET appears to be the default value${NC}"
            echo -e "${YELLOW}  Generate a secure secret with: openssl rand -base64 32${NC}"
        fi
    fi

    if [ ${#missing_vars[@]} -gt 0 ]; then
        echo -e "\n${RED}Error: Missing required environment variables:${NC}"
        for var in "${missing_vars[@]}"; do
            echo -e "${RED}  - $var${NC}"
        done
        echo -e "\n${YELLOW}Please update .env.local with the required values${NC}"
        exit 1
    fi
}

# Check if Node.js is installed
check_node() {
    echo -e "\n${BLUE}Checking Node.js installation...${NC}"

    if ! command -v node &> /dev/null; then
        echo -e "${RED}Error: Node.js is not installed${NC}"
        echo -e "Please install Node.js 20.19 or higher from https://nodejs.org"
        exit 1
    fi

    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓ Node.js $NODE_VERSION installed${NC}"
}

# Check if npm is installed
check_npm() {
    echo -e "\n${BLUE}Checking npm installation...${NC}"

    if ! command -v npm &> /dev/null; then
        echo -e "${RED}Error: npm is not installed${NC}"
        exit 1
    fi

    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✓ npm $NPM_VERSION installed${NC}"
}

# Install dependencies if needed
check_dependencies() {
    echo -e "\n${BLUE}Checking dependencies...${NC}"

    if [ ! -d "$PROJECT_ROOT/node_modules" ]; then
        echo -e "${YELLOW}Installing dependencies...${NC}"
        cd "$PROJECT_ROOT"
        npm install
        echo -e "${GREEN}✓ Dependencies installed${NC}"
    else
        echo -e "${GREEN}✓ Dependencies already installed${NC}"
    fi
}

# Test MongoDB connection
test_mongodb() {
    echo -e "\n${BLUE}Testing MongoDB connection...${NC}"

    # Create a temporary test script
    cat > /tmp/test-mongo.js << 'EOF'
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
}

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('MongoDB connection successful');
        mongoose.connection.close();
        process.exit(0);
    })
    .catch((error) => {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    });

// Timeout after 10 seconds
setTimeout(() => {
    console.error('MongoDB connection timeout');
    process.exit(1);
}, 10000);
EOF

    cd "$PROJECT_ROOT"
    if node /tmp/test-mongo.js; then
        echo -e "${GREEN}✓ MongoDB connection successful${NC}"
    else
        echo -e "${RED}✗ MongoDB connection failed${NC}"
        echo -e "${YELLOW}Please check your MONGODB_URI in .env.local${NC}"
        rm /tmp/test-mongo.js
        exit 1
    fi

    rm /tmp/test-mongo.js
}

# Offer to create admin user
offer_create_admin() {
    echo -e "\n${BLUE}Admin User Setup${NC}"
    echo -e "Would you like to create an admin user now? (y/n): "
    read -r response

    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo -e "\n${BLUE}Creating admin user...${NC}"
        cd "$PROJECT_ROOT"
        npx tsx scripts/create-admin.ts
    else
        echo -e "${YELLOW}Skipping admin user creation${NC}"
        echo -e "You can create an admin user later by running:"
        echo -e "  ${BLUE}npx tsx scripts/create-admin.ts${NC}"
    fi
}

# Offer to seed sample events
offer_seed_events() {
    echo -e "\n${BLUE}Sample Events${NC}"
    echo -e "Would you like to seed sample events? (y/n): "
    read -r response

    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo -e "\n${BLUE}Seeding sample events...${NC}"
        cd "$PROJECT_ROOT"

        # Create a temporary seed script
        cat > /tmp/seed-events.js << 'EOF'
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    eventType: {
      type: String,
      enum: ['bingo', 'meeting', 'social', 'fundraiser', 'sports', 'other'],
      default: 'other',
    },
    location: String,
    isRecurring: { type: Boolean, default: false },
    recurrencePattern: {
      type: String,
      enum: ['weekly', 'custom'],
    },
    recurrenceDays: [Number],
    seriesId: String,
  },
  { timestamps: true }
);

const Event = mongoose.models.Event || mongoose.model('Event', eventSchema);

const sampleEvents = [
  {
    title: 'Weekly Bingo',
    description: 'Join us for our weekly bingo night! Doors open at 6:30 PM, games start at 7:00 PM.',
    date: new Date('2025-01-20T19:00:00'),
    startTime: '19:00',
    endTime: '21:00',
    eventType: 'bingo',
    location: 'Main Hall',
    isRecurring: false,
  },
  {
    title: 'Monthly Board Meeting',
    description: 'Regular monthly meeting for board members.',
    date: new Date('2025-01-25T18:00:00'),
    startTime: '18:00',
    endTime: '20:00',
    eventType: 'meeting',
    location: 'Conference Room',
    isRecurring: false,
  },
  {
    title: 'Community Potluck',
    description: 'Bring a dish to share and enjoy an evening with fellow members!',
    date: new Date('2025-02-01T18:00:00'),
    startTime: '18:00',
    endTime: '21:00',
    eventType: 'social',
    location: 'Main Hall',
    isRecurring: false,
  },
  {
    title: 'Charity Fundraiser',
    description: 'Annual fundraiser for local charities. All proceeds go to community support programs.',
    date: new Date('2025-02-14T17:00:00'),
    startTime: '17:00',
    endTime: '22:00',
    eventType: 'fundraiser',
    location: 'Main Hall',
    isRecurring: false,
  },
];

async function seedEvents() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if events already exist
    const count = await Event.countDocuments();
    if (count > 0) {
      console.log(`Database already has ${count} events. Skipping seed.`);
      await mongoose.connection.close();
      process.exit(0);
    }

    await Event.insertMany(sampleEvents);
    console.log(`Successfully seeded ${sampleEvents.length} sample events`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding events:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedEvents();
EOF

        if node /tmp/seed-events.js; then
            echo -e "${GREEN}✓ Sample events seeded successfully${NC}"
        else
            echo -e "${RED}✗ Failed to seed sample events${NC}"
        fi

        rm /tmp/seed-events.js
    else
        echo -e "${YELLOW}Skipping sample events${NC}"
    fi
}

# Display completion message
show_completion() {
    echo -e "\n${GREEN}========================================${NC}"
    echo -e "${GREEN}Setup Complete!${NC}"
    echo -e "${GREEN}========================================${NC}\n"

    echo -e "Next steps:\n"
    echo -e "  1. Start the development server:"
    echo -e "     ${BLUE}npm run dev${NC}\n"

    echo -e "  2. Open your browser to:"
    echo -e "     ${BLUE}http://localhost:3000${NC} - Public calendar"
    echo -e "     ${BLUE}http://localhost:3000/admin${NC} - Admin panel\n"

    echo -e "  3. For production deployment, see:"
    echo -e "     ${BLUE}docs/deployment.md${NC}\n"

    echo -e "${YELLOW}Important Security Notes:${NC}"
    echo -e "  - Change the default admin password immediately"
    echo -e "  - Generate a secure NEXTAUTH_SECRET for production"
    echo -e "  - Never commit .env.local to version control\n"
}

# Main execution
main() {
    check_env_file
    load_env
    check_env_vars
    check_node
    check_npm
    check_dependencies
    test_mongodb
    offer_create_admin
    offer_seed_events
    show_completion
}

# Run main function
main
