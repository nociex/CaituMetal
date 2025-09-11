/**
 * 图片懒加载模块
 * Image Lazy Loading Module
 * 支持原生loading="lazy"和Intersection Observer API
 */

const ImageLazyLoad = {
    options: {
        rootMargin: '50px 0px',
        threshold: 0.01,
        loadedClass: 'lazy-loaded',
        loadingClass: 'lazy-loading',
        errorClass: 'lazy-error'
    },
    
    init(customOptions = {}) {
        // 合并自定义选项
        this.options = { ...this.options, ...customOptions };
        
        // 检查浏览器是否原生支持loading="lazy"
        if ('loading' in HTMLImageElement.prototype) {
            // 原生支持懒加载
            this.initNativeLazyLoad();
        } else {
            // 使用Intersection Observer
            this.initIntersectionObserver();
        }
        
        // 初始化picture元素的懒加载
        this.initPictureLazyLoad();
    },
    
    // 原生懒加载
    initNativeLazyLoad() {
        const images = document.querySelectorAll('img[data-src]');
        
        images.forEach(img => {
            img.loading = 'lazy';
            
            // 如果图片已经在视口中，立即加载
            if (img.getBoundingClientRect().top < window.innerHeight) {
                this.loadImage(img);
            } else {
                // 设置src让浏览器处理懒加载
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                
                // 监听加载事件
                img.addEventListener('load', () => {
                    img.classList.add(this.options.loadedClass);
                });
                
                img.addEventListener('error', () => {
                    img.classList.add(this.options.errorClass);
                    this.handleError(img);
                });
            }
        });
    },
    
    // Intersection Observer懒加载
    initIntersectionObserver() {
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
                rootMargin: this.options.rootMargin,
                threshold: this.options.threshold
            });
            
            images.forEach(img => {
                imageObserver.observe(img);
                
                // 添加加载中的类
                img.classList.add(this.options.loadingClass);
            });
        } else {
            // 降级方案：直接加载所有图片
            images.forEach(img => this.loadImage(img));
        }
    },
    
    // Picture元素的懒加载
    initPictureLazyLoad() {
        const pictures = document.querySelectorAll('picture');
        
        pictures.forEach(picture => {
            const sources = picture.querySelectorAll('source[data-srcset]');
            const img = picture.querySelector('img[data-src]');
            
            if (!img) return;
            
            if ('IntersectionObserver' in window) {
                const pictureObserver = new IntersectionObserver((entries, observer) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            // 加载source元素
                            sources.forEach(source => {
                                if (source.dataset.srcset) {
                                    source.srcset = source.dataset.srcset;
                                    source.removeAttribute('data-srcset');
                                }
                            });
                            
                            // 加载img元素
                            this.loadImage(img);
                            observer.unobserve(entry.target);
                        }
                    });
                }, {
                    rootMargin: this.options.rootMargin,
                    threshold: this.options.threshold
                });
                
                pictureObserver.observe(picture);
            } else {
                // 降级方案
                sources.forEach(source => {
                    if (source.dataset.srcset) {
                        source.srcset = source.dataset.srcset;
                        source.removeAttribute('data-srcset');
                    }
                });
                this.loadImage(img);
            }
        });
    },
    
    // 加载图片
    loadImage(img) {
        const src = img.dataset.src;
        if (!src) return;
        
        // 创建临时图片对象来预加载
        const tempImg = new Image();
        
        tempImg.onload = () => {
            img.src = src;
            img.removeAttribute('data-src');
            img.classList.remove(this.options.loadingClass);
            img.classList.add(this.options.loadedClass);
            
            // 触发自定义事件
            this.triggerEvent(img, 'lazyloaded');
        };
        
        tempImg.onerror = () => {
            img.classList.remove(this.options.loadingClass);
            img.classList.add(this.options.errorClass);
            this.handleError(img);
            
            // 触发自定义事件
            this.triggerEvent(img, 'lazyerror');
        };
        
        // 开始加载
        tempImg.src = src;
    },
    
    // 处理加载错误
    handleError(img) {
        // 尝试加载备用图片
        const fallbackSrc = img.dataset.fallback;
        if (fallbackSrc && img.src !== fallbackSrc) {
            img.src = fallbackSrc;
        } else {
            // 显示错误占位图
            img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial" font-size="14" fill="%23999" text-anchor="middle" dy=".3em"%3E加载失败%3C/text%3E%3C/svg%3E';
        }
    },
    
    // 触发自定义事件
    triggerEvent(element, eventName) {
        const event = new CustomEvent(eventName, {
            detail: { element },
            bubbles: true,
            cancelable: true
        });
        element.dispatchEvent(event);
    },
    
    // 手动加载指定的图片
    load(element) {
        if (element.tagName === 'IMG' && element.dataset.src) {
            this.loadImage(element);
        }
    },
    
    // 加载所有图片
    loadAll() {
        const images = document.querySelectorAll('img[data-src]');
        images.forEach(img => this.loadImage(img));
    }
};

// 自动初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        ImageLazyLoad.init();
    });
} else {
    ImageLazyLoad.init();
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ImageLazyLoad;
}