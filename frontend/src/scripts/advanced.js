// 進階動效控制器
class AdvancedAnimationController {
    constructor() {
        this.heroTitlePulseId = null;
        this.isHeroFalling = false;
        this.init();
        this.setupObservers();
        this.setupSmoothScroll();
        this.setupSideNavigation();
        this.setupHorizontalScroll();
    }

    init() {
        this.setupScrollReveal();
        this.setupNavbarEffects();
        this.setupParallaxEffects();
        this.setupHoverEffects();
        this.setupHeroTitleAnimation();
        this.setupTimelineScrollEffect();
    }

    // 滾動顯示動畫
    setupScrollReveal() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                }
            });
        }, observerOptions);

        document.querySelectorAll('.scroll-reveal').forEach(el => {
            observer.observe(el);
        });

        // 時間軸項目不再需要特殊的觀察器
    }

    // 時間軸滾動效果 - 基於位置判斷的淡入淡出
    setupTimelineScrollEffect() {
        const timelineContainer = document.querySelector('.milestone-container');
        const timelineItems = document.querySelectorAll('.milestone-item');
        
        if (!timelineContainer || timelineItems.length === 0) return;
        
        // 為每個時間軸項目設置初始狀態
        timelineItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        });
        
        // 滾動事件處理 - 基於位置判斷
        const handleTimelineScroll = (e) => {
            const viewportHeight = window.innerHeight;
            const scrollDirection = e.deltaY > 0 ? 1 : -1; // 1: 向下, -1: 向上
            
            // 為每個時間軸項目計算基於位置的透明度
            timelineItems.forEach((item, index) => {
                const itemRect = item.getBoundingClientRect();
                const itemTop = itemRect.top;
                const itemBottom = itemRect.bottom;
                const itemHeight = itemRect.height;
                
                // 計算項目在視窗中的位置比例
                let positionRatio = 0;
                
                if (itemTop < viewportHeight && itemBottom > 0) {
                    // 項目在視窗中
                    const visibleTop = Math.max(0, itemTop);
                    const visibleBottom = Math.min(viewportHeight, itemBottom);
                    const visibleHeight = visibleBottom - visibleTop;
                    positionRatio = visibleHeight / itemHeight;
                } else if (itemTop >= viewportHeight) {
                    // 項目在視窗下方
                    positionRatio = 0;
                } else if (itemBottom <= 0) {
                    // 項目在視窗上方
                    positionRatio = 0;
                }
                
                // 根據位置比例和滾動方向計算透明度
                let targetOpacity = 0;
                
                if (positionRatio > 0) {
                    // 項目在視窗中，根據滾動方向調整
                    if (scrollDirection > 0) {
                        // 向下滾動，逐漸顯示
                        targetOpacity = Math.min(1, positionRatio + 0.3);
                    } else {
                        // 向上滾動，逐漸隱藏
                        targetOpacity = Math.max(0, positionRatio - 0.2);
                    }
                }
                
                // 應用透明度和變換
                const translateY = (1 - targetOpacity) * 20;
                item.style.opacity = targetOpacity;
                item.style.transform = `translateY(${translateY}px)`;
            });
        };
        
        // 添加滾動事件監聽器
        window.addEventListener('wheel', handleTimelineScroll, { passive: false });
        
        // 存儲事件處理器以便後續清理
        this.timelineScrollHandler = handleTimelineScroll;
        
        // 添加清理方法
        this.cleanupTimelineEffect = () => {
            if (this.timelineScrollHandler) {
                window.removeEventListener('wheel', this.timelineScrollHandler);
                this.timelineScrollHandler = null;
            }
        };
    }


    // 導航列效果
    setupNavbarEffects() {
        const header = document.querySelector('.header');
        let lastScrollY = window.scrollY;

        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            
            if (currentScrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

			// 保持頂部導覽列不消失
			header.style.transform = 'translateY(0)';

            lastScrollY = currentScrollY;
        });
    }

    // 視差效果
    setupParallaxEffects() {
        const parallaxElements = document.querySelectorAll('.hero-background::before');
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            
            parallaxElements.forEach(element => {
                element.style.transform = `translateY(${rate}px)`;
            });
        });
    }

    // 懸停效果
    setupHoverEffects() {
        // 服務卡片 3D 效果
        document.querySelectorAll('.service-card').forEach(card => {
            this.setupCard3DEffect(card);
        });
        
        // Vision、Mission、Message 卡片 3D 效果
        document.querySelectorAll('.vision, .mission, .message').forEach(card => {
            this.setupCard3DEffect(card);
        });
    }
    
    // 統一的卡片3D效果設置
    setupCard3DEffect(card) {
        // 預設樣式設定
        card.style.transition = 'transform 0.1s ease-out';
        card.style.transformStyle = 'preserve-3d';
        card.style.backfaceVisibility = 'hidden';
        
        // 使用 requestAnimationFrame 優化性能
        let animationId;
        let isHovering = false;
        
        card.addEventListener('mouseenter', () => {
            isHovering = true;
            // 立即開始懸停狀態
            card.style.transition = 'transform 0.1s ease-out';
        });
        
        card.addEventListener('mousemove', (e) => {
            if (!isHovering) return;
            
            // 取消之前的動畫
            if (animationId) {
                cancelAnimationFrame(animationId);
            }
            
                // 使用 requestAnimationFrame 確保流暢動畫
                animationId = requestAnimationFrame(() => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    
                    // 減少敏感度，讓3D效果更細緻
                    const rotateX = (y - centerY) / 15;
                    const rotateY = (centerX - x) / 15;
                    
                    // 減少3D效果的強度
                    const translateZ = 10;
                    
                    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) translateZ(${translateZ}px) scale(1.02)`;
                });
        });
        
        card.addEventListener('mouseleave', () => {
            isHovering = false;
            
            // 取消動畫
            if (animationId) {
                cancelAnimationFrame(animationId);
            }
            
            // 快速回到原始狀態
            card.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) translateZ(0) scale(1)';
        });
    }

    // 設置觀察器
    setupObservers() {
        // 文字動畫觀察器
        const textObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateText(entry.target);
                }
            });
        }, { threshold: 0.5 });

        document.querySelectorAll('.hero-title, .large-text').forEach(el => {
            textObserver.observe(el);
        });
    }

    // 文字動畫
    animateText(element) {
        const text = element.textContent;
        element.textContent = '';
        element.style.opacity = '1';

        [...text].forEach((char, index) => {
            const span = document.createElement('span');
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.style.opacity = '0';
            span.style.transform = 'translateY(50px)';
            span.style.transition = `all 0.5s ease ${index * 0.05}s`;
            element.appendChild(span);

            requestAnimationFrame(() => {
                span.style.opacity = '1';
                span.style.transform = 'translateY(0)';
            });
        });
    }

    // 英雄標題動畫（預設每5秒播放；滑鼠移入暫停並觸發墜落，結束後恢復）
    setupHeroTitleAnimation() {
        const heroTitle = document.querySelector('.hero-title');
        if (!heroTitle) return;

        // 移除點擊觸發與可點擊游標
        heroTitle.style.cursor = 'default';

        // 初始播放一次並建立循環
        this.isHeroFalling = false;
        const startPulse = () => {
            if (this.heroTitlePulseId) clearInterval(this.heroTitlePulseId);
            this.heroTitlePulseId = setInterval(() => {
                if (!this.isHeroFalling && window.globalAnimationController && window.globalAnimationController.isAnimationEnabled()) {
                    this.animateHeroTitle();
                }
            }, 3000);
        };
        this.animateHeroTitle();
        startPulse();

        // 滑鼠移入：暫停循環並觸發墜落，完成後恢復循環
        heroTitle.addEventListener('mouseenter', () => {
            if (this.isHeroFalling || !window.globalAnimationController || !window.globalAnimationController.isAnimationEnabled()) return;
            this.isHeroFalling = true;
            if (this.heroTitlePulseId) {
                clearInterval(this.heroTitlePulseId);
                this.heroTitlePulseId = null;
            }
            this.triggerFallingAnimation(() => {
                this.isHeroFalling = false;
                startPulse();
            });
        });
    }

    // 英雄標題動畫效果
    animateHeroTitle() {
        const heroTitle = document.querySelector('.hero-title');
        if (!heroTitle) return;

        // 重置動畫狀態 - 從正常大小開始
        heroTitle.style.opacity = '1';
        heroTitle.style.transform = 'scale(1)';
        heroTitle.style.transition = 'transform 0.8s ease-in-out';
        
        // 延遲後開始放大動畫
        setTimeout(() => {
            heroTitle.style.transform = 'scale(1.15)';
        }, 200);

        // 放大後再縮小回正常大小
        setTimeout(() => {
            heroTitle.style.transform = 'scale(1)';
        }, 1000);

        // 最後添加一個微妙的脈動效果
        setTimeout(() => {
            heroTitle.style.transform = 'scale(1.02)';
            setTimeout(() => {
                heroTitle.style.transform = 'scale(1)';
            }, 300);
        }, 1800);
    }

    // 觸發掉落動畫
    triggerFallingAnimation(onDone) {
        const heroTitle = document.querySelector('.hero-title');
        if (!heroTitle) return;

        // 將文字分解為單個字符
        const text = heroTitle.textContent;
        heroTitle.innerHTML = '';
        
        // 為每個字符創建 span 元素
        [...text].forEach((char, index) => {
            const span = document.createElement('span');
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.style.display = 'inline-block';
            span.style.position = 'relative';
            // 不顯示可點擊游標
            span.style.cursor = 'default';
            span.style.transition = 'none'; // 先移除過渡效果
            // 保持原本的漸層顏色效果
            span.style.background = 'linear-gradient(45deg, #222, #666)';
            span.style.webkitBackgroundClip = 'text';
            span.style.webkitTextFillColor = 'transparent';
            span.style.backgroundClip = 'text';
            heroTitle.appendChild(span);

            // 為每個字符設置隨機的掉落延遲時間
            const randomDelay = Math.random() * 2000 + 500; // 0.5-3.5秒隨機延遲
            
            setTimeout(() => {
                // 設置掉落動畫的過渡效果
                span.style.transition = 'transform 8s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 8s ease-in-out';
                
                // 掉落動畫 - 慢慢往下掉
                const fallDistance = window.innerHeight + 200;
                const rotation = Math.random() * 360 - 180; // -180到180度旋轉
                span.style.transform = `translateY(${fallDistance}px) rotate(${rotation}deg)`;
                span.style.opacity = '0.7'; // 保持較高的可見度
                
                // 動畫完成後重置位置
                setTimeout(() => {
                    span.style.transition = 'transform 2s ease-out, opacity 2s ease-out';
                    span.style.transform = 'translateY(0) rotate(0deg)';
                    span.style.opacity = '1';
                }, 3000);
            }, randomDelay);
        });

        // 12秒後恢復原始文字（給足夠時間讓所有動畫完成）
        setTimeout(() => {
            heroTitle.textContent = text;
            heroTitle.style.cursor = 'default';
            if (typeof onDone === 'function') onDone();
        }, 12000);
    }


    // 平滑滾動設置
    setupSmoothScroll() {
        // 使用 Lenis 平滑滾動效果
        if (typeof Lenis !== 'undefined') {
            const lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                direction: 'vertical',
                gestureDirection: 'vertical',
                smooth: true,
                mouseMultiplier: 1,
                smoothTouch: false,
                touchMultiplier: 2,
                infinite: false,
            });

            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }

            requestAnimationFrame(raf);
        } else {
            // 備用平滑滾動
            this.setupFallbackSmoothScroll();
        }
    }

    // 備用平滑滾動
    setupFallbackSmoothScroll() {
        document.documentElement.style.scrollBehavior = 'smooth';
        
        // 改善滾動性能
        let ticking = false;
        
        function updateScrollEffects() {
            // 在這裡執行滾動相關的效果
            ticking = false;
        }
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollEffects);
                ticking = true;
            }
        });
    }

    // 左側導航功能 - 添加左側區域檢測
    setupSideNavigation() {
        const sideNav = document.querySelector('.side-navigation');
        const sideNavLinks = document.querySelectorAll('.side-nav-link');
        const sections = document.querySelectorAll('section[id]');
        
        if (!sideNav) return;
        
        // 初始隱藏左側導覽列
        sideNav.classList.add('hidden');
        
        // 創建左側檢測區域
        const leftZone = document.createElement('div');
        leftZone.className = 'left-detection-zone';
        leftZone.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 120px;
            height: 100vh;
            z-index: 999;
            background: transparent;
            pointer-events: auto;
        `;
        document.body.appendChild(leftZone);
        
        // 滑鼠移入左側區域顯示導覽列
        leftZone.addEventListener('mouseenter', () => {
            sideNav.classList.remove('hidden');
        });
        
        // 滑鼠移出左側區域隱藏導覽列
        leftZone.addEventListener('mouseleave', () => {
            // 檢查滑鼠是否移到了導覽列上
            setTimeout(() => {
                if (!sideNav.matches(':hover')) {
                    sideNav.classList.add('hidden');
                }
            }, 100);
        });
        
        // 滑鼠移入導覽列本身時保持顯示
        sideNav.addEventListener('mouseenter', () => {
            sideNav.classList.remove('hidden');
        });
        
        // 滑鼠移出導覽列時隱藏
        sideNav.addEventListener('mouseleave', () => {
            sideNav.classList.add('hidden');
        });
        
        // 平滑滾動功能（僅用於非主要頁面）
        sideNavLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                
                // 主要頁面通過視圖切換處理，不需要滾動
                if (targetId === 'about' || targetId === 'service' || targetId === 'company' || targetId === 'portfolio') {
                    return; // 讓視圖切換邏輯處理
                }
                
                const targetSection = document.getElementById(targetId);
                
                if (targetSection) {
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const targetPosition = targetSection.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
        
        // 滾動時更新活躍狀態
        const updateActiveNav = () => {
            const scrollPosition = window.scrollY + 200;
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    // 移除所有活躍狀態
                    sideNavLinks.forEach(link => link.classList.remove('active'));
                    
                    // 添加活躍狀態到對應的導航連結
                    const activeLink = document.querySelector(`.side-nav-link[href="#${sectionId}"]`);
                    if (activeLink) {
                        activeLink.classList.add('active');
                    }
                }
            });
        };
        
        // 節流滾動事件
        let ticking = false;
        const throttledScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    updateActiveNav();
                    ticking = false;
                });
                ticking = true;
            }
        };
        
        window.addEventListener('scroll', throttledScroll);
        
        // 初始化時設定活躍狀態
        updateActiveNav();
    }

    // 水平滾動功能
    setupHorizontalScroll() {
        const serviceSection = document.getElementById('service');
        const horizontalContainer = document.querySelector('.horizontal-scroll-container');
        const horizontalContent = document.querySelector('.horizontal-scroll-content');
        
        if (!serviceSection || !horizontalContainer || !horizontalContent) return;

        let isScrolling = false;
        let scrollTimeout;

        // 檢查是否在服務頁面
        const isInServiceView = () => {
            return document.body.classList.contains('view-service');
        };

        // 滾輪事件處理
        const handleWheel = (e) => {
            if (!isInServiceView()) return;
            
            e.preventDefault();
            
            if (isScrolling) return;
            
            const deltaY = e.deltaY;
            const currentScrollLeft = horizontalContainer.scrollLeft;
            const maxScrollLeft = horizontalContainer.scrollWidth - horizontalContainer.clientWidth;
            
            // 向右滾動（顯示卡片）
            if (deltaY > 0 && currentScrollLeft < maxScrollLeft) {
                isScrolling = true;
                const targetScroll = Math.min(currentScrollLeft + window.innerWidth, maxScrollLeft);
                
                horizontalContainer.scrollTo({
                    left: targetScroll,
                    behavior: 'smooth'
                });
                
                // 重置滾動狀態
                clearTimeout(scrollTimeout);
                scrollTimeout = setTimeout(() => {
                    isScrolling = false;
                }, 600);
            }
            // 向左滾動（回到介紹）
            else if (deltaY < 0 && currentScrollLeft > 0) {
                isScrolling = true;
                const targetScroll = Math.max(currentScrollLeft - window.innerWidth, 0);
                
                horizontalContainer.scrollTo({
                    left: targetScroll,
                    behavior: 'smooth'
                });
                
                // 重置滾動狀態
                clearTimeout(scrollTimeout);
                scrollTimeout = setTimeout(() => {
                    isScrolling = false;
                }, 600);
            }
        };

        // 添加滾輪事件監聽器
        serviceSection.addEventListener('wheel', handleWheel, { passive: false });
        
        // 觸控事件支援（手機版）
        let touchStartX = 0;
        let touchStartY = 0;
        
        const handleTouchStart = (e) => {
            if (!isInServiceView()) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        };
        
        const handleTouchMove = (e) => {
            if (!isInServiceView()) return;
            
            const touchCurrentX = e.touches[0].clientX;
            const touchCurrentY = e.touches[0].clientY;
            const deltaX = touchStartX - touchCurrentX;
            const deltaY = touchStartY - touchCurrentY;
            
            // 如果是水平滑動，阻止預設行為
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                e.preventDefault();
            }
        };
        
        const handleTouchEnd = (e) => {
            if (!isInServiceView()) return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const deltaX = touchStartX - touchEndX;
            
            if (Math.abs(deltaX) > 50) { // 滑動距離超過50px才觸發
                if (deltaX > 0) {
                    // 向左滑動，顯示卡片
                    const currentScrollLeft = horizontalContainer.scrollLeft;
                    const maxScrollLeft = horizontalContainer.scrollWidth - horizontalContainer.clientWidth;
                    const targetScroll = Math.min(currentScrollLeft + window.innerWidth, maxScrollLeft);
                    
                    horizontalContainer.scrollTo({
                        left: targetScroll,
                        behavior: 'smooth'
                    });
                } else {
                    // 向右滑動，回到介紹
                    const currentScrollLeft = horizontalContainer.scrollLeft;
                    const targetScroll = Math.max(currentScrollLeft - window.innerWidth, 0);
                    
                    horizontalContainer.scrollTo({
                        left: targetScroll,
                        behavior: 'smooth'
                    });
                }
            }
        };
        
        // 添加觸控事件監聽器
        serviceSection.addEventListener('touchstart', handleTouchStart, { passive: true });
        serviceSection.addEventListener('touchmove', handleTouchMove, { passive: false });
        serviceSection.addEventListener('touchend', handleTouchEnd, { passive: true });
    }
}

