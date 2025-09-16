/**
 * 主JavaScript文件
 * Main JavaScript File
 */

// 性能优化：智能预加载关键资源
const preloadCriticalAssets = () => {
    const currentPage = window.location.pathname;
    let criticalImages = ['/assets/images/common/logo-color.png'];

    // 根据页面类型预加载不同资源
    if (currentPage.includes('index.html') || currentPage === '/') {
        criticalImages.push('/assets/images/home/carousel-01.jpg');
    } else if (currentPage.includes('contact.html')) {
        criticalImages.push('/assets/images/qr/wechat-qr.png', '/assets/images/qr/official-qr.png');
    }

    criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        link.fetchpriority = 'high';
        document.head.appendChild(link);
    });
};

// 立即执行预加载
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', preloadCriticalAssets);
} else {
    preloadCriticalAssets();
}

// 移动端导航菜单功能
const MobileNav = {
    init() {
        // 缓存DOM元素提升性能
        this.hamburger = document.querySelector('.hamburger-menu');
        this.navMenu = document.querySelector('.nav-menu');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.body = document.body;
        
        if (this.hamburger && this.navMenu) {
            this.bindEvents();
        }
    },
    
    bindEvents() {
        // 汉堡菜单点击事件
        this.hamburger.addEventListener('click', () => {
            this.toggleMenu();
        });
        
        // 点击导航链接关闭菜单
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.closeMenu();
            });
        });
        
        // 点击菜单外部关闭菜单
        document.addEventListener('click', (e) => {
            if (!this.navMenu.contains(e.target) && !this.hamburger.contains(e.target)) {
                this.closeMenu();
            }
        });
        
        // ESC键关闭菜单
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeMenu();
            }
        });
    },
    
    toggleMenu() {
        this.navMenu.classList.toggle('active');
        this.hamburger.classList.toggle('active');
        this.body.classList.toggle('menu-open');
        
        // 更新ARIA属性
        const isOpen = this.navMenu.classList.contains('active');
        this.hamburger.setAttribute('aria-expanded', isOpen);
        this.navMenu.setAttribute('aria-hidden', !isOpen);
    },
    
    closeMenu() {
        this.navMenu.classList.remove('active');
        this.hamburger.classList.remove('active');
        this.body.classList.remove('menu-open');
        this.hamburger.setAttribute('aria-expanded', false);
        this.navMenu.setAttribute('aria-hidden', true);
    }
};

// 平滑滚动功能
const SmoothScroll = {
    init() {
        // 为所有锚点链接添加平滑滚动
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const targetId = anchor.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
};

// 返回顶部按钮
const BackToTop = {
    init() {
        this.button = document.querySelector('.back-to-top');
        if (!this.button) return;
        
        // 监听滚动事件
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                this.button.classList.add('visible');
            } else {
                this.button.classList.remove('visible');
            }
        });
        
        // 点击返回顶部
        this.button.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
};

// 图片懒加载（原生实现）
const LazyLoad = {
    init() {
        const images = document.querySelectorAll('img[data-src]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        this.loadImage(img);
                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px'
            });
            
            images.forEach(img => imageObserver.observe(img));
        } else {
            // 降级方案：直接加载所有图片
            images.forEach(img => this.loadImage(img));
        }
    },
    
    loadImage(img) {
        const src = img.getAttribute('data-src');
        if (!src) return;
        
        // 加载图片
        img.src = src;
        img.removeAttribute('data-src');
        
        // 添加加载完成类
        img.addEventListener('load', () => {
            img.classList.add('loaded');
        });
    }
};

// 表单验证（如果有联系表单）
const FormValidation = {
    init() {
        const forms = document.querySelectorAll('.contact-form');
        
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                if (this.validateForm(form)) {
                    // 表单验证通过，可以提交
                    // 这里可以添加实际的表单提交逻辑
                }
            });
            
            // 实时验证 - 添加防抖优化性能
            const inputs = form.querySelectorAll('input, textarea');
            inputs.forEach(input => {
                let debounceTimer;
                input.addEventListener('input', () => {
                    clearTimeout(debounceTimer);
                    debounceTimer = setTimeout(() => {
                        this.validateField(input);
                    }, 300); // 300ms防抖
                });
                
                input.addEventListener('blur', () => {
                    clearTimeout(debounceTimer);
                    this.validateField(input);
                });
            });
        });
    },
    
    validateForm(form) {
        const inputs = form.querySelectorAll('input[required], textarea[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    },
    
    validateField(field) {
        const value = field.value.trim();
        const type = field.type;
        let isValid = true;
        
        // 清除之前的错误状态
        field.classList.remove('error');
        const errorMsg = field.parentElement.querySelector('.error-message');
        if (errorMsg) errorMsg.remove();
        
        // 必填字段验证
        if (field.hasAttribute('required') && !value) {
            this.showError(field, field.getAttribute('data-error-required') || '此字段为必填项');
            return false;
        }
        
        // 邮箱验证
        if (type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                this.showError(field, field.getAttribute('data-error-email') || '请输入有效的邮箱地址');
                return false;
            }
        }
        
        // 电话验证
        if (type === 'tel' && value) {
            const telRegex = /^[\d\s\-\+\(\)]+$/;
            if (!telRegex.test(value)) {
                this.showError(field, field.getAttribute('data-error-tel') || '请输入有效的电话号码');
                return false;
            }
        }
        
        return isValid;
    },
    
    showError(field, message) {
        field.classList.add('error');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        field.parentElement.appendChild(errorDiv);
    }
};


