# Sweet Hand Braids - Skills Library

## Overview
This document defines reusable skill patterns for integrating external services. Each skill provides configuration templates and implementation guidance.

---

## Skill: Google Calendar Integration

**Purpose:** Real-time calendar availability and appointment booking

### Configuration Template
```javascript
const GCAL_CONFIG = {
  apiKey: process.env.GOOGLE_API_KEY,
  clientId: process.env.GOOGLE_CLIENT_ID,
  calendarId: process.env.GOOGLE_CALENDAR_ID,
  scopes: [
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/calendar.events'
  ],
  discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest']
};
```

### Implementation Pattern
```javascript
// 1. Initialize Google API
async function initGoogleCalendar() {
  await gapi.load('client:auth2', async () => {
    await gapi.client.init(GCAL_CONFIG);
  });
}

// 2. Fetch availability
async function getAvailableSlots(date) {
  const response = await gapi.client.calendar.freebusy.query({
    timeMin: startOfDay(date).toISOString(),
    timeMax: endOfDay(date).toISOString(),
    items: [{ id: GCAL_CONFIG.calendarId }]
  });
  return parseFreeBusy(response.result);
}

// 3. Create appointment
async function createAppointment(booking) {
  const event = {
    summary: `${booking.service} - ${booking.clientName}`,
    description: `Phone: ${booking.phone}\nNotes: ${booking.notes}`,
    start: { dateTime: booking.startTime, timeZone: 'America/Chicago' },
    end: { dateTime: booking.endTime, timeZone: 'America/Chicago' }
  };
  return gapi.client.calendar.events.insert({
    calendarId: GCAL_CONFIG.calendarId,
    resource: event
  });
}
```

### Error Handling
- Handle OAuth token expiry with silent refresh
- Fallback to static slots if API fails
- Log errors to console with user-friendly message

---

## Skill: Vapi Voice Integration

**Purpose:** AI-powered voice calls via browser

### Configuration Template
```javascript
const VAPI_CONFIG = {
  apiKey: process.env.VAPI_API_KEY,
  assistantId: process.env.VAPI_ASSISTANT_ID,
  phoneNumber: '+1 405 410 2860'
};
```

### Implementation Pattern
```javascript
import Vapi from '@vapi-ai/web';

let vapiInstance = null;
let callState = 'idle'; // idle, ringing, active, ended

// 1. Initialize Vapi
function initVapi() {
  vapiInstance = new Vapi(VAPI_CONFIG.apiKey);
  
  vapiInstance.on('call-start', () => {
    callState = 'active';
    updateCallUI();
  });
  
  vapiInstance.on('call-end', () => {
    callState = 'ended';
    updateCallUI();
  });
}

// 2. Start call
async function startCall() {
  callState = 'ringing';
  updateCallUI();
  
  await vapiInstance.start({
    assistantId: VAPI_CONFIG.assistantId,
    context: getBookingContext()
  });
}

// 3. End call
function endCall() {
  vapiInstance.stop();
  callState = 'idle';
  updateCallUI();
}
```

### UI States
| State | Button Text | Icon | Action |
|-------|-------------|------|--------|
| idle | "Call Us" | phone | startCall() |
| ringing | "Calling..." | loading | disabled |
| active | "End Call" | phone_disabled | endCall() |
| ended | "Call Again" | phone | startCall() |

---

## Skill: n8n Webhook Integration

**Purpose:** Backend automation for bookings and chat

### Configuration Template
```javascript
const N8N_CONFIG = {
  bookingWebhook: process.env.N8N_BOOKING_WEBHOOK,
  chatWebhook: process.env.N8N_CHAT_WEBHOOK,
  calendarSyncWebhook: process.env.N8N_CALENDAR_SYNC_WEBHOOK
};
```

### Implementation Pattern
```javascript
// Generic webhook sender
async function sendToWebhook(webhookUrl, data) {
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        timestamp: new Date().toISOString(),
        source: 'sweethandbraids.com'
      })
    });
    return response.json();
  } catch (error) {
    console.error('Webhook failed:', error);
    throw error;
  }
}

// Booking submission
async function submitBooking(booking) {
  return sendToWebhook(N8N_CONFIG.bookingWebhook, {
    type: 'booking',
    client: booking.clientName,
    phone: booking.phone,
    service: booking.service,
    date: booking.date,
    time: booking.time
  });
}

// Chat message
async function sendChatMessage(message, conversationId) {
  return sendToWebhook(N8N_CONFIG.chatWebhook, {
    type: 'chat',
    message,
    conversationId,
    userAgent: navigator.userAgent
  });
}
```

### Response Handling
- Success: `{ status: 'confirmed', appointmentId: 'xxx' }`
- Error: `{ status: 'error', message: 'Slot unavailable' }`

---

## Skill: AWS Amplify Deployment

**Purpose:** CI/CD deployment via GitHub Actions

### amplify.yml Template
```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

### GitHub Actions Workflow
```yaml
name: Deploy to Amplify
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Trigger Amplify Deploy
        run: |
          curl -X POST "${{ secrets.AMPLIFY_WEBHOOK_URL }}"
```

---

## Skill: Chat Widget UI

**Purpose:** Floating chat bubble with message interface

### HTML Structure
```html
<div id="chat-widget" class="chat-widget">
  <div class="chat-bubble" onclick="toggleChat()">
    <span class="material-symbols-outlined">chat</span>
  </div>
  <div class="chat-panel hidden">
    <div class="chat-header">
      <span>Sweet Hand Braids Concierge</span>
      <button onclick="toggleChat()">×</button>
    </div>
    <div class="chat-messages" id="chat-messages"></div>
    <div class="chat-input">
      <input type="text" placeholder="Type a message..." id="chat-input">
      <button onclick="sendMessage()">Send</button>
    </div>
  </div>
</div>
```

### CSS Styles
```css
.chat-widget {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: 1000;
}

.chat-bubble {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.chat-panel {
  position: absolute;
  bottom: 80px;
  right: 0;
  width: 350px;
  height: 450px;
  background: var(--background-dark);
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}
```

---

## Environment Variables Summary

```bash
# Google Calendar
GOOGLE_API_KEY=your_api_key
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CALENDAR_ID=your_calendar_id

# Vapi
VAPI_API_KEY=your_vapi_key
VAPI_ASSISTANT_ID=your_assistant_id

# n8n Webhooks
N8N_BOOKING_WEBHOOK=https://your-n8n-instance/webhook/booking
N8N_CHAT_WEBHOOK=https://your-n8n-instance/webhook/chat
N8N_CALENDAR_SYNC_WEBHOOK=https://your-n8n-instance/webhook/calendar-sync

# AWS Amplify
AMPLIFY_APP_ID=your_app_id
AMPLIFY_WEBHOOK_URL=https://webhooks.amplify.aws-region.amazonaws.com/...
```