// 磁性游標效果
class MagneticCursor {
    constructor() {
        this.cursor = document.createElement('div');
        this.cursor.className = 'magnetic-cursor';
        this.cursor.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transition: transform 0.1s ease;
            mix-blend-mode: difference;
        `;
        document.body.appendChild(this.cursor);

        this.setupCursorEffects();
    }

    setupCursorEffects() {
        document.addEventListener('mousemove', (e) => {
            this.cursor.style.left = e.clientX - 10 + 'px';
            this.cursor.style.top = e.clientY - 10 + 'px';
        });

        // 為所有可點擊元素隱藏游標
        this.hideCursorOnClickableElements();

        // 點擊時放大效果
        document.addEventListener('mousedown', () => {
            this.cursor.style.transform = 'scale(1.5)';
        });
        
        document.addEventListener('mouseup', () => {
            this.cursor.style.transform = 'scale(1)';
        });
    }

    hideCursorOnClickableElements() {
        // 為所有可點擊元素添加 cursor: none 樣式
        const clickableSelectors = [
            'a', 'button', 'input', 'select', 'textarea', 
            '.service-card', '.nav-link', '.side-nav-link',
            '.back-to-top', '.page-top', '.logo',
            '.hero-title', // 想像力，環繞世界
            '[onclick]', '[role="button"]'
        ];
        
        clickableSelectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(el => {
                el.style.cursor = 'none';
            });
        });

        // 特別處理動態創建的按鈕
        this.hideCursorOnDynamicButtons();

        // 監聽新添加的元素
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) { // Element node
                        clickableSelectors.forEach(selector => {
                            if (node.matches && node.matches(selector)) {
                                node.style.cursor = 'none';
                            }
                            // 檢查子元素
                            node.querySelectorAll && node.querySelectorAll(selector).forEach(child => {
                                child.style.cursor = 'none';
                            });
                        });
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    hideCursorOnDynamicButtons() {
        // 定期檢查動態創建的按鈕
        const checkDynamicButtons = () => {
            // 檢查右下角的 MAP 和 CONTACT 按鈕
            const mapButton = document.querySelector('div[style*="position: fixed"][style*="bottom: 52px"]');
            const contactButton = document.querySelector('div[style*="position: fixed"][style*="bottom: 20px"]');
            const backToTopButton = document.querySelector('div[style*="position: fixed"][style*="bottom: 100px"]');
            
            if (mapButton) mapButton.style.cursor = 'none';
            if (contactButton) contactButton.style.cursor = 'none';
            if (backToTopButton) backToTopButton.style.cursor = 'none';
        };

        // 立即檢查一次
        checkDynamicButtons();
        
        // 定期檢查（因為這些按鈕是動態創建的）
        setInterval(checkDynamicButtons, 1000);
    }

    hide() {
        if (this.cursor) {
            this.cursor.style.display = 'none';
        }
    }

    show() {
        if (this.cursor) {
            this.cursor.style.display = 'block';
        }
    }
}

// 性能監控
class PerformanceMonitor {
    constructor() {
        this.fps = 0;
        this.lastTime = performance.now();
        this.frameCount = 0;
        this.monitor();
    }

    monitor() {
        const currentTime = performance.now();
        this.frameCount++;

        if (currentTime >= this.lastTime + 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            // 如果 FPS 太低，減少動畫效果
            if (this.fps < 30) {
                document.body.classList.add('low-performance');
            } else {
                document.body.classList.remove('low-performance');
            }
        }

        requestAnimationFrame(() => this.monitor());
    }
}

// 進度指示器
class ScrollProgress {
    constructor() {
        this.createProgressBar();
        this.updateProgress();
        this.setupPageSwitchListener();
    }

    createProgressBar() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0;
            height: 3px;
            background: linear-gradient(90deg, #667eea, #764ba2);
            z-index: 9999;
            transition: width 0.1s ease;
        `;
        document.body.appendChild(progressBar);
        this.progressBar = progressBar;
    }

