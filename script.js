const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');

// Mailbox fades in at center (no bottom slide)
window.addEventListener('DOMContentLoaded', () => {
    const mailbox = document.querySelector('.mailbox-container');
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

// State tracking
let isAnimating = false;
let currentTimeoutIds = [];
let currentDrawnItem = null;

// Menu clicks
const navItems = document.querySelectorAll('.nav-item');
navItems.forEach((item, index) => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        // Prevent switching active item during playing/animating sequence
        if (isAnimating) return;
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
    });
});

// Toast Helper
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'custom-toast';
    toast.innerText = message;
    document.body.appendChild(toast);
    
    // Trigger animation frame for transition
    requestAnimationFrame(() => {
        toast.classList.add('visible');
    });
    
    setTimeout(() => {
        toast.classList.remove('visible');
        setTimeout(() => toast.remove(), 450);
    }, 2800);
}

// Warehouse local storage helpers
function getWarehouseRecords() {
    const data = localStorage.getItem('letterDrawHistory');
    return data ? JSON.parse(data) : [];
}

function saveToWarehouse(item) {
    const records = getWarehouseRecords();
    records.unshift(item); // Add to the top of the history list
    localStorage.setItem('letterDrawHistory', JSON.stringify(records));
}

// Render Warehouse history list
const warehouseList = document.getElementById('warehouseList');
function renderWarehouse() {
    if (!warehouseList) return;
    const records = getWarehouseRecords();
    if (records.length === 0) {
        warehouseList.innerHTML = `<div class="no-records">📦 倉庫裡空空如也，快點 Play 抽信封吧！</div>`;
        return;
    }
    
    warehouseList.innerHTML = records.map(record => `
        <div class="record-item">
            <img class="record-img" src="${record.img}" alt="${record.title}" />
            <div class="record-info">
                <span class="record-title">${record.title}</span>
                <span class="record-time">${record.time}</span>
            </div>
        </div>
    `).join('');
}

// Modal dialog selectors
const warehouseModal = document.getElementById('warehouseModal');
const detailModal = document.getElementById('detailModal');
const warehouseBtn = document.getElementById('warehouseBtn');
const searchBtn = document.getElementById('searchBtn');
const skipBtn = document.getElementById('skipAnimationBtn');

// Open Warehouse Modal
if (warehouseBtn && warehouseModal) {
    warehouseBtn.addEventListener('click', () => {
        renderWarehouse();
        warehouseModal.classList.add('open');
    });
}

// Open Search Detail Modal
if (searchBtn && detailModal) {
    searchBtn.addEventListener('click', () => {
        if (!currentDrawnItem) {
            showToast("🔍 請先按下 Play 抽取信封，開完後才能查看詳細喔！");
            return;
        }
        
        const detailImg = document.getElementById('detailImage');
        const detailText = document.getElementById('detailText');
        const detailTitle = document.getElementById('detailTitle');
        const detailTime = document.getElementById('detailTime');
        
        if (detailImg) detailImg.src = 'letter_paper.png';
        if (detailText) detailText.innerText = currentDrawnItem.title;
        if (detailTitle) detailTitle.innerText = `🔍 ${currentDrawnItem.title}`;
        if (detailTime) detailTime.innerText = `獲得時間：${currentDrawnItem.time}`;
        
        detailModal.classList.add('open');
    });
}

// Close Modals listeners
const closeWarehouseBtn = document.getElementById('closeWarehouseBtn');
if (closeWarehouseBtn && warehouseModal) {
    closeWarehouseBtn.addEventListener('click', () => {
        warehouseModal.classList.remove('open');
    });
}

const closeDetailBtn = document.getElementById('closeDetailBtn');
if (closeDetailBtn && detailModal) {
    closeDetailBtn.addEventListener('click', () => {
        detailModal.classList.remove('open');
    });
}

// Close modal when clicking on overlay background
window.addEventListener('click', (e) => {
    if (e.target === warehouseModal) {
        warehouseModal.classList.remove('open');
    }
    if (e.target === detailModal) {
        detailModal.classList.remove('open');
    }
});

// Clear Warehouse records
const clearRecordsBtn = document.getElementById('clearRecordsBtn');
if (clearRecordsBtn) {
    clearRecordsBtn.addEventListener('click', () => {
        localStorage.removeItem('letterDrawHistory');
        renderWarehouse();
        showToast("📦 倉庫紀錄已全部清除！");
    });
}

// Action Button click logic
const playBtn = document.getElementById('playAnimationBtn');
const container = document.querySelector('.space-container');

function clearAnimationTimeouts() {
    currentTimeoutIds.forEach(id => clearTimeout(id));
    currentTimeoutIds = [];
}

