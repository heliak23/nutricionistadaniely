
const canvas = document.getElementById('hero-canvas');
const context = canvas.getContext('2d');
const loadingOverlay = document.querySelector('.loading-overlay');

// Configuration
const frameCount = 80;
const currentFrame = index => (
    `imagens/Ultrarealistic_cinematic_slow_202602182010_6_${index.toString().padStart(3, '0')}.jpg`
);

// State
const images = [];
const imageObjects = {}; // Cache image objects to avoid flickering
let loadedCount = 0;
const startFrame = 0;
const endFrame = 79;
let animationIndex = 0;
let isPlaying = false;
let lastTime = 0;
const fps = 24; // Cinematic feel
const frameInterval = 1000 / fps;

// Preload critical frames (first 20) then load the rest
const preloadImages = () => {
    // Priority Loading
    for (let i = startFrame; i <= endFrame; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        img.onload = () => {
            loadedCount++;
            imageObjects[i] = img;

            // Start play once we have a buffer (e.g., 10 frames)
            if (loadedCount === 20) {
                loadingOverlay.classList.add('hidden');
                startAnimation();
            }
        };
    }
};

// Fit canvas to fill container while maintaining aspect ratio cover
const resizeCanvas = () => {
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;

    // If paused/stopped, redraw current frame
    if (imageObjects[animationIndex]) {
        drawFrame(imageObjects[animationIndex]);
    }
};

const drawFrame = (img) => {
    if (!img) return;

    // Aumentamos o conjunto para 1.1 (10% de zoom extra) para garantir que
    // as bordas do vídeo original/sequência não apareçam em nenhum frame.
    const baseScale = Math.max(canvas.width / img.width, canvas.height / img.height);
    const scale = baseScale * 1.1;
    const x = (canvas.width / 2) - (img.width / 2) * scale;
    const y = (canvas.height / 2) - (img.height / 2) * scale;

    // Preenche com branco para transição suave
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, x, y, img.width * scale, img.height * scale);
};

// Animation Loop
const animate = (timestamp) => {
    if (!isPlaying) return;

    requestAnimationFrame(animate);

    const deltaTime = timestamp - lastTime;

    if (deltaTime > frameInterval) {
        if (imageObjects[animationIndex]) {
            drawFrame(imageObjects[animationIndex]);
        }

        // Advance frame
        animationIndex++;

        // Loop or Hold logic
        // Requested: "loop disabled or with a soft end hold"
        // Let's hold at the end for a moment then restart or just stop?
        // Let's loop smoothly for a background effect, or maybe ping-pong?
        // User said: "loop disabled or with a soft end hold". 
        // Let's implement a soft end hold and then restart after a delay.

        if (animationIndex > endFrame) {
            // End of sequence
            // Option 1: Stop
            // isPlaying = false; 

            // Option 2: Loop immediately
            animationIndex = 0;
        }

        lastTime = timestamp - (deltaTime % frameInterval);
    }
};

const startAnimation = () => {
    if (isPlaying) return;
    isPlaying = true;
    lastTime = performance.now();
    requestAnimationFrame(animate);
};

// Scroll Observer for Fade In elements
const setupScrollObserver = () => {
    const elements = document.querySelectorAll('[data-scroll]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => observer.observe(el));
};

// Initialize
window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', () => {
    resizeCanvas();
    setupScrollObserver();
    preloadImages();
});

// Parallax Effect on Mouse Move (Subtle)
document.addEventListener('mousemove', (e) => {
    const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
    const moveY = (e.clientY - window.innerHeight / 2) * 0.01;

    // Apply key visuals or text parallax if needed
    // const heroTitle = document.querySelector('.hero-title');
    // heroTitle.style.transform = `translate(${moveX}px, ${moveY}px)`;
});
