/**
 * Sweet Hand Braids - Google Calendar Integration
 * Real-time calendar availability and appointment booking
 */

// Configuration - loaded from environment
const GCAL_CONFIG = {
    apiKey: import.meta.env.VITE_GOOGLE_API_KEY || '',
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    calendarId: import.meta.env.VITE_GOOGLE_CALENDAR_ID || '',
    scopes: 'https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.events',
    discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest']
};

// State
let gapiInitialized = false;
let currentDate = new Date();
let selectedDate = null;
let selectedTime = null;
let busySlots = [];

// Business hours
const BUSINESS_HOURS = {
    start: 9, // 9 AM
    end: 18,  // 6 PM
    slotDuration: 60, // minutes
    days: [1, 2, 3, 4, 5, 6] // Mon-Sat (0 = Sunday)
};

/**
 * Initialize Google Calendar API
 */
export async function initGoogleCalendar() {
    return new Promise((resolve, reject) => {
        if (!GCAL_CONFIG.apiKey || !GCAL_CONFIG.clientId) {
            console.warn('Google Calendar API credentials not configured. Using demo mode.');
            renderCalendar(true);
            resolve(false);
            return;
        }

        if (typeof gapi === 'undefined') {
            console.error('Google API client not loaded');
            renderCalendar(true);
            resolve(false);
            return;
        }

        gapi.load('client:auth2', async () => {
            try {
                await gapi.client.init({
                    apiKey: GCAL_CONFIG.apiKey,
                    clientId: GCAL_CONFIG.clientId,
                    discoveryDocs: GCAL_CONFIG.discoveryDocs,
                    scope: GCAL_CONFIG.scopes
                });

                gapiInitialized = true;
                console.log('Google Calendar API initialized');
                renderCalendar(false);
                resolve(true);
            } catch (error) {
                console.error('Failed to initialize Google Calendar API:', error);
                renderCalendar(true);
                resolve(false);
            }
        });
    });
}

/**
 * Render the calendar grid for the current month
 */
export function renderCalendar(demoMode = false) {
    const monthYearEl = document.getElementById('cal-month-year');
    const daysContainer = document.getElementById('calendar-days');

    if (!monthYearEl || !daysContainer) return;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Update header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    monthYearEl.textContent = `${monthNames[month]} ${year}`;

    // Get first day of month and total days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Clear previous days
    daysContainer.innerHTML = '';

    // Add empty cells for days before first of month
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day disabled';
        daysContainer.appendChild(emptyDay);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayEl = document.createElement('div');
        const dateObj = new Date(year, month, day);
        const dayOfWeek = dateObj.getDay();
        const isPast = dateObj < today;
        const isBusinessDay = BUSINESS_HOURS.days.includes(dayOfWeek);

        dayEl.textContent = day;
        dayEl.className = 'calendar-day';
        dayEl.dataset.date = dateObj.toISOString().split('T')[0];

        if (isPast) {
            dayEl.classList.add('past');
        } else if (!isBusinessDay) {
            dayEl.classList.add('disabled');
        } else {
            dayEl.classList.add('available');
            dayEl.addEventListener('click', () => handleDateSelect(dateObj, demoMode));
        }

        // Check if this is the selected date
        if (selectedDate && dateObj.toDateString() === selectedDate.toDateString()) {
            dayEl.classList.add('selected');
        }

        daysContainer.appendChild(dayEl);
    }
}

/**
 * Handle date selection
 */
async function handleDateSelect(date, demoMode = false) {
    selectedDate = date;
    selectedTime = null;

    // Update selected date display
    const selectedDateEl = document.getElementById('selected-date');
    if (selectedDateEl) {
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        selectedDateEl.textContent = date.toLocaleDateString('en-US', options);
    }

    // Re-render calendar to show selection
    renderCalendar(demoMode);

    // Fetch time slots
    if (demoMode) {
        renderTimeSlots(generateDemoSlots());
    } else {
        const slots = await fetchAvailableSlots(date);
        renderTimeSlots(slots);
    }

    updateBookingButton();
}

/**
 * Fetch available time slots from Google Calendar
 */
