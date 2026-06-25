// ============================================================
// OWL MUSEUM - MAIN APPLICATION
// ============================================================

// ===== LOADER =====
let loaded = 0;
const totalSteps = 10;
function stepLoad() {
    loaded++;
    const pct = Math.min(100, Math.round((loaded / totalSteps) * 100));
    document.getElementById('loaderBar').style.width = pct + '%';
    document.getElementById('loaderPct').textContent = pct + '%';
    if (loaded >= totalSteps) {
        setTimeout(() => {
            document.getElementById('loader').classList.add('done');
        }, 600);
    }
}

// ===== RENDER MUSEUM CARDS =====
function renderMuseumCards() {
    const container = document.getElementById('museumCards');
    container.innerHTML = MUSEUMS.map((m, i) => `
        <div class="museum-card reveal" style="transition-delay:${i * 0.08}s" onclick="filterByMuseum('${m.id}')">
            <div class="mc-count">0${i + 1}</div>
            <div class="mc-header">
                <div class="mc-icon">${m.icon}</div>
                <div>
                    <div class="mc-title">${m.name}</div>
                    <div class="mc-loc">${m.location}</div>
                </div>
            </div>
            <div class="mc-body">
                <p class="mc-desc">${m.desc}</p>
                <div class="mc-artifacts">
                    ${m.artifacts.slice(0, 4).map(a => `<span class="mc-tag">${a.length > 18 ? a.slice(0, 18) + '…' : a}</span>`).join('')}
                    <span class="mc-tag">+${m.artifacts.length - 4} more</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ===== RENDER ARTIFACT GRID =====
let currentFilter = 'all';
const ARTIFACT_ICONS = ['🏺','🗿','👑','⚱️','🗡️','📜','💎','🎭','🏛️','🎨','🖼️','⚔️','🛡️','🔱','📿','🕯️','⏰','🗝️','📖','🎻','🪶','🏹','⚜️','🦁','🐍','🌙','☀️','🔮','💀','🎪','🏰','🌊','🔥','❄️','🌿','🍷','🎺','🪕','🧭','⛵'];

function renderArtifactGrid(filter) {
    filter = filter || 'all';
    const container = document.getElementById('artifactsGrid');
    currentFilter = filter;
    let items = [];
    let iconIdx = 0;

    MUSEUMS.forEach(m => {
        if (filter === 'all' || filter === m.id) {
            m.artifacts.forEach(a => {
                const d = ARTIFACT_DETAILS[a] || { era: 'Unknown', origin: 'Unknown', material: 'Unknown', desc: 'A remarkable artifact.' };
                items.push({ name: a, museum: m.name, museumId: m.id, icon: ARTIFACT_ICONS[iconIdx % ARTIFACT_ICONS.length], ...d });
                iconIdx++;
            });
        }
    });

    container.innerHTML = items.map((item, i) => {
        const cleanName = item.name.replace(/ /g, '_').toLowerCase().replace(/[^a-z0-9_\-]/g, '');
        const realImgSrc = `images/artifacts/${cleanName}.jpg`;
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' style='stop-color:%23111118'/><stop offset='100%' style='stop-color:%231a1a28'/></linearGradient></defs><rect fill='url(%23g)' width='400' height='300'/><text x='200' y='130' text-anchor='middle' font-size='50'>${item.icon}</text><text x='200' y='190' text-anchor='middle' fill='%23c9a84c' font-size='13' font-family='serif'>${item.name}</text><text x='200' y='215' text-anchor='middle' fill='%23666' font-size='10' font-family='sans-serif'>${item.museum}</text></svg>`;
        const fallbackSrc = 'data:image/svg+xml,' + encodeURIComponent(svg);
        return `
        <div class="artifact-card reveal" style="transition-delay:${(i % 12) * 0.05}s" onclick="openModal('${item.name.replace(/'/g, "\\'")}')">
            <div class="artifact-img-wrap">
                <img src="${realImgSrc}" alt="${item.name}" loading="lazy" onerror="this.onerror=null; this.src='${fallbackSrc}';">
                <div class="artifact-shine"></div>
            </div>
            <span class="artifact-tag">${item.museum}</span>
            <div class="artifact-body">
                <div class="artifact-museum">${item.museum}</div>
                <div class="artifact-name">${item.name}</div>
                <div class="artifact-meta">${item.era} · ${item.origin}</div>
            </div>
        </div>`;
    }).join('');

    setTimeout(() => initReveal(), 100);
}

