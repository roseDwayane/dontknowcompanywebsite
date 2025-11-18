// 全局動畫控制器
class GlobalAnimationController {
    constructor() {
        this.isEnabled = false; // 預設為關閉
        this.animations = new Map();
        this.canvasAnimations = [];
        this.toggleElement = null;
        this.storageKey = 'animations-enabled';
        this.isAnimating = false; // 追蹤是否正在執行動畫
        this.currentVisibilityState = null; // 追蹤當前可見狀態
        
        this.init();
    }

    init() {
        // 從本地存儲恢復狀態
        this.loadState();
        
        // 立即應用動畫禁用狀態（在DOM載入前）
        this.applyImmediateState();
        
        // 創建動畫開關
        this.createToggle();
        
        // 註冊現有的動畫實例
        this.registerExistingAnimations();
        
        // 應用初始狀態
        this.applyState();
        
        // 設置頁面狀態監聽
        this.setupPageStateListener();
    }

    applyImmediateState() {
        // 立即添加動畫禁用類別到body
        if (!this.isEnabled) {
            document.body.classList.add('animations-disabled');
        }
    }

    createToggle() {
        this.toggleElement = document.getElementById('animation-toggle');
        if (!this.toggleElement) return;

        // 設置初始狀態
        this.updateToggleUI();
        
        // 設置初始顯示狀態（不觸發動畫）
        this.setInitialVisibility();
        
        // 綁定點擊事件
        this.toggleElement.addEventListener('click', () => {
            this.toggle();
        });

        // 添加鍵盤支援
        this.toggleElement.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.toggle();
            }
        });

        // 設置可訪問性屬性
        this.toggleElement.setAttribute('tabindex', '0');
        this.toggleElement.setAttribute('role', 'button');
        this.toggleElement.setAttribute('aria-pressed', this.isEnabled.toString());
    }

    // 設置初始可見狀態（不觸發動畫）
    setInitialVisibility() {
        if (!this.toggleElement) return;
        
        const isHomePage = this.isHomePage();
        this.currentVisibilityState = isHomePage ? 'visible' : 'hidden';
        
        if (isHomePage) {
            // 首頁：直接顯示，不執行動畫
            this.toggleElement.style.display = 'block';
            this.toggleElement.style.opacity = '1';
            this.toggleElement.style.visibility = 'visible';
        } else {
            // 其他頁面：直接隱藏，不執行動畫
            this.toggleElement.style.display = 'none';
            this.toggleElement.style.opacity = '0';
            this.toggleElement.style.visibility = 'hidden';
        }
    }

    updateToggleUI() {
        if (!this.toggleElement) return;
        
        if (this.isEnabled) {
            this.toggleElement.classList.remove('disabled');
            this.toggleElement.classList.add('enabled');
            this.toggleElement.setAttribute('aria-pressed', 'true');
            this.toggleElement.title = '點擊關閉動畫效果';
        } else {
            this.toggleElement.classList.remove('enabled');
            this.toggleElement.classList.add('disabled');
            this.toggleElement.setAttribute('aria-pressed', 'false');
            this.toggleElement.title = '點擊開啟動畫效果';
        }
    }

    toggle() {
        this.isEnabled = !this.isEnabled;
        this.applyState();
        this.saveState();
        this.updateToggleUI();
        
        // 提供視覺反饋
        this.showFeedback();
        
        // 自動重新載入頁面
        setTimeout(() => {
            window.location.reload();
        }, 500);
    }

    showFeedback() {
        if (!this.toggleElement) return;
        
        // 添加點擊反饋
        this.toggleElement.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.toggleElement.style.transform = '';
        }, 150);
    }

    applyState() {
        const body = document.body;
        
        if (this.isEnabled) {
            body.classList.remove('animations-disabled');
            this.startAnimations();
        } else {
            body.classList.add('animations-disabled');
            this.stopAnimations();
        }
    }

    startAnimations() {
        // 重新啟動所有動畫
        this.canvasAnimations.forEach(animation => {
            if (animation && typeof animation.start === 'function') {
                animation.start();
            }
        });

        // 重新啟動銀色流體背景
        if (window.silverFluidInstance && typeof window.silverFluidInstance.start === 'function') {
            window.silverFluidInstance.start();
        }

        // 重新啟動全局滑鼠光暈
        if (window.globalMouseGlow && typeof window.globalMouseGlow.startAnimation === 'function') {
            window.globalMouseGlow.startAnimation();
        }

        // 重新啟動英雄標題動畫
        if (window.advancedAnimationController && window.advancedAnimationController.setupHeroTitleAnimation) {
            window.advancedAnimationController.setupHeroTitleAnimation();
        }

        // 環繞文字效果只在 Repair 頁面創建，不在這裡自動創建
    }

    stopAnimations() {
        // 停止所有動畫
        this.canvasAnimations.forEach(animation => {
            if (animation && typeof animation.stop === 'function') {
                animation.stop();
            }
        });

        // 停止銀色流體背景
        if (window.silverFluidInstance && typeof window.silverFluidInstance.stop === 'function') {
            window.silverFluidInstance.stop();
        }

        // 停止全局滑鼠光暈
        if (window.globalMouseGlow && typeof window.globalMouseGlow.stopAnimation === 'function') {
            window.globalMouseGlow.stopAnimation();
        }

        // 停止英雄標題動畫
        if (window.advancedAnimationController && window.advancedAnimationController.heroTitlePulseId) {
            clearInterval(window.advancedAnimationController.heroTitlePulseId);
            window.advancedAnimationController.heroTitlePulseId = null;
        }

        // 停止環繞文字效果
        if (window.curvedLoopInstance && typeof window.curvedLoopInstance.destroy === 'function') {
            try {
                window.curvedLoopInstance.destroy();
                window.curvedLoopInstance = null;
            } catch (e) {
                // 忽略錯誤
            }
        }

        // 清除所有動畫幀
        this.clearAllAnimationFrames();
    }

    clearAllAnimationFrames() {
        // 清除所有可能的動畫幀
        for (let i = 1; i < 10000; i++) {
            cancelAnimationFrame(i);
        }
    }

    registerAnimation(name, animationInstance) {
        this.animations.set(name, animationInstance);
    }

    registerCanvasAnimation(animationInstance) {
        this.canvasAnimations.push(animationInstance);
    }

    registerExistingAnimations() {
        // 註冊現有的動畫實例
        if (window.silverFluidInstance) {
            this.registerCanvasAnimation(window.silverFluidInstance);
        }
        
        if (window.globalMouseGlow) {
            this.registerCanvasAnimation(window.globalMouseGlow);
        }

        if (window.advancedAnimationController) {
            this.registerAnimation('advanced', window.advancedAnimationController);
        }
    }

    saveState() {
        try {
            localStorage.setItem(this.storageKey, this.isEnabled.toString());
        } catch (e) {
            // 如果無法使用localStorage，忽略錯誤
        }
    }

    loadState() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved !== null) {
                this.isEnabled = saved === 'true';
            }
            // 如果沒有保存的狀態，保持預設的關閉狀態
        } catch (e) {
            // 如果無法使用localStorage，使用默認值（關閉）
            this.isEnabled = false;
        }
    }

    // 設置頁面狀態監聽器
    setupPageStateListener() {
        // 初始化時檢查當前頁面狀態
        this.updateToggleVisibility();
        
        // 監聽 body class 變化來檢測頁面切換
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    this.updateToggleVisibility();
                }
            });
        });

        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class']
        });
    }

    // 更新動畫按鈕的顯示狀態
    updateToggleVisibility() {
        if (!this.toggleElement) return;
        
        const isHomePage = this.isHomePage();
        const targetState = isHomePage ? 'visible' : 'hidden';
        
        // 如果正在動畫中或狀態沒有改變，不需要執行動畫
        if (this.isAnimating || this.currentVisibilityState === targetState) {
            return;
        }
        
        // 更新當前狀態並執行動畫
        this.currentVisibilityState = targetState;
        
        if (isHomePage) {
            // 首頁：顯示動畫按鈕（滅霸彈指出現效果）
            this.showWithThanosSnap();
        } else {
            // 其他頁面：隱藏動畫按鈕（滅霸彈指消失效果）
            this.hideWithThanosSnap();
        }
    }

    // 滅霸彈指消失效果
    hideWithThanosSnap() {
        if (!this.toggleElement || this.isAnimating) return;
        
        this.isAnimating = true;
        
        // 移除其他動畫類別
        this.toggleElement.classList.remove('thanos-snap-show');
        
        // 添加滅霸彈指消失動畫
        this.toggleElement.classList.add('thanos-snap-hide');
        
        // 動畫完成後設置最終狀態並完全清理
        setTimeout(() => {
            if (this.toggleElement) {
                this.toggleElement.style.display = 'none';
                this.toggleElement.classList.remove('thanos-snap-hide');
                // 完全重置所有動畫相關樣式
                this.toggleElement.style.transform = '';
                this.toggleElement.style.filter = '';
                this.toggleElement.style.animation = '';
                this.isAnimating = false;
            }
        }, 2000); // 與CSS動畫時間一致
    }

    // 滅霸彈指出現效果
    showWithThanosSnap() {
        if (!this.toggleElement || this.isAnimating) return;
        
        this.isAnimating = true;
        
        // 先設置為可見
        this.toggleElement.style.display = 'block';
        
        // 移除其他動畫類別
        this.toggleElement.classList.remove('thanos-snap-hide');
        
        // 添加滅霸彈指出現動畫
        this.toggleElement.classList.add('thanos-snap-show');
        
        // 動畫完成後清理類別並重置樣式
        setTimeout(() => {
            if (this.toggleElement) {
                this.toggleElement.classList.remove('thanos-snap-show');
                // 完全重置所有動畫相關樣式
                this.toggleElement.style.transform = '';
                this.toggleElement.style.filter = '';
                this.toggleElement.style.animation = '';
                this.isAnimating = false;
            }
        }, 1500); // 與CSS動畫時間一致
    }

    // 判斷是否為首頁
    isHomePage() {
        const body = document.body;
        // 首頁沒有特殊的視圖類別
        return !body.classList.contains('view-service') && 
               !body.classList.contains('view-about') && 
               !body.classList.contains('view-repair') && 
               !body.classList.contains('view-contact');
    }

    // 公共方法供其他腳本使用
    isAnimationEnabled() {
        return this.isEnabled;
    }

    enableAnimations() {
        if (!this.isEnabled) {
            this.toggle();
        }
    }

    disableAnimations() {
        if (this.isEnabled) {
            this.toggle();
        }
    }

    // 手動更新按鈕顯示狀態（供外部調用）
    refreshToggleVisibility() {
        this.updateToggleVisibility();
    }
}

// 擴展現有的動畫類以支援停止功能
if (typeof SilverFluidBackground !== 'undefined') {
    const originalSilverFluid = SilverFluidBackground;
    SilverFluidBackground = class extends originalSilverFluid {
        constructor(canvas) {
            super(canvas);
            this.running = true;
        }

        start() {
            this.running = true;
            if (!this.animationId) {
                this.render();
            }
        }

        stop() {
            this.running = false;
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
            }
        }

        render(now) {
            if (!this.running) return;
            super.render(now);
        }
    };
}

// 立即初始化全局動畫控制器（在DOM載入前）
(function() {
    // 立即添加動畫禁用類別
    document.body.classList.add('animations-disabled');
    
    // 初始化控制器
    window.globalAnimationController = new GlobalAnimationController();
})();

// 頁面載入時確保狀態正確應用
document.addEventListener('DOMContentLoaded', () => {
    if (window.globalAnimationController) {
        window.globalAnimationController.applyState();
    }
});

// 導出供其他腳本使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GlobalAnimationController;
}