async function fetchAvailableSlots(date) {
    if (!gapiInitialized) {
        return generateDemoSlots();
    }

    try {
        const startOfDay = new Date(date);
        startOfDay.setHours(BUSINESS_HOURS.start, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(BUSINESS_HOURS.end, 0, 0, 0);

        const response = await gapi.client.calendar.freebusy.query({
            timeMin: startOfDay.toISOString(),
            timeMax: endOfDay.toISOString(),
            items: [{ id: GCAL_CONFIG.calendarId }]
        });

        busySlots = response.result.calendars[GCAL_CONFIG.calendarId].busy || [];

        // Generate available slots
        const slots = [];
        for (let hour = BUSINESS_HOURS.start; hour < BUSINESS_HOURS.end; hour++) {
            const slotStart = new Date(date);
            slotStart.setHours(hour, 0, 0, 0);

            const slotEnd = new Date(date);
            slotEnd.setHours(hour + 1, 0, 0, 0);

            const isBusy = busySlots.some(busy => {
                const busyStart = new Date(busy.start);
                const busyEnd = new Date(busy.end);
                return (slotStart >= busyStart && slotStart < busyEnd) ||
                    (slotEnd > busyStart && slotEnd <= busyEnd);
            });

            slots.push({
                time: formatTime(slotStart),
                available: !isBusy,
                dateTime: slotStart.toISOString()
            });
        }

        return slots;
    } catch (error) {
        console.error('Error fetching time slots:', error);
        return generateDemoSlots();
    }
}

/**
 * Generate demo time slots (when API not available)
 */
function generateDemoSlots() {
    const slots = [];
    for (let hour = BUSINESS_HOURS.start; hour < BUSINESS_HOURS.end; hour++) {
        // Randomly mark some as unavailable for demo
        const available = Math.random() > 0.3;
        const slotDate = new Date(selectedDate || new Date());
        slotDate.setHours(hour, 0, 0, 0);

        slots.push({
            time: formatTime(slotDate),
            available,
            dateTime: slotDate.toISOString()
        });
    }
    return slots;
}

/**
 * Render time slot buttons
 */
function renderTimeSlots(slots) {
    const container = document.getElementById('time-slots');
    if (!container) return;

    container.innerHTML = '';

    slots.forEach(slot => {
        const btn = document.createElement('button');
        btn.className = 'time-slot';
        btn.textContent = slot.time;
        btn.dataset.dateTime = slot.dateTime;

        if (!slot.available) {
            btn.classList.add('unavailable');
            btn.disabled = true;
        } else {
            btn.addEventListener('click', () => handleTimeSelect(slot, btn));
        }

        container.appendChild(btn);
    });
}

/**
 * Handle time slot selection
 */
function handleTimeSelect(slot, btnEl) {
    // Remove previous selection
    document.querySelectorAll('.time-slot.selected').forEach(el => {
        el.classList.remove('selected');
    });

    // Mark new selection
    btnEl.classList.add('selected');
    selectedTime = slot;

    updateBookingButton();
}

/**
 * Create appointment in Google Calendar
 */
export async function createAppointment(booking) {
    if (!gapiInitialized) {
        // Return success for demo mode
        return {
            success: true,
            appointmentId: 'demo-' + Date.now(),
            message: 'Demo booking created (API not configured)'
        };
    }

    try {
        const startTime = new Date(booking.dateTime);
        const endTime = new Date(startTime);
        endTime.setMinutes(endTime.getMinutes() + BUSINESS_HOURS.slotDuration);

        const event = {
            summary: `${booking.service} - ${booking.clientName}`,
            description: `Client: ${booking.clientName}\nPhone: ${booking.phone}\nEmail: ${booking.email || 'Not provided'}\n\nBooked via sweethandbraids.com`,
            start: {
                dateTime: startTime.toISOString(),
                timeZone: 'America/Chicago'
            },
            end: {
                dateTime: endTime.toISOString(),
                timeZone: 'America/Chicago'
            }
        };

        const response = await gapi.client.calendar.events.insert({
            calendarId: GCAL_CONFIG.calendarId,
            resource: event
        });

        return {
            success: true,
            appointmentId: response.result.id,
            message: 'Appointment created successfully'
        };
    } catch (error) {
        console.error('Error creating appointment:', error);
        return {
            success: false,
            error: error.message,
            message: 'Failed to create appointment'
        };
    }
}

/**
 * Navigate to previous month
 */
export function prevMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    selectedDate = null;
    selectedTime = null;
    renderCalendar(!gapiInitialized);
    clearTimeSlots();
    updateBookingButton();
}

/**
 * Navigate to next month
 */
export function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    selectedDate = null;
    selectedTime = null;
    renderCalendar(!gapiInitialized);
    clearTimeSlots();
    updateBookingButton();
}

/**
 * Clear time slots display
 */
function clearTimeSlots() {
    const container = document.getElementById('time-slots');
    if (container) {
        container.innerHTML = '<p class="text-white/40 text-sm">Select a date to see times</p>';
    }
    const selectedDateEl = document.getElementById('selected-date');
    if (selectedDateEl) {
        selectedDateEl.textContent = 'Click a date';
    }
}

/**
 * Update booking button state
 */
function updateBookingButton() {
    const btn = document.getElementById('confirm-booking-btn');
    const serviceEl = document.getElementById('selected-service');

    if (!btn) return;

    const hasService = serviceEl && serviceEl.textContent !== 'Choose a style above';
    const hasDate = selectedDate !== null;
    const hasTime = selectedTime !== null;

    btn.disabled = !(hasService && hasDate && hasTime);
}

/**
 * Format time for display
 */
function formatTime(date) {
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

/**
 * Get current selection
 */
export function getSelection() {
    return {
        date: selectedDate,
        time: selectedTime
    };
}

/**
 * Reset calendar state
 */
export function resetCalendar() {
    selectedDate = null;
    selectedTime = null;
    currentDate = new Date();
    renderCalendar(!gapiInitialized);
    clearTimeSlots();
    updateBookingButton();
}

// Export for booking module
export { selectedDate, selectedTime, updateBookingButton };
