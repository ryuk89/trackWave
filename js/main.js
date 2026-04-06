/**
 * main.js
 * Global interactions, animations, and responsive utilities for PathFinder AI
 */

document.addEventListener('DOMContentLoaded', () => {

    // 1. Sticky Navbar Effect on Scroll
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // 2. Simple Entrance Animations for 3D Cards
    const cards = document.querySelectorAll('.card-3d, .feature-card, .stat-card');

    // Setup observer for fade up animation
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply initial styles and observe
    cards.forEach((card, index) => {
        // Skip elements that use specific classes that handle their own transforms
        if (card.classList.contains('float-card-1') || card.classList.contains('float-card-2') || card.classList.contains('login-card') || card.closest('.timeline-stage') || card.classList.contains('modal-content')) {
            return;
        }

        // Add index-based delay for stagger effect
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `opacity 0.6s ease-out, transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) ${index * 0.05}s`;

        observer.observe(card);
    });

    // Global initializations can go here

});
