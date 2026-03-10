// Language Dictionary
const dict = {
    de: {
        home: "HOME",
        products: "PRODUKTE",
        contact: "KONTAKT",
        search_placeholder: "Produkt suchen",
        slide1_text: "PRODUKTE",
        slide1_btn: "ANSEHEN",
        slide2_text: "KONTAKT",
        slide2_btn: "KONTAKTIEREN",
        slide3_text: "SHOP",
        slide3_btn: "BESUCHEN"
    },
    en: {
        home: "HOME",
        products: "PRODUCTS",
        contact: "CONTACT",
        search_placeholder: "Search product",
        slide1_text: "PRODUCTS",
        slide1_btn: "VIEW",
        slide2_text: "CONTACT",
        slide2_btn: "CONTACT US",
        slide3_text: "SHOP",
        slide3_btn: "VISIT"
    }
};

const flags = {
    de: "https://flagcdn.com/w40/de.png",
    en: "https://flagcdn.com/w40/gb.png"
};

// State Variables
let autoPlayInterval;

// DOM Elements Selection
const htmlEl = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const header = document.getElementById('main-header');
const langToggle = document.getElementById('lang-toggle');
const langPopup = document.getElementById('lang-popup');
const langOptions = document.querySelectorAll('.lang-option');
const searchInput = document.getElementById('search-input');
const currentLangFlag = document.getElementById('current-lang-flag');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

// ---------------------------------
// 0. Hamburger Menu Logic
// ---------------------------------
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        mobileMenu.classList.toggle('show-menu');
    });
}
// 1. Theme Logic
// ---------------------------------
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    htmlEl.setAttribute('data-theme', savedTheme);
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

themeToggle.addEventListener('click', () => {
    const isDark = htmlEl.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    document.body.classList.toggle('dark-mode', newTheme === 'dark');
});

// ---------------------------------
// 2. Header Scroll Behaviors
// ---------------------------------
window.addEventListener('scroll', () => {
    // Only apply dynamic scroll logic for pages where the header starts transparent top
    if (window.scrollY > 0) {
        header.classList.add('scrolled');
    } else {
        // Remove if we are on a page with hero slider, otherwise we keep it scrolled (pinned visually)
        if (document.getElementById('hero-slider')) {
            header.classList.remove('scrolled');
        }
    }
});

// ---------------------------------
// 3. Language Selection System
// ---------------------------------
function updateLanguage(lang) {
    const texts = dict[lang];
    if (!texts) return;

    // Update Text Elements mapped to dictionary
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (texts[key]) el.textContent = texts[key];
    });

    // Update Input Placeholders specifically
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (texts[key]) el.setAttribute('placeholder', texts[key]);
    });

    // Mirror current language flag into the main button (no text)
    if (currentLangFlag && flags[lang]) {
        currentLangFlag.src = flags[lang];
    }

    htmlEl.setAttribute('lang', lang);
    localStorage.setItem('lang', lang);
}

if (langToggle) {
    langToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        langPopup.classList.toggle('active');
    });
}

if (langOptions) {
    langOptions.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            updateLanguage(lang);
            langPopup.classList.remove('active');
        });
    });
}

// Dismiss popup via outside click
document.addEventListener('click', (e) => {
    if (!e.target.closest('.lang-selector') && langPopup) {
        langPopup.classList.remove('active');
    }
});

// ---------------------------------
// 4. Hero Slider System & Interaction
// ---------------------------------
function initSlider() {
    const sliderContainer = document.getElementById('hero-slider');
    // Abort if slider doesn't exist on this page (since we're multi-page structured now)
    if (!sliderContainer) return;

    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevArrow = document.querySelector('.slider-arrow.prev');
    const nextArrow = document.querySelector('.slider-arrow.next');
    let activeIndex = 0;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        activeIndex = index;
        // Circular bounds checking
        if (activeIndex >= slides.length) activeIndex = 0;
        if (activeIndex < 0) activeIndex = slides.length - 1;

        slides[activeIndex].classList.add('active');
        dots[activeIndex].classList.add('active');
    }

    function nextSlide() { showSlide(activeIndex + 1); }
    function prevSlide() { showSlide(activeIndex - 1); }

    function startAutoPlay() {
        autoPlayInterval = setInterval(nextSlide, 5000);
    }
    function pauseAutoPlay() {
        clearInterval(autoPlayInterval);
    }

    // Dot controls
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'));
            showSlide(index);
            pauseAutoPlay();
            startAutoPlay();
        });
    });

    // Arrow controls
    if (prevArrow && nextArrow) {
        prevArrow.addEventListener('click', () => {
            prevSlide();
            pauseAutoPlay();
            startAutoPlay(); // Sync clock on user interaction
        });
        nextArrow.addEventListener('click', () => {
            nextSlide();
            pauseAutoPlay();
            startAutoPlay();
        });
    }

    // Interaction pausing on hover
    sliderContainer.addEventListener('mouseenter', pauseAutoPlay);
    sliderContainer.addEventListener('mouseleave', startAutoPlay);

    startAutoPlay();
}

// App Boostrap
document.addEventListener('DOMContentLoaded', () => {
    initTheme();

    // Global Multi-page state for language
    const savedLang = localStorage.getItem('lang') || 'de';
    updateLanguage(savedLang);

    initSlider();
});
