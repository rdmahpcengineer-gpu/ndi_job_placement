/**
 * Sweet Hand Braids - Booking Flow
 * Handle booking form submission and n8n webhook integration
 */

import { getSelection, createAppointment, resetCalendar } from './calendar.js';

// Configuration
const BOOKING_CONFIG = {
    webhookUrl: import.meta.env.VITE_N8N_BOOKING_WEBHOOK || '',
    minNameLength: 2,
    phoneRegex: /^[\d\s\-\+\(\)]{10,}$/
};

// State
let selectedService = null;
let isSubmitting = false;

/**
 * Initialize booking module
 */
export function initBooking() {
    setupEventListeners();
    console.log('Booking module initialized');
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Service selection buttons
    document.querySelectorAll('.style-select-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const service = e.target.dataset.service;
            const price = e.target.dataset.price;
            selectService(service, price);
        });
    });

    // Confirm booking button
    const confirmBtn = document.getElementById('confirm-booking-btn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', submitBooking);
    }

    // Book buttons that scroll to booking section
    const heroBookBtn = document.getElementById('hero-book-btn');
    const navBookBtn = document.getElementById('nav-book-btn');

    if (heroBookBtn) {
        heroBookBtn.addEventListener('click', scrollToBooking);
    }

    if (navBookBtn) {
        navBookBtn.addEventListener('click', scrollToBooking);
    }

    // Form input listeners for validation
    const nameInput = document.getElementById('client-name');
    const phoneInput = document.getElementById('client-phone');

    if (nameInput) {
        nameInput.addEventListener('input', validateForm);
    }

    if (phoneInput) {
        phoneInput.addEventListener('input', validateForm);
    }
}

/**
 * Select a service
 */
export function selectService(service, price) {
    selectedService = { name: service, price };

    // Update display
    const serviceEl = document.getElementById('selected-service');
    if (serviceEl) {
        serviceEl.textContent = `${service} - $${price}+`;
    }

    // Scroll to booking section
    scrollToBooking();

    // Update button state
    validateForm();
}

/**
 * Scroll to booking section
 */
function scrollToBooking() {
    const bookingSection = document.getElementById('booking');
    if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth' });
    }
}

/**
 * Validate booking form
 */
function validateForm() {
    const nameInput = document.getElementById('client-name');
    const phoneInput = document.getElementById('client-phone');
    const confirmBtn = document.getElementById('confirm-booking-btn');

    if (!confirmBtn) return false;

    const { date, time } = getSelection();

    const hasService = selectedService !== null;
    const hasDate = date !== null;
    const hasTime = time !== null;
    const hasName = nameInput && nameInput.value.trim().length >= BOOKING_CONFIG.minNameLength;
    const hasPhone = phoneInput && BOOKING_CONFIG.phoneRegex.test(phoneInput.value);

    const isValid = hasService && hasDate && hasTime && hasName && hasPhone;

    confirmBtn.disabled = !isValid || isSubmitting;

    return isValid;
}

/**
 * Submit booking
 */
async function submitBooking() {
    if (!validateForm() || isSubmitting) return;

    isSubmitting = true;
    const confirmBtn = document.getElementById('confirm-booking-btn');
    const originalText = confirmBtn.textContent;
    confirmBtn.textContent = 'Booking...';
    confirmBtn.disabled = true;

    try {
        // Gather booking data
        const { date, time } = getSelection();
        const bookingData = {
            service: selectedService.name,
            price: selectedService.price,
            date: date.toISOString().split('T')[0],
            dateTime: time.dateTime,
            time: time.time,
            clientName: document.getElementById('client-name').value.trim(),
            phone: document.getElementById('client-phone').value.trim(),
            email: document.getElementById('client-email')?.value.trim() || ''
        };

        // Create calendar event
        const calendarResult = await createAppointment(bookingData);

        // Send to n8n webhook
        const webhookResult = await sendToWebhook(bookingData, calendarResult);

        if (calendarResult.success || webhookResult.success) {
            // Success!
            showSuccess(bookingData);
            resetForm();
        } else {
            throw new Error('Booking failed');
        }

    } catch (error) {
        console.error('Booking error:', error);
        showError('Unable to complete booking. Please try again or call us directly.');
    } finally {
        isSubmitting = false;
        confirmBtn.textContent = originalText;
        validateForm();
    }
}

/**
 * Send booking to n8n webhook
 */
async function sendToWebhook(bookingData, calendarResult) {
    if (!BOOKING_CONFIG.webhookUrl) {
        console.warn('Booking webhook not configured');
        return { success: true, message: 'Webhook not configured (demo mode)' };
    }

    try {
        const response = await fetch(BOOKING_CONFIG.webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: 'booking',
                ...bookingData,
                calendarEventId: calendarResult.appointmentId || null,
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
        // Don't fail the whole booking if webhook fails
        return { success: true, message: 'Webhook error (booking still created)' };
    }
}

/**
 * Show success message
 */
function showSuccess(bookingData) {
    // Create success modal
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[200] flex items-center justify-center p-4';
    modal.innerHTML = `
    <div class="absolute inset-0 bg-black/80" onclick="this.parentElement.remove()"></div>
    <div class="glass-card rounded-3xl p-8 md:p-12 max-w-md relative z-10 text-center animate-scale-in">
      <div class="size-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
        <span class="material-symbols-outlined text-4xl text-white">check</span>
      </div>
      <h3 class="text-2xl font-black mb-4">Booking Confirmed!</h3>
      <p class="text-white/70 mb-6">
        Your ${bookingData.service} appointment is scheduled for<br>
        <strong class="text-white">${formatDate(bookingData.date)} at ${bookingData.time}</strong>
      </p>
      <p class="text-sm text-white/50 mb-8">
        A confirmation will be sent to your phone. We'll see you soon!
      </p>
      <button onclick="this.closest('.fixed').remove()" class="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:brightness-110 transition-all">
        Close
      </button>
    </div>
  `;

    document.body.appendChild(modal);

    // Also show toast
    showToast('Appointment booked successfully!', 'success');
}

/**
 * Show error message
 */
function showError(message) {
    showToast(message, 'error');
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.className = `toast ${type}`;

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => toast.classList.remove('show'), 4000);
}

/**
 * Reset booking form
 */
function resetForm() {
    selectedService = null;

    // Reset service display
    const serviceEl = document.getElementById('selected-service');
    if (serviceEl) {
        serviceEl.textContent = 'Choose a style above';
    }

    // Reset form inputs
    const nameInput = document.getElementById('client-name');
    const phoneInput = document.getElementById('client-phone');
    const emailInput = document.getElementById('client-email');

    if (nameInput) nameInput.value = '';
    if (phoneInput) phoneInput.value = '';
    if (emailInput) emailInput.value = '';

    // Reset calendar
    resetCalendar();
}

/**
 * Format date for display
 */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * Get current booking data
 */
export function getBookingData() {
    const { date, time } = getSelection();

    return {
        service: selectedService,
        date,
        time,
        clientName: document.getElementById('client-name')?.value.trim() || '',
        phone: document.getElementById('client-phone')?.value.trim() || '',
        email: document.getElementById('client-email')?.value.trim() || ''
    };
}

// Export state
export { selectedService, isSubmitting };
