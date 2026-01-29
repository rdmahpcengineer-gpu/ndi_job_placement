/**
 * Sweet Hand Braids - Vapi AI Voice Integration
 * Click-to-call functionality with AI voice agent
 */

// Configuration - loaded from environment
const VAPI_CONFIG = {
    apiKey: import.meta.env.VITE_VAPI_API_KEY || '',
    assistantId: import.meta.env.VITE_VAPI_ASSISTANT_ID || '',
    phoneNumber: '+1 405 410 2860'
};

// Call states
const CALL_STATE = {
    IDLE: 'idle',
    CONNECTING: 'connecting',
    ACTIVE: 'active',
    ENDED: 'ended'
};

// State
let vapiInstance = null;
let currentCallState = CALL_STATE.IDLE;
let callDuration = 0;
let durationInterval = null;

/**
 * Initialize Vapi SDK
 */
export async function initVapi() {
    if (!VAPI_CONFIG.apiKey || !VAPI_CONFIG.assistantId) {
        console.warn('Vapi credentials not configured. Call button will use direct phone link.');
        setupFallbackMode();
        return false;
    }

    try {
        // Dynamically import Vapi SDK
        const { default: Vapi } = await import('https://cdn.jsdelivr.net/npm/@vapi-ai/web@latest/+esm');

        vapiInstance = new Vapi(VAPI_CONFIG.apiKey);

        // Set up event listeners
        vapiInstance.on('call-start', handleCallStart);
        vapiInstance.on('call-end', handleCallEnd);
        vapiInstance.on('speech-start', handleSpeechStart);
        vapiInstance.on('speech-end', handleSpeechEnd);
        vapiInstance.on('error', handleError);

        console.log('Vapi SDK initialized');
        return true;
    } catch (error) {
        console.error('Failed to initialize Vapi:', error);
        setupFallbackMode();
        return false;
    }
}

/**
 * Start a voice call
 */
export async function startCall() {
    if (!vapiInstance) {
        console.log('Vapi not initialized, using fallback');
        window.location.href = `tel:${VAPI_CONFIG.phoneNumber.replace(/\s/g, '')}`;
        return;
    }

    try {
        updateCallState(CALL_STATE.CONNECTING);

        await vapiInstance.start({
            assistantId: VAPI_CONFIG.assistantId,
            assistant: {
                firstMessage: "Hello! Thank you for calling Sweet Hand Braids. I'm here to help you book an appointment or answer any questions about our services. How can I assist you today?"
            }
        });
    } catch (error) {
        console.error('Failed to start call:', error);
        updateCallState(CALL_STATE.IDLE);
        showToast('Unable to connect call. Please try again.', 'error');
    }
}

/**
 * End the current call
 */
export function endCall() {
    if (!vapiInstance) return;

    try {
        vapiInstance.stop();
        updateCallState(CALL_STATE.ENDED);
        setTimeout(() => updateCallState(CALL_STATE.IDLE), 2000);
    } catch (error) {
        console.error('Failed to end call:', error);
    }
}

/**
 * Toggle call (start or end)
 */
export function toggleCall() {
    if (currentCallState === CALL_STATE.IDLE || currentCallState === CALL_STATE.ENDED) {
        startCall();
    } else if (currentCallState === CALL_STATE.ACTIVE) {
        endCall();
    }
}

/**
 * Handle call start event
 */
function handleCallStart() {
    console.log('Call started');
    updateCallState(CALL_STATE.ACTIVE);
    startDurationTimer();
}

/**
 * Handle call end event
 */
function handleCallEnd() {
    console.log('Call ended');
    updateCallState(CALL_STATE.ENDED);
    stopDurationTimer();

    // Reset to idle after a short delay
    setTimeout(() => {
        updateCallState(CALL_STATE.IDLE);
    }, 3000);
}

/**
 * Handle speech start (AI or user speaking)
 */
function handleSpeechStart() {
    const callBtn = document.getElementById('call-btn');
    if (callBtn) {
        callBtn.classList.add('speaking');
    }
}

/**
 * Handle speech end
 */
function handleSpeechEnd() {
    const callBtn = document.getElementById('call-btn');
    if (callBtn) {
        callBtn.classList.remove('speaking');
    }
}

/**
 * Handle errors
 */
function handleError(error) {
    console.error('Vapi error:', error);
    updateCallState(CALL_STATE.IDLE);
    showToast('Call error: ' + error.message, 'error');
}

/**
 * Update call state and UI
 */
function updateCallState(state) {
    currentCallState = state;

    const callBtn = document.getElementById('call-btn');
    const heroCallBtn = document.getElementById('hero-call-btn');

    if (!callBtn) return;

    // Remove all state classes
    callBtn.classList.remove('calling', 'active', 'ended');

    // Update button based on state
    switch (state) {
        case CALL_STATE.CONNECTING:
            callBtn.classList.add('calling');
            callBtn.innerHTML = '<span class="material-symbols-outlined text-2xl animate-pulse">phone_in_talk</span>';
            break;

        case CALL_STATE.ACTIVE:
            callBtn.classList.add('active');
            callBtn.innerHTML = '<span class="material-symbols-outlined text-2xl">call_end</span>';
            break;

        case CALL_STATE.ENDED:
            callBtn.classList.add('ended');
            callBtn.innerHTML = '<span class="material-symbols-outlined text-2xl">check</span>';
            break;

        case CALL_STATE.IDLE:
        default:
            callBtn.innerHTML = '<span class="material-symbols-outlined text-2xl">call</span>';
            break;
    }

    // Update hero call button if exists
    if (heroCallBtn) {
        if (state === CALL_STATE.ACTIVE) {
            heroCallBtn.innerHTML = '<span class="material-symbols-outlined">call_end</span> End Call';
        } else {
            heroCallBtn.innerHTML = '<span class="material-symbols-outlined">call</span> Call Now';
        }
    }
}

/**
 * Start call duration timer
 */
function startDurationTimer() {
    callDuration = 0;
    durationInterval = setInterval(() => {
        callDuration++;
        updateDurationDisplay();
    }, 1000);
}

/**
 * Stop call duration timer
 */
function stopDurationTimer() {
    if (durationInterval) {
        clearInterval(durationInterval);
        durationInterval = null;
    }
}

/**
 * Update duration display (if we want to show it)
 */
function updateDurationDisplay() {
    const minutes = Math.floor(callDuration / 60);
    const seconds = callDuration % 60;
    const formatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    // Could update a duration display element here
    console.log('Call duration:', formatted);
}

/**
 * Setup fallback mode (direct phone link)
 */
function setupFallbackMode() {
    const callBtn = document.getElementById('call-btn');
    const heroCallBtn = document.getElementById('hero-call-btn');

    if (callBtn) {
        callBtn.addEventListener('click', () => {
            window.location.href = `tel:${VAPI_CONFIG.phoneNumber.replace(/\s/g, '')}`;
        });
    }

    if (heroCallBtn) {
        heroCallBtn.addEventListener('click', () => {
            window.location.href = `tel:${VAPI_CONFIG.phoneNumber.replace(/\s/g, '')}`;
        });
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    // Check if toast exists, create if not
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.className = `toast ${type}`;

    // Show toast
    setTimeout(() => toast.classList.add('show'), 10);

    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Get current call state
 */
export function getCallState() {
    return currentCallState;
}

/**
 * Check if Vapi is ready
 */
export function isVapiReady() {
    return vapiInstance !== null;
}

// Export state and toggles
export { currentCallState, CALL_STATE };
