---
description: How to set up Google Calendar integration for booking
---

# Google Calendar Integration Workflow

## Prerequisites
- Google Cloud Console account
- Google Calendar API enabled
- OAuth 2.0 credentials created

## Step 1: Enable Google Calendar API

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create or select a project
3. Navigate to APIs & Services > Library
4. Search for "Google Calendar API"
5. Click Enable

## Step 2: Create OAuth Credentials

1. Navigate to APIs & Services > Credentials
2. Click "Create Credentials" > "OAuth client ID"
3. Select "Web application"
4. Add authorized JavaScript origins:
   - `http://localhost:5173` (development)
   - `https://www.sweethandbraids.com` (production)
5. Download the client configuration JSON

## Step 3: Get Calendar ID

1. Open [Google Calendar](https://calendar.google.com)
2. Click the three dots next to your calendar
3. Select "Settings and sharing"
4. Scroll to "Integrate calendar"
5. Copy the "Calendar ID" (looks like: `xxx@group.calendar.google.com`)

## Step 4: Configure Environment

Add these to your `.env` file:

```bash
VITE_GOOGLE_API_KEY=AIzaSy...your_api_key
VITE_GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
VITE_GOOGLE_CALENDAR_ID=your_calendar_id@group.calendar.google.com
```

## Step 5: Test Integration

// turbo
1. Start development server:
```bash
npm run dev
```

2. Open browser and navigate to calendar section
3. Verify calendar loads with current month
4. Click a date and check time slots appear
5. Submit a test booking
6. Verify appointment appears in Google Calendar

## Troubleshooting

- **CORS errors**: Ensure domain is in authorized origins
- **Auth fails**: Check client ID is correct
- **No slots showing**: Verify calendar ID and API key
