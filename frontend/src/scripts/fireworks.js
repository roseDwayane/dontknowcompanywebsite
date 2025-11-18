// Hero 黑色/紅色/黃色 煙霧煙火動畫（模組化）
(function() {
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            const later = () => {
                timeout = null;
                func.apply(this, args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function initHeroSmokeFireworks() {
        const canvas = document.getElementById('hero-smoke-fireworks');
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: true });

        const state = {
            dpr: Math.min(window.devicePixelRatio || 1, 2),
            widthCss: 0,
            heightCss: 0,
            particles: [],
            smokes: [],
            lastTime: performance.now(),
            running: true,
            spawnCooldown: 0, // 黑色：動畫結束後延遲
            redSpawnCooldown: 0, // 紅色獨立間隔
            lastBlackAt: 0,
            lastRedAt: 0,
            yellowSpawnAt: null // 黑色後 2 秒觸發
        };

        function resize() {
            const rect = canvas.getBoundingClientRect();
            state.widthCss = Math.max(320, rect.width);
            state.heightCss = Math.max(240, rect.height);
            const w = Math.floor(state.widthCss * state.dpr);
            const h = Math.floor(state.heightCss * state.dpr);
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
            }
            ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
        }

        function rand(min, max) { return min + Math.random() * (max - min); }

        function spawnFirework() {
            const canvasRect = canvas.getBoundingClientRect();
            const contentEl = document.querySelector('.hero-content');
            let centerX;
            let centerY;

            if (contentEl) {
                const r = contentEl.getBoundingClientRect();
                const content = {
                    left: r.left - canvasRect.left,
                    top: r.top - canvasRect.top,
                    right: r.right - canvasRect.left,
                    bottom: r.bottom - canvasRect.top,
                    width: r.width,
                    height: r.height,
                };

                const base = Math.max(content.width, content.height);
                const margin = Math.min(state.widthCss, state.heightCss) * 0.12 + base * 0.15;
                const extra = 40 + Math.random() * 140;
                const side = Math.floor(Math.random() * 4);
                if (side === 0) {
                    centerX = content.left + rand(0, content.width);
                    centerY = Math.max(0, content.top - (margin + extra));
                } else if (side === 1) {
                    centerX = Math.min(state.widthCss, content.right + (margin + extra));
                    centerY = content.top + rand(0, content.height);
                } else if (side === 2) {
                    centerX = content.left + rand(0, content.width);
                    centerY = Math.min(state.heightCss, content.bottom + (margin + extra));
                } else {
                    centerX = Math.max(0, content.left - (margin + extra));
                    centerY = content.top + rand(0, content.height);
                }

                centerX = Math.min(Math.max(centerX, 0), state.widthCss);
                centerY = Math.min(Math.max(centerY, 0), state.heightCss);
            } else {
                const band = Math.random() < 0.5 ? 'x' : 'y';
                if (band === 'x') {
                    const leftBand = Math.random() < 0.5;
                    centerX = leftBand ? state.widthCss * rand(0.05, 0.2) : state.widthCss * rand(0.8, 0.95);
                    centerY = state.heightCss * rand(0.2, 0.8);
                } else {
                    const topBand = Math.random() < 0.5;
                    centerY = topBand ? state.heightCss * rand(0.05, 0.2) : state.heightCss * rand(0.8, 0.95);
                    centerX = state.widthCss * rand(0.2, 0.8);
                }
            }

            const count = Math.floor(rand(60, 90));
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2 + rand(-0.03, 0.03);
                const speed = rand(0.35, 0.9);
                state.particles.push({
                    x: centerX,
                    y: centerY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: rand(2.6, 3.6),
                    age: 0,
                    size: rand(3.6, 6.6),
                    opacity: rand(0.12, 0.32),
                    cx: centerX,
                    cy: centerY,
                    color: 'black'
                });
            }
            state.smokes.push({ x: centerX, y: centerY, radius: 6, alpha: 0.6, color: 'black' });
            state.smokes.push({ x: centerX, y: centerY, radius: 10, alpha: 0.35, color: 'black' });
            state.lastBlackAt = performance.now() / 1000;
            state.yellowSpawnAt = state.lastBlackAt + 2.0;
        }

        function spawnRedFireworkOnce() {
            const centerX = state.widthCss * rand(0.15, 0.85);
            const centerY = state.heightCss * rand(0.15, 0.85);
            const count = Math.floor(rand(60, 90));
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2 + rand(-0.03, 0.03);
                const speed = rand(0.35, 0.9);
                state.particles.push({
                    x: centerX,
                    y: centerY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: rand(2.6, 3.6),
                    age: 0,
                    size: rand(3.6, 6.6),
                    opacity: rand(0.12, 0.32),
                    cx: centerX,
                    cy: centerY,
                    color: 'red'
                });
            }
            state.smokes.push({ x: centerX, y: centerY, radius: 6, alpha: 0.6, color: 'red' });
            state.smokes.push({ x: centerX, y: centerY, radius: 10, alpha: 0.35, color: 'red' });
            state.lastRedAt = performance.now() / 1000;
        }

        function spawnYellowFireworkOnce() {
            const centerX = state.widthCss * rand(0.15, 0.85);
            const centerY = state.heightCss * rand(0.15, 0.85);
            const count = Math.floor(rand(60, 90));
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2 + rand(-0.03, 0.03);
                const speed = rand(0.35, 0.9);
                state.particles.push({
                    x: centerX,
                    y: centerY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: rand(2.6, 3.6),
                    age: 0,
                    size: rand(3.6, 6.6),
                    opacity: rand(0.12, 0.32),
                    cx: centerX,
                    cy: centerY,
                    color: 'yellow'
                });
            }
            state.smokes.push({ x: centerX, y: centerY, radius: 6, alpha: 0.6, color: 'yellow' });
            state.smokes.push({ x: centerX, y: centerY, radius: 10, alpha: 0.35, color: 'yellow' });
        }

        function update(dt) {
            const gravity = 0.0;
            for (let i = state.particles.length - 1; i >= 0; i--) {
                const p = state.particles[i];
                p.age += dt;
                const dx = p.x - (p.cx || 0);
                const dy = p.y - (p.cy || 0);
                const len = Math.hypot(dx, dy) || 1;
                const radialAccel = 0.08;
                p.vx += (dx / len) * radialAccel * dt;
                p.vy += (dy / len) * radialAccel * dt;

                p.x += p.vx * 60 * dt * 0.5;
                p.y += p.vy * 60 * dt * 0.5;
                p.vx *= 0.999;
                p.vy = p.vy * 0.999 + gravity;
                if (p.age > p.life) state.particles.splice(i, 1);
            }

            for (let i = state.smokes.length - 1; i >= 0; i--) {
                const s = state.smokes[i];
                s.radius += 60 * dt;
                s.alpha *= Math.pow(0.985, 60 * dt);
                if (s.alpha < 0.02) state.smokes.splice(i, 1);
            }

            const isIdle = state.particles.length === 0 && state.smokes.length === 0;
            if (isIdle) {
                if (state.spawnCooldown <= 0) {
                    state.spawnCooldown = 3.0;
                } else {
                    state.spawnCooldown -= dt;
                    if (state.spawnCooldown <= 0) {
                        spawnFirework();
                        state.spawnCooldown = 0;
                    }
                }
            } else {
                state.spawnCooldown = 0;
            }

            if (state.redSpawnCooldown <= 0) {
                const nowSec = performance.now() / 1000;
                const deltaBlack = nowSec - state.lastBlackAt;
                if (deltaBlack < 1.5) {
                    state.redSpawnCooldown = (1.5 - deltaBlack) + (0.6 + Math.random() * 0.9);
                } else {
                    spawnRedFireworkOnce();
                    state.redSpawnCooldown = 6 + Math.random() * 6;
                }
            } else {
                state.redSpawnCooldown -= dt;
            }

            if (state.yellowSpawnAt != null) {
                const nowSec = performance.now() / 1000;
                if (nowSec >= state.yellowSpawnAt) {
                    spawnYellowFireworkOnce();
                    state.yellowSpawnAt = null;
                }
            }
        }

        function render() {
            ctx.clearRect(0, 0, state.widthCss, state.heightCss);

            for (let i = 0; i < state.smokes.length; i++) {
                const s = state.smokes[i];
                let rgb;
                if (s.color === 'red') rgb = '255,0,0';
                else if (s.color === 'yellow') rgb = '255,255,0';
                else rgb = '0,0,0';
                const grd = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.radius);
                grd.addColorStop(0, `rgba(${rgb},${Math.min(0.35, s.alpha)})`);
                grd.addColorStop(1, `rgba(${rgb},0)`);
                ctx.fillStyle = grd;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                ctx.fill();
            }

            for (let i = 0; i < state.particles.length; i++) {
                const p = state.particles[i];
                let rgb;
                if (p.color === 'red') rgb = '255,0,0';
                else if (p.color === 'yellow') rgb = '255,255,0';
                else rgb = '0,0,0';
                ctx.fillStyle = `rgba(${rgb},${p.opacity})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function loop(now) {
            if (!state.running) return;
            const dt = Math.min(0.05, Math.max(0, (now - state.lastTime) / 1000));
            state.lastTime = now;
            update(dt);
            render();
            requestAnimationFrame(loop);
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                state.running = entry.isIntersecting;
                if (state.running) {
                    state.lastTime = performance.now();
                    requestAnimationFrame(loop);
                }
            });
        }, { threshold: 0.2 });

        resize();
        window.addEventListener('resize', debounce(resize, 150));

        const heroSection = document.querySelector('.hero');
        if (heroSection) observer.observe(heroSection);
        spawnRedFireworkOnce();
        state.redSpawnCooldown = 6 + Math.random() * 6;
        requestAnimationFrame(loop);
    }

    document.addEventListener('DOMContentLoaded', initHeroSmokeFireworks);
})();


