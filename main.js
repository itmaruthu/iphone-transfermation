// Frame configuration
const TOTAL_FRAMES = 240;
const frames = [];
let loadedCount = 0;
let currentFrameIndex = 0;

// Elements
const preloader = document.getElementById('preloader');
const loaderBar = document.getElementById('loader-bar');
const loaderPercentage = document.getElementById('loader-percentage');
const canvas = document.getElementById('iphone-canvas');
const ctx = canvas.getContext('2d');
const scrollSection = document.getElementById('scroll-animation-section');

// Text overlays
const slides = [
  { el: document.getElementById('slide-1'), start: 0.05, end: 0.25 },
  { el: document.getElementById('slide-2'), start: 0.30, end: 0.50 },
  { el: document.getElementById('slide-3'), start: 0.55, end: 0.75 },
  { el: document.getElementById('slide-4'), start: 0.80, end: 0.98 }
];

// Helper to format frame path
function getFrameUrl(index) {
  const zeroPad = String(index).padStart(3, '0');
  return `/ezgif-6ce1773cf4dd75c6-jpg/ezgif-frame-${zeroPad}.jpg`;
}

// Canvas size handling (High DPI support)
function resizeCanvas() {
  const pixelRatio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  
  canvas.width = rect.width * pixelRatio;
  canvas.height = rect.height * pixelRatio;
  
  // Re-draw current frame
  if (frames[currentFrameIndex] && frames[currentFrameIndex].complete) {
    drawFrame(currentFrameIndex);
  }
}

// Draw the specific frame image onto the canvas with containment aspect ratio
function drawFrame(index) {
  const img = frames[index];
  if (!img || !img.complete) return;

  const pixelRatio = window.devicePixelRatio || 1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const imgWidth = img.width;
  const imgHeight = img.height;
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawWidth, drawHeight, x, y;

  // Contain scaling
  if (canvasRatio > imgRatio) {
    drawHeight = canvasHeight;
    drawWidth = canvasHeight * imgRatio;
    x = (canvasWidth - drawWidth) / 2;
    y = 0;
  } else {
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
    x = 0;
    y = (canvasHeight - drawHeight) / 2;
  }

  // Draw image
  ctx.drawImage(img, x, y, drawWidth, drawHeight);
}

// Preload Images
function preloadImages() {
  return new Promise((resolve) => {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      img.onload = () => {
        loadedCount++;
        const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        
        // Update preloader UI
        loaderBar.style.width = `${pct}%`;
        loaderPercentage.innerText = `${pct}%`;
        
        if (loadedCount === TOTAL_FRAMES) {
          resolve();
        }
      };
      
      img.onerror = () => {
        // Handle failed frames gracefully
        console.warn(`Failed to load frame ${i}`);
        loadedCount++;
        if (loadedCount === TOTAL_FRAMES) {
          resolve();
        }
      };
      
      frames.push(img);
    }
  });
}

// Core Scroll Binding Animation
let lastScrollY = window.scrollY;
let ticking = false;

function updateScrollAnimation() {
  const sectionRect = scrollSection.getBoundingClientRect();
  const sectionTop = scrollSection.offsetTop;
  const sectionHeight = scrollSection.offsetHeight;
  const viewportHeight = window.innerHeight;
  
  const scrollOffset = window.scrollY - sectionTop;
  const totalScrollableDistance = sectionHeight - viewportHeight;
  
  // Calculate scroll fraction inside the animation zone
  let fraction = scrollOffset / totalScrollableDistance;
  fraction = Math.min(1, Math.max(0, fraction));
  
  // 1. Update Canvas Frame Index
  const frameIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.floor(fraction * TOTAL_FRAMES)));
  if (frameIndex !== currentFrameIndex) {
    currentFrameIndex = frameIndex;
    drawFrame(currentFrameIndex);
  }
  
  // 2. Update text overlays (slides) active state
  slides.forEach((slide) => {
    if (fraction >= slide.start && fraction <= slide.end) {
      slide.el.classList.add('active');
    } else {
      slide.el.classList.remove('active');
    }
  });
  
  ticking = false;
}

function onScroll() {
  if (!ticking) {
    requestAnimationFrame(updateScrollAnimation);
    ticking = true;
  }
}



// Page Setup Initialization
async function init() {
  // 1. Setup events
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('scroll', onScroll, { passive: true });
  


  // 2. Preload frames
  await preloadImages();
  
  // 3. Setup canvas sizing
  resizeCanvas();
  
  // 4. Hide preloader after tiny delay
  setTimeout(() => {
    preloader.classList.add('fade-out');
    // Re-trigger calculation to align canvas frame at current scroll position
    updateScrollAnimation();
    
    setTimeout(() => {
      preloader.style.display = 'none';
    }, 800);
  }, 300);
}

// Run app
window.addEventListener('DOMContentLoaded', init);