    updateProgress() {
        window.addEventListener('scroll', () => {
            const scrollTop = window.pageYOffset;
            const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = (scrollTop / documentHeight) * 100;
            this.progressBar.style.width = scrollPercent + '%';
        });
    }

    // 監聽分頁切換事件
    setupPageSwitchListener() {
        // 記錄當前分頁狀態
        this.currentPage = this.getCurrentPage();
        
        // 監聽 body class 變化來檢測分頁切換
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    const newPage = this.getCurrentPage();
                    // 只有當分頁真正改變時才重置進度條
                    if (this.currentPage !== newPage) {
                        this.currentPage = newPage;
                        this.resetProgress();
                    }
                }
            });
        });

        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class']
        });
    }

    // 獲取當前分頁
    getCurrentPage() {
        const body = document.body;
        if (body.classList.contains('view-service')) return 'service';
        if (body.classList.contains('view-about')) return 'about';
        if (body.classList.contains('view-contact')) return 'contact';
        if (body.classList.contains('view-repair')) return 'repair';
        if (body.classList.contains('view-portfolio')) return 'portfolio';
        return 'home';
    }

    // 重置進度條
    resetProgress() {
        if (this.progressBar) {
            this.progressBar.style.width = '0%';
        }
    }
}

// 載入動畫
class LoadingAnimation {
    constructor() {
        this.createLoader();
    }

