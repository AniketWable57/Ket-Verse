// Scroll Handler - Manages scroll-based interactions and section snapping

class ScrollHandler {
    constructor() {
        this.scrollContainer = document.getElementById('scroll-container');
        this.sections = document.querySelectorAll('.full-page-section');
        this.header = document.querySelector('.header');
        this.progressBar = document.querySelector('.progress-bar');
        
        this.isScrolling = false;
        this.currentSectionIndex = 0;
        this.lastScrollTop = 0;
        this.throttleDelay = 800;
        this.headerHeight = 64;
        this.isMobile = window.innerWidth < 768;
        
        this.init();
    }

    init() {
        if (!this.scrollContainer) return;

        this.setupEventListeners();
        this.updateActiveSection();
        this.setupScrollProgress();
        this.handleResize(); // Initial check
    }

    setupEventListeners() {
        // Wheel event for section snapping (desktop only)
        if (!this.isMobile) {
            this.scrollContainer.addEventListener('wheel', this.handleWheel.bind(this), { passive: false });
        }

        // Scroll event for progress and header visibility
        this.scrollContainer.addEventListener('scroll', this.handleScroll.bind(this), { passive: true });

        // Touch events for mobile - less restrictive
        this.scrollContainer.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: true });
        this.scrollContainer.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: true });

        // Keyboard navigation
        document.addEventListener('keydown', this.handleKeyDown.bind(this));

        // Resize handler
        window.addEventListener('resize', this.handleResize.bind(this));

        // Orientation change
        window.addEventListener('orientationchange', this.handleResize.bind(this));
    }

    handleResize() {
        this.isMobile = window.innerWidth < 768;
        
        // Re-enable or disable wheel snapping based on screen size
        if (this.isMobile) {
            this.scrollContainer.removeEventListener('wheel', this.handleWheel);
        } else {
            this.scrollContainer.addEventListener('wheel', this.handleWheel.bind(this), { passive: false });
        }

        // Recalculate section positions
        this.updateActiveSection();
    }

    handleWheel(event) {
        // Only enable snapping on desktop
        if (this.isMobile) return;

        if (this.isScrolling) {
            event.preventDefault();
            return;
        }

        const delta = Math.sign(event.deltaY);
        let newIndex = this.currentSectionIndex;

        if (delta > 0) {
            // Scroll down
            newIndex = Math.min(this.currentSectionIndex + 1, this.sections.length - 1);
        } else if (delta < 0) {
            // Scroll up
            newIndex = Math.max(this.currentSectionIndex - 1, 0);
        }

        if (newIndex !== this.currentSectionIndex) {
            event.preventDefault();
            this.snapToSection(newIndex);
        }
    }

    handleScroll() {
        if (!this.isScrolling) {
            requestAnimationFrame(() => {
                this.updateActiveSection();
            });
        }
        
        this.updateHeaderVisibility();
        this.updateScrollProgress();
    }

    handleTouchStart(event) {
        this.touchStartY = event.touches[0].clientY;
        this.touchStartTime = Date.now();
    }

    handleTouchMove(event) {
        if (this.isScrolling || !this.isMobile) return;

        const touchY = event.touches[0].clientY;
        const deltaY = this.touchStartY - touchY;

        // Only consider significant swipes for potential section changes
        if (Math.abs(deltaY) > 50) {
            const currentTime = Date.now();
            const timeDiff = currentTime - this.touchStartTime;
            
            // Only process fast swipes
            if (timeDiff < 300) {
                let newIndex = this.currentSectionIndex;
                
                if (deltaY > 0) {
                    // Swipe up - next section
                    newIndex = Math.min(this.currentSectionIndex + 1, this.sections.length - 1);
                } else {
                    // Swipe down - previous section
                    newIndex = Math.max(this.currentSectionIndex - 1, 0);
                }
                
                if (newIndex !== this.currentSectionIndex) {
                    this.snapToSection(newIndex);
                }
            }
        }
    }

    handleKeyDown(event) {
        // Page up/down and arrow keys for accessibility
        if (event.key === 'ArrowDown' || event.key === 'PageDown') {
            event.preventDefault();
            this.snapToSection(Math.min(this.currentSectionIndex + 1, this.sections.length - 1));
        } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
            event.preventDefault();
            this.snapToSection(Math.max(this.currentSectionIndex - 1, 0));
        } else if (event.key === 'Home') {
            event.preventDefault();
            this.snapToSection(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            this.snapToSection(this.sections.length - 1);
        }
    }

    snapToSection(index) {
        if (this.isScrolling || index < 0 || index >= this.sections.length) return;

        this.isScrolling = true;
        this.currentSectionIndex = index;

        const targetSection = this.sections[index];
        
        // Use different behavior for mobile vs desktop
        if (this.isMobile) {
            // Smoother scrolling for mobile
            targetSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        } else {
            // Instant snap for desktop
            targetSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }

        // Update navigation
        if (typeof ketVerseApp !== 'undefined') {
            ketVerseApp.onSectionChange(targetSection.id);
        }

        // Re-enable scrolling after delay - shorter delay for mobile
        const delay = this.isMobile ? 600 : this.throttleDelay;
        setTimeout(() => {
            this.isScrolling = false;
        }, delay);
    }

    updateActiveSection() {
        const scrollTop = this.scrollContainer.scrollTop;
        const viewportHeight = window.innerHeight;
        const triggerOffset = viewportHeight * 0.3; // 30% from top

        let closestIndex = 0;
        let minDistance = Infinity;

        this.sections.forEach((section, index) => {
            const rect = section.getBoundingClientRect();
            const distance = Math.abs(rect.top - triggerOffset);
            
            if (distance < minDistance) {
                minDistance = distance;
                closestIndex = index;
            }
        });

        if (closestIndex !== this.currentSectionIndex && !this.isScrolling) {
            this.currentSectionIndex = closestIndex;
            const activeSection = this.sections[closestIndex];
            
            if (typeof ketVerseApp !== 'undefined') {
                ketVerseApp.onSectionChange(activeSection.id);
            }
        }
    }

    updateHeaderVisibility() {
        const scrollTop = this.scrollContainer.scrollTop;

        if (scrollTop <= this.headerHeight) {
            // At top - always show header
            this.header.classList.remove('header-hidden');
        } else if (scrollTop > this.lastScrollTop && scrollTop > 100) {
            // Scrolling down and past small threshold - hide header
            this.header.classList.add('header-hidden');
        } else {
            // Scrolling up - show header
            this.header.classList.remove('header-hidden');
        }

        this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    }

    setupScrollProgress() {
        if (!this.progressBar) return;
        this.updateScrollProgress();
    }

    updateScrollProgress() {
        if (!this.progressBar) return;

        const scrollTop = this.scrollContainer.scrollTop;
        const scrollHeight = this.scrollContainer.scrollHeight - window.innerHeight;
        const progress = (scrollTop / scrollHeight) * 100;

        this.progressBar.style.width = `${progress}%`;
    }

    // Public method to navigate to specific section
    goToSection(sectionId) {
        const targetIndex = Array.from(this.sections).findIndex(
            section => section.id === sectionId
        );
        
        if (targetIndex !== -1) {
            this.snapToSection(targetIndex);
        }
    }

    // Public method to get current section
    getCurrentSection() {
        return this.sections[this.currentSectionIndex]?.id || 'home';
    }

    // Public method to check if scrolling is in progress
    getIsScrolling() {
        return this.isScrolling;
    }

    // Public method to check if mobile
    getIsMobile() {
        return this.isMobile;
    }
}

// Initialize scroll handler
let scrollHandler;

document.addEventListener('DOMContentLoaded', () => {
    scrollHandler = new ScrollHandler();
});

// Handle page load and resize
window.addEventListener('load', () => {
    if (scrollHandler) {
        scrollHandler.handleResize();
    }
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScrollHandler;
}