function renderMuseumTabs() {
    const container = document.getElementById('museumTabs');
    container.innerHTML = `
        <button class="museum-tab active" onclick="filterByMuseum('all')">All Museums</button>
        ${MUSEUMS.map(m => `<button class="museum-tab" onclick="filterByMuseum('${m.id}')">${m.name}</button>`).join('')}
    `;
}

function filterByMuseum(id) {
    document.querySelectorAll('.museum-tab').forEach(t => t.classList.remove('active'));
    if (event && event.target) event.target.classList.add('active');
    renderArtifactGrid(id);
    document.getElementById('artifacts').scrollIntoView({ behavior: 'smooth' });
}

// ===== MODAL =====
function openModal(name) {
    const d = ARTIFACT_DETAILS[name];
    if (!d) return;
    let museum = 'Unknown';
    MUSEUMS.forEach(m => { if (m.artifacts.includes(name)) museum = m.name; });

    const icons = ['🏺','🗿','👑','⚱️','🗡️','📜','💎','🎭','🏛️','🎨','🖼️','⚔️','🛡️','🔱','📿','🕯️','⏰','🗝️','📖','🎻'];
    let iconIdx = name.charCodeAt(0) % icons.length;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'><defs><linearGradient id='bg' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' style='stop-color:%230a0a10'/><stop offset='100%' style='stop-color:%231a1a28'/></linearGradient></defs><rect fill='url(%23bg)' width='800' height='450'/><text x='400' y='180' text-anchor='middle' font-size='70'>${icons[iconIdx]}</text><text x='400' y='260' text-anchor='middle' fill='%23c9a84c' font-size='22' font-family='serif'>${name}</text><text x='400' y='295' text-anchor='middle' fill='%23666' font-size='13' font-family='sans-serif'>${museum}</text></svg>`;
    const fallbackSrc = 'data:image/svg+xml,' + encodeURIComponent(svg);

    const cleanName = name.replace(/ /g, '_').toLowerCase().replace(/[^a-z0-9_\-]/g, '');
    const realImgSrc = `images/artifacts/${cleanName}.jpg`;

    const modalImg = document.getElementById('modalImg');
    modalImg.src = realImgSrc;
    modalImg.onerror = function() {
        this.onerror = null;
        this.src = fallbackSrc;
    };

    document.getElementById('modalMuseum').textContent = museum;
    document.getElementById('modalTitle').textContent = name;
    document.getElementById('modalEra').textContent = '📅 ' + d.era;
    document.getElementById('modalOrigin').textContent = '🌍 ' + d.origin;
    document.getElementById('modalMaterial').textContent = '🎨 ' + d.material;
    document.getElementById('modalDesc').textContent = d.desc;
    document.getElementById('modalOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal(e) {
    if (e && e.target !== e.currentTarget) return;
    document.getElementById('modalOverlay').classList.remove('open');
    document.body.style.overflow = '';
}

// ===== SCROLL REVEAL =====
function initReveal() {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    els.forEach(el => obs.observe(el));
}

// ===== NAV SCROLL =====
window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (window.scrollY > 80) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
});

// ===== MOBILE MENU =====
document.getElementById('menuBtn').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
});
document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('open');
    });
});

// ===== HALL 3D MOUSE TRACK =====
const hallRoom = document.getElementById('hallRoom');
document.addEventListener('mousemove', (e) => {
    if (!hallRoom) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 10;
    hallRoom.style.transform = `rotateX(${8 - y}deg) rotateY(${x}deg)`;
});

// ===== PARTICLES =====
function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 80; i++) {
        particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            size: Math.random() * 2 + 0.5,
            alpha: Math.random() * 0.5 + 0.1
        });
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0) p.x = w;
            if (p.x > w) p.x = 0;
            if (p.y < 0) p.y = h;
            if (p.y > h) p.y = 0;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(201, 168, 76, ${p.alpha})`;
            ctx.fill();
        });
        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(201, 168, 76, ${0.06 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(draw);
    }
    draw();
}

