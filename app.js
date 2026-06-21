// Smooth Scroll Sequence Animation
const canvas = document.getElementById('animation-canvas');
const context = canvas.getContext('2d');
const loadPercentage = document.getElementById('load-percentage');
const loader = document.getElementById('loader');
const heroOverlay = document.getElementById('hero-layout-overlay');

const frameCount = 240;
const images = [];
let loadedCount = 0;

// Track scroll frames
let currentFrame = 0;
let targetFrame = 0;
let lastRenderedIndex = -1;
const lerpFactor = 0.12; // Adjust for scroll physics smoothness

// Create paths for all 240 frames
const getFramePath = (index) => {
    const paddedIndex = String(index).padStart(3, '0');
    return `./ezgif-3935449b8a055a51-jpg/ezgif-frame-${paddedIndex}.jpg`;
};

// Update target frame based on current scroll
const updateScrollPosition = () => {
    const scrollTop = window.scrollY;
    const maxScrollTop = document.documentElement.scrollHeight - window.innerHeight;
    
    if (maxScrollTop <= 0) return;
    
    const scrollFraction = scrollTop / maxScrollTop;
    targetFrame = scrollFraction * (frameCount - 1);
};

// Main loop using requestAnimationFrame
const tick = () => {
    // Smooth frame transition using Linear Interpolation (lerp)
    currentFrame += (targetFrame - currentFrame) * lerpFactor;
    
    // Snap to target if extremely close to avoid infinite microscopic floating-point movements
    if (Math.abs(targetFrame - currentFrame) < 0.001) {
        currentFrame = targetFrame;
    }
    
    const index = Math.round(currentFrame);
    
    // Performance optimization: Only redraw if the frame index has actually changed
    if (index !== lastRenderedIndex && images[index]) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(images[index], 0, 0, canvas.width, canvas.height);
        lastRenderedIndex = index;
    }

    // Smooth layout fade overlay based on current animation frame progress
    const progress = currentFrame / (frameCount - 1);
    const fadeStart = 0.0;
    const fadeEnd = 0.15; // Complete fadeout by 15% scroll
    
    let opacity = 1;
    if (progress > fadeStart) {
        opacity = Math.max(0, 1 - (progress - fadeStart) / (fadeEnd - fadeStart));
    }
    
    heroOverlay.style.opacity = opacity;
    
    // Disable interaction with Buy Now button once faded out
    if (opacity <= 0.01) {
        heroOverlay.style.pointerEvents = 'none';
        heroOverlay.style.visibility = 'hidden';
    } else {
        heroOverlay.style.pointerEvents = 'auto';
        heroOverlay.style.visibility = 'visible';
    }
    
    requestAnimationFrame(tick);
};

// Preload sequence frames
const preloadImages = () => {
    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        img.onload = () => {
            loadedCount++;
            
            // Update loading percentage text
            const percentage = Math.round((loadedCount / frameCount) * 100);
            loadPercentage.textContent = `${percentage}%`;
            
            if (loadedCount === frameCount) {
                // Initialize canvas sizes based on image intrinsic dimensions
                canvas.width = images[0].naturalWidth;
                canvas.height = images[0].naturalHeight;
                
                // Hide loader with a clean fade transition
                loader.classList.add('fade-out');
                
                // Set initial frame target based on starting scroll position
                updateScrollPosition();
                currentFrame = targetFrame; // Snap immediately on start
                
                // Start animation ticks
                requestAnimationFrame(tick);
            }
        };
        
        img.onerror = () => {
            console.error(`Error loading frame path: ${getFramePath(i)}`);
            loadedCount++;
            if (loadedCount === frameCount) {
                canvas.width = images[0].naturalWidth;
                canvas.height = images[0].naturalHeight;
                loader.classList.add('fade-out');
                updateScrollPosition();
                currentFrame = targetFrame;
                requestAnimationFrame(tick);
            }
        };
        
        img.src = getFramePath(i);
        images.push(img);
    }
};

// Mobile Toggle Handler
const mobileToggle = document.getElementById('btn-mobile-toggle');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        mobileMenu.classList.toggle('open');
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!mobileMenu.contains(e.target) && e.target !== mobileToggle) {
            mobileMenu.classList.remove('open');
        }
    });
}

// Initialize
window.addEventListener('scroll', updateScrollPosition);
window.addEventListener('resize', updateScrollPosition);

// Start preloading frames
preloadImages();