    createLoader() {
        const loader = document.createElement('div');
        loader.className = 'page-loader';
        loader.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #ffffff;
            z-index: 10000;
            display: flex;
            justify-content: center;
            align-items: center;
            flex-direction: column;
            color: #333333;
            transition: opacity 0.5s ease;
        `;

        const logo = document.createElement('div');
        logo.style.cssText = `
            font-size: 3rem;
            font-weight: 300;
            margin-bottom: 2rem;
            animation: pulse 2s ease-in-out infinite;
        `;
        logo.textContent = '巧手科技有限公司';

        const spinner = document.createElement('div');
        spinner.style.cssText = `
            width: 60px;
            height: 60px;
            border: 3px solid rgba(51,51,51,0.3);
            border-radius: 50%;
            border-top-color: #333333;
            animation: spin 1s ease-in-out infinite;
        `;

        // 添加動畫樣式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
            @keyframes pulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.05); opacity: 0.8; }
            }
        `;
        document.head.appendChild(style);

        loader.appendChild(logo);
        loader.appendChild(spinner);
        document.body.appendChild(loader);

        // 載入完成後移除
        window.addEventListener('load', () => {
            setTimeout(() => {
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.remove();
                }, 500);
            }, 1000);
        });
    }
}

// 頁面初始化
document.addEventListener('DOMContentLoaded', () => {
    // 載入動畫
    new LoadingAnimation();
    
    // 主要動畫控制器
    window.advancedAnimationController = new AdvancedAnimationController();
    
    // 磁性游標 - 只在桌面版啟用
    if (window.innerWidth > 768) {
        window.advancedAnimationController.magneticCursor = new MagneticCursor();
        // 隱藏原本的滑鼠游標
        document.body.style.cursor = 'none';
    }
    
    // 進度指示器
    new ScrollProgress();
    
    // 性能監控
    new PerformanceMonitor();

    // 額外的互動效果
    setupAdditionalEffects();

    // 視圖切換：首頁與服務
    setupViewToggle();

    // 煙火已分離至 fireworks.js
    
    // 檢查動畫控制器狀態，如果動畫被禁用則停止相關動畫
    if (window.globalAnimationController && !window.globalAnimationController.isAnimationEnabled()) {
        // 停止英雄標題動畫
        if (window.advancedAnimationController && window.advancedAnimationController.heroTitlePulseId) {
            clearInterval(window.advancedAnimationController.heroTitlePulseId);
            window.advancedAnimationController.heroTitlePulseId = null;
        }
    }
});

