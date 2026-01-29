# Sweet Hand Braids

Luxury hair braiding services in Garland, TX.

🌐 **Live Site:** [www.sweethandbraids.com](https://www.sweethandbraids.com)

## Features

- 📅 **Real-time Google Calendar** - Book appointments with live availability
- 📞 **AI Voice Agent** - Click-to-call with Vapi AI
- 💬 **AI Chat Widget** - Instant answers via n8n webhook
- ⚡ **Fast & Responsive** - Optimized for all devices

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Start development server
npm run dev
```

## Environment Variables

Configure in `.env`:

| Variable | Description |
|----------|-------------|
| `VITE_GOOGLE_API_KEY` | Google Calendar API key |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `VITE_GOOGLE_CALENDAR_ID` | Target calendar ID |
| `VITE_VAPI_API_KEY` | Vapi API key |
| `VITE_VAPI_ASSISTANT_ID` | Vapi assistant ID |
| `VITE_N8N_BOOKING_WEBHOOK` | n8n booking webhook |
| `VITE_N8N_CHAT_WEBHOOK` | n8n chat webhook |

## Deployment

Deployed via GitHub Actions to AWS Amplify. Push to `main` to deploy.

## Contact

📍 1969 Arapaho Road apt 2010, Garland TX 75044  
📞 +1 (405) 410-2860

---

© 2024 Sweet Hand Braids. All rights reserved.
