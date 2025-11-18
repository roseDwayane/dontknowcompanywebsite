// アニメーション設定
class AnimationController {
    constructor() {
        this.lastScrollY = 0;
        this.sideNavReady = false;
        this.sideNavAutoHideTimer = null;
        this.sideNavVisible = true;
        this.isHoveringSideNav = false;
        this.init();
    }

    init() {
        this.setupIntersectionObserver();
        this.setupScrollAnimations();
        this.setupNavigation();
        this.setupPageTop();
        this.setupSideNavReady();
        this.setupSideNavAutoHide();
        this.setupMilestoneImageZoom();
        this.setupBrandWallAnimations();
    }

    // Intersection Observer for fade-in animations
    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // サービスアイテムを監視
        document.querySelectorAll('.service-item').forEach(item => {
            observer.observe(item);
        });

        // ニュースアイテムを監視
        document.querySelectorAll('.news-item').forEach(item => {
            observer.observe(item);
        });
    }

    // 時間軸圖片滾動放大效果
    setupMilestoneImageZoom() {
        const imageObserverOptions = {
            threshold: 0.2,
            rootMargin: '0px 0px -50px 0px'
        };

        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // 當圖片進入視窗時，添加放大效果
                    setTimeout(() => {
                        entry.target.classList.add('in-view');
                    }, 200); // 延遲200ms開始動畫，讓效果更自然
                } else {
                    // 當圖片離開視窗時，移除放大效果
                    entry.target.classList.remove('in-view');
                }
            });
        }, imageObserverOptions);

        // 監視所有時間軸圖片
        document.querySelectorAll('.milestone-image').forEach(image => {
            imageObserver.observe(image);
        });
    }

    // 品牌牆滾動速度動畫效果
    setupBrandWallAnimations() {
        const leftRow = document.querySelector('.brand-wall-row-left .brand-wall-grid');
        const rightRow = document.querySelector('.brand-wall-row-right .brand-wall-grid');
        const brandWallWrapper = document.querySelector('.brand-wall-wrapper');
        
        if (!leftRow || !rightRow || !brandWallWrapper) {
            return;
        }

        // 左排動畫變數
        let leftCurrentX = 0;
        let leftVelocity = 0;
        let leftAnimationId = null;

        // 右排動畫變數
        let rightCurrentX = 0;
        let rightVelocity = 0;
        let rightAnimationId = null;

        // 滾動速度計算
        let lastScrollY = 0;
        let isScrolling = false;

        const calculateVelocity = () => {
            const currentScrollY = window.pageYOffset;
            const scrollDelta = currentScrollY - lastScrollY;
            lastScrollY = currentScrollY;
            
            // 計算滾動速度，限制在合理範圍內，調慢速度
            const baseVelocity = Math.max(-2, Math.min(2, scrollDelta * 0.05));
            
            // 如果滾動速度足夠大，開始動畫
            if (Math.abs(baseVelocity) > 0.05) {
                isScrolling = true;
                leftVelocity = baseVelocity;
                rightVelocity = -baseVelocity; // 右排反向
            } else {
                isScrolling = false;
            }
        };

        // 左排動畫（向左滾動）
        const animateLeft = () => {
            if (isScrolling) {
                // 根據滾動速度調整移動距離，調慢速度
                const moveDistance = leftVelocity * 0.8;
                leftCurrentX += moveDistance;
            } else {
                // 沒有滾動時，緩慢向左移動
                leftCurrentX -= 0.2;
            }
            
            // 無限循環邏輯
            const totalWidth = leftRow.scrollWidth;
            if (leftCurrentX < -totalWidth / 2) {
                leftCurrentX = 0;
            } else if (leftCurrentX > 0) {
                leftCurrentX = -totalWidth / 2;
            }
            
            leftRow.style.transform = `translateX(${leftCurrentX}px)`;
            leftAnimationId = requestAnimationFrame(animateLeft);
        };

        // 右排動畫（向右滾動）
        const animateRight = () => {
            if (isScrolling) {
                // 根據滾動速度調整移動距離，調慢速度
                const moveDistance = rightVelocity * 0.8;
                rightCurrentX += moveDistance;
            } else {
                // 沒有滾動時，緩慢向右移動
                rightCurrentX += 0.2;
            }
            
            // 無限循環邏輯
            const totalWidth = rightRow.scrollWidth;
            if (rightCurrentX > 0) {
                rightCurrentX = -totalWidth / 2;
            } else if (rightCurrentX < -totalWidth / 2) {
                rightCurrentX = 0;
            }
            
            rightRow.style.transform = `translateX(${rightCurrentX}px)`;
            rightAnimationId = requestAnimationFrame(animateRight);
        };

        // 開始動畫
        animateLeft();
        animateRight();

        // 監聽滾動事件
        let ticking = false;
        const handleScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    calculateVelocity();
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });

        // 頁面可見性變化時暫停/恢復動畫
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                if (leftAnimationId) {
                    cancelAnimationFrame(leftAnimationId);
                }
                if (rightAnimationId) {
                    cancelAnimationFrame(rightAnimationId);
                }
            } else {
                animateLeft();
                animateRight();
            }
        });
    }


    // スクロールアニメーション
    setupScrollAnimations() {
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    this.updateParallax();
                    this.updateNavbar();
                    ticking = false;
                });
                ticking = true;
            }
        });
    }

    // パララックス効果
    updateParallax() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.hero::before');
        
        parallaxElements.forEach(element => {
            const speed = 0.5;
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
    }

    // ナビゲーションバーの透明度制御
    updateNavbar() {
        const navbar = document.querySelector('.header');
        const logo = document.querySelector('.logo');
        const sideNav = document.querySelector('.side-navigation');
        const scrolled = window.pageYOffset;
        
        if (scrolled > 100) {
            navbar.style.background = 'transparent';
            // 當頁面可以往下滑動時，隱藏logo
            if (logo) {
                logo.classList.add('hidden');
            }
        } else {
            navbar.style.background = 'transparent';
            // 滾動回到頂部時，顯示logo
            if (logo) {
                logo.classList.remove('hidden');
            }
        }
        
        // 左側導航不再根據滾動控制顯示/隱藏
    }
    
    // 設置左側導航準備狀態 - 簡化版本
    setupSideNavReady() {
        // 直接設置為準備狀態，不需要等待動畫
        this.sideNavReady = true;
        const sideNav = document.querySelector('.side-navigation');
        if (sideNav) {
            sideNav.classList.add('ready');
            // 初始隱藏
            sideNav.classList.add('hidden');
        }
    }
    
    // 設置左側導航自動隱藏功能 - 已移至 advanced.js 處理
    setupSideNavAutoHide() {
        // 左側導航的滑鼠移入/移出邏輯已移至 advanced.js 的 setupSideNavigation 方法
        // 這裡保留空函數以避免錯誤
    }
    
    // 左側導航滾動隱藏控制 - 移除，不再根據滾動控制顯示/隱藏
    updateSideNavigation(sideNav) {
        // 不再根據滾動位置控制左側導覽列的顯示/隱藏
        // 只保留滑鼠移入/移出的邏輯
    }

    // スムーススクロールナビゲーション
    setupNavigation() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                
                if (target) {
                    const offsetTop = target.offsetTop - 80; // ヘッダーの高さを考慮
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // ページトップボタン
    setupPageTop() {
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
    }
}

// タイプライター効果
class TypeWriter {
    constructor(element, text, speed = 100) {
        this.element = element;
        this.text = text;
        this.speed = speed;
        this.index = 0;
    }

    type() {
        if (this.index < this.text.length) {
            this.element.textContent += this.text.charAt(this.index);
            this.index++;
            setTimeout(() => this.type(), this.speed);
        }
    }

    start() {
        this.element.textContent = '';
        this.index = 0;
        this.type();
    }
}


// テキストアニメーション効果
class TextAnimations {
    static fadeInOnScroll() {
        const elements = document.querySelectorAll('.hero-title, .hero-service h2, .service-subtitle, .service-description');
        
        elements.forEach((el, index) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
            
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, index * 500 + 500);
        });
    }
}