// 轮播图功能
const Carousel = {
    init() {
        this.carousel = document.querySelector('.hero-carousel');
        if (!this.carousel) return;
        
        this.slides = this.carousel.querySelectorAll('.carousel-slide');
        this.prevBtn = this.carousel.querySelector('.carousel-prev');
        this.nextBtn = this.carousel.querySelector('.carousel-next');
        this.indicators = this.carousel.querySelectorAll('.indicator');
        
        this.currentSlide = 0;
        this.autoPlayInterval = null;
        this.isTransitioning = false; // 防止快速点击
        
        this.bindEvents();
        this.startAutoPlay();
    },
    
    bindEvents() {
        // 上一张按钮
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => {
                this.goToSlide(this.currentSlide - 1);
                this.stopAutoPlay();
                this.startAutoPlay();
            });
        }
        
        // 下一张按钮
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => {
                this.goToSlide(this.currentSlide + 1);
                this.stopAutoPlay();
                this.startAutoPlay();
            });
        }
        
        // 指示器
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                this.goToSlide(index);
                this.stopAutoPlay();
                this.startAutoPlay();
            });
        });
        
        // 鼠标悬停暂停自动播放
        this.carousel.addEventListener('mouseenter', () => {
            this.stopAutoPlay();
        });
        
        this.carousel.addEventListener('mouseleave', () => {
            this.startAutoPlay();
        });
    },
    
    goToSlide(index) {
        // 防止快速点击导致的动画冲突
        if (this.isTransitioning) return;
        this.isTransitioning = true;
        
        // 处理边界
        if (index < 0) {
            index = this.slides.length - 1;
        } else if (index >= this.slides.length) {
            index = 0;
        }
        
        // 移除当前激活状态
        this.slides[this.currentSlide].classList.remove('active');
        if (this.indicators[this.currentSlide]) {
            this.indicators[this.currentSlide].classList.remove('active');
        }
        
        // 添加新的激活状态
        this.slides[index].classList.add('active');
        if (this.indicators[index]) {
            this.indicators[index].classList.add('active');
        }
        
        this.currentSlide = index;
        
        // 重置转换状态
        setTimeout(() => {
            this.isTransitioning = false;
        }, 300);
    },
    
    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            this.goToSlide(this.currentSlide + 1);
        }, 4000); // 4秒自动切换，提升展示效率
    },
    
    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }
};

// 动画效果管理器
const AnimationManager = {
    init() {
        this.observeElements();
    },
    
    observeElements() {
        const animatedElements = document.querySelectorAll('[data-animate]');
        
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const element = entry.target;
                        const animation = element.dataset.animate || 'fadeIn';
                        const delay = element.dataset.animateDelay || 0;
                        
                        setTimeout(() => {
                            element.classList.add('animated', animation);
                        }, delay);
                        
                        observer.unobserve(element);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });
            
            animatedElements.forEach(el => observer.observe(el));
        }
    }
};

// 性能监控
const PerformanceMonitor = {
    init() {
        if ('PerformanceObserver' in window) {
            // 监控最大内容绘制时间
            const lcpObserver = new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                const lastEntry = entries[entries.length - 1];
                // LCP metric collected for performance monitoring
            });
            
            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        }
    }
};

// 初始化所有功能 - 性能优化版本
document.addEventListener('DOMContentLoaded', () => {
    const startTime = performance.now();
    
    // 高优先级：立即初始化关键功能
    MobileNav.init();
    LazyLoad.init();
    Carousel.init();
    
    // 中优先级：延迟初始化非关键功能
    if ('requestIdleCallback' in window) {
        requestIdleCallback(() => {
            SmoothScroll.init();
            BackToTop.init();
            FormValidation.init();
            AnimationManager.init();
            
            // 仅在开发环境启用性能监控
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                PerformanceMonitor.init();
                
                // 记录初始化性能
                const endTime = performance.now();
                if (endTime - startTime > 100) {
                    console.warn(`页面初始化耗时 ${Math.round(endTime - startTime)}ms`);
                }
            }
        });
    } else {
        // 降级处理 - 对不支持requestIdleCallback的浏览器
        setTimeout(() => {
            SmoothScroll.init();
            BackToTop.init();
            FormValidation.init();
            AnimationManager.init();
            
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                PerformanceMonitor.init();
            }
        }, 0);
    }
});

// 导出模块（如果需要）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MobileNav,
        SmoothScroll,
        BackToTop,
        LazyLoad,
        FormValidation
    };
}