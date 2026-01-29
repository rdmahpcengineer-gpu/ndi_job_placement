# Sweet Hand Braids - Agent Assignment & Coordination

## Multi-Agent Architecture

This document defines the agent roles, responsibilities, and coordination protocols for developing the Sweet Hand Braids production website.

---

## Agent Definitions

### 1. Infrastructure Agent
**Scope:** Project setup, build configuration, deployment pipeline


**Assigned Files:**
- `package.json`
- `vite.config.js`
- `.env.example`
- `amplify.yml`
- `.github/workflows/amplify-deploy.yml`

**Tasks:**
- [ ] Initialize Vite project
- [ ] Configure build for AWS Amplify
- [ ] Set up GitHub Actions workflow
- [ ] Create environment variable templates

---

### 2. Google Calendar Integration Agent
**Scope:** Calendar API, availability, booking sync

**Assigned Files:**
- `js/calendar.js`
- Calendar UI section in `index.html`

**Tasks:**
- [ ] Initialize Google API client
- [ ] Fetch calendar availability (free/busy)
- [ ] Render dynamic calendar grid
- [ ] Create booking events on Google Calendar
- [ ] Real-time sync polling

**API Dependencies:**
- Google Calendar API v3
- OAuth 2.0 authentication flow

---

### 3. Vapi Voice Integration Agent
**Scope:** AI voice calls, click-to-call functionality

**Assigned Files:**
- `js/vapi.js`
- Call button UI in `index.html`

**Tasks:**
- [ ] Initialize Vapi SDK
- [ ] Implement click-to-call button
- [ ] Handle call lifecycle events
- [ ] UI state management (ringing, active, ended)

**API Dependencies:**
- Vapi Web SDK
- WebRTC for voice

---

### 4. Chat Widget Agent
**Scope:** AI chat interface, n8n webhook integration

**Assigned Files:**
- `js/chat.js`
- Chat widget UI in `index.html`

**Tasks:**
- [ ] Build chat bubble interface
- [ ] Connect to n8n chat webhook
- [ ] Handle message send/receive
- [ ] Typing indicators, timestamps
- [ ] Conversation history

---

### 5. Booking Flow Agent
**Scope:** Booking form, n8n webhook submission

**Assigned Files:**
- `js/booking.js`
- Booking form in `index.html`

**Tasks:**
- [ ] Validate booking form data
- [ ] Submit to n8n booking webhook
- [ ] Handle confirmation response
- [ ] Trigger calendar sync

---

### 6. Frontend UI Agent
**Scope:** Branding, styling, responsive design

**Assigned Files:**
- `index.html`
- `css/main.css`
- `css/animations.css`

**Tasks:**
- [ ] Rebrand to "Sweet Hand Braids"
- [ ] Update business info
- [ ] Extract inline styles to CSS files
- [ ] Ensure mobile responsiveness
- [ ] WCAG 2.1 AA accessibility

---

## Coordination Protocol

### File Locking
Before editing a file:
1. Check `.agent-state/current-tasks.json` for locks
2. Acquire lock by adding your agent ID
3. Complete work and release lock
4. If conflict, log to `.agent-state/conflicts.log`

### Dependency Order
```
Infrastructure → Frontend UI → Calendar → Chat → Vapi → Booking
```

### Communication
Agents share state via:
- `.agent-state/current-tasks.json` - Active tasks
- `.agent-state/completed-tasks.json` - Finished work
- `.agent-state/dependencies.json` - Inter-agent dependencies

---

## Quality Gates

Before marking any task complete:
- [ ] Code linted (no errors)
- [ ] No console errors in browser
- [ ] Responsive at all breakpoints
- [ ] Accessibility audit passes
- [ ] Cross-browser tested
