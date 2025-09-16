/**
 * 简单的多语言切换系统
 * 页内切换，无需跳转
 */

(function() {
    'use strict';

    // 默认语言
    let currentLang = localStorage.getItem('userLang') || 'zh';

    // 翻译字典
    const translations = {
        'nav.home': { 'zh': '首页', 'en': 'Home' },
        'nav.about': { 'zh': '关于我们', 'en': 'About Us' },
        'nav.products': { 'zh': '产品中心', 'en': 'Products' },
        'nav.news': { 'zh': '媒体中心', 'en': 'Media Center' },
        'nav.factory': { 'zh': '工厂实景', 'en': 'Factory Tour' },
        'nav.contact': { 'zh': '联系我们', 'en': 'Contact Us' }
    };

    // 切换语言
    function switchLanguage(lang) {
        currentLang = lang;
        localStorage.setItem('userLang', lang);

        // 更新HTML lang属性
        document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

        // 更新所有data-i18n元素
        document.querySelectorAll('[data-i18n]').forEach(elem => {
            const key = elem.getAttribute('data-i18n');
            if (translations[key] && translations[key][lang]) {
                elem.textContent = translations[key][lang];
            }
        });

        // 显示/隐藏语言特定内容
        document.querySelectorAll('[data-lang]').forEach(elem => {
            const elemLang = elem.getAttribute('data-lang');
            elem.style.display = elemLang === lang ? '' : 'none';
        });

        // 更新按钮状态
        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            const btnLang = btn.getAttribute('data-lang-switch');
            if (btnLang === lang) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // 页面加载完成后初始化
    document.addEventListener('DOMContentLoaded', function() {
        console.log('语言切换系统初始化');

        // 应用保存的语言
        switchLanguage(currentLang);

        // 绑定切换按钮
        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const targetLang = this.getAttribute('data-lang-switch');
                console.log('切换语言到:', targetLang);
                switchLanguage(targetLang);
                return false;
            });
        });
    });

    // 防止其他脚本干扰
    window.addEventListener('load', function() {
        // 再次绑定，确保事件正确注册
        document.querySelectorAll('[data-lang-switch]').forEach(btn => {
            // 移除可能的旧事件
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);

            // 添加新事件
            newBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const targetLang = this.getAttribute('data-lang-switch');
                console.log('切换语言到:', targetLang);
                switchLanguage(targetLang);
                return false;
            });
        });
    });

})();