// 額外的互動效果
function setupAdditionalEffects() {
    // 返回頂部按鈕
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        // 點擊返回頂部
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        // 顯示/隱藏返回頂部按鈕
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });
    }

    // 頁面頂部按鈕（頁尾連結）
    const pageTopBtn = document.querySelector('.page-top');
    if (pageTopBtn) {
        pageTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Logo 點擊重新載入頁面並回到最頂部
    const logoBtn = document.querySelector('.logo');
    if (logoBtn) {
        logoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // 先滾動到最頂部
            window.scrollTo(0, 0);
            // 立即重新載入頁面
            window.location.reload();
        });
    }

    // 導航連結平滑滾動 - 排除主要分頁切換連結
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        const hrefValue = anchor.getAttribute('href');
        
        // 跳過主要分頁切換連結，這些由 setupViewToggle 處理
        if (hrefValue === '#about' || hrefValue === '#service' || hrefValue === '#company' || hrefValue === '#portfolio') {
            return;
        }
        
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            // 首頁：直接回到最頂部（Hero 最上緣）
            if (hrefValue === '#home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
            
            const target = document.querySelector(hrefValue);
            
            if (target) {
                // 以背景開始位置為基準（扣掉自身 margin-top），再扣導覽列高度
                const header = document.querySelector('.header');
                const headerHeight = header ? header.getBoundingClientRect().height : 0;
                const styles = window.getComputedStyle(target);
                const marginTop = parseFloat(styles.marginTop) || 0;
                const targetTop = target.getBoundingClientRect().top + window.pageYOffset;
                const backgroundTop = targetTop - marginTop; // 背景起點（避免頂部留白）
                // 最終希望內容區塊出現在導覽列下方，避免被蓋到，並與上方一致
                const desiredTop = Math.max(0, backgroundTop - headerHeight);
                const scrollToTop = desiredTop;
                window.scrollTo({ top: scrollToTop, behavior: 'smooth' });

                // 二次校正：平滑滾動後再微調，確保區塊頂端位於導覽列下緣
                setTimeout(() => {
                    const currentTop = target.getBoundingClientRect().top;
                    // 目標是背景起點位於導覽列下方 => currentTop 應為 headerHeight
                    const diff = Math.round(currentTop - headerHeight);
                    if (Math.abs(diff) > 1) {
                        window.scrollTo({ top: window.pageYOffset + diff, behavior: 'auto' });
                    }
                }, 300);
            }
        });
    });

	// 視窗大小改變時的其他輕量處理可在此新增（已移除水平滾動相關）
    
    // 地圖按鈕
    const mapButton = document.createElement('div');
    mapButton.style.cssText = `
        position: fixed;
        bottom: 52px;
        right: 2rem;
        color: black;
        font-size: 0.9rem;
        font-weight: 300;
        cursor: pointer;
        z-index: 1000;
        user-select: none;
        font-family: monospace;
        letter-spacing: 1px;
        padding: 0.5rem 0.8rem;
        background: rgba(255, 255, 255, 0);
        border-radius: 8px;
        transition: all 0.3s ease;
        min-width: 6rem;
        text-align: right;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        margin-left: -1rem;
    `;
    
    // 解密動畫類
    class DecryptedTextAnimation {
        constructor(element, originalText, targetText) {
            this.element = element;
            this.originalText = originalText;
            this.targetText = targetText;
            this.isAnimating = false;
            this.isReversing = false;
            this.interval = null;
            this.characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+[]{}';
        }

        startAnimation() {
            // 如果正在反向動畫，先停止
            if (this.isReversing && this.interval) {
                clearInterval(this.interval);
                this.interval = null;
            }
            
            if (this.isAnimating) return;
            this.isAnimating = true;
            this.isReversing = false;
            let iteration = 0;
            const maxIterations = 8;
            const speed = 30;

            this.interval = setInterval(() => {
                let scrambledText = '';
                
                for (let i = 0; i < this.targetText.length; i++) {
                    if (iteration < maxIterations) {
                        // 使用隨機字符
                        scrambledText += this.characters[Math.floor(Math.random() * this.characters.length)];
                    } else {
                        // 顯示目標文字
                        scrambledText += this.targetText[i];
                    }
                }
                
                this.element.textContent = scrambledText;
                iteration++;

                if (iteration >= maxIterations) {
                    clearInterval(this.interval);
                    this.isAnimating = false;
                    
                    // 對於"[地圖]"和"[聯繫我們]"，使用HTML來分別設置括號和文字的粗細
                    if (this.targetText === '[地圖]') {
                        this.element.innerHTML = '<span style="font-weight: 300;">[</span><span style="font-weight: 600;">地圖</span><span style="font-weight: 300;">]</span>';
                    } else if (this.targetText === '[聯繫我們]') {
                        this.element.innerHTML = '<span style="font-weight: 300;">[</span><span style="font-weight: 600;">聯繫我們</span><span style="font-weight: 300;">]</span>';
                    } else {
                        this.element.textContent = this.targetText;
                    }
                }
            }, speed);
        }

        resetToOriginal() {
            // 如果正在正向動畫，先停止
            if (this.isAnimating && this.interval) {
                clearInterval(this.interval);
                this.interval = null;
            }
            
            if (this.isReversing) return;
            
            // 反向解密動畫：從中文回到英文
            this.startReverseAnimation();
        }

        startReverseAnimation() {
            if (this.isReversing) return;
            this.isReversing = true;
            this.isAnimating = true;
            let iteration = 0;
            const maxIterations = 8;
            const speed = 30;

            this.interval = setInterval(() => {
                let scrambledText = '';
                
                for (let i = 0; i < this.originalText.length; i++) {
                    if (iteration < maxIterations) {
                        // 使用隨機字符
                        scrambledText += this.characters[Math.floor(Math.random() * this.characters.length)];
                    } else {
                        // 顯示原始文字
                        scrambledText += this.originalText[i];
                    }
                }
                
                this.element.textContent = scrambledText;
                iteration++;

                if (iteration >= maxIterations) {
                    clearInterval(this.interval);
                    this.isAnimating = false;
                    this.isReversing = false;
                    this.element.textContent = this.originalText;
                    // 恢復原始字體粗細
                    this.element.style.fontWeight = '300';
                }
            }, speed);
        }
    }

    // 初始化按鈕文字
    mapButton.textContent = '[MAP]';
    mapButton.style.cursor = 'none'; // 隱藏游標
    document.body.appendChild(mapButton);

    // 聯繫我們按鈕
    const contactButton = document.createElement('div');
    contactButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 2rem;
        color: black;
        font-size: 0.9rem;
        font-weight: 300;
        cursor: pointer;
        z-index: 1000;
        user-select: none;
        font-family: monospace;
        letter-spacing: 1px;
        padding: 0.5rem 0.8rem;
        background: rgba(255, 255, 255, 0);
        border-radius: 8px;
        transition: all 0.3s ease;
        min-width: 6rem;
        text-align: right;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        margin-left: -1rem;
    `;
    contactButton.textContent = '[CONTACT]';
    contactButton.style.cursor = 'none'; // 隱藏游標
    document.body.appendChild(contactButton);

    // 創建解密動畫實例
    const decryptedAnimation = new DecryptedTextAnimation(mapButton, '[MAP]', '[地圖]');
    const contactDecryptedAnimation = new DecryptedTextAnimation(contactButton, '[CONTACT]', '[聯繫我們]');

    // 地圖按鈕懸停效果 - 添加延時機制
    let mapHoverTimeout = null;
    let mapLeaveTimeout = null;

    mapButton.addEventListener('mouseenter', () => {
        // 清除離開延時
        if (mapLeaveTimeout) {
            clearTimeout(mapLeaveTimeout);
            mapLeaveTimeout = null;
        }
        
        // 設置進入延時
        mapHoverTimeout = setTimeout(() => {
            mapButton.style.transform = 'scale(1.05)';
            mapButton.style.background = 'rgba(255, 255, 255, 0)';
            decryptedAnimation.startAnimation();
        }, 150); // 150ms延時
    });

    mapButton.addEventListener('mouseleave', () => {
        // 清除進入延時
        if (mapHoverTimeout) {
            clearTimeout(mapHoverTimeout);
            mapHoverTimeout = null;
        }
        
        // 設置離開延時
        mapLeaveTimeout = setTimeout(() => {
            mapButton.style.transform = 'scale(1)';
            mapButton.style.background = 'rgba(255, 255, 255, 0)';
            decryptedAnimation.resetToOriginal();
        }, 100); // 100ms延時
    });

    // 地圖按鈕點擊事件
    mapButton.addEventListener('click', () => {
        const address = '台中市黎明路二段943號';
        const encodedAddress = encodeURIComponent(address);
        const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
        
        // 在新視窗中打開Google地圖
        window.open(googleMapsUrl, '_blank');
    });

    // 聯繫我們按鈕懸停效果 - 添加延時機制
    let contactHoverTimeout = null;
    let contactLeaveTimeout = null;

    contactButton.addEventListener('mouseenter', () => {
        // 清除離開延時
        if (contactLeaveTimeout) {
            clearTimeout(contactLeaveTimeout);
            contactLeaveTimeout = null;
        }
        
        // 設置進入延時
        contactHoverTimeout = setTimeout(() => {
            contactButton.style.transform = 'scale(1.05)';
            contactButton.style.background = 'rgba(255, 255, 255, 0)';
            contactDecryptedAnimation.startAnimation();
        }, 150); // 150ms延時
    });

    contactButton.addEventListener('mouseleave', () => {
        // 清除進入延時
        if (contactHoverTimeout) {
            clearTimeout(contactHoverTimeout);
            contactHoverTimeout = null;
        }
        
        // 設置離開延時
        contactLeaveTimeout = setTimeout(() => {
            contactButton.style.transform = 'scale(1)';
            contactButton.style.background = 'rgba(255, 255, 255, 0)';
            contactDecryptedAnimation.resetToOriginal();
        }, 100); // 100ms延時
    });

    // 聯繫我們按鈕點擊事件
    contactButton.addEventListener('click', () => {
        // 切換到聯絡我們頁面視圖
        showContact();
    });

    // 返回頂部按鈕
    const backToTopButton = document.createElement('div');
    backToTopButton.style.cssText = `
        position: fixed;
        bottom: 100px;
        right: calc(2rem + 1rem);
        width: 40px;
        height: 40px;
        background: #000000;
        color: white;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        transform: translateY(100px);
        transition: all 0.3s ease;
        z-index: 1000;
        user-select: none;
        font-size: 18px;
        font-weight: bold;
        opacity: 0;
        visibility: hidden;
    `;
    backToTopButton.innerHTML = '↑';
    backToTopButton.style.cursor = 'none'; // 隱藏游標
    document.body.appendChild(backToTopButton);

    // 返回頂部按鈕點擊事件
    backToTopButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 返回頂部按鈕懸停效果
    backToTopButton.addEventListener('mouseenter', () => {
        backToTopButton.style.transform = 'translateY(0) scale(1.1)';
        backToTopButton.style.background = '#333333';
    });

    backToTopButton.addEventListener('mouseleave', () => {
        backToTopButton.style.transform = 'translateY(0) scale(1)';
        backToTopButton.style.background = '#000000';
    });

    // 滾動事件監聽器 - 控制返回頂部按鈕的顯示/隱藏
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopButton.style.transform = 'translateY(0)';
            backToTopButton.style.opacity = '1';
            backToTopButton.style.visibility = 'visible';
        } else {
            backToTopButton.style.transform = 'translateY(100px)';
            backToTopButton.style.opacity = '0';
            backToTopButton.style.visibility = 'hidden';
        }
    });
}

// 全局視圖切換函數
let showContact, showService, showAbout, showRepair, showPortfolio, showHome;

// 首頁/服務/關於 視圖切換 - 簡化版本
function setupViewToggle() {
    const body = document.body;
    const hero = document.querySelector('.hero');
    const serviceSection = document.getElementById('service');
    const aboutSection = document.getElementById('company');
    if (!hero || !serviceSection || !aboutSection) return;
    const heroContent = hero.querySelector('.hero-content');
    const serviceContent = serviceSection.querySelector('.horizontal-scroll-content');
    const aboutContent = aboutSection.querySelector('.about-container');

    const updateActiveLinks = (targetId) => {
        document.querySelectorAll('.side-nav-link, .nav .nav-link').forEach(link => link.classList.remove('active'));
        const side = document.querySelector(`.side-nav-link[href="#${targetId}"]`);
        const top = document.querySelector(`.nav .nav-link[href="#${targetId}"]`);
        if (side) side.classList.add('active');
        if (top) top.classList.add('active');
    };

    showService = () => {
        // 清除所有視圖類別
        body.classList.remove('view-about', 'view-repair', 'view-contact', 'view-portfolio');
        body.classList.add('view-service');
        
        // 隱藏動畫按鈕
        if (window.globalAnimationController && typeof window.globalAnimationController.refreshToggleVisibility === 'function') {
            window.globalAnimationController.refreshToggleVisibility();
        }
        
        // 服務頁面不需要環繞文字效果
        // 如果存在環繞文字，則銷毀它
        if (window.curvedLoopInstance && typeof window.curvedLoopInstance.destroy === 'function') {
            try {
                window.curvedLoopInstance.destroy();
                window.curvedLoopInstance = null;
            } catch (e) {
                // 忽略錯誤
            }
        }
        
        // 捲到服務區塊頂端
        const header = document.querySelector('.header');
        const headerHeight = header ? header.getBoundingClientRect().height : 0;
        const serviceTop = serviceSection.getBoundingClientRect().top + window.pageYOffset;
        const targetTop = Math.max(0, serviceTop - headerHeight);
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
        updateActiveLinks('service');
    };

    showAbout = () => {
        // 清除所有視圖類別
        body.classList.remove('view-service', 'view-repair', 'view-contact', 'view-portfolio');
        body.classList.add('view-about');
        
        // 隱藏動畫按鈕
        if (window.globalAnimationController && typeof window.globalAnimationController.refreshToggleVisibility === 'function') {
            window.globalAnimationController.refreshToggleVisibility();
        }
        
        // 關於頁面不需要環繞文字效果
        // 如果存在環繞文字，則銷毀它
        if (window.curvedLoopInstance && typeof window.curvedLoopInstance.destroy === 'function') {
            try {
                window.curvedLoopInstance.destroy();
                window.curvedLoopInstance = null;
            } catch (e) {
                // 忽略錯誤
            }
        }
        
        // 捲到about區塊頂端
        const header = document.querySelector('.header');
        const headerHeight = header ? header.getBoundingClientRect().height : 0;
        const aboutTop = aboutSection.getBoundingClientRect().top + window.pageYOffset;
        const targetTop = Math.max(0, aboutTop - headerHeight);
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
        updateActiveLinks('company');
    };

    showRepair = () => {
        // 清除所有視圖類別
        body.classList.remove('view-service', 'view-about', 'view-contact', 'view-portfolio');
        body.classList.add('view-repair');

        // 隱藏動畫按鈕
        if (window.globalAnimationController && typeof window.globalAnimationController.refreshToggleVisibility === 'function') {
            window.globalAnimationController.refreshToggleVisibility();
        }

        // 捲到repair區塊頂端
        const header = document.querySelector('.header');
        const headerHeight = header ? header.getBoundingClientRect().height : 0;
        const repairSection = document.querySelector('#repair');
        const repairTop = repairSection.getBoundingClientRect().top + window.pageYOffset;
        const targetTop = Math.max(0, repairTop - headerHeight);
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
        updateActiveLinks('repair');
    };

    showPortfolio = () => {
        // 清除所有視圖類別
        body.classList.remove('view-service', 'view-about', 'view-repair', 'view-contact');
        body.classList.add('view-portfolio');

        // 隱藏動畫按鈕
        if (window.globalAnimationController && typeof window.globalAnimationController.refreshToggleVisibility === 'function') {
            window.globalAnimationController.refreshToggleVisibility();
        }

        // 作品集頁面不需要環繞文字效果
        // 如果存在環繞文字，則銷毀它
        if (window.curvedLoopInstance && typeof window.curvedLoopInstance.destroy === 'function') {
            try {
                window.curvedLoopInstance.destroy();
                window.curvedLoopInstance = null;
            } catch (e) {
                // 忽略錯誤
            }
        }

        // 捲到portfolio區塊頂端
        const header = document.querySelector('.header');
        const headerHeight = header ? header.getBoundingClientRect().height : 0;
        const portfolioSection = document.querySelector('#portfolio');
        const portfolioTop = portfolioSection.getBoundingClientRect().top + window.pageYOffset;
        const targetTop = Math.max(0, portfolioTop - headerHeight);
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
        updateActiveLinks('portfolio');
    };

    showContact = () => {
        // 清除所有視圖類別
        body.classList.remove('view-service', 'view-about', 'view-repair', 'view-portfolio');
        body.classList.add('view-contact');
        
        // 隱藏動畫按鈕
        if (window.globalAnimationController && typeof window.globalAnimationController.refreshToggleVisibility === 'function') {
            window.globalAnimationController.refreshToggleVisibility();
        }
        
        // contact頁面不需要環繞文字效果
        // 如果存在環繞文字，則銷毀它
        if (window.curvedLoopInstance && typeof window.curvedLoopInstance.destroy === 'function') {
            try {
                window.curvedLoopInstance.destroy();
                window.curvedLoopInstance = null;
            } catch (e) {
                // 忽略錯誤
            }
        }
        
        // 捲到contact區塊頂端
        const header = document.querySelector('.header');
        const headerHeight = header ? header.getBoundingClientRect().height : 0;
        const contactSection = document.querySelector('#contact');
        const contactTop = contactSection.getBoundingClientRect().top + window.pageYOffset;
        const targetTop = Math.max(0, contactTop - headerHeight);
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
        updateActiveLinks('contact');
    };

    showHome = () => {
        // 清除所有視圖類別，回到首頁
        body.classList.remove('view-service', 'view-about', 'view-repair', 'view-contact', 'view-portfolio');
        
        // 顯示動畫按鈕
        if (window.globalAnimationController && typeof window.globalAnimationController.refreshToggleVisibility === 'function') {
            window.globalAnimationController.refreshToggleVisibility();
        }
        
        // 首頁不需要環繞文字效果
        // 如果存在環繞文字，則銷毀它
        if (window.curvedLoopInstance && typeof window.curvedLoopInstance.destroy === 'function') {
            try {
                window.curvedLoopInstance.destroy();
                window.curvedLoopInstance = null;
            } catch (e) {
                // 忽略錯誤
            }
        }
        
        // 回到頂部以對齊 Hero
        window.scrollTo({ top: 0, behavior: 'smooth' });
        updateActiveLinks('about');
    };

    // 右上角選單 - 確保事件監聽器正確設定
    const navHome = document.querySelector('.nav a[href="#about"]');
    const navService = document.querySelector('.nav a[href="#service"]');
    const navAbout = document.querySelector('.nav a[href="#company"]');
    const navPortfolio = document.querySelector('.nav a[href="#portfolio"]');
    const navContact = document.querySelector('.nav a[href="#contact"]');
    const navRepair = document.querySelector('.nav a[href="#repair"]');
    
    // 移除舊的事件監聽器（如果有的話）
    if (navService) {
        navService.removeEventListener('click', showService);
        navService.addEventListener('click', (e) => {
            e.preventDefault();
            showService();
        });
    }
    if (navAbout) {
        navAbout.removeEventListener('click', showAbout);
        navAbout.addEventListener('click', (e) => {
            e.preventDefault();
            showAbout();
        });
    }
    if (navPortfolio) {
        navPortfolio.removeEventListener('click', showPortfolio);
        navPortfolio.addEventListener('click', (e) => {
            e.preventDefault();
            showPortfolio();
        });
    }
    if (navHome) {
        navHome.removeEventListener('click', showHome);
        navHome.addEventListener('click', (e) => {
            e.preventDefault();
            showHome();
        });
    }
    if (navContact) {
        navContact.removeEventListener('click', showContact);
        navContact.addEventListener('click', (e) => {
            e.preventDefault();
            showContact();
        });
    }
    if (navRepair) {
        navRepair.removeEventListener('click', showRepair);
        navRepair.addEventListener('click', (e) => {
            e.preventDefault();
            showRepair();
        });
    }

    // 左側選單 - 確保事件監聽器正確設定
    const sideHome = document.querySelector('.side-navigation a[href="#about"]');
    const sideService = document.querySelector('.side-navigation a[href="#service"]');
    const sideAbout = document.querySelector('.side-navigation a[href="#company"]');
    const sidePortfolio = document.querySelector('.side-navigation a[href="#portfolio"]');
    const sideContact = document.querySelector('.side-navigation a[href="#contact"]');
    const sideRepair = document.querySelector('.side-navigation a[href="#repair"]');
    
    if (sideService) {
        sideService.removeEventListener('click', showService);
        sideService.addEventListener('click', (e) => {
            e.preventDefault();
            showService();
        });
    }
    if (sideAbout) {
        sideAbout.removeEventListener('click', showAbout);
        sideAbout.addEventListener('click', (e) => {
            e.preventDefault();
            showAbout();
        });
    }
    if (sidePortfolio) {
        sidePortfolio.removeEventListener('click', showPortfolio);
        sidePortfolio.addEventListener('click', (e) => {
            e.preventDefault();
            showPortfolio();
        });
    }
    if (sideHome) {
        sideHome.removeEventListener('click', showHome);
        sideHome.addEventListener('click', (e) => {
            e.preventDefault();
            showHome();
        });
    }
    if (sideContact) {
        sideContact.removeEventListener('click', showContact);
        sideContact.addEventListener('click', (e) => {
            e.preventDefault();
            showContact();
        });
    }
    if (sideRepair) {
        sideRepair.removeEventListener('click', showRepair);
        sideRepair.addEventListener('click', (e) => {
            e.preventDefault();
            showRepair();
        });
    }
}

// 防抖函數
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 節流函數
function throttle(func, limit) {
    let lastFunc;
    let lastRan;
    return function() {
        const context = this;
        const args = arguments;
        if (!lastRan) {
            func.apply(context, args);
            lastRan = Date.now();
        } else {
            clearTimeout(lastFunc);
            lastFunc = setTimeout(function() {
                if ((Date.now() - lastRan) >= limit) {
                    func.apply(context, args);
                    lastRan = Date.now();
                }
            }, limit - (Date.now() - lastRan));
        }
    }
}

// 元素可見性檢查
function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// 低性能模式樣式
const lowPerformanceStyles = `
.low-performance * {
    animation-duration: 0.1s !important;
    transition-duration: 0.1s !important;
}

