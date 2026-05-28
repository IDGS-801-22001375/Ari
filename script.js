/* ────────────────────────────────────────────────────
   8 MESES — script.js
   ──────────────────────────────────────────────────── */

/* ── 1. CUSTOM CURSOR ──────────────────────────────── */
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');
let mx = 0, my = 0, cx = 0, cy = 0;

document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursorDot.style.left = mx + 'px';
    cursorDot.style.top = my + 'px';
});

(function animateCursor() {
    cx += (mx - cx) * .12;
    cy += (my - cy) * .12;
    cursor.style.left = cx + 'px';
    cursor.style.top = cy + 'px';
    requestAnimationFrame(animateCursor);
})();

document.querySelectorAll('a,button,.letter-card,.flip-card,.gallery-masonry img,.nav-btn').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

/* ── 2. SCROLL PROGRESS ────────────────────────────── */
const progressBar = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    progressBar.style.width = pct + '%';
});

/* ── 3. PARTICLE CANVAS ────────────────────────────── */
(function initParticles() {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    const COLORS = ['#5b8dee', '#f07167', '#e9c46a', '#52b788', '#b185db', '#e76f8a'];
    let particles = [];
    let W, H;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() { this.reset(true); }
        reset(init) {
            this.x = Math.random() * W;
            this.y = init ? Math.random() * H : H + 10;
            this.r = Math.random() * 1.8 + .4;
            this.vy = -(Math.random() * .4 + .1);
            this.vx = (Math.random() - .5) * .2;
            this.life = 0;
            this.maxLife = Math.random() * 300 + 200;
            this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        }
        update() {
            this.x += this.vx; this.y += this.vy; this.life++;
            if (this.life > this.maxLife || this.y < -10) this.reset(false);
        }
        draw() {
            const alpha = Math.sin((this.life / this.maxLife) * Math.PI) * .35;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = alpha;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    for (let i = 0; i < 90; i++) particles.push(new Particle());

    (function loop() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(loop);
    })();
})();

/* ── 4. HERO PARALLAX ──────────────────────────────── */
const heroPhoto = document.getElementById('heroPhoto');
heroPhoto.addEventListener('load', () => heroPhoto.classList.add('loaded'));
if (heroPhoto.complete) heroPhoto.classList.add('loaded');

window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight) {
        heroPhoto.style.transform = `scale(1.05) translateY(${y * .25}px)`;
    }
});

/* ── 5. HERO CONTENT ANIMATE IN ────────────────────── */
function triggerHeroAnimations() {
    document.querySelectorAll('.animate-in').forEach(el => {
        const delay = parseInt(el.dataset.delay || 0);
        setTimeout(() => el.classList.add('visible'), delay);
    });
}
triggerHeroAnimations();

/* ── 6. COUNTER ANIMATION ──────────────────────────── */
function animateCounters() {
    document.querySelectorAll('.counter-num').forEach(el => {
        const target = parseInt(el.dataset.target);
        let current = 0;
        const step = Math.ceil(target / 50);
        const timer = setInterval(() => {
            current = Math.min(current + step, target);
            el.textContent = current;
            if (current >= target) clearInterval(timer);
        }, 30);
    });
}

/* ── 7. INTERSECTION OBSERVER (generic reveal) ──────── */
const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObs.unobserve(entry.target);
        }
    });
}, { threshold: .12 });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* Timeline items */
const tlObs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add('visible'), i * 150);
            tlObs.unobserve(entry.target);
        }
    });
}, { threshold: .15 });

document.querySelectorAll('.tl-item').forEach(el => tlObs.observe(el));

/* ── 8. GALLERY — generate + observe ──────────────── */
const galleryEl = document.getElementById('gallery');
const PHOTO_COUNT = 77;

for (let i = 1; i <= PHOTO_COUNT; i++) {
    const img = document.createElement('img');
    img.src = `img/foto${i}.jpg`;
    img.alt = `Recuerdo ${i}`;
    img.loading = 'lazy';
    galleryEl.appendChild(img);
}

const imgObs = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add('visible'), idx * 40);
            imgObs.unobserve(entry.target);
        }
    });
}, { threshold: .05 });

document.querySelectorAll('.gallery-masonry img').forEach(img => imgObs.observe(img));

/* ── 9. COUNTER TRIGGER ────────────────────────────── */
const counterObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
        animateCounters();
        counterObs.disconnect();
    }
}, { threshold: .5 });

const heroCounter = document.querySelector('.hero-counter');
if (heroCounter) counterObs.observe(heroCounter);

/* ── 10. LETTER CARDS — drag + nav ──────────────── */
const track = document.getElementById('lettersTrack');
const dotsContainer = document.getElementById('lettersDots');
const cards = document.querySelectorAll('.letter-card');
let currentCard = 0;

// Build dots
cards.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.classList.add('l-dot');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => scrollToCard(i));
    dotsContainer.appendChild(dot);
});

function scrollToCard(idx) {
    currentCard = Math.max(0, Math.min(idx, cards.length - 1));
    cards[currentCard].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    document.querySelectorAll('.l-dot').forEach((d, i) => d.classList.toggle('active', i === currentCard));
}

document.getElementById('prevLetter').addEventListener('click', () => scrollToCard(currentCard - 1));
document.getElementById('nextLetter').addEventListener('click', () => scrollToCard(currentCard + 1));

