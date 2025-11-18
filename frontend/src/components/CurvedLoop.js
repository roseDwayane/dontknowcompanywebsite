// CurvedLoop 組件 - 環繞文字特效
class CurvedLoop {
    constructor(options = {}) {
        this.marqueeText = options.marqueeText || '';
        this.speed = options.speed || 2;
        this.className = options.className || '';
        this.curveAmount = options.curveAmount || 400;
        this.direction = options.direction || 'left';
        this.interactive = options.interactive !== false;
        
        this.measureRef = null;
        this.textPathRef = null;
        this.pathRef = null;
        this.spacing = 0;
        this.offset = 0;
        this.uid = this.generateUID();
        this.pathId = `curve-${this.uid}`;
        this.pathD = `M0,110 L1440,110`;
        
        this.dragRef = false;
        this.lastXRef = 0;
        this.dirRef = this.direction;
        this.velRef = 0;
        this.animationFrame = null;
        this.ready = false;
        
        this.container = null;
        this.svg = null;
        
        this.init();
    }
    
    generateUID() {
        return Math.random().toString(36).substr(2, 9);
    }
    
    processText() {
        const hasTrailing = /\s|\u00A0$/.test(this.marqueeText);
        return (hasTrailing ? this.marqueeText.replace(/\s+$/, '') : this.marqueeText) + '\u00A0';
    }
    
    init() {
        this.text = this.processText();
        this.createElements();
        this.setupEventListeners();
        this.measureText();
    }
    
    createElements() {
        // 創建容器
        this.container = document.createElement('div');
        this.container.className = 'curved-loop-jacket';
        this.container.style.visibility = 'hidden';
        
        // 創建SVG
        this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svg.setAttribute('class', 'curved-loop-svg');
        this.svg.setAttribute('viewBox', '0 0 1440 120');
        
        // 創建測量用的隱藏文字
        this.measureRef = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        this.measureRef.setAttribute('xml:space', 'preserve');
        this.measureRef.style.visibility = 'hidden';
        this.measureRef.style.opacity = '0';
        this.measureRef.style.pointerEvents = 'none';
        this.measureRef.textContent = this.text;
        
        // 創建defs和path
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        this.pathRef = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        this.pathRef.setAttribute('id', this.pathId);
        this.pathRef.setAttribute('d', this.pathD);
        this.pathRef.setAttribute('fill', 'none');
        this.pathRef.setAttribute('stroke', 'transparent');
        
        defs.appendChild(this.pathRef);
        this.svg.appendChild(this.measureRef);
        this.svg.appendChild(defs);
        this.container.appendChild(this.svg);
    }
    
    measureText() {
        // 暫時將元素添加到DOM中進行測量
        const tempContainer = document.createElement('div');
        tempContainer.style.position = 'absolute';
        tempContainer.style.visibility = 'hidden';
        tempContainer.style.top = '-9999px';
        tempContainer.appendChild(this.container);
        document.body.appendChild(tempContainer);

        if (this.measureRef) {
            this.spacing = this.measureRef.getComputedTextLength();
            this.setupTextPath();
        }

        // 測量完成後移除臨時容器，但保留原容器
        document.body.removeChild(tempContainer);
        tempContainer.removeChild(this.container);
    }
    
    setupTextPath() {
        if (!this.spacing) return;
        
        const textLength = this.spacing;
        const totalText = textLength
            ? Array(Math.ceil(1800 / textLength) + 2)
                .fill(this.text)
                .join('')
            : this.text;
        
        // 創建顯示用的文字路徑
        const displayText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        displayText.setAttribute('font-weight', 'bold');
        displayText.setAttribute('xml:space', 'preserve');
        if (this.className) {
            displayText.setAttribute('class', this.className);
        }
        
        this.textPathRef = document.createElementNS('http://www.w3.org/2000/svg', 'textPath');
        this.textPathRef.setAttribute('href', `#${this.pathId}`);
        this.textPathRef.setAttribute('xml:space', 'preserve');
        this.textPathRef.textContent = totalText;
        
        displayText.appendChild(this.textPathRef);
        this.svg.appendChild(displayText);
        
        // 設置初始偏移
        const initial = -this.spacing;
        this.textPathRef.setAttribute('startOffset', initial + 'px');
        this.offset = initial;
        
        this.ready = true;
        this.container.style.visibility = 'visible';
        this.startAnimation();
    }
    
    setupEventListeners() {
        if (!this.interactive) return;
        
        this.container.addEventListener('pointerdown', this.onPointerDown.bind(this));
        this.container.addEventListener('pointermove', this.onPointerMove.bind(this));
        this.container.addEventListener('pointerup', this.endDrag.bind(this));
        this.container.addEventListener('pointerleave', this.endDrag.bind(this));
    }
    
    onPointerDown(e) {
        if (!this.interactive) return;
        this.dragRef = true;
        this.lastXRef = e.clientX;
        this.velRef = 0;
        this.container.style.cursor = 'grabbing';
        e.target.setPointerCapture(e.pointerId);
    }
    
    onPointerMove(e) {
        if (!this.interactive || !this.dragRef || !this.textPathRef) return;
        const dx = e.clientX - this.lastXRef;
        this.lastXRef = e.clientX;
        this.velRef = dx;
        
        const currentOffset = parseFloat(this.textPathRef.getAttribute('startOffset') || '0');
        let newOffset = currentOffset + dx;
        
        const wrapPoint = this.spacing;
        if (newOffset <= -wrapPoint) newOffset += wrapPoint;
        if (newOffset > 0) newOffset -= wrapPoint;
        
        this.textPathRef.setAttribute('startOffset', newOffset + 'px');
        this.offset = newOffset;
    }
    
    endDrag() {
        if (!this.interactive) return;
        this.dragRef = false;
        this.dirRef = this.velRef > 0 ? 'right' : 'left';
        this.container.style.cursor = this.interactive ? 'grab' : 'auto';
    }
    
    startAnimation() {
        if (!this.spacing || !this.ready) return;
        
        // 如果已經有動畫在運行，先取消它
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        
        const step = () => {
            if (!this.dragRef && this.textPathRef) {
                const delta = this.dirRef === 'right' ? this.speed : -this.speed;
                const currentOffset = parseFloat(this.textPathRef.getAttribute('startOffset') || '0');
                let newOffset = currentOffset + delta;
                
                const wrapPoint = this.spacing;
                if (newOffset <= -wrapPoint) newOffset += wrapPoint;
                if (newOffset > 0) newOffset -= wrapPoint;
                
                this.textPathRef.setAttribute('startOffset', newOffset + 'px');
                this.offset = newOffset;
            }
            this.animationFrame = requestAnimationFrame(step);
        };
        this.animationFrame = requestAnimationFrame(step);
    }
    
    destroy() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
    }
    
    appendTo(parent) {
        if (parent && this.container) {
            parent.appendChild(this.container);
        }
    }
    
    updateText(newText) {
        this.marqueeText = newText;
        this.text = this.processText();
        if (this.measureRef) {
            this.measureRef.textContent = this.text;
            this.measureText();
        }
    }
    
    updateSpeed(newSpeed) {
        this.speed = newSpeed;
    }
    
    updateDirection(newDirection) {
        this.direction = newDirection;
        this.dirRef = newDirection;
    }
}

// 導出CurvedLoop類
window.CurvedLoop = CurvedLoop;