// 数字カウントアニメーション
class CounterAnimation {
    constructor(element, target, duration = 2000) {
        this.element = element;
        this.target = target;
        this.duration = duration;
        this.current = 0;
    }

    start() {
        const increment = this.target / (this.duration / 16);
        const timer = setInterval(() => {
            this.current += increment;
            if (this.current >= this.target) {
                this.current = this.target;
                clearInterval(timer);
            }
            this.element.textContent = Math.floor(this.current);
        }, 16);
    }
}

// モーダル機能
class Modal {
    constructor(trigger, content) {
        this.trigger = trigger;
        this.content = content;
        this.init();
    }

    init() {
        this.createModal();
        this.bindEvents();
    }

    createModal() {
        this.modal = document.createElement('div');
        this.modal.className = 'modal';
        this.modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;

        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        modalContent.style.cssText = `
            background: white;
            padding: 2rem;
            border-radius: 10px;
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
            position: relative;
        `;

        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            position: absolute;
            top: 1rem;
            right: 1rem;
            background: none;
            border: none;
            font-size: 2rem;
            cursor: pointer;
        `;

        modalContent.appendChild(closeBtn);
        modalContent.appendChild(this.content);
        this.modal.appendChild(modalContent);
        document.body.appendChild(this.modal);

        closeBtn.addEventListener('click', () => this.close());
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.close();
        });
    }

    bindEvents() {
        this.trigger.addEventListener('click', (e) => {
            e.preventDefault();
            this.open();
        });
    }

    open() {
        this.modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// ページ初期化
document.addEventListener('DOMContentLoaded', () => {
    // メインアニメーションコントローラー
    new AnimationController();

    // テキストアニメーション
    TextAnimations.fadeInOnScroll();

    // 動的要素の追加
    addDynamicElements();

    // CurvedLoop 初始化
    initializeCurvedLoop();
});

// 動的要素追加関数
function addDynamicElements() {
    // スクロールインジケーター
    const scrollIndicator = document.createElement('div');
    scrollIndicator.className = 'main-scroll-indicator';
    scrollIndicator.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        height: 3px;
        background: linear-gradient(90deg, #667eea, #764ba2);
        z-index: 9998;
        transition: width 0.3s ease;
    `;
    document.body.appendChild(scrollIndicator);

    // 進度條更新函數
    const updateScrollIndicator = () => {
        const scrolled = (window.pageYOffset / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        scrollIndicator.style.width = scrolled + '%';
    };

    window.addEventListener('scroll', updateScrollIndicator);

    // 獲取當前分頁
    const getCurrentPage = () => {
        const body = document.body;
        if (body.classList.contains('view-service')) return 'service';
        if (body.classList.contains('view-about')) return 'about';
        if (body.classList.contains('view-contact')) return 'contact';
        if (body.classList.contains('view-repair')) return 'repair';
        return 'home';
    };

    // 記錄當前分頁狀態
    let currentPage = getCurrentPage();

    // 監聽分頁切換事件
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                const newPage = getCurrentPage();
                // 只有當分頁真正改變時才重置進度條
                if (currentPage !== newPage) {
                    currentPage = newPage;
                    scrollIndicator.style.width = '0%';
                }
            }
        });
    });

    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
    });


}

