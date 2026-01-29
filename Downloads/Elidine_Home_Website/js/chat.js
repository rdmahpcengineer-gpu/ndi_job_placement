/**
 * Sweet Hand Braids - AI Chat Widget
 * Chat interface connected to n8n webhook backend
 */

// Configuration - loaded from environment
const CHAT_CONFIG = {
    webhookUrl: import.meta.env.VITE_N8N_CHAT_WEBHOOK || '',
    welcomeMessage: "Hello! Welcome to Sweet Hand Braids. How can I help you today?",
    agentName: "Sweet Hand Braids",
    maxHistoryLength: 50
};

// State
let chatOpen = false;
let conversationId = null;
let messageHistory = [];
let isTyping = false;

/**
 * Initialize chat widget
 */
export function initChat() {
    // Generate conversation ID
    conversationId = generateConversationId();

    // Setup event listeners
    setupChatListeners();

    // Load history from session storage
    loadHistory();

    console.log('Chat widget initialized');
}

/**
 * Setup event listeners for chat widget
 */
function setupChatListeners() {
    const chatToggle = document.getElementById('chat-toggle');
    const closeChat = document.getElementById('close-chat');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-chat');

    if (chatToggle) {
        chatToggle.addEventListener('click', toggleChat);
    }

    if (closeChat) {
        closeChat.addEventListener('click', closePanel);
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }

    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }
}

/**
 * Toggle chat panel visibility
 */
export function toggleChat() {
    const panel = document.getElementById('chat-panel');
    const toggle = document.getElementById('chat-toggle');

    if (!panel) return;

    chatOpen = !chatOpen;

    if (chatOpen) {
        panel.classList.remove('hidden');
        panel.classList.add('active', 'widget-entrance');
        toggle.innerHTML = '<span class="material-symbols-outlined text-2xl">close</span>';

        // Focus input
        const input = document.getElementById('chat-input');
        if (input) input.focus();
    } else {
        closePanel();
    }
}

/**
 * Close chat panel
 */
function closePanel() {
    const panel = document.getElementById('chat-panel');
    const toggle = document.getElementById('chat-toggle');

    if (!panel) return;

    chatOpen = false;
    panel.classList.add('hidden');
    panel.classList.remove('active');
    toggle.innerHTML = '<span class="material-symbols-outlined text-2xl">chat</span>';
}

/**
 * Send a message
 */
export async function sendMessage(text = null) {
    const input = document.getElementById('chat-input');
    const message = text || (input ? input.value.trim() : '');

    if (!message) return;

    // Clear input
    if (input) input.value = '';

    // Add user message to UI
    addMessageToUI(message, 'sent');

    // Save to history
    addToHistory({ role: 'user', content: message });

    // Show typing indicator
    showTypingIndicator();

    // Send to webhook
    try {
        const response = await sendToWebhook(message);
        hideTypingIndicator();

        if (response && response.reply) {
            addMessageToUI(response.reply, 'received');
            addToHistory({ role: 'assistant', content: response.reply });
        } else {
            addMessageToUI("I'm sorry, I couldn't process that. Please try again.", 'received');
        }
    } catch (error) {
        hideTypingIndicator();
        console.error('Chat error:', error);

        // Fallback response
        const fallbackResponse = getFallbackResponse(message);
        addMessageToUI(fallbackResponse, 'received');
        addToHistory({ role: 'assistant', content: fallbackResponse });
    }
}

/**
 * Send message to n8n webhook
 */
async function sendToWebhook(message) {
    if (!CHAT_CONFIG.webhookUrl) {
        console.warn('Chat webhook not configured, using fallback responses');
        return { reply: getFallbackResponse(message) };
    }

    try {
        const response = await fetch(CHAT_CONFIG.webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: 'chat',
                message,
                conversationId,
                history: messageHistory.slice(-10), // Send last 10 messages for context
                timestamp: new Date().toISOString(),
                source: 'sweethandbraids.com'
            })
        });

        if (!response.ok) {
            throw new Error('Webhook request failed');
        }

        return await response.json();
    } catch (error) {
        console.error('Webhook error:', error);
        throw error;
    }
}

/**
 * Get fallback response (when webhook not available)
 */
function getFallbackResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Simple keyword-based responses
    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('how much')) {
        return "Our services start at $120 for Stitch Cornrows, $180 for Knotless Braids, and $250 for Goddess Locs. Would you like to book an appointment?";
    }

    if (lowerMessage.includes('book') || lowerMessage.includes('appointment') || lowerMessage.includes('schedule')) {
        return "You can book an appointment using our calendar above, or call us at +1 (405) 410-2860. What style are you interested in?";
    }

    if (lowerMessage.includes('address') || lowerMessage.includes('location') || lowerMessage.includes('where')) {
        return "We're located at 1969 Arapaho Road apt 2010, Garland TX 75044. We're easy to find and have convenient parking!";
    }

    if (lowerMessage.includes('hour') || lowerMessage.includes('open') || lowerMessage.includes('time')) {
        return "We're open Monday through Friday 9 AM - 6 PM, and Saturday 10 AM - 4 PM. We're closed on Sundays.";
    }

    if (lowerMessage.includes('knotless')) {
        return "Our Knotless Braids start at $180 and typically take 4-6 hours depending on length and size. They're gentle on your edges and last 4-8 weeks!";
    }

    if (lowerMessage.includes('locs') || lowerMessage.includes('goddess')) {
        return "Goddess Locs start at $250 and are perfect for a bohemian look. They typically last 6-8 weeks. Would you like to book a consultation?";
    }

    if (lowerMessage.includes('cornrow')) {
        return "Our Stitch Cornrows start at $120 and typically take 2-4 hours. They're great for a clean, sleek look!";
    }

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return "Hello! Welcome to Sweet Hand Braids. I can help you with booking appointments, pricing info, or answer questions about our services. What would you like to know?";
    }

    if (lowerMessage.includes('thank')) {
        return "You're welcome! Is there anything else I can help you with?";
    }

    // Default response
    return "Thanks for your message! For the best assistance, please call us at +1 (405) 410-2860 or use the booking calendar above. Is there a specific service you're interested in?";
}

/**
 * Add message to UI
 */
function addMessageToUI(text, type) {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    const messageEl = document.createElement('div');
    messageEl.className = `chat-message ${type} message-in`;
    messageEl.textContent = text;

    container.appendChild(messageEl);

    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
}

/**
 * Show typing indicator
 */
function showTypingIndicator() {
    isTyping = true;
    const container = document.getElementById('chat-messages');
    if (!container) return;

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator glass-card-deep rounded-2xl rounded-tl-none';
    indicator.id = 'typing-indicator';
    indicator.innerHTML = '<span></span><span></span><span></span>';

    container.appendChild(indicator);
    container.scrollTop = container.scrollHeight;
}

/**
 * Hide typing indicator
 */
function hideTypingIndicator() {
    isTyping = false;
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

/**
 * Add message to history
 */
function addToHistory(message) {
    messageHistory.push({
        ...message,
        timestamp: new Date().toISOString()
    });

    // Trim history if too long
    if (messageHistory.length > CHAT_CONFIG.maxHistoryLength) {
        messageHistory = messageHistory.slice(-CHAT_CONFIG.maxHistoryLength);
    }

    // Save to session storage
    saveHistory();
}

/**
 * Save history to session storage
 */
function saveHistory() {
    try {
        sessionStorage.setItem('chat_history', JSON.stringify(messageHistory));
        sessionStorage.setItem('conversation_id', conversationId);
    } catch (e) {
        console.warn('Could not save chat history:', e);
    }
}

/**
 * Load history from session storage
 */
function loadHistory() {
    try {
        const history = sessionStorage.getItem('chat_history');
        const savedConvoId = sessionStorage.getItem('conversation_id');

        if (history && savedConvoId) {
            messageHistory = JSON.parse(history);
            conversationId = savedConvoId;

            // Render history to UI
            const container = document.getElementById('chat-messages');
            if (container && messageHistory.length > 0) {
                container.innerHTML = ''; // Clear welcome message
                messageHistory.forEach(msg => {
                    const type = msg.role === 'user' ? 'sent' : 'received';
                    addMessageToUI(msg.content, type);
                });
            }
        }
    } catch (e) {
        console.warn('Could not load chat history:', e);
    }
}

/**
 * Generate unique conversation ID
 */
function generateConversationId() {
    return 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Clear chat history
 */
export function clearHistory() {
    messageHistory = [];
    conversationId = generateConversationId();

    const container = document.getElementById('chat-messages');
    if (container) {
        container.innerHTML = `
      <div class="chat-message received glass-card-deep p-4 rounded-2xl rounded-tl-none text-sm">
        ${CHAT_CONFIG.welcomeMessage}
      </div>
    `;
    }

    sessionStorage.removeItem('chat_history');
    sessionStorage.removeItem('conversation_id');
}

/**
 * Check if chat is open
 */
export function isChatOpen() {
    return chatOpen;
}

// Export state
export { chatOpen, conversationId, messageHistory };
