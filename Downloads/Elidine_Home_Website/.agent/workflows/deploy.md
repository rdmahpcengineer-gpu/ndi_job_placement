---
description: How to deploy Sweet Hand Braids website to AWS Amplify
---

# AWS Amplify Deployment Workflow

## Prerequisites
- GitHub repository connected to AWS Amplify
- AWS Amplify app configured
- Environment variables set in Amplify console

## Steps

1. Ensure all changes are committed:
```bash
git add .
git commit -m "feat: update website"
```

// turbo
2. Push to main branch to trigger deployment:
```bash
git push origin main
```

3. Monitor deployment in AWS Amplify Console:
- Go to AWS Amplify Console
- Select "sweethandbraids" app
- Watch build progress under "Hosting > All apps"

4. Verify deployment:
- Visit https://www.sweethandbraids.com
- Check all integrations work (calendar, chat, call)
- Test mobile responsiveness

## Environment Variables Required in Amplify

Set these in Amplify Console > App settings > Environment variables:

| Variable | Description |
|----------|-------------|
| VITE_GOOGLE_API_KEY | Google Calendar API key |
| VITE_GOOGLE_CLIENT_ID | Google OAuth Client ID |
| VITE_GOOGLE_CALENDAR_ID | Target calendar ID |
| VITE_VAPI_API_KEY | Vapi API key |
| VITE_VAPI_ASSISTANT_ID | Vapi assistant ID |
| VITE_N8N_BOOKING_WEBHOOK | n8n booking webhook URL |
| VITE_N8N_CHAT_WEBHOOK | n8n chat webhook URL |

## Troubleshooting

- **Build fails**: Check amplify.yml syntax and npm dependencies
- **404 errors**: Verify `dist` is set as baseDirectory
- **API not working**: Confirm environment variables are set correctly
