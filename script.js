// ===========================
// FOREX TRADING WEBSITE - JAVASCRIPT
// ===========================

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function () {
    initNavigation();
    initMarketData();
    initTestimonialSlider();
    initScrollEffects();
    initCharts();
    init3DGlobe();
    AOS.init({ duration: 1000, once: true });
});

function init3DGlobe() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(2, 64, 64);
    const material = new THREE.MeshBasicMaterial({
        color: 0x00d9a3,
        wireframe: true,
        transparent: true,
        opacity: 0.15
    });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);

    // Add points for cities/nodes
    const pointsGeometry = new THREE.BufferGeometry();
    const pointsCount = 1500;
    const positions = new Float32Array(pointsCount * 3);
    for (let i = 0; i < pointsCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = 2.05 * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = 2.05 * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = 2.05 * Math.cos(phi);
    }
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointsMaterial = new THREE.PointsMaterial({ color: 0x00f2ff, size: 0.02 });
    const points = new THREE.Points(pointsGeometry, pointsMaterial);
    scene.add(points);

    camera.position.z = 5;

    function animate() {
        requestAnimationFrame(animate);
        globe.rotation.y += 0.001;
        points.rotation.y += 0.0015;
        points.rotation.x += 0.0005;
        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// ===========================
// NAVIGATION
// ===========================

function initNavigation() {
    const header = document.getElementById('header');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navLinks = document.getElementById('navLinks');
    const navLinkItems = document.querySelectorAll('.nav-link');

    // Sticky header on scroll
    window.addEventListener('scroll', function () {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    mobileMenuToggle.addEventListener('click', function () {
        mobileMenuToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Smooth scrolling for navigation links
    navLinkItems.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();

            // Remove active class from all links
            navLinkItems.forEach(l => l.classList.remove('active'));

            // Add active class to clicked link
            this.classList.add('active');

            // Get target section
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                // Close mobile menu if open
                mobileMenuToggle.classList.remove('active');
                navLinks.classList.remove('active');

                // Smooth scroll to section
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===========================
// MARKET DATA & LIVE PRICES
// ===========================

// Market data configuration
const marketPairs = [
    { id: 'eurusd', name: 'EUR/USD', basePrice: 1.0856, volatility: 0.0003 },
    { id: 'gbpusd', name: 'GBP/USD', basePrice: 1.2734, volatility: 0.0004 },
    { id: 'usdjpy', name: 'USD/JPY', basePrice: 148.52, volatility: 0.15 },
    { id: 'audusd', name: 'AUD/USD', basePrice: 0.6621, volatility: 0.0003 }
];

// Store current prices and changes
let currentPrices = {};
let priceChanges = {};

function initMarketData() {
    // Initialize ticker
    createTickerItems();

    // Initialize prices
    marketPairs.forEach(pair => {
        currentPrices[pair.id] = pair.basePrice;
        priceChanges[pair.id] = 0;
    });

    // Start price updates
    setInterval(updateMarketPrices, 2000); // Update every 2 seconds

    // Initialize with current prices
    updateMarketPrices();
}

function createTickerItems() {
    const tickerWrapper = document.getElementById('tickerWrapper');

    // Create ticker items twice for seamless loop
    for (let i = 0; i < 2; i++) {
        marketPairs.forEach(pair => {
            const tickerItem = document.createElement('div');
            tickerItem.className = 'ticker-item';
            tickerItem.innerHTML = `
                <span class="ticker-pair">${pair.name}</span>
                <span class="ticker-price" id="ticker-price-${pair.id}-${i}">${pair.basePrice.toFixed(4)}</span>
                <span class="ticker-change positive" id="ticker-change-${pair.id}-${i}">+0.0000</span>
            `;
            tickerWrapper.appendChild(tickerItem);
        });
    }
}

function updateMarketPrices() {
    marketPairs.forEach(pair => {
        // Simulate price movement
        const change = (Math.random() - 0.5) * pair.volatility;
        const newPrice = currentPrices[pair.id] + change;

        // Update stored values
        const oldPrice = currentPrices[pair.id];
        currentPrices[pair.id] = newPrice;
        priceChanges[pair.id] += change;

        // Update main price display
        updatePriceElement(`price-${pair.id}`, newPrice, oldPrice, pair.id);

        // Update change display
        updateChangeElement(`change-${pair.id}`, priceChanges[pair.id], pair.id);

        // Update ticker (both copies)
        for (let i = 0; i < 2; i++) {
            updateTickerElement(`ticker-price-${pair.id}-${i}`, newPrice, pair.id);
            updateTickerElement(`ticker-change-${pair.id}-${i}`, priceChanges[pair.id], pair.id);
        }

        // Update chart
        updateMiniChart(pair.id, newPrice);
    });
}

function updatePriceElement(elementId, newPrice, oldPrice, pairId) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const decimals = pairId === 'usdjpy' ? 2 : 4;
    element.textContent = newPrice.toFixed(decimals);

    // Add flash animation
    element.style.color = newPrice > oldPrice ? 'var(--positive)' : 'var(--negative)';
    setTimeout(() => {
        element.style.color = 'var(--text-primary)';
    }, 500);
}

function updateChangeElement(elementId, change, pairId) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const decimals = pairId === 'usdjpy' ? 2 : 4;
    const isPositive = change >= 0;

    element.textContent = (isPositive ? '+' : '') + change.toFixed(decimals);
    element.className = 'change ' + (isPositive ? 'positive' : 'negative');
}

function updateTickerElement(elementId, value, pairId) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const decimals = pairId === 'usdjpy' ? 2 : 4;

    if (element.classList.contains('ticker-price')) {
        element.textContent = value.toFixed(decimals);
    } else if (element.classList.contains('ticker-change')) {
        const isPositive = value >= 0;
        element.textContent = (isPositive ? '+' : '') + value.toFixed(decimals);
        element.className = 'ticker-change ' + (isPositive ? 'positive' : 'negative');
    }
}

// ===========================
// MINI CHARTS
// ===========================

// Store chart data for each pair
let chartData = {};

function initCharts() {
    marketPairs.forEach(pair => {
        // Initialize chart data with historical points
        chartData[pair.id] = [];
        for (let i = 0; i < 20; i++) {
            chartData[pair.id].push(pair.basePrice + (Math.random() - 0.5) * pair.volatility * 10);
        }

        // Draw initial chart
        drawMiniChart(pair.id);
    });
}

function updateMiniChart(pairId, newPrice) {
    // Add new price and remove oldest
    if (chartData[pairId]) {
        chartData[pairId].push(newPrice);
        if (chartData[pairId].length > 20) {
            chartData[pairId].shift();
        }
        drawMiniChart(pairId);
    }
}

function drawMiniChart(pairId) {
    const canvas = document.getElementById(`chart-${pairId}`);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const data = chartData[pairId];

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const width = canvas.width;
    const height = canvas.height;
    const padding = 5;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Find min and max for scaling
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    // Draw line
    ctx.beginPath();
    ctx.strokeStyle = '#00D9A3';
    ctx.lineWidth = 2;

    data.forEach((value, index) => {
        const x = (index / (data.length - 1)) * (width - padding * 2) + padding;
        const y = height - ((value - min) / range * (height - padding * 2) + padding);

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();

    // Draw gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(0, 217, 163, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 217, 163, 0)');

    ctx.lineTo(width - padding, height);
    ctx.lineTo(padding, height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
}

// ===========================
// TESTIMONIAL SLIDER
// ===========================

let currentTestimonial = 0;
let testimonialInterval;

function initTestimonialSlider() {
    const testimonials = document.querySelectorAll('.testimonial-card');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('sliderDots');

    if (testimonials.length === 0) return;

    // Create dots
    testimonials.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = 'dot' + (index === 0 ? ' active' : '');
        dot.addEventListener('click', () => goToTestimonial(index));
        dotsContainer.appendChild(dot);
    });

    // Button events
    prevBtn.addEventListener('click', () => {
        goToTestimonial(currentTestimonial - 1);
        resetAutoPlay();
    });

    nextBtn.addEventListener('click', () => {
        goToTestimonial(currentTestimonial + 1);
        resetAutoPlay();
    });

    // Auto-play
    startAutoPlay();
}

function goToTestimonial(index) {
    const testimonials = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.dot');

    if (index < 0) index = testimonials.length - 1;
    if (index >= testimonials.length) index = 0;

    // Update testimonials
    testimonials.forEach((testimonial, i) => {
        testimonial.classList.remove('active');
        if (i === index) {
            testimonial.classList.add('active');
        }
    });

    // Update dots
    dots.forEach((dot, i) => {
        dot.classList.remove('active');
        if (i === index) {
            dot.classList.add('active');
        }
    });

    currentTestimonial = index;
}

function startAutoPlay() {
    testimonialInterval = setInterval(() => {
        goToTestimonial(currentTestimonial + 1);
    }, 5000); // Change every 5 seconds
}

function resetAutoPlay() {
    clearInterval(testimonialInterval);
    startAutoPlay();
}

// ===========================
// SCROLL EFFECTS
// ===========================

function initScrollEffects() {
    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements
    const animatedElements = document.querySelectorAll('.market-card, .feature-card, .tool-card, .badge-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// ===========================
// BUTTON INTERACTIONS
// ===========================

// Add ripple effect to buttons
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function (e) {
        // Create ripple element
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.5)';
        ripple.style.pointerEvents = 'none';
        ripple.style.animation = 'ripple 0.6s ease-out';

        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add ripple animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===========================
// TRADE BUTTON HANDLERS
// ===========================

document.querySelectorAll('.market-card .btn').forEach(button => {
    button.addEventListener('click', function (e) {
        e.stopPropagation();
        const card = this.closest('.market-card');
        const pair = card.dataset.pair;

        // Show alert (in a real application, this would open a trading modal)
        showNotification(`Opening trade for ${pair}`, 'success');
    });
});

// ===========================
// NOTIFICATION SYSTEM
// ===========================

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Style notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '100px',
        right: '20px',
        padding: '1rem 1.5rem',
        borderRadius: '8px',
        backgroundColor: type === 'success' ? 'var(--positive)' : 'var(--negative)',
        color: 'white',
        fontWeight: '600',
        zIndex: '10000',
        animation: 'slideInRight 0.3s ease',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
    });

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Add notification animations
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyle);

// ===========================
// FORM HANDLERS (Demo)
// ===========================

// Handle auth button clicks
document.querySelectorAll('.auth-buttons .btn, .hero-buttons .btn, .cta-buttons .btn').forEach(button => {
    button.addEventListener('click', function () {
        const buttonText = this.textContent.trim();

        if (buttonText.includes('Login') || buttonText.includes('Sign Up') || buttonText.includes('Create Account')) {
            showNotification('Opening registration form...', 'success');
            // In a real application, this would open a modal or redirect to a registration page
        } else if (buttonText.includes('Demo')) {
            showNotification('Opening demo account setup...', 'success');
            // In a real application, this would open demo account registration
        } else if (buttonText.includes('Start Trading')) {
            showNotification('Redirecting to trading platform...', 'success');
            // In a real application, this would redirect to the trading platform
        }
    });
});

// ===========================
// PERFORMANCE OPTIMIZATION
// ===========================

// Debounce function for scroll events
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

// Throttle function for frequent updates
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

// Format number with commas
function formatNumber(num, decimals = 2) {
    return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Get random number in range
function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
}

// Check if element is in viewport
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// ===========================
// CONSOLE MESSAGE
// ===========================

console.log('%c ForexPro Trading Platform ', 'background: linear-gradient(135deg, #00D9A3, #00FFC2); color: #0A0E27; font-size: 20px; font-weight: bold; padding: 10px;');
console.log('%c Website loaded successfully! ', 'color: #00D9A3; font-size: 14px;');
console.log('%c Features: Live market data, Interactive charts, Responsive design ', 'color: #A0AEC0; font-size: 12px;');

// ===========================
// ERROR HANDLING
// ===========================

window.addEventListener('error', function (e) {
    console.error('Error occurred:', e.error);
    // In production, you might want to send this to an error tracking service
});

// ===========================
// PAGE VISIBILITY API
// ===========================

// Pause/resume updates when page is hidden/visible
document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
        // Page is hidden, pause expensive operations
        console.log('Page hidden - pausing updates');
    } else {
        // Page is visible, resume operations
        console.log('Page visible - resuming updates');
    }
});

// ===========================
// LAZY LOADING IMAGES
// ===========================

// Lazy load images if needed (can be extended)
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ===========================
// END OF JAVASCRIPT
// ===========================