// CurvedLoop 初始化函數
function initializeCurvedLoop() {
    // 檢查是否存在 CurvedLoop 類別和目標容器
    if (typeof CurvedLoop !== 'undefined') {
        const repairContainer = document.getElementById('repair-curved-loop');
        if (repairContainer) {
            // 創建 CurvedLoop 實例
            const curvedLoop = new CurvedLoop({
                marqueeText: 'iPhone • Samsung • ASUS • MacBook • Dell • HP • Lenovo • Acer • MSI • iPad • Surface • 華碩 • 宏碁 • 微星 • 技嘉 • 聯想 • 戴爾 • 惠普 • 小米 • OPPO • VIVO • 華為 • 索尼  • Nokia • ',
                speed: 0.8,
                className: 'repair-curved-text',
                curveAmount: 300,
                direction: 'left',
                interactive: true
            });

            // 將 CurvedLoop 添加到容器中
            curvedLoop.appendTo(repairContainer);

            // 儲存實例供全局使用
            window.repairCurvedLoop = curvedLoop;

            // 監聽頁面切換，只在 repair 頁面顯示時啟動動畫
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                        const body = document.body;
                        if (body.classList.contains('view-repair')) {
                            // repair 頁面激活時重新啟動動畫
                            if (curvedLoop.textPathRef) {
                                curvedLoop.startAnimation();
                            }
                        }
                    }
                });
            });

            observer.observe(document.body, {
                attributes: true,
                attributeFilter: ['class']
            });
        }
    }
}

// パフォーマンス最適化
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

// レスポンシブ対応
function handleResize() {
    const isMobile = window.innerWidth < 768;
    
    if (isMobile) {
        // モバイル固有の処理
        document.querySelectorAll('.service-item').forEach(item => {
            item.style.margin = '1rem 0';
        });
    } else {
        // デスクトップ固有の処理
        document.querySelectorAll('.service-item').forEach(item => {
            item.style.margin = '';
        });
    }
}

window.addEventListener('resize', debounce(handleResize, 250));
handleResize(); // 初期実行