// ===== THREE.JS HERO SCENE =====
// ===== AUTOPLAY HERO ANIMATION (ZIP SEQUENCE) =====
function initHeroAnimation() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
        if (loadedHeroFrames[currentHeroFrame]) {
            drawHeroFrame(loadedHeroFrames[currentHeroFrame]);
        }
    });

    const totalHeroFrames = 171;
    const loadedHeroFrames = [];
    let currentHeroFrame = 0;
    let isHeroAnimStarted = false;

    // Helper to draw image like background-size: cover
    function drawHeroFrame(img) {
        ctx.clearRect(0, 0, w, h);
        
        const imgW = img.naturalWidth || img.width;
        const imgH = img.naturalHeight || img.height;
        if (!imgW || !imgH) return;

        const scale = Math.max(w / imgW, h / imgH);
        const x = (w - imgW * scale) / 2;
        const y = (h - imgH * scale) / 2;
        ctx.drawImage(img, x, y, imgW * scale, imgH * scale);
    }

    // Load first frame immediately
    const firstImg = new Image();
    firstImg.src = 'images/ezgif-frame-001.jpg';
    firstImg.onload = () => {
        loadedHeroFrames[0] = firstImg;
        drawHeroFrame(firstImg);
        // Start loading the rest of the frames after a short delay
        setTimeout(loadRemainingHeroFrames, 200);
    };
    firstImg.onerror = () => {
        // Fallback to loading sequence in case of failure
        setTimeout(loadRemainingHeroFrames, 200);
    };

    function loadRemainingHeroFrames() {
        let loadedCount = 1;
        loadedHeroFrames[0] = firstImg;

        for (let i = 2; i <= totalHeroFrames; i++) {
            const img = new Image();
            const num = String(i).padStart(3, '0');
            img.src = `images/ezgif-frame-${num}.jpg`;
            
            const frameIdx = i - 1;
            img.onload = () => {
                loadedHeroFrames[frameIdx] = img;
                loadedCount++;
                
                // Start playback once we have a reasonable amount of frames loaded
                if (loadedCount > 15 && !isHeroAnimStarted) {
                    isHeroAnimStarted = true;
                    playHeroAnimation();
                }
            };
            img.onerror = () => {
                loadedCount++;
            };
        }
    }

    let lastTime = 0;
    const fps = 24; // Smooth ~24fps playback
    const interval = 1000 / fps;

    function playHeroAnimation(time) {
        requestAnimationFrame(playHeroAnimation);
        
        if (!time) time = 0;
        const delta = time - lastTime;
        
        if (delta > interval) {
            lastTime = time - (delta % interval);
            
            currentHeroFrame = (currentHeroFrame + 1) % totalHeroFrames;
            const nextImg = loadedHeroFrames[currentHeroFrame];
            if (nextImg && nextImg.complete && nextImg.naturalWidth > 0) {
                drawHeroFrame(nextImg);
            }
        }
    }

    stepLoad();
}

// ===== THREE.JS SHOWCASE =====
let showcaseMesh, showcaseScene, showcaseCamera, showcaseRenderer;
let showcaseShapes = [];
let currentShowcaseIdx = 0;

const SHOWCASE_ITEMS = [
    { geo: 'vase', color: 0xc9a84c, name: 'Ancient Vase' },
    { geo: 'sphere', color: 0x8b6914, name: 'Crystal Orb' },
    { geo: 'torus', color: 0xf0d78c, name: 'Golden Ring' },
    { geo: 'ico', color: 0xd4a853, name: 'Diamond Form' },
    { geo: 'box', color: 0xa08030, name: 'Stone Tablet' },
    { geo: 'octa', color: 0xc9a84c, name: 'Crystal Pyramid' },
    { geo: 'dodeca', color: 0xe8c84a, name: 'Sacred Geometry' },
    { geo: 'torusKnot', color: 0xb8941e, name: 'Eternal Knot' },
];

