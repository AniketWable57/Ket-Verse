// Animations Handler - Manages all animation-related functionality

class AnimationsHandler {
    constructor() {
        this.observers = new Map();
        this.animatedElements = new Set();
        this.init();
    }

    init() {
        this.setupIntersectionObservers();
        this.setupScrollAnimations();
        this.setupHoverAnimations();
    }

    setupIntersectionObservers() {
        // Observer for slide-up animations
        const slideUpObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        });

        // Observer for fade-in animations
        const fadeInObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target, 'fade-in');
                }
            });
        }, {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        });

        // Observe all animatable elements
        document.querySelectorAll('.anim-slide-up').forEach(el => {
            slideUpObserver.observe(el);
            this.animatedElements.add(el);
        });

        document.querySelectorAll('.anim-fade-in').forEach(el => {
            fadeInObserver.observe(el);
            this.animatedElements.add(el);
        });

        // Store observers for potential cleanup
        this.observers.set('slideUp', slideUpObserver);
        this.observers.set('fadeIn', fadeInObserver);
    }

    animateElement(element, animationType = 'slide-up') {
        if (element.classList.contains('active')) return;

        // Get custom delay from data attribute
        const delay = element.dataset.delay || 0;
        
        // Apply animation with delay
        setTimeout(() => {
            element.classList.add('active');
            
            // Dispatch custom event
            element.dispatchEvent(new CustomEvent('animationStart', {
                detail: { element, animationType }
            }));
        }, delay * 1000);

        // Listen for animation end
        const handleAnimationEnd = () => {
            element.dispatchEvent(new CustomEvent('animationComplete', {
                detail: { element, animationType }
            }));
            element.removeEventListener('transitionend', handleAnimationEnd);
        };

        element.addEventListener('transitionend', handleAnimationEnd);
    }

    setupScrollAnimations() {
        // Parallax effect for elements with data-depth attribute
        const parallaxElements = document.querySelectorAll('[data-depth]');
        
        const handleParallax = () => {
            const scrollContainer = document.getElementById('scroll-container');
            if (!scrollContainer) return;

            const scrollY = scrollContainer.scrollTop;
            
            parallaxElements.forEach(element => {
                if (this.isElementInViewport(element)) {
                    const depth = parseFloat(element.getAttribute('data-depth'));
                    const rect = element.getBoundingClientRect();
                    const elementCenter = scrollY + rect.top + rect.height / 2;
                    const centerOfScreen = scrollY + window.innerHeight / 2;
                    const offset = (centerOfScreen - elementCenter) * 0.1;
                    
                    element.style.transform = `translateY(${offset * depth}px)`;
                }
            });
        };

        // Throttle parallax updates
        let ticking = false;
        const updateParallax = () => {
            handleParallax();
            ticking = false;
        };

        const requestTick = () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        };

        const scrollContainer = document.getElementById('scroll-container');
        if (scrollContainer) {
            scrollContainer.addEventListener('scroll', requestTick, { passive: true });
        }
    }

    setupHoverAnimations() {
        // Add hover effects to interactive elements
        const interactiveElements = document.querySelectorAll(
            '.service-card, .project-card, .value-card, .btn'
        );

        interactiveElements.forEach(element => {
            element.classList.add('hover-lift');
            
            // Add glow effect to specific elements
            if (element.classList.contains('service-card') || 
                element.classList.contains('value-card')) {
                element.classList.add('hover-glow');
            }

            // Enhanced hover effects for buttons
            if (element.classList.contains('btn')) {
                element.addEventListener('mouseenter', this.handleButtonHover);
                element.addEventListener('mouseleave', this.handleButtonLeave);
            }
        });
    }

    handleButtonHover(event) {
        const button = event.target;
        button.style.transform = 'translateY(-2px) scale(1.05)';
    }

    handleButtonLeave(event) {
        const button = event.target;
        button.style.transform = 'translateY(0) scale(1)';
    }

    isElementInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    // Method to manually trigger animation
    triggerAnimation(selector, animationType = 'slide-up') {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            this.animateElement(element, animationType);
        });
    }

    // Method to reset animations
    resetAnimations(selector) {
        const elements = selector ? 
            document.querySelectorAll(selector) : 
            Array.from(this.animatedElements);
        
        elements.forEach(element => {
            element.classList.remove('active');
        });
    }

    // Method to create staggered animations
    createStaggeredAnimation(selector, staggerDelay = 0.1) {
        const elements = document.querySelectorAll(selector);
        
        elements.forEach((element, index) => {
            element.style.transitionDelay = `${index * staggerDelay}s`;
            this.animateElement(element);
        });
    }

    // Cleanup method
    destroy() {
        this.observers.forEach(observer => {
            observer.disconnect();
        });
        this.observers.clear();
        this.animatedElements.clear();
    }
}

// Initialize animations handler
let animationsHandler;

document.addEventListener('DOMContentLoaded', () => {
    animationsHandler = new AnimationsHandler();
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationsHandler;
}

// Additional utility animations
const AnimationUtils = {
    // Pulse animation for attention-grabbing elements
    pulse(element, duration = 1000) {
        element.style.animation = `pulsing-dot ${duration}ms infinite ease-in-out`;
    },

    // Shake animation for form validation errors
    shake(element) {
        element.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    },

    // Typewriter effect for text elements
    typewriter(element, text, speed = 50) {
        let i = 0;
        element.textContent = '';
        
        const timer = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(timer);
            }
        }, speed);
    },

    // Count-up animation for numbers
    countUp(element, target, duration = 2000) {
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target.toLocaleString();
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current).toLocaleString();
            }
        }, 16);
    }
};

// Add shake animation keyframes dynamically
const shakeKeyframes = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
}
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = shakeKeyframes;
document.head.appendChild(styleSheet);