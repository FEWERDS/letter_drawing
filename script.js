const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');

// Mailbox fades in at center (no bottom slide)
window.addEventListener('DOMContentLoaded', () => {
    const mailbox = document.querySelector('.center-image');
    if (!mailbox) return;

    // Next tick so CSS transition reliably triggers
    requestAnimationFrame(() => mailbox.classList.add('is-visible'));
});

// Make sure the canvas takes up the whole screen
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Create an array to hold our stars
const stars = [];
const numStars = 250; // Adjust this number for more or fewer stars

for (let i = 0; i < numStars; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5, // Tiny random sizes
        alpha: Math.random(), // Initial transparency
        speed: (Math.random() * 0.015) + 0.005 // Twinkle speed
    });
}

// The animation loop
function animateStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    stars.forEach(star => {
        // Update the transparency to make it twinkle
        star.alpha += star.speed;

        // Reverse the twinkle direction if it gets too bright or too dim
        if (star.alpha <= 0.1 || star.alpha >= 1) {
            star.speed = -star.speed;
        }

        // Draw the star
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.fill();
    });

    requestAnimationFrame(animateStars);
}

// Start the animation
animateStars();

// Bottom star circle canvas
const starCircleCanvas = document.getElementById('starCircle');
const starCircleCtx = starCircleCanvas?.getContext('2d');

const circleStars = [];
const circleStarCount = 90;

function resizeStarCircleCanvas() {
    if (!starCircleCanvas || !starCircleCtx) return;

    const rect = starCircleCanvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    starCircleCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    starCircleCanvas.height = Math.max(1, Math.floor(rect.height * dpr));

    // Re-seed stars to fit the new size
    circleStars.length = 0;
    for (let i = 0; i < circleStarCount; i++) {
        circleStars.push({
            x: Math.random() * starCircleCanvas.width,
            y: Math.random() * starCircleCanvas.height,
            radius: (Math.random() * 1.2 + 0.3) * dpr,
            alpha: Math.random() * 0.9 + 0.1,
            speed: (Math.random() * 0.02 + 0.006) * (Math.random() > 0.5 ? 1 : -1)
        });
    }
}

function animateCircleStars() {
    if (!starCircleCanvas || !starCircleCtx) return;

    starCircleCtx.clearRect(0, 0, starCircleCanvas.width, starCircleCanvas.height);

    circleStars.forEach(star => {
        star.alpha += star.speed;
        if (star.alpha <= 0.08 || star.alpha >= 1) {
            star.speed = -star.speed;
        }

        starCircleCtx.beginPath();
        starCircleCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        starCircleCtx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(1, star.alpha))})`;
        starCircleCtx.fill();
    });

    requestAnimationFrame(animateCircleStars);
}

// Start circle animation once layout is ready
requestAnimationFrame(() => {
    resizeStarCircleCanvas();
    animateCircleStars();
});

window.addEventListener('resize', resizeStarCircleCanvas);

// Button click logic
const playBtn = document.getElementById('playAnimationBtn');
const container = document.querySelector('.space-container');

if (playBtn) {
    playBtn.addEventListener('click', () => {
        // Remove existing envelopes to keep the screen clean
        const existingEnvelopes = document.querySelectorAll('.css-envelope-container, .floating-envelope');
        existingEnvelopes.forEach(el => el.remove());

        // Create the new animated envelope container
        const wrapper = document.createElement('div');
        wrapper.className = 'css-envelope-container';

        wrapper.innerHTML = `
            <div class="css-envelope">
                <div class="envelope-back"></div>
                <div class="envelope-paper">
                    <img src="letter_paper.png" alt="Letter" />
                </div>
                <div class="envelope-left-right"></div>
                <div class="envelope-bottom"></div>
                <div class="envelope-flap"></div>
            </div>
        `;

        // Add to the container
        container.appendChild(wrapper);

        // Open the envelope after it finishes floating up (2 seconds)
        setTimeout(() => {
            wrapper.classList.add('open');

            // Keep paper inside at first; bring it to the front only after it floats up.
            // paperUpThenCenter starts after 0.55s and peaks around ~65% of 1.4s.
            const bringToFrontDelayMs = 1550;
            setTimeout(() => {
                wrapper.classList.add('paper-front');
            }, bringToFrontDelayMs);
        }, 2000);
    });
}