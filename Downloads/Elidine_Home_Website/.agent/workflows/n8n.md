---
description: How to set up n8n webhook backend for bookings and chat
---

# n8n Webhook Integration Workflow

## Prerequisites
- n8n instance (cloud or self-hosted)
- Access to create workflows
- Webhook nodes available

## Step 1: Create Booking Webhook

1. Open n8n and create a new workflow
2. Add a **Webhook** node as trigger:
   - **HTTP Method**: POST
   - **Path**: `booking`
   - **Authentication**: None (or add header auth)
3. Copy the Production Webhook URL

### Booking Webhook Data Format

```json
{
  "type": "booking",
  "client": "Jane Doe",
  "phone": "+1234567890",
  "email": "jane@example.com",
  "service": "Knotless Braids",
  "date": "2024-02-15",
  "time": "10:00 AM",
  "notes": "First time client",
  "timestamp": "2024-02-10T14:30:00Z",
  "source": "sweethandbraids.com"
}
```

4. Add processing nodes:
   - **Google Calendar** node to create event
   - **Email** node to send confirmation
   - **Respond to Webhook** node for success/error

## Step 2: Create Chat Webhook

1. Create another workflow for chat
2. Add **Webhook** node:
   - **HTTP Method**: POST
   - **Path**: `chat`
3. Copy the Production Webhook URL

### Chat Webhook Data Format

```json
{
  "type": "chat",
  "message": "What are your prices?",
  "conversationId": "conv_123abc",
  "timestamp": "2024-02-10T14:35:00Z"
}
```

4. Add AI processing:
   - **OpenAI** or **Anthropic** node for response
   - **Respond to Webhook** with AI reply

## Step 3: Configure Environment

Add to your `.env` file:

```bash
VITE_N8N_BOOKING_WEBHOOK=https://your-n8n.app.n8n.cloud/webhook/booking
VITE_N8N_CHAT_WEBHOOK=https://your-n8n.app.n8n.cloud/webhook/chat
```

## Step 4: Test Integration

// turbo
1. Start development server:
```bash
npm run dev
```

2. Fill out booking form and submit
3. Check n8n execution history
4. Verify data flows correctly
5. Test chat widget messages

## Webhook Response Format

### Booking Success
```json
{
  "status": "confirmed",
  "appointmentId": "evt_abc123",
  "message": "Your appointment is confirmed for Feb 15 at 10 AM"
}
```

### Booking Error
```json
{
  "status": "error",
  "message": "That time slot is no longer available"
}
```

### Chat Response
```json
{
  "status": "success",
  "reply": "Our knotless braids start at $180. Would you like to book an appointment?",
  "conversationId": "conv_123abc"
}
```

## Troubleshooting

- **Webhook not receiving**: Check URL is production (not test)
- **CORS errors**: Add custom response headers in n8n
- **Timeout**: Ensure workflow completes quickly (<10s)
