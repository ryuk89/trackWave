// theme.js
// Handles Dark Mode State and rendering a floating toggle button.

// Check local storage or system preference to set initial theme immediately to prevent FOUC
(function () {
    const savedTheme = localStorage.getItem('pf_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.documentElement.classList.add('dark-mode');
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    // We want to add the .dark-mode class to the body to ensure all elements inherit properly if needed, 
    // but the root variables can just be on document object or body. We'll use body.
    if (document.documentElement.classList.contains('dark-mode')) {
        document.body.classList.add('dark-mode');
    }

    // Create a floating theme toggle button
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'theme-toggle';
    toggleBtn.innerHTML = document.body.classList.contains('dark-mode') ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';

    // Style the switch
    Object.assign(toggleBtn.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        backgroundColor: 'var(--bg-secondary)',
        color: 'var(--accent-primary)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.2rem',
        cursor: 'pointer',
        zIndex: '9999',
        transition: 'var(--transition)'
    });

    toggleBtn.addEventListener('mouseenter', () => {
        toggleBtn.style.transform = 'translateY(-3px)';
        toggleBtn.style.boxShadow = 'var(--shadow-lg)';
    });

    toggleBtn.addEventListener('mouseleave', () => {
        toggleBtn.style.transform = 'translateY(0)';
        toggleBtn.style.boxShadow = 'var(--shadow-md)';
    });

    // Toggle Logic
    toggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        document.documentElement.classList.toggle('dark-mode');

        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('pf_theme', isDark ? 'dark' : 'light');

        toggleBtn.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    });

    document.body.appendChild(toggleBtn);
});