.low-performance .hero-background::before {
    animation: none !important;
}

.low-performance .marquee-content {
    animation-duration: 10s !important;
}
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = lowPerformanceStyles;
document.head.appendChild(styleSheet);

// Service區域頁數指示器功能
class ServicePaginationController {
    constructor() {
        this.container = null;
        this.dots = [];
        this.currentPage = 1;
        this.totalPages = 2;
        this.init();
    }

    init() {
        this.container = document.querySelector('.horizontal-scroll-container');
        this.dots = document.querySelectorAll('.pagination-dot');
        
        if (this.container && this.dots.length > 0) {
            this.setupScrollListener();
            this.setupDotClickListeners();
        }
    }

    setupScrollListener() {
        this.container.addEventListener('scroll', () => {
            this.updatePagination();
        });
    }

    setupDotClickListeners() {
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                this.goToPage(index + 1);
            });
        });
    }

    updatePagination() {
        const scrollLeft = this.container.scrollLeft;
        const containerWidth = this.container.clientWidth;
        const scrollPercentage = scrollLeft / containerWidth;
        
        // 根據滾動位置判斷當前頁面
        if (scrollPercentage < 0.5) {
            this.setActivePage(1);
        } else {
            this.setActivePage(2);
        }
    }

    setActivePage(page) {
        if (this.currentPage !== page) {
            this.currentPage = page;
            
            // 更新指示器樣式
            this.dots.forEach((dot, index) => {
                if (index + 1 === page) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }
    }

    goToPage(page) {
        if (page < 1 || page > this.totalPages) return;
        
        const containerWidth = this.container.clientWidth;
        const targetScrollLeft = (page - 1) * containerWidth;
        
        this.container.scrollTo({
            left: targetScrollLeft,
            behavior: 'smooth'
        });
    }
}

// 初始化環繞文字效果（僅在 Repair 頁面）
document.addEventListener('DOMContentLoaded', function() {
    // 不在頁面載入時自動創建環繞文字
    // 環繞文字只會在 Repair 頁面被手動創建
    
    // 初始化Service頁數指示器
    new ServicePaginationController();
});
