---
description: How to develop locally and run the Sweet Hand Braids website
---

# Local Development Workflow

## Prerequisites
- Node.js 20+ installed
- npm or yarn package manager
- Required API credentials in `.env`

## Step 1: Install Dependencies

// turbo
```bash
npm install
```

## Step 2: Set Up Environment

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Fill in your credentials in `.env`:
```bash
VITE_GOOGLE_API_KEY=your_key
VITE_GOOGLE_CLIENT_ID=your_client_id
VITE_GOOGLE_CALENDAR_ID=your_calendar_id
VITE_VAPI_API_KEY=your_vapi_key
VITE_VAPI_ASSISTANT_ID=your_assistant_id
VITE_N8N_BOOKING_WEBHOOK=your_webhook_url
VITE_N8N_CHAT_WEBHOOK=your_chat_webhook_url
```

## Step 3: Start Development Server

// turbo
```bash
npm run dev
```

The site will be available at `http://localhost:5173`

## Step 4: Development Tasks

### Making Changes
- Edit `index.html` for structure changes
- Edit `css/main.css` for styling
- Edit `js/*.js` for functionality

### Hot Reload
Vite automatically reloads when you save changes.

## Step 5: Build for Production

// turbo
```bash
npm run build
```

This creates optimized files in the `dist/` directory.

## Step 6: Preview Production Build

// turbo
```bash
npm run preview
```

Preview at `http://localhost:4173`

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with HMR |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Check for code issues |

## Troubleshooting

- **Port in use**: Kill process on port 5173 or use `npm run dev -- --port 3000`
- **Module not found**: Run `npm install` again
- **Env vars not working**: Restart dev server after changing `.env`
