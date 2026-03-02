document.addEventListener('DOMContentLoaded', () => {
    // 1. Smooth Fade-In on Load
    document.body.classList.remove('fade-out');

    // 2. Initialize Starfield mapping with Canvas
    initStarfield();

    // 3. Page Transition Interceptor
    setupPageTransitions();

    // 4. Page Specific Logic
    const pathname = window.location.pathname;

    if (pathname.includes('birthday.html')) {
        initConfetti();
    } else if (pathname.includes('letter.html')) {
        initTypingAnimation();
    } else if (pathname.includes('final.html')) {
        initSparkles();
    }
});

/* =========================================
   1. Page Transitions
========================================= */
function setupPageTransitions() {
    const links = document.querySelectorAll('a[href]');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            // Ignore external links or empty hashes
            const target = link.getAttribute('href');
            if (!target || target.startsWith('http') || target.startsWith('#')) return;

            e.preventDefault();

            // Apply fade out
            document.body.classList.add('fade-out');

            // Wait for transition, then navigate
            setTimeout(() => {
                window.location.href = target;
            }, 400); // matches CSS var(--transition-speed)
        });
    });
}

/* =========================================
   2. Canvas Starfield
========================================= */
function initStarfield() {
    const canvas = document.getElementById('starfield');
    if (!canvas) return; // Wait, we should auto-inject it if missing
    const ctx = canvas.getContext('2d');

    let width, height;
    let stars = [];
    const starCount = 150; // Optimized count

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    window.addEventListener('resize', resize);
    resize();

    // Create stars
    for (let i = 0; i < starCount; i++) {
        stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.5,
            vx: Math.random() * 0.2 - 0.1, // very slow drift
            vy: Math.random() * -0.2 - 0.05, // drifting upwards
            alpha: Math.random(),
            pulse: Math.random() * 0.02 + 0.005 // blinking speed
        });
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        stars.forEach(star => {
            // Draw star
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(216, 180, 254, ${Math.abs(Math.sin(star.alpha))})`; // Lavender tinted stars
            ctx.fill();

            // Optional: soft glow
            ctx.shadowBlur = Math.random() * 5 + 2;
            ctx.shadowColor = '#d8b4fe';

            // Move
            star.x += star.vx;
            star.y += star.vy;
            star.alpha += star.pulse;

            // Wrap around
            if (star.x < 0) star.x = width;
            if (star.x > width) star.x = 0;
            if (star.y < 0) star.y = height;
            if (star.y > height) star.y = 0;
        });

        requestAnimationFrame(animate);
    }

    animate();
}

// Helper to inject starfield canvas if not present in HTML
function injectCanvasIfMissing() {
    if (!document.getElementById('starfield')) {
        const canvas = document.createElement('canvas');
        canvas.id = 'starfield';
        document.body.prepend(canvas);
    }
}
// Run inject early so DOMContentLoaded can pick it up or we call init after injection
injectCanvasIfMissing();

/* =========================================
   3. Confetti logic (with auto cleanup)
========================================= */
function initConfetti() {
    const duration = 3000; // 3 seconds
    const end = Date.now() + duration;
    const colors = ['#9b51e0', '#d8b4fe', '#ffffff'];

    const container = document.createElement('div');
    container.id = 'confetti-container';
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100vw';
    container.style.height = '100vh';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '9999';
    document.body.appendChild(container);

    let animationId;

    function createParticle() {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 8 + 4 + 'px';
        particle.style.height = Math.random() * 8 + 4 + 'px';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        particle.style.opacity = Math.random() + 0.5;

        // Starting pos
        particle.style.left = Math.random() * 100 + 'vw';
        particle.style.top = '-10px';

        container.appendChild(particle);

        let y = -10;
        let x = parseFloat(particle.style.left);
        let speedY = Math.random() * 3 + 2;
        let speedX = Math.random() * 2 - 1;
        let rotation = Math.random() * 360;
        let rotationSpeed = Math.random() * 10 - 5;

        function fall() {
            if (y > window.innerHeight) {
                particle.remove();
                return;
            }
            y += speedY;
            x += speedX;
            rotation += rotationSpeed;

            particle.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;

            if (Date.now() < end || particle.parentNode) {
                requestAnimationFrame(fall);
            }
        }
        requestAnimationFrame(fall);
    }

    function frame() {
        if (Date.now() < end) {
            // Create few particles per frame
            for (let i = 0; i < 3; i++) createParticle();
            animationId = requestAnimationFrame(frame);
        } else {
            // Cleanup
            cancelAnimationFrame(animationId);
            setTimeout(() => {
                if (container.parentNode) container.remove();
            }, 2000); // allow remaining to fall off
        }
    }

    frame();
}

/* =========================================
   4. Typing Animation
========================================= */
function initTypingAnimation() {
    const el = document.getElementById('typing-text');
    if (!el) return;

    const text = el.getAttribute('data-text');
    el.innerHTML = '';

    let i = 0;
    function type() {
        if (i < text.length) {
            if (text.charAt(i) === '|') {
                el.innerHTML += '<br>';
            } else {
                el.innerHTML += text.charAt(i);
            }
            i++;
            setTimeout(type, 50 + Math.random() * 50); // varied typing speed
        } else {
            const signOff = document.querySelector('.sign-off');
            const btnWrapper = document.querySelector('.letter-card .btn-wrapper');
            if (signOff) signOff.classList.add('show');
            if (btnWrapper) btnWrapper.classList.add('show');
        }
    }

    // Start after slight delay
    setTimeout(type, 800);
}

/* =========================================
   5. Final Page Sparkles
========================================= */
function initSparkles() {
    // Similar to starfield but much brighter, floating up slowly around the text.
    // Re-uses the canvas logic with different styling if needed, or CSS animations.
    const canvas = document.getElementById('starfield');
    if (canvas) {
        canvas.style.filter = "brightness(1.5)";
    }
}
