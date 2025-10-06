// Main JavaScript File - Initialization and Core Functionality

class KetVerseApp {
    constructor() {
        this.isInitialized = false;
        this.currentSection = 'home';
        this.init();
    }

    init() {
        // Initialize all components after DOM is loaded
        document.addEventListener('DOMContentLoaded', () => {
            this.initializeLoadingScreen();
            this.initializeMobileMenu();
            this.initializeScrollHandler();
            this.initializeAnimations();
            this.initializeFormHandler();
            this.initializeBackToTop();
            this.initializeMatrixBackground();
            
            this.isInitialized = true;
            console.log('Ket-Verse App Initialized');
        });
    }

    initializeLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        
        // Simulate loading process
        const loadingSteps = [
            'Initializing Ket-Verse',
            'Loading Core Modules',
            'Establishing Secure Connection',
            'Ready to Transform'
        ];

        let currentStep = 0;
        const loadingText = document.querySelector('.loading-text');
        const loadingInterval = setInterval(() => {
            if (currentStep < loadingSteps.length) {
                loadingText.textContent = loadingSteps[currentStep];
                currentStep++;
            } else {
                clearInterval(loadingInterval);
                // Hide loading screen
                setTimeout(() => {
                    loadingScreen.classList.add('loaded');
                    // Remove from DOM after animation
                    setTimeout(() => {
                        loadingScreen.remove();
                    }, 500);
                }, 500);
            }
        }, 800);
    }

    initializeMobileMenu() {
        const menuToggle = document.getElementById('menu-toggle');
        const mobileMenu = document.getElementById('mobile-menu');
        const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

        if (menuToggle && mobileMenu) {
            menuToggle.addEventListener('click', () => {
                const isOpen = mobileMenu.classList.toggle('open');
                menuToggle.classList.toggle('active', isOpen);
                
                // Toggle body scroll
                document.body.style.overflow = isOpen ? 'hidden' : '';
            });

            // Close menu when clicking on links
            mobileNavLinks.forEach(link => {
                link.addEventListener('click', () => {
                    mobileMenu.classList.remove('open');
                    menuToggle.classList.remove('active');
                    document.body.style.overflow = '';
                });
            });

            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!menuToggle.contains(e.target) && !mobileMenu.contains(e.target)) {
                    mobileMenu.classList.remove('open');
                    menuToggle.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        }
    }

    initializeScrollHandler() {
        // Scroll handler is initialized in scroll-handler.js
        // This just ensures the scroll container is ready
        const scrollContainer = document.getElementById('scroll-container');
        if (scrollContainer) {
            scrollContainer.style.visibility = 'visible';
        }
    }

    initializeAnimations() {
        // Animation handler is initialized in animations.js
        // Additional animation setup can go here
        this.initializeParallaxEffects();
    }

    initializeParallaxEffects() {
        // Additional parallax effects beyond what's in animations.js
        const parallaxElements = document.querySelectorAll('[data-depth]');
        
        const handleParallax = () => {
            const scrollY = window.scrollY;
            
            parallaxElements.forEach(element => {
                const depth = parseFloat(element.getAttribute('data-depth'));
                const rect = element.getBoundingClientRect();
                const elementCenter = scrollY + rect.top + rect.height / 2;
                const centerOfScreen = scrollY + window.innerHeight / 2;
                const offset = (centerOfScreen - elementCenter) * 0.1;
                
                element.style.transform = `translateY(${offset * depth}px)`;
            });
        };

        // Throttle the parallax effect for performance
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

        window.addEventListener('scroll', requestTick, { passive: true });
    }

    initializeFormHandler() {
        const contactForm = document.getElementById('contact-form');
        const formMessage = document.getElementById('form-message');

        if (contactForm) {
            contactForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                // Get form data
                const formData = new FormData(contactForm);
                const data = {
                    name: formData.get('name'),
                    email: formData.get('email'),
                    company: formData.get('company'),
                    message: formData.get('message')
                };

                // Validate form
                if (!this.validateForm(data)) {
                    this.showFormMessage('Please fill in all required fields.', 'error');
                    return;
                }

                // Show loading state
                const submitButton = contactForm.querySelector('.btn-submit');
                const originalText = submitButton.textContent;
                submitButton.textContent = 'Sending...';
                submitButton.disabled = true;

                try {
                    // Simulate API call
                    await this.submitForm(data);
                    
                    // Success
                    this.showFormMessage('Thank you! Your request has been forwarded to our Sales Team. We will connect with you shortly.', 'success');
                    contactForm.reset();
                    
                } catch (error) {
                    // Error
                    this.showFormMessage('Sorry, there was an error sending your message. Please try again later.', 'error');
                } finally {
                    // Reset button
                    submitButton.textContent = originalText;
                    submitButton.disabled = false;
                }
            });
        }
    }

    validateForm(data) {
        return data.name && data.email && data.company && data.message;
    }

    async submitForm(data) {
        // Simulate API call delay
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate random success/failure for demo
                Math.random() > 0.1 ? resolve() : reject(new Error('Server error'));
            }, 1500);
        });
    }

    showFormMessage(message, type) {
        const formMessage = document.getElementById('form-message');
        if (formMessage) {
            formMessage.textContent = message;
            formMessage.className = `form-message show ${type}`;
            
            // Auto-hide success messages after 5 seconds
            if (type === 'success') {
                setTimeout(() => {
                    formMessage.classList.remove('show');
                }, 5000);
            }
        }
    }

    initializeBackToTop() {
        const backToTopButton = document.getElementById('back-to-top');
        
        if (backToTopButton) {
            // Show/hide button based on scroll position
            const toggleBackToTop = () => {
                const scrollContainer = document.getElementById('scroll-container');
                if (scrollContainer.scrollTop > 500) {
                    backToTopButton.classList.add('show');
                } else {
                    backToTopButton.classList.remove('show');
                }
            };

            // Scroll to top when clicked
            backToTopButton.addEventListener('click', () => {
                const scrollContainer = document.getElementById('scroll-container');
                scrollContainer.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });

            // Listen to scroll events
            const scrollContainer = document.getElementById('scroll-container');
            if (scrollContainer) {
                scrollContainer.addEventListener('scroll', toggleBackToTop);
            }
            
            // Initial check
            toggleBackToTop();
        }
    }

    initializeMatrixBackground() {
        const matrixBg = document.getElementById('matrix-bg');
        
        if (matrixBg) {
            // Clear any existing lines
            matrixBg.innerHTML = '';
            
            // Create matrix lines
            for (let i = 0; i < 50; i++) {
                const line = document.createElement('div');
                line.className = 'matrix-line';
                line.style.left = `${Math.random() * 100}%`;
                line.style.animationDelay = `${Math.random() * 2}s`;
                line.style.opacity = `${0.05 + Math.random() * 0.1}`;
                matrixBg.appendChild(line);
            }
        }
    }

    // Utility method to update active navigation
    updateActiveNav(sectionId) {
        // Update desktop nav
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
                link.classList.add('active');
            }
        });

        // Update mobile nav
        document.querySelectorAll('.mobile-nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
                link.classList.add('active');
            }
        });

        this.currentSection = sectionId;
    }

    // Method to handle section changes
    onSectionChange(sectionId) {
        this.updateActiveNav(sectionId);
        
        // Update URL without page reload
        if (history.replaceState) {
            history.replaceState(null, null, `#${sectionId}`);
        }
        
        // Dispatch custom event
        window.dispatchEvent(new CustomEvent('sectionChange', {
            detail: { sectionId }
        }));
    }
}

// Initialize the application
const ketVerseApp = new KetVerseApp();

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KetVerseApp;
}