/**
 * 语言切换功能模块
 * Language Switcher Module
 */

const LanguageSwitcher = {
    // 默认语言
    defaultLang: 'zh',
    
    // 支持的语言列表
    supportedLangs: ['zh', 'en'],
    
    // 初始化
    init() {
        // 获取保存的语言偏好，如果没有则默认使用中文
        this.currentLang = this.getSavedLanguage() || this.defaultLang;
        
        // 如果URL明确指向英文版，则使用英文
        const currentPath = window.location.pathname;
        if (currentPath.startsWith('/en/')) {
            this.currentLang = 'en';
        }
        
        // 首次访问时自动设置为中文
        if (!this.getSavedLanguage() && !currentPath.startsWith('/en/')) {
            localStorage.setItem('preferredLanguage', 'zh');
        }
        
        // 绑定语言切换按钮事件
        this.bindEvents();
        
        // 更新页面语言显示
        this.updateLanguageDisplay();
    },
    
    // 获取保存的语言偏好
    getSavedLanguage() {
        return localStorage.getItem('preferredLanguage');
    },
    
    // 检测浏览器语言
    detectBrowserLanguage() {
        const browserLang = navigator.language || navigator.userLanguage;
        // 如果浏览器语言是中文，返回zh，否则返回en
        return browserLang.toLowerCase().includes('zh') ? 'zh' : 'en';
    },
    
    // 检查URL语言
    checkUrlLanguage() {
        const currentPath = window.location.pathname;
        const isEnglishPage = currentPath.startsWith('/en/');
        
        // 如果语言设置与URL不匹配，重定向到正确的页面
        if (this.currentLang === 'en' && !isEnglishPage) {
            // 需要切换到英文版
            window.location.href = '/en' + currentPath;
        } else if (this.currentLang === 'zh' && isEnglishPage) {
            // 需要切换到中文版
            window.location.href = currentPath.replace('/en', '');
        }
    },
    
    // 切换语言
    switchLanguage(lang) {
        if (!this.supportedLangs.includes(lang)) return;
        
        // 保存语言偏好
        localStorage.setItem('preferredLanguage', lang);
        this.currentLang = lang;
        
        // 获取当前路径
        const currentPath = window.location.pathname;
        let newPath;
        
        if (lang === 'en') {
            // 切换到英文
            if (!currentPath.startsWith('/en/')) {
                newPath = '/en' + currentPath;
            }
        } else {
            // 切换到中文
            if (currentPath.startsWith('/en/')) {
                newPath = currentPath.replace('/en', '');
            }
        }
        
        // 如果路径改变，则跳转
        if (newPath && newPath !== currentPath) {
            window.location.href = newPath;
        }
    },
    
    // 绑定事件
    bindEvents() {
        // 查找所有语言切换按钮
        const langButtons = document.querySelectorAll('[data-lang-switch]');
        
        langButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const targetLang = button.getAttribute('data-lang-switch');
                this.switchLanguage(targetLang);
            });
        });
        
        // 为语言选择下拉菜单绑定事件（如果有）
        const langSelect = document.getElementById('language-select');
        if (langSelect) {
            langSelect.value = this.currentLang;
            langSelect.addEventListener('change', (e) => {
                this.switchLanguage(e.target.value);
            });
        }
    },
    
    // 更新页面语言显示
    updateLanguageDisplay() {
        // 更新当前语言的激活状态
        document.querySelectorAll('[data-lang-switch]').forEach(button => {
            const btnLang = button.getAttribute('data-lang-switch');
            if (btnLang === this.currentLang) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
        
        // 更新HTML lang属性
        document.documentElement.lang = this.currentLang === 'zh' ? 'zh-CN' : 'en';
    },
    
    // 获取对应语言的页面URL
    getLocalizedUrl(path, lang) {
        if (lang === 'en') {
            return path.startsWith('/en/') ? path : '/en' + path;
        } else {
            return path.startsWith('/en/') ? path.replace('/en', '') : path;
        }
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    LanguageSwitcher.init();
});

// 导出模块（如果使用模块系统）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LanguageSwitcher;
}