// 全局滑鼠追蹤光暈效果
// 在任何頁面都能使用的滑鼠光暈效果
(function() {
    'use strict';

    class GlobalMouseGlow {
        constructor() {
            this.canvas = null;
            this.ctx = null;
            this.mouse = { x: 0, y: 0, has: false };
            this.animationId = null;
            this.isRunning = false;
            this.time = 0;
            
            // 新增平滑漸隱相關屬性
            this.targetOpacity = 1;
            this.currentOpacity = 1;
            this.fadeSpeed = 0.05; // 漸隱速度
            this.isInMenuArea = false;
            
            this.init();
        }

        init() {
            this.createGlobalCanvas();
            this.bindEvents();
            this.startAnimation();
        }

        createGlobalCanvas() {
            // 創建全局canvas覆蓋整個頁面
            this.canvas = document.createElement('canvas');
            this.canvas.id = 'global-mouse-glow';
            this.canvas.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                pointer-events: none;
                z-index: 9998;
                mix-blend-mode: multiply;
            `;
            
            document.body.appendChild(this.canvas);
            this.ctx = this.canvas.getContext('2d');
            this.resizeCanvas();
        }

        resizeCanvas() {
            const dpr = window.devicePixelRatio || 1;
            const width = window.innerWidth;
            const height = window.innerHeight;
            
            this.canvas.width = width * dpr;
            this.canvas.height = height * dpr;
            this.canvas.style.width = width + 'px';
            this.canvas.style.height = height + 'px';
            
            this.ctx.scale(dpr, dpr);
        }

        bindEvents() {
            // 滑鼠移動事件
            document.addEventListener('mousemove', (e) => {
                this.mouse.x = e.clientX;
                this.mouse.y = e.clientY;
                this.mouse.has = true;
            }, { passive: true });

            // 滑鼠離開頁面
            document.addEventListener('mouseleave', () => {
                this.mouse.has = false;
            }, { passive: true });

            // 視窗大小改變
            window.addEventListener('resize', () => {
                this.resizeCanvas();
            }, { passive: true });

            // 觸控設備支援
            document.addEventListener('touchmove', (e) => {
                if (e.touches && e.touches[0]) {
                    this.mouse.x = e.touches[0].clientX;
                    this.mouse.y = e.touches[0].clientY;
                    this.mouse.has = true;
                }
            }, { passive: true });
        }

        isMouseOverMenu(x, y) {
            // 檢查頂部導航選單
            const header = document.querySelector('.header');
            if (header) {
                const headerRect = header.getBoundingClientRect();
                if (x >= headerRect.left && x <= headerRect.right && 
                    y >= headerRect.top && y <= headerRect.bottom) {
                    return true;
                }
            }
            
            // 檢查左側導航選單
            const sideNav = document.querySelector('.side-navigation');
            if (sideNav) {
                const sideNavRect = sideNav.getBoundingClientRect();
                if (x >= sideNavRect.left && x <= sideNavRect.right && 
                    y >= sideNavRect.top && y <= sideNavRect.bottom) {
                    return true;
                }
            }
            
            // 檢查返回頂部按鈕
            const backToTop = document.querySelector('.back-to-top');
            if (backToTop) {
                const backToTopRect = backToTop.getBoundingClientRect();
                if (x >= backToTopRect.left && x <= backToTopRect.right && 
                    y >= backToTopRect.top && y <= backToTopRect.bottom) {
                    return true;
                }
            }
            
            // 檢查Service區域頁數指示器
            const servicePagination = document.querySelector('.service-pagination');
            if (servicePagination) {
                const paginationRect = servicePagination.getBoundingClientRect();
                if (x >= paginationRect.left && x <= paginationRect.right && 
                    y >= paginationRect.top && y <= paginationRect.bottom) {
                    return true;
                }
            }
            
            // 檢查動態創建的 FAB 按鈕（右下角返回頂部按鈕）
            const fabButton = document.querySelector('div[style*="position: fixed"][style*="bottom: 2rem"][style*="right: 2rem"]');
            if (fabButton) {
                const fabRect = fabButton.getBoundingClientRect();
                if (x >= fabRect.left && x <= fabRect.right && 
                    y >= fabRect.top && y <= fabRect.bottom) {
                    return true;
                }
            }
            
            // 檢查動畫開關按鈕
            const animationToggle = document.querySelector('#animation-toggle');
            if (animationToggle) {
                const toggleRect = animationToggle.getBoundingClientRect();
                if (x >= toggleRect.left && x <= toggleRect.right && 
                    y >= toggleRect.top && y <= toggleRect.bottom) {
                    return true;
                }
            }
            
            // 檢查地圖按鈕 (MAP 按鈕)
            const mapButton = document.querySelector('div[style*="position: fixed"][style*="bottom: 5rem"][style*="right: 5rem"]');
            if (mapButton) {
                const mapRect = mapButton.getBoundingClientRect();
                if (x >= mapRect.left && x <= mapRect.right && 
                    y >= mapRect.top && y <= mapRect.bottom) {
                    return true;
                }
            }
            
            // 檢查聯繫我們按鈕 (CONTACT 按鈕)
            const contactButton = document.querySelector('div[style*="position: fixed"][style*="bottom: 3rem"][style*="right: 5rem"]');
            if (contactButton) {
                const contactRect = contactButton.getBoundingClientRect();
                if (x >= contactRect.left && x <= contactRect.right && 
                    y >= contactRect.top && y <= contactRect.bottom) {
                    return true;
                }
            }
            
            return false;
        }

        createGlowGradient(x, y, radius) {
            const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius);
            
            // 創建更淡的黑色光暈效果
            gradient.addColorStop(0, 'rgba(0, 0, 0, 0.06)');
            gradient.addColorStop(0.2, 'rgba(0, 0, 0, 0.05)');
            gradient.addColorStop(0.4, 'rgba(0, 0, 0, 0.04)');
            gradient.addColorStop(0.6, 'rgba(0, 0, 0, 0.03)');
            gradient.addColorStop(0.8, 'rgba(0, 0, 0, 0.015)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            return gradient;
        }

        drawMouseGlow() {
            const { ctx, canvas, mouse } = this;
            
            // 清除畫布
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            if (!mouse.has) return;

            const x = mouse.x;
            const y = mouse.y;
            
            // 檢查滑鼠是否在選單區域，並更新目標透明度
            const wasInMenuArea = this.isInMenuArea;
            this.isInMenuArea = this.isMouseOverMenu(x, y);
            
            // 根據是否在選單區域設定目標透明度
            this.targetOpacity = this.isInMenuArea ? 0 : 1;
            
            // 平滑調整當前透明度
            if (this.currentOpacity !== this.targetOpacity) {
                const opacityDiff = this.targetOpacity - this.currentOpacity;
                this.currentOpacity += opacityDiff * this.fadeSpeed;
                
                // 當透明度接近目標值時停止動畫
                if (Math.abs(opacityDiff) < 0.01) {
                    this.currentOpacity = this.targetOpacity;
                }
            }
            
            // 如果當前透明度太低，不繪製光暈
            if (this.currentOpacity < 0.01) return;
            
            // 主要光暈
            const mainRadius = 150 + 30 * Math.sin(this.time * 0.002);
            const mainGradient = this.createGlowGradient(x, y, mainRadius);
            
            ctx.save();
            ctx.globalCompositeOperation = 'multiply';
            ctx.globalAlpha = this.currentOpacity; // 應用透明度
            ctx.fillStyle = mainGradient;
            ctx.beginPath();
            ctx.arc(x, y, mainRadius, 0, Math.PI * 2);
            ctx.fill();
            
            // 次要光暈（更小更淡）
            const secondaryRadius = 80 + 15 * Math.sin(this.time * 0.003);
            const secondaryGradient = this.ctx.createRadialGradient(x, y, 0, x, y, secondaryRadius);
            secondaryGradient.addColorStop(0, 'rgba(0, 0, 0, 0.08)');
            secondaryGradient.addColorStop(0.3, 'rgba(0, 0, 0, 0.06)');
            secondaryGradient.addColorStop(0.6, 'rgba(0, 0, 0, 0.03)');
            secondaryGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = secondaryGradient;
            ctx.beginPath();
            ctx.arc(x, y, secondaryRadius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }

        animate() {
            if (!this.isRunning) return;
            
            this.time += 16; // 約60fps
            this.drawMouseGlow();
            
            this.animationId = requestAnimationFrame(() => this.animate());
        }

        startAnimation() {
            if (this.isRunning) return;
            this.isRunning = true;
            this.animate();
        }

        stopAnimation() {
            this.isRunning = false;
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
            }
            // 清除畫布
            if (this.ctx && this.canvas) {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            }
        }

        hide() {
            this.stopAnimation();
        }

        show() {
            this.startAnimation();
        }

        destroy() {
            this.stopAnimation();
            if (this.canvas && this.canvas.parentNode) {
                this.canvas.parentNode.removeChild(this.canvas);
            }
            
            // 移除事件監聽器
            document.removeEventListener('mousemove', this.mouseMoveHandler);
            document.removeEventListener('mouseleave', this.mouseLeaveHandler);
            window.removeEventListener('resize', this.resizeHandler);
        }
    }

    // 頁面載入時初始化
    document.addEventListener('DOMContentLoaded', () => {
        // 檢查是否在低性能模式
        if (document.body.classList.contains('low-performance')) return;
        
        // 創建全局滑鼠光暈效果
        window.globalMouseGlow = new GlobalMouseGlow();
        
        // 檢查動畫控制器狀態，如果動畫被禁用則停止
        if (window.globalAnimationController && !window.globalAnimationController.isAnimationEnabled()) {
            window.globalMouseGlow.stopAnimation();
        }
    });

    // 頁面卸載時清理
    window.addEventListener('beforeunload', () => {
        if (window.globalMouseGlow) {
            window.globalMouseGlow.destroy();
        }
    });

})();
