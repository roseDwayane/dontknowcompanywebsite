// 銀色流體背景（Canvas 2D 版）
// 以多層軟性漸層與動態曲線生成類金屬流動質感
(function() {
    const SECTION_SELECTOR = '.hero';
    const CANVAS_ID = 'hero-fluid-bg';

    function createCanvasIfNeeded() {
        const section = document.querySelector(SECTION_SELECTOR);
        if (!section) return null;
        let canvas = section.querySelector(`#${CANVAS_ID}`);
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = CANVAS_ID;
            canvas.setAttribute('aria-hidden', 'true');
            section.insertBefore(canvas, section.firstChild);
        }
        return canvas;
    }

    function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

    class SilverFluidBackground {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
            this.blobs = this.generateBlobs(9);
            this.noiseSeeds = Array.from({ length: 4 }, () => Math.random() * 1000);
            this.running = true;
            this.animationId = null;
            this.mouse = { x: 0.5, y: 0.5, has: false }; // 視窗比例座標
            this.resize = this.resize.bind(this);
            this.render = this.render.bind(this);
            this.resize();
            window.addEventListener('resize', this.resize, { passive: true });
            this.bindPointerEvents();
            this.start();
        }

        start() {
            if (!this.running) return;
            this.animationId = requestAnimationFrame(this.render);
        }

        stop() {
            this.running = false;
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
            }
        }

        generateBlobs(count) {
            const blobs = [];
            for (let i = 0; i < count; i++) {
                blobs.push({
                    angle: Math.random() * Math.PI * 2,
                    radius: 300 + Math.random() * 600, // 進一步增加移動範圍
                    speed: 0.1 + Math.random() * 0.3, // 進一步減慢速度
                    size: 100 + Math.random() * 250, // 調整大小範圍
                    phase: Math.random() * Math.PI * 2,
                    offsetX: (Math.random() - 0.5) * 500, // 大幅增加X軸偏移
                    offsetY: (Math.random() - 0.5) * 350, // 大幅增加Y軸偏移
                });
            }
            return blobs;
        }

        resize() {
            const rect = this.canvas.parentElement.getBoundingClientRect();
            const width = Math.max(1, Math.floor(rect.width));
            const height = Math.max(1, Math.floor(rect.height));
            this.canvas.width = Math.floor(width * this.dpr);
            this.canvas.height = Math.floor(height * this.dpr);
            this.canvas.style.width = width + 'px';
            this.canvas.style.height = height + 'px';
            this.centerX = this.canvas.width / 2;
            this.centerY = this.canvas.height / 2;
        }

        bindPointerEvents() {
            // 滑鼠事件現在由全局滑鼠光暈效果處理
            // 這裡保留空的綁定方法以維持結構完整性
        }

        // 簡易噪聲（分形正弦）
        fnoise(t) {
            return (
                Math.sin(t) * 0.5 +
                Math.sin(t * 0.7 + 1.3) * 0.3 +
                Math.sin(t * 1.3 + 2.1) * 0.2
            );
        }

        drawMetalGradient() {
            const { ctx, canvas } = this;
            // 大範圍線性金屬漸層 - 調整為更白的色調
            const lg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            lg.addColorStop(0.0, '#fcfcfc');
            lg.addColorStop(0.25, '#f8f8f8');
            lg.addColorStop(0.5, '#f5f5f5');
            lg.addColorStop(0.75, '#f9f9f9');
            lg.addColorStop(1.0, '#f7f7f7');
            ctx.fillStyle = lg;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        drawBlobs(time) {
            const { ctx, canvas, blobs, centerX, centerY } = this;
            ctx.save();
            ctx.globalAlpha = 0.3;
            ctx.globalCompositeOperation = 'multiply';

            for (let i = 0; i < blobs.length; i++) {
                const b = blobs[i];
                const t = time * 0.001 * b.speed + b.phase;
                const r = b.radius * (1.0 + 0.25 * this.fnoise(t));
                // 使用偏移量分散光暈位置
                const x = centerX + Math.cos(t) * r + b.offsetX;
                const y = centerY + Math.sin(t * 0.9) * r * 0.6 + b.offsetY;
                const size = b.size * (0.9 + 0.2 * Math.sin(t * 1.7));

                // 確保光暈在畫布範圍內
                if (x >= -size && x <= canvas.width + size && y >= -size && y <= canvas.height + size) {
                    const rg = ctx.createRadialGradient(x, y, 0, x, y, size);
                    rg.addColorStop(0.0, 'rgba(0,0,0,0.12)');
                    rg.addColorStop(0.32, 'rgba(0,0,0,0.09)');
                    rg.addColorStop(0.72, 'rgba(0,0,0,0.05)');
                    rg.addColorStop(1.0, 'rgba(0,0,0,0.02)');

                    ctx.fillStyle = rg;
                    ctx.beginPath();
                    ctx.arc(x, y, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            ctx.restore();
        }

        drawSpecularSweep(time) {
            const { ctx, canvas } = this;
            const w = canvas.width, h = canvas.height;
            // 第一層較寬黑色陰影 - 稍微更暗
            const p1 = (Math.sin(time * 0.00035) * 0.5 + 0.5);
            const x1 = w * p1;
            const sw1 = clamp(w * 0.20, 200 * this.dpr, 620 * this.dpr);
            const g1 = ctx.createLinearGradient(x1 - sw1, 0, x1 + sw1, 0);
            g1.addColorStop(0.0, 'rgba(0,0,0,0)');
            g1.addColorStop(0.42, 'rgba(0,0,0,0.05)');
            g1.addColorStop(0.5, 'rgba(0,0,0,0.08)');
            g1.addColorStop(0.58, 'rgba(0,0,0,0.05)');
            g1.addColorStop(1.0, 'rgba(0,0,0,0)');

            // 第二層較窄陰影，增加層次 - 稍微更暗
            const p2 = (Math.sin(time * 0.00055 + 1.2) * 0.5 + 0.5);
            const x2 = w * p2;
            const sw2 = clamp(w * 0.10, 120 * this.dpr, 360 * this.dpr);
            const g2 = ctx.createLinearGradient(x2 - sw2, 0, x2 + sw2, 0);
            g2.addColorStop(0.0, 'rgba(0,0,0,0)');
            g2.addColorStop(0.46, 'rgba(0,0,0,0.03)');
            g2.addColorStop(0.5, 'rgba(0,0,0,0.06)');
            g2.addColorStop(0.54, 'rgba(0,0,0,0.03)');
            g2.addColorStop(1.0, 'rgba(0,0,0,0)');

            ctx.save();
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = g1;
            ctx.fillRect(0, 0, w, h);
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = g2;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
        }


        drawGrain(time) {
            const { ctx, canvas } = this;
            const w = canvas.width, h = canvas.height;
            const imageData = ctx.createImageData(128, 128);
            for (let i = 0; i < imageData.data.length; i += 4) {
                const n = 240 + Math.floor(Math.random() * 15);
                imageData.data[i] = n;
                imageData.data[i + 1] = n;
                imageData.data[i + 2] = n;
                imageData.data[i + 3] = 10; // 細微顆粒
            }
            const pattern = ctx.createPattern(imageDataToCanvas(imageData), 'repeat');
            if (!pattern) return;
            ctx.save();
            ctx.globalCompositeOperation = 'multiply';
            ctx.globalAlpha = 0.35;
            ctx.fillStyle = pattern;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();

            function imageDataToCanvas(img) {
                const c = document.createElement('canvas');
                c.width = img.width; c.height = img.height;
                const cctx = c.getContext('2d');
                cctx.putImageData(img, 0, 0);
                return c;
            }
        }

        render(now) {
            if (!this.running) return;
            const { ctx, canvas } = this;
            // 背景基底
            this.drawMetalGradient();

            // 流體層
            this.drawBlobs(now);

            // 高光掃過
            this.drawSpecularSweep(now);

            // 顆粒質感
            this.drawGrain(now);

            this.animationId = requestAnimationFrame(this.render);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const canvas = createCanvasIfNeeded();
        if (!canvas) return;
        // 若系統進入低性能模式，降低動畫成本（仍保留靜態金屬背景）
        if (document.body.classList.contains('low-performance')) return;
        
        // 創建銀色流體背景實例並存儲到全局變數
        window.silverFluidInstance = new SilverFluidBackground(canvas);
        
        // 檢查動畫控制器狀態，如果動畫被禁用則停止
        if (window.globalAnimationController && !window.globalAnimationController.isAnimationEnabled()) {
            window.silverFluidInstance.stop();
        }
    });
})();