// Drag to scroll
let isDown = false, startX, scrollLeft;
track.addEventListener('mousedown', e => {
    isDown = true; track.classList.add('dragging');
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
});
['mouseleave', 'mouseup'].forEach(ev => track.addEventListener(ev, () => {
    isDown = false; track.classList.remove('dragging');
}));
track.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    track.scrollLeft = scrollLeft - (x - startX) * 1.2;
});

// Touch drag
let touchStart = 0;
track.addEventListener('touchstart', e => { touchStart = e.touches[0].clientX; });
track.addEventListener('touchend', e => {
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) scrollToCard(diff > 0 ? currentCard + 1 : currentCard - 1);
});

// Update active dot on scroll
track.addEventListener('scroll', () => {
    const cardW = cards[0].offsetWidth + 32;
    const idx = Math.round(track.scrollLeft / cardW);
    if (idx !== currentCard) {
        currentCard = idx;
        document.querySelectorAll('.l-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
    }
});

/* ── 11. SPOTIFY AUTO-PLAY (IntersectionObserver) ── */
const musicSection = document.getElementById('music');
let musicTriggered = false;

const musicObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !musicTriggered) {
        musicTriggered = true;
        // Add autoplay to iframes when section comes into view
        document.querySelectorAll('.spotify-grid iframe').forEach((iframe, i) => {
            setTimeout(() => {
                const src = iframe.src;
                if (!src.includes('autoplay=1')) {
                    iframe.src = src + (src.includes('?') ? '&' : '?') + 'autoplay=' + (i === 0 ? '1' : '0');
                }
            }, i * 300);
        });
        musicObs.disconnect();
    }
}, { threshold: .3 });

if (musicSection) musicObs.observe(musicSection);

/* ── 12. FLOATING LABEL ENTRANCE ───────────────────── */
const sectionLabelObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: .3 });

document.querySelectorAll('.section-label').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity .8s, transform .8s';
    sectionLabelObs.observe(el);
});

/* ── 13. SECTION TITLES ENTRANCE ───────────────────── */
const titleObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            titleObs.unobserve(entry.target);
        }
    });
}, { threshold: .2 });

document.querySelectorAll('.section-title').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(50px)';
    el.style.transition = 'opacity 1s, transform 1s';
    titleObs.observe(el);
});

/* ── 14. SMOOTH STAGGER FOR SPOTIFY IFRAMES ──────── */
const spotifyObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const iframes = entry.target.querySelectorAll('iframe');
            iframes.forEach((iframe, i) => {
                iframe.style.opacity = '0';
                iframe.style.transform = 'translateY(30px)';
                iframe.style.transition = `opacity .6s ${i * .1}s, transform .6s ${i * .1}s`;
                setTimeout(() => {
                    iframe.style.opacity = '1';
                    iframe.style.transform = 'translateY(0)';
                }, 50 + i * 100);
            });
            spotifyObs.disconnect();
        }
    });
}, { threshold: .2 });

const spotifyGrid = document.querySelector('.spotify-grid');
if (spotifyGrid) spotifyObs.observe(spotifyGrid);

/* ── 15. GALLERY LIGHTBOX ───────────────────────── */
(function initLightbox() {
    const lb = document.createElement('div');
    lb.id = 'lightbox';
    lb.innerHTML = '<div class="lb-backdrop"></div><img class="lb-img" /><button class="lb-close">✕</button>';
    lb.style.cssText = `
    display:none; position:fixed; inset:0; z-index:5000;
    align-items:center; justify-content:center;
  `;
    lb.querySelector('.lb-backdrop').style.cssText = `
    position:absolute; inset:0;
    background:rgba(8,12,20,.92);
    backdrop-filter:blur(20px);
  `;
    lb.querySelector('.lb-img').style.cssText = `
    position:relative; z-index:1;
    max-width:90vw; max-height:88vh;
    border-radius:20px;
    box-shadow:0 40px 100px rgba(0,0,0,.7);
    transition:opacity .3s;
  `;
    lb.querySelector('.lb-close').style.cssText = `
    position:absolute; top:2rem; right:2.5rem;
    background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.15);
    color:white; font-size:1.2rem; cursor:pointer;
    width:44px; height:44px; border-radius:50%;
    display:flex; align-items:center; justify-content:center;
    transition:.3s; z-index:2;
  `;
    document.body.appendChild(lb);

    function open(src) {
        const img = lb.querySelector('.lb-img');
        img.style.opacity = '0';
        img.src = src;
        lb.style.display = 'flex';
        img.onload = () => { img.style.opacity = '1'; };
    }
    function close() { lb.style.display = 'none'; }

    document.getElementById('gallery').addEventListener('click', e => {
        if (e.target.tagName === 'IMG') open(e.target.src);
    });
    lb.querySelector('.lb-backdrop').addEventListener('click', close);
    lb.querySelector('.lb-close').addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* ── 16. FLIP CARD TOUCH SUPPORT ──────────────────── */
document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => {
        card.classList.toggle('flipped');
        const inner = card.querySelector('.flip-inner');
        inner.style.transform = card.classList.contains('flipped') ? 'rotateY(180deg)' : '';
    });
});