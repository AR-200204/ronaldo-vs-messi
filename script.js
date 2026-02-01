// ===================================
// Vote Management System
// ===================================

class VoteManager {
    constructor() {
        this.STORAGE_KEY = 'messiVsRonaldoVotes';
        this.VOTED_KEY = 'hasVoted';
        this.VOTE_CHOICE_KEY = 'voteChoice';
        this.chart = null;
        this.init();
    }

    init() {
        // Initialize vote counts if not exists
        if (!this.getVotes()) {
            this.resetVotes();
        }

        // Set up event listeners
        this.setupEventListeners();
        
        // Update display
        this.updateDisplay();
        
        // Initialize chart
        this.initChart();

        // Check if user has already voted
        this.checkVoteStatus();
    }

    setupEventListeners() {
        const messiBtn = document.getElementById('vote-messi');
        const ronaldoBtn = document.getElementById('vote-ronaldo');
        const resetBtn = document.getElementById('reset-votes');

        if (messiBtn) {
            messiBtn.addEventListener('click', () => this.vote('messi'));
        }

        if (ronaldoBtn) {
            ronaldoBtn.addEventListener('click', () => this.vote('ronaldo'));
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.confirmReset());
        }
    }

    getVotes() {
        try {
            const votes = localStorage.getItem(this.STORAGE_KEY);
            return votes ? JSON.parse(votes) : null;
        } catch (error) {
            console.error('Error reading votes from localStorage:', error);
            return null;
        }
    }

    saveVotes(votes) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(votes));
            return true;
        } catch (error) {
            console.error('Error saving votes to localStorage:', error);
            this.showMessage('Unable to save vote. Please enable localStorage.', 'error');
            return false;
        }
    }

    hasVoted() {
        try {
            return localStorage.getItem(this.VOTED_KEY) === 'true';
        } catch (error) {
            return false;
        }
    }

    getVoteChoice() {
        try {
            return localStorage.getItem(this.VOTE_CHOICE_KEY);
        } catch (error) {
            return null;
        }
    }

    markAsVoted(choice) {
        try {
            localStorage.setItem(this.VOTED_KEY, 'true');
            localStorage.setItem(this.VOTE_CHOICE_KEY, choice);
            return true;
        } catch (error) {
            console.error('Error marking as voted:', error);
            return false;
        }
    }

    vote(player) {
        // Check if already voted
        if (this.hasVoted()) {
            const previousChoice = this.getVoteChoice();
            this.showMessage(`You already voted for ${this.capitalize(previousChoice)}! You can only vote once per browser.`, 'error');
            return;
        }

        // Get current votes
        const votes = this.getVotes();
        
        // Increment vote count
        if (player === 'messi') {
            votes.messi++;
        } else if (player === 'ronaldo') {
            votes.ronaldo++;
        }

        // Save votes
        if (this.saveVotes(votes)) {
            // Mark as voted
            this.markAsVoted(player);
            
            // Update display
            this.updateDisplay();
            
            // Update chart
            this.updateChart();
            
            // Show success message
            this.showMessage(`Thank you for voting for ${this.capitalize(player)}! 🎉`, 'success');
            
            // Disable vote buttons
            this.disableVoteButtons();
        }
    }

    updateDisplay() {
        const votes = this.getVotes();
        if (!votes) return;

        const total = votes.messi + votes.ronaldo;
        const messiPercentage = total > 0 ? Math.round((votes.messi / total) * 100) : 50;
        const ronaldoPercentage = total > 0 ? Math.round((votes.ronaldo / total) * 100) : 50;

        // Update vote counts
        const messiVotesEl = document.getElementById('messi-votes');
        const ronaldoVotesEl = document.getElementById('ronaldo-votes');
        const totalVotesEl = document.getElementById('total-votes');

        if (messiVotesEl) messiVotesEl.textContent = votes.messi.toLocaleString();
        if (ronaldoVotesEl) ronaldoVotesEl.textContent = votes.ronaldo.toLocaleString();
        if (totalVotesEl) totalVotesEl.textContent = total.toLocaleString();

        // Update percentages
        const messiPercentageEl = document.getElementById('messi-percentage');
        const ronaldoPercentageEl = document.getElementById('ronaldo-percentage');

        if (messiPercentageEl) messiPercentageEl.textContent = `${messiPercentage}%`;
        if (ronaldoPercentageEl) ronaldoPercentageEl.textContent = `${ronaldoPercentage}%`;

        // Update progress bars
        const messiProgressEl = document.getElementById('messi-progress');
        const ronaldoProgressEl = document.getElementById('ronaldo-progress');

        if (messiProgressEl) messiProgressEl.style.width = `${messiPercentage}%`;
        if (ronaldoProgressEl) ronaldoProgressEl.style.width = `${ronaldoPercentage}%`;
    }

    initChart() {
        const chartCanvas = document.getElementById('votesChart');
        if (!chartCanvas) return;

        const votes = this.getVotes();
        const ctx = chartCanvas.getContext('2d');

        this.chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Lionel Messi', 'Cristiano Ronaldo'],
                datasets: [{
                    data: [votes.messi, votes.ronaldo],
                    backgroundColor: [
                        '#4a90e2',
                        '#e94560'
                    ],
                    borderColor: [
                        '#357abd',
                        '#c23a4f'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            font: {
                                size: 14,
                                family: "'Poppins', sans-serif"
                            },
                            padding: 20
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                                return `${label}: ${value.toLocaleString()} votes (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    updateChart() {
        if (!this.chart) return;

        const votes = this.getVotes();
        this.chart.data.datasets[0].data = [votes.messi, votes.ronaldo];
        this.chart.update();
    }

    checkVoteStatus() {
        if (this.hasVoted()) {
            this.disableVoteButtons();
            const choice = this.getVoteChoice();
            this.showMessage(`You already voted for ${this.capitalize(choice)}!`, 'error');
        }
    }

    disableVoteButtons() {
        const messiBtn = document.getElementById('vote-messi');
        const ronaldoBtn = document.getElementById('vote-ronaldo');

        if (messiBtn) {
            messiBtn.disabled = true;
            messiBtn.style.opacity = '0.6';
            messiBtn.style.cursor = 'not-allowed';
        }

        if (ronaldoBtn) {
            ronaldoBtn.disabled = true;
            ronaldoBtn.style.opacity = '0.6';
            ronaldoBtn.style.cursor = 'not-allowed';
        }
    }

    showMessage(message, type) {
        const messageEl = document.getElementById('vote-message');
        if (!messageEl) return;

        messageEl.textContent = message;
        messageEl.className = `vote-message ${type}`;
        
        // Auto-hide after 5 seconds for success messages
        if (type === 'success') {
            setTimeout(() => {
                messageEl.textContent = '';
                messageEl.className = 'vote-message';
            }, 5000);
        }
    }

    confirmReset() {
        const confirmed = confirm(
            'Are you sure you want to reset all votes? This action cannot be undone.\n\n' +
            'This will:\n' +
            '- Reset all vote counts to 0\n' +
            '- Clear your voting status\n' +
            '- Allow you to vote again'
        );

        if (confirmed) {
            this.resetVotes();
            this.clearVoteStatus();
            this.updateDisplay();
            this.updateChart();
            this.enableVoteButtons();
            this.showMessage('All votes have been reset!', 'success');
        }
    }

    resetVotes() {
        const initialVotes = {
            messi: 0,
            ronaldo: 0
        };
        this.saveVotes(initialVotes);
    }

    clearVoteStatus() {
        try {
            localStorage.removeItem(this.VOTED_KEY);
            localStorage.removeItem(this.VOTE_CHOICE_KEY);
        } catch (error) {
            console.error('Error clearing vote status:', error);
        }
    }

    enableVoteButtons() {
        const messiBtn = document.getElementById('vote-messi');
        const ronaldoBtn = document.getElementById('vote-ronaldo');

        if (messiBtn) {
            messiBtn.disabled = false;
            messiBtn.style.opacity = '1';
            messiBtn.style.cursor = 'pointer';
        }

        if (ronaldoBtn) {
            ronaldoBtn.disabled = false;
            ronaldoBtn.style.opacity = '1';
            ronaldoBtn.style.cursor = 'pointer';
        }
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// ===================================
// Mobile Menu Toggle
// ===================================

class MobileMenu {
    constructor() {
        this.menuToggle = document.querySelector('.mobile-menu-toggle');
        this.navLinks = document.querySelector('.nav-links');
        
        if (this.menuToggle && this.navLinks) {
            this.init();
        }
    }

    init() {
        this.menuToggle.addEventListener('click', () => this.toggleMenu());
        
        // Close menu when clicking on a link
        const links = this.navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => this.closeMenu());
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.navLinks.contains(e.target) && !this.menuToggle.contains(e.target)) {
                this.closeMenu();
            }
        });
    }

    toggleMenu() {
        this.navLinks.classList.toggle('active');
        const isOpen = this.navLinks.classList.contains('active');
        this.menuToggle.setAttribute('aria-expanded', isOpen);
        this.menuToggle.textContent = isOpen ? '✕' : '☰';
    }

    closeMenu() {
        this.navLinks.classList.remove('active');
        this.menuToggle.setAttribute('aria-expanded', 'false');
        this.menuToggle.textContent = '☰';
    }
}

// ===================================
// Smooth Scroll for Internal Links
// ===================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);
            
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===================================
// Fade-in Animation on Scroll
// ===================================

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements
    const elementsToAnimate = document.querySelectorAll(
        '.player-card, .vote-results, .content-article, .contact-card'
    );

    elementsToAnimate.forEach(el => observer.observe(el));
}

// ===================================
// LocalStorage Availability Check
// ===================================

function checkLocalStorage() {
    try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        console.warn('localStorage is not available:', e);
        
        // Show warning message if on voting page
        const messageEl = document.getElementById('vote-message');
        if (messageEl) {
            messageEl.textContent = 'Warning: Local storage is disabled. Voting may not work properly.';
            messageEl.className = 'vote-message error';
        }
        
        return false;
    }
}

// ===================================
// Accessibility: Skip to Content
// ===================================

function initAccessibility() {
    // Add skip to content link
    const skipLink = document.createElement('a');
    skipLink.href = '#main';
    skipLink.className = 'visually-hidden';
    skipLink.textContent = 'Skip to content';
    skipLink.style.position = 'absolute';
    skipLink.style.top = '0';
    skipLink.style.left = '0';
    skipLink.style.zIndex = '10000';
    
    skipLink.addEventListener('focus', () => {
        skipLink.classList.remove('visually-hidden');
    });
    
    skipLink.addEventListener('blur', () => {
        skipLink.classList.add('visually-hidden');
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);

    // Add main id if not exists
    const main = document.querySelector('main');
    if (main && !main.id) {
        main.id = 'main';
    }
}

// ===================================
// Dynamic Copyright Year
// ===================================

function updateCopyrightYear() {
    const copyrightElements = document.querySelectorAll('.footer-bottom p:first-child');
    const currentYear = new Date().getFullYear();
    
    copyrightElements.forEach(el => {
        el.textContent = el.textContent.replace(/\d{4}/, currentYear);
    });
}

// ===================================
// Performance: Lazy Load Chart.js
// ===================================

function lazyLoadChart() {
    const chartCanvas = document.getElementById('votesChart');
    if (!chartCanvas) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Chart.js is already loaded via CDN in HTML
                // Just initialize the vote manager
                if (typeof Chart !== 'undefined') {
                    new VoteManager();
                }
                observer.unobserve(entry.target);
            }
        });
    });

    observer.observe(chartCanvas);
}

// ===================================
// Error Handling for Chart.js
// ===================================

function handleChartError() {
    window.addEventListener('error', (e) => {
        if (e.message && e.message.includes('Chart')) {
            console.error('Chart.js failed to load. Voting will still work without charts.');
            
            // Hide chart container if Chart.js fails
            const chartContainer = document.querySelector('.chart-container');
            if (chartContainer) {
                chartContainer.style.display = 'none';
            }
        }
    });
}

// ===================================
// Initialize Everything
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Messi vs Ronaldo GOAT - Initializing...');

    // Check localStorage availability
    const hasLocalStorage = checkLocalStorage();

    // Initialize mobile menu
    new MobileMenu();

    // Initialize vote manager (only on pages with voting)
    if (document.getElementById('votesChart')) {
        if (typeof Chart !== 'undefined') {
            new VoteManager();
        } else {
            console.warn('Chart.js not loaded. Charts will not be displayed.');
            // Still initialize vote manager without charts
            const voteManager = new VoteManager();
            // Remove chart initialization from constructor
        }
    }

    // Initialize smooth scrolling
    initSmoothScroll();

    // Initialize scroll animations
    initScrollAnimations();

    // Initialize accessibility features
    initAccessibility();

    // Update copyright year
    updateCopyrightYear();

    // Handle Chart.js errors
    handleChartError();

    console.log('✅ Initialization complete!');
});

// ===================================
// Service Worker Registration (Optional)
// ===================================

// Uncomment if you want to add PWA capabilities
/*
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered:', registration))
            .catch(error => console.log('SW registration failed:', error));
    });
}
*/

// ===================================
// Analytics Placeholder
// ===================================

// Add your analytics code here when ready
// Example: Google Analytics, Plausible, etc.
/*
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'YOUR-GA-ID');
*/