function initShowcase() {
    const canvas = document.getElementById('showcase-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const wrap = document.getElementById('showcase-canvas-wrap');
    const w = wrap.clientWidth, h = wrap.clientHeight;

    showcaseScene = new THREE.Scene();
    showcaseCamera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    showcaseCamera.position.z = 5;

    showcaseRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    showcaseRenderer.setSize(w, h);
    showcaseRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    showcaseScene.add(ambientLight);
    const pointLight1 = new THREE.PointLight(0xc9a84c, 1.5, 20);
    pointLight1.position.set(3, 3, 3);
    showcaseScene.add(pointLight1);
    const pointLight2 = new THREE.PointLight(0x4466aa, 0.8, 20);
    pointLight2.position.set(-3, -2, 2);
    showcaseScene.add(pointLight2);
    const spotLight = new THREE.SpotLight(0xffffff, 0.5);
    spotLight.position.set(0, 5, 5);
    showcaseScene.add(spotLight);

    // Create showcase objects
    SHOWCASE_ITEMS.forEach((item, i) => {
        let geo;
        switch (item.geo) {
            case 'vase': geo = new THREE.LatheGeometry([
                new THREE.Vector2(0, -1.5), new THREE.Vector2(0.8, -1.4), new THREE.Vector2(1, -1),
                new THREE.Vector2(1.1, -0.3), new THREE.Vector2(0.9, 0.3), new THREE.Vector2(0.5, 0.8),
                new THREE.Vector2(0.6, 1.2), new THREE.Vector2(0.5, 1.5), new THREE.Vector2(0, 1.5)
            ], 24); break;
            case 'sphere': geo = new THREE.SphereGeometry(1.2, 32, 32); break;
            case 'torus': geo = new THREE.TorusGeometry(1, 0.4, 16, 48); break;
            case 'ico': geo = new THREE.IcosahedronGeometry(1.2, 1); break;
            case 'box': geo = new THREE.BoxGeometry(1.5, 2, 0.3); break;
            case 'octa': geo = new THREE.OctahedronGeometry(1.2, 0); break;
            case 'dodeca': geo = new THREE.DodecahedronGeometry(1.2, 0); break;
            case 'torusKnot': geo = new THREE.TorusKnotGeometry(0.8, 0.3, 100, 16); break;
            default: geo = new THREE.SphereGeometry(1, 16, 16);
        }
        const mat = new THREE.MeshStandardMaterial({
            color: item.color,
            metalness: 0.7,
            roughness: 0.2,
            emissive: new THREE.Color(item.color).multiplyScalar(0.1)
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = i === 0;
        showcaseScene.add(mesh);
        showcaseShapes.push(mesh);
    });

    // Pedestal
    const pedGeo = new THREE.CylinderGeometry(1.5, 1.8, 0.8, 24);
    const pedMat = new THREE.MeshStandardMaterial({ color: 0x1a1a28, metalness: 0.3, roughness: 0.7 });
    const pedestal = new THREE.Mesh(pedGeo, pedMat);
    pedestal.position.y = -2;
    showcaseScene.add(pedestal);

    // Floor ring
    const ringGeo = new THREE.TorusGeometry(2, 0.02, 8, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xc9a84c, transparent: true, opacity: 0.3 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -2.4;
    showcaseScene.add(ring);

    let time = 0;
    function animate() {
        requestAnimationFrame(animate);
        time += 0.01;

        showcaseShapes.forEach((mesh, i) => {
            if (mesh.visible) {
                mesh.rotation.y += 0.008;
                mesh.rotation.x = Math.sin(time) * 0.1;
                mesh.position.y = Math.sin(time * 1.5) * 0.1;
            }
        });

        pointLight1.position.x = Math.sin(time) * 4;
        pointLight1.position.z = Math.cos(time) * 4;

        showcaseRenderer.render(showcaseScene, showcaseCamera);
    }
    animate();

    window.addEventListener('resize', () => {
        const w2 = wrap.clientWidth, h2 = wrap.clientHeight;
        showcaseCamera.aspect = w2 / h2;
        showcaseCamera.updateProjectionMatrix();
        showcaseRenderer.setSize(w2, h2);
    });

    stepLoad();
}

function cycleShowcase() {
    showcaseShapes[currentShowcaseIdx].visible = false;
    currentShowcaseIdx = (currentShowcaseIdx + 1) % showcaseShapes.length;
    showcaseShapes[currentShowcaseIdx].visible = true;
}

// ===== ANIMATION FRAMES VIEWER =====
const ANIMATIONS = [
    {
        name: "Greek Vase (PNG)",
        prefix: "ezgif-frame-",
        ext: "png",
        total: 231,
        desc: "High-resolution 3D scan sequence showing 231 frames of a Greek Vase."
    },
    {
        name: "Rosetta Stone (JPG)",
        prefix: "ezgif-frame-",
        ext: "jpg",
        total: 171,
        desc: "Optimized 3D scan sequence showing 171 frames of the Rosetta Stone."
    }
];

let activeAnimIdx = 0;
let currentFrame = 0;
let isPlaying = false;
let playInterval = null;
const animationFrames = [[], []];
let framesLoaded = [0, 0];
let showFrameGlobal = null;

function preloadAnimation(idx) {
    const anim = ANIMATIONS[idx];
    const frames = animationFrames[idx];
    if (frames.length > 0) return; // Already preloading or loaded
    
    for (let i = 1; i <= anim.total; i++) {
        const img = new Image();
        const num = String(i).padStart(3, '0');
        img.src = `images/${anim.prefix}${num}.${anim.ext}`;
        img.onload = () => { framesLoaded[idx]++; };
        img.onerror = () => { framesLoaded[idx]++; };
        frames.push(img);
    }
}

function changeAnimation(idx) {
    if (idx === activeAnimIdx) return;
    
    if (isPlaying) {
        clearInterval(playInterval);
        isPlaying = false;
        const playBtn = document.getElementById('framePlay');
        if (playBtn) playBtn.textContent = '▶ Play';
    }
    
    activeAnimIdx = idx;
    currentFrame = 0;
    
    const tabs = document.querySelectorAll('#animationTabs .museum-tab');
    tabs.forEach((tab, i) => {
        if (i === idx) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    preloadAnimation(idx);
    
    if (showFrameGlobal) {
        showFrameGlobal(0);
    }
}

function initFramesViewer() {
    const canvas = document.getElementById('frames-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Preload first animation immediately
    preloadAnimation(0);
    
    // Preload second animation shortly after to prevent loading congestion
    setTimeout(() => {
        preloadAnimation(1);
    }, 1000);

    function drawFrame(idx) {
        const w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#0a0a10';
        ctx.fillRect(0, 0, w, h);

        const currentFramesArray = animationFrames[activeAnimIdx];
        if (currentFramesArray[idx] && currentFramesArray[idx].complete && currentFramesArray[idx].naturalWidth > 0) {
            const img = currentFramesArray[idx];
            const scale = Math.min(w / img.width, h / img.height) * 0.9;
            const dw = img.width * scale;
            const dh = img.height * scale;
            const dx = (w - dw) / 2;
            const dy = (h - dh) / 2;
            ctx.drawImage(img, dx, dy, dw, dh);
        } else {
            ctx.fillStyle = '#1a1a28';
            ctx.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);
            ctx.strokeStyle = '#c9a84c';
            ctx.lineWidth = 1;
            ctx.strokeRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);
            ctx.fillStyle = '#c9a84c';
            ctx.font = '14px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`Frame ${idx + 1}`, w / 2, h / 2);
            ctx.fillStyle = '#444';
            ctx.font = '11px Inter, sans-serif';
            ctx.fillText('Loading...', w / 2, h / 2 + 20);
        }

        ctx.strokeStyle = 'rgba(201,168,76,0.3)';
        ctx.lineWidth = 2;
        ctx.strokeRect(2, 2, w - 4, h - 4);
    }

    function updateCounter() {
        const total = ANIMATIONS[activeAnimIdx].total;
        document.getElementById('frameCounter').textContent = `Frame ${currentFrame + 1} / ${total}`;
    }

    function showFrame(idx) {
        const total = ANIMATIONS[activeAnimIdx].total;
        currentFrame = (idx + total) % total;
        drawFrame(currentFrame);
        updateCounter();
    }

    showFrameGlobal = showFrame;

    drawFrame(0);
    updateCounter();

    document.getElementById('framePrev').addEventListener('click', () => { showFrame(currentFrame - 1); });
    document.getElementById('frameNext').addEventListener('click', () => { showFrame(currentFrame + 1); });
    document.getElementById('framePlay').addEventListener('click', function() {
        if (isPlaying) {
            clearInterval(playInterval);
            isPlaying = false;
            this.textContent = '▶ Play';
        } else {
            isPlaying = true;
            this.textContent = '⏸ Pause';
            playInterval = setInterval(() => {
                showFrame(currentFrame + 1);
            }, 80);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') showFrame(currentFrame - 1);
        if (e.key === 'ArrowRight') showFrame(currentFrame + 1);
    });

    stepLoad();
}

// ===== PARALLAX EFFECT =====
function initParallax() {
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        document.querySelectorAll('.parallax-card').forEach((card, i) => {
            const speed = 0.02 * (i % 2 === 0 ? 1 : -1);
            card.style.transform = `translateY(${scrollY * speed}px)`;
        });
    });
}

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

// ===== KEYBOARD MODAL CLOSE =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    // Simulate loading steps
    const steps = [
        initHeroAnimation,
        initParticles,
        renderMuseumCards,
        renderMuseumTabs,
        renderArtifactGrid,
        initReveal,
        initShowcase,
        initFramesViewer,
        initParallax,
        () => stepLoad()
    ];

    steps.forEach((fn, i) => {
        setTimeout(() => { fn(); stepLoad(); }, i * 200);
    });
});
