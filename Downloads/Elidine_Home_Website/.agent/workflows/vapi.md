---
description: How to set up Vapi AI voice call integration
---

# Vapi Voice Integration Workflow

## Prerequisites
- Vapi account at [vapi.ai](https://vapi.ai)
- Phone number purchased or configured
- AI assistant created

## Step 1: Create Vapi Account

1. Go to [Vapi Dashboard](https://dashboard.vapi.ai)
2. Sign up or log in
3. Navigate to Settings > API Keys
4. Create a new API key or copy existing

## Step 2: Create AI Assistant

1. Go to Assistants in Vapi Dashboard
2. Click "Create Assistant"
3. Configure:
   - **Name**: Sweet Hand Braids Concierge
   - **Voice**: Select preferred voice
   - **System Prompt**: 
     ```
     You are a friendly concierge for Sweet Hand Braids, a luxury hair braiding salon in Garland, TX. 
     Help customers book appointments, answer questions about services and pricing, and provide information about the salon.
     Address: 1969 Arapaho Road apt 2010, Garland TX 75044
     Phone: +1 405 410 2860
     ```
4. Save and copy the Assistant ID

## Step 3: Configure Phone Number

1. Go to Phone Numbers in Vapi Dashboard
2. Either:
   - Import existing number: +1 405 410 2860
   - Or purchase a new number
3. Link the assistant to the phone number

## Step 4: Configure Environment

Add to your `.env` file:

```bash
VITE_VAPI_API_KEY=vapi_...your_api_key
VITE_VAPI_ASSISTANT_ID=ast_...your_assistant_id
```

## Step 5: Test Integration

// turbo
1. Start development server:
```bash
npm run dev
```

2. Click the call button on the website
3. Allow microphone access when prompted
4. Speak to the AI assistant
5. End the call and verify it worked

## Voice Call Flow

```
User clicks "Call" button
         ↓
Vapi SDK initializes
         ↓
WebRTC connection established
         ↓
AI assistant answers
         ↓
Conversation happens
         ↓
User or AI ends call
         ↓
Call summary logged (optional)
```

## Troubleshooting

- **Microphone not working**: Check browser permissions
- **Call won't connect**: Verify API key and assistant ID
- **No audio**: Check WebRTC firewall rules
