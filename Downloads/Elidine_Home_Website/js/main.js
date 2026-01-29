/**
 * Sweet Hand Braids - Main Application Entry Point
 * Orchestrates all modules and initializes the application
 */

// Import modules
import { initGoogleCalendar, prevMonth, nextMonth } from './calendar.js';
import { initVapi, toggleCall } from './vapi.js';
import { initChat } from './chat.js';
import { initBooking } from './booking.js';

// App state
const APP_STATE = {
    initialized: false,
    calendarReady: false,
    vapiReady: false,
    chatReady: false
};

/**
 * Initialize the application
 */
async function init() {
    console.log('🚀 Sweet Hand Braids - Initializing...');

    try {
        // Setup UI first (non-async)
        setupNavigation();
        setupMobileMenu();
        setupCalendarNavigation();
        setupCallButtons();
        setupScrollAnimations();

        // Initialize integrations (async)
        await Promise.all([
            initGoogleCalendar().then(ready => {
                APP_STATE.calendarReady = ready;
                console.log('📅 Calendar ready:', ready);
            }),
            initVapi().then(ready => {
                APP_STATE.vapiReady = ready;
                console.log('📞 Vapi ready:', ready);
            })
        ]);

        // Initialize chat (synchronous)
        initChat();
        APP_STATE.chatReady = true;
        console.log('💬 Chat ready');

        // Initialize booking
        initBooking();
        console.log('📋 Booking ready');

        APP_STATE.initialized = true;
        console.log('✅ Sweet Hand Braids - Ready!');

    } catch (error) {
        console.error('❌ Initialization error:', error);
    }
}

/**
 * Setup navigation smooth scrolling
 */
function setupNavigation() {
    const navLinks = document.querySelectorAll('nav a[href^="#"]');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const target = document.querySelector(targetId);

            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });

                // Close mobile menu if open
                const mobileMenu = document.getElementById('mobile-menu');
                if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
                    mobileMenu.classList.add('hidden');
                }
            }
        });
    });
}

/**
 * Setup mobile menu toggle
 */
function setupMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (!menuBtn || !mobileMenu) return;

    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');

        // Update icon
        const icon = menuBtn.querySelector('.material-symbols-outlined') || menuBtn;
        if (mobileMenu.classList.contains('hidden')) {
            icon.textContent = 'menu';
        } else {
            icon.textContent = 'close';
        }
    });

    // Close menu when clicking links
    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
            menuBtn.querySelector('.material-symbols-outlined').textContent = 'menu';
        });
    });
}

/**
 * Setup calendar navigation buttons
 */
function setupCalendarNavigation() {
    const prevBtn = document.getElementById('cal-prev');
    const nextBtn = document.getElementById('cal-next');

    if (prevBtn) {
        prevBtn.addEventListener('click', prevMonth);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', nextMonth);
    }
}

/**
 * Setup call button handlers
 */
function setupCallButtons() {
    const callBtn = document.getElementById('call-btn');
    const heroCallBtn = document.getElementById('hero-call-btn');

    if (callBtn) {
        callBtn.addEventListener('click', toggleCall);
    }

    if (heroCallBtn) {
        heroCallBtn.addEventListener('click', toggleCall);
    }
}

/**
 * Setup scroll-based animations
 */
function setupScrollAnimations() {
    // Navbar background on scroll
    const nav = document.getElementById('main-nav');

    if (nav) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        });
    }

    // Reveal animations on scroll
    const revealElements = document.querySelectorAll('.gsap-reveal, .gsap-reveal-left, .gsap-reveal-right, .gsap-scale');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in-up');
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(el => observer.observe(el));
    }
}

/**
 * Add a styles carousel functionality
 */
function setupStylesCarousel() {
    const prevBtn = document.getElementById('styles-prev');
    const nextBtn = document.getElementById('styles-next');
    const grid = document.getElementById('styles-grid');

    if (!prevBtn || !nextBtn || !grid) return;

    let currentIndex = 0;
    const cards = grid.children;

    // This is a simple implementation - could be enhanced with actual carousel
    prevBtn.addEventListener('click', () => {
        // Scroll left
        grid.scrollBy({ left: -300, behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
        // Scroll right
        grid.scrollBy({ left: 300, behavior: 'smooth' });
    });
}

/**
 * Utility: Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Utility: Check if element is in viewport
 */
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

/**
 * Get app state
 */
export function getAppState() {
    return { ...APP_STATE };
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export for debugging
window.SweetHandBraids = {
    getState: getAppState,
    version: '1.0.0'
};