if (playBtn) {
    playBtn.addEventListener('click', () => {
        // If button is in "Return" (返回) state
        if (playBtn.classList.contains('back-state')) {
            // Remove existing envelope containers
            const existingEnvelopes = document.querySelectorAll('.css-envelope-container, .floating-envelope, .dispensing-envelope');
            existingEnvelopes.forEach(el => el.remove());
            
            // Restore button to "Play" state
            playBtn.classList.remove('back-state');
            playBtn.innerHTML = 'play';
            playBtn.style.opacity = '1';
            playBtn.style.pointerEvents = 'auto';
            playBtn.disabled = false;
            
            // Hide skip button
            if (skipBtn) skipBtn.classList.remove('visible');
            
            currentDrawnItem = null;
            isAnimating = false;
            return;
        }

        // Start animation flow
        isAnimating = true;
        
        // Transition play button to loading state
        playBtn.classList.add('loading-state');
        playBtn.innerHTML = '<span class="btn-spinner"></span> loading...';
        playBtn.disabled = true;
        playBtn.style.pointerEvents = 'none';

        // Show Skip button
        if (skipBtn) skipBtn.classList.add('visible');

        // Clean slate
        const existingEnvelopes = document.querySelectorAll('.css-envelope-container, .floating-envelope, .dispensing-envelope');
        existingEnvelopes.forEach(el => el.remove());

        // Perform random lottery draw from top navigation items
        const randomIndex = Math.floor(Math.random() * navItems.length);
        const chosenItem = navItems[randomIndex];
        const chosenImg = chosenItem.querySelector('img').src;
        const chosenTitle = chosenItem.querySelector('img').alt || `信件 ${randomIndex + 1}`;
        
        currentDrawnItem = {
            img: chosenImg,
            title: chosenTitle,
            time: new Date().toLocaleString()
        };

        // Record the draw to warehouse history
        saveToWarehouse(currentDrawnItem);

        // 1. Create and add the dispensing envelope element
        const dispensingEnvelope = document.createElement('div');
        dispensingEnvelope.className = 'dispensing-envelope';
        container.appendChild(dispensingEnvelope);

        // 2. Schedule animation steps and store timeout IDs for cancellation
        clearAnimationTimeouts();

        // Step 1: Dispense complete (2.4s) -> Show opening envelope container
        const t1 = setTimeout(() => {
            if (dispensingEnvelope) dispensingEnvelope.remove();

            const wrapper = document.createElement('div');
            wrapper.className = 'css-envelope-container';
            wrapper.id = 'activeEnvelopeContainer';

            wrapper.innerHTML = `
                <div class="css-envelope">
                    <div class="envelope-back"></div>
                    <div class="envelope-paper">
                        <img src="letter_paper.png" alt="Letter Paper" />
                        <div class="paper-text">${currentDrawnItem.title}</div>
                    </div>
                    <div class="envelope-left-right"></div>
                    <div class="envelope-bottom"></div>
                    <div class="envelope-flap"></div>
                </div>
            `;

            container.appendChild(wrapper);

            // Step 2: Open flap (after 2s)
            const t2 = setTimeout(() => {
                wrapper.classList.add('open');

                // Step 3: Bring paper to front (after 1.55s)
                const t3 = setTimeout(() => {
                    wrapper.classList.add('paper-front');

                    // Step 4: Sequence complete, enable Return/Back state (after 1.0s)
                    const t4 = setTimeout(() => {
                        playBtn.classList.remove('loading-state');
                        playBtn.classList.add('back-state');
                        playBtn.innerHTML = '返回';
                        playBtn.style.opacity = '1';
                        playBtn.style.pointerEvents = 'auto';
                        playBtn.disabled = false;
                        
                        if (skipBtn) skipBtn.classList.remove('visible');
                        isAnimating = false;
                    }, 1000);
                    currentTimeoutIds.push(t4);

                }, 1550);
                currentTimeoutIds.push(t3);

            }, 2000);
            currentTimeoutIds.push(t2);

        }, 2400); // 2.4s matches the sped-up drop animation speed
        currentTimeoutIds.push(t1);
    });
}

// Skip Button click logic
if (skipBtn) {
    skipBtn.addEventListener('click', () => {
        if (!isAnimating || !currentDrawnItem) return;

        // Cancel all scheduled animations
        clearAnimationTimeouts();

        // Remove dispensing envelope
        const dispensing = document.querySelector('.dispensing-envelope');
        if (dispensing) dispensing.remove();

        // Remove active envelope container if it was partially initialized
        const activeContainer = document.getElementById('activeEnvelopeContainer');
        if (activeContainer) activeContainer.remove();

        // Immediately create a fully opened envelope container
        const wrapper = document.createElement('div');
        wrapper.className = 'css-envelope-container open paper-front instant';
        wrapper.id = 'activeEnvelopeContainer';

        wrapper.innerHTML = `
            <div class="css-envelope">
                <div class="envelope-back"></div>
                <div class="envelope-paper">
                    <img src="letter_paper.png" alt="Letter Paper" />
                    <div class="paper-text">${currentDrawnItem.title}</div>
                </div>
                <div class="envelope-left-right"></div>
                <div class="envelope-bottom"></div>
                <div class="envelope-flap"></div>
            </div>
        `;

        container.appendChild(wrapper);

        // Instantly transition play button to Return/Back state
        playBtn.classList.remove('loading-state');
        playBtn.classList.add('back-state');
        playBtn.innerHTML = '返回';
        playBtn.style.opacity = '1';
        playBtn.style.pointerEvents = 'auto';
        playBtn.disabled = false;

        // Hide skip button
        skipBtn.classList.remove('visible');
        isAnimating = false;
    });
}