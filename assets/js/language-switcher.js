/**
 * 多语言切换功能模块
 * Multi-Language Switcher Module
 * 在同一页面内切换语言，无需跳转
 */

const LanguageSwitcher = {
    // 默认语言
    defaultLang: 'zh',

    // 支持的语言列表
    supportedLangs: ['zh', 'en'],

    // 当前语言
    currentLang: 'zh',

    // 翻译内容
    translations: {
        // 导航菜单
        'nav.home': {
            'zh': '首页',
            'en': 'Home'
        },
        'nav.about': {
            'zh': '关于我们',
            'en': 'About Us'
        },
        'nav.products': {
            'zh': '产品中心',
            'en': 'Products'
        },
        'nav.news': {
            'zh': '媒体中心',
            'en': 'Media Center'
        },
        'nav.factory': {
            'zh': '工厂实景',
            'en': 'Factory Tour'
        },
        'nav.contact': {
            'zh': '联系我们',
            'en': 'Contact Us'
        },
        // 通用文本
        'common.phone': {
            'zh': '电话',
            'en': 'Phone'
        },
        'common.email': {
            'zh': '邮箱',
            'en': 'Email'
        },
        'common.address': {
            'zh': '地址',
            'en': 'Address'
        },
        'common.more': {
            'zh': '了解更多',
            'en': 'Learn More'
        },
        'common.viewDetails': {
            'zh': '查看详情',
            'en': 'View Details'
        },
        'common.submit': {
            'zh': '提交',
            'en': 'Submit'
        },
        // 公司信息
        'company.name': {
            'zh': '佛山彩途金属有限公司',
            'en': 'Foshan Caitu Metal Co., Ltd.'
        },
        'company.slogan': {
            'zh': '专业不锈钢材料供应商',
            'en': 'Professional Stainless Steel Supplier'
        },
        'company.vision': {
            'zh': '企业愿景',
            'en': 'Corporate Vision'
        },
        'company.visionContent': {
            'zh': '行者无疆，精彩在途。',
            'en': 'Journey Without Limits, Excellence Along the Way.'
        },
        'company.mission': {
            'zh': '企业使命',
            'en': 'Corporate Mission'
        },
        'company.missionContent': {
            'zh': '品质铸就未来',
            'en': 'Quality Builds the Future'
        },
        'company.values': {
            'zh': '核心价值观',
            'en': 'Core Values'
        },
        'company.valuesContent': {
            'zh': '诚信 · 创新 · 卓越',
            'en': 'Integrity · Innovation · Excellence'
        },
        // 产品相关
        'product.colorSeries': {
            'zh': '彩色板系列',
            'en': 'Color Series'
        },
        'product.embossed': {
            'zh': '压花板系列',
            'en': 'Embossed Series'
        },
        'product.coilSeries': {
            'zh': '卷板系列',
            'en': 'Coil Series'
        },
        'product.steelProducts': {
            'zh': '不锈钢制品',
            'en': 'Stainless Steel Products'
        },
        // 联系信息
        'contact.info': {
            'zh': '联系信息',
            'en': 'Contact Information'
        },
        'contact.phone1': {
            'zh': '+86 15918106567 彭小姐',
            'en': '+86 15918106567 Ms. Peng'
        },
        'contact.phone2': {
            'zh': '+86 13802686508 戴先生',
            'en': '+86 13802686508 Mr. Dai'
        },
        'contact.addressContent': {
            'zh': '广东省佛山市顺德区陈村镇广隆工业十四路4号12A',
            'en': '12A, No. 4, Guanglong Industrial 14th Road, Chencun Town, Shunde District, Foshan City, Guangdong Province'
        },
        'contact.businessHours': {
            'zh': '营业时间：周一至周六 8:00-18:00',
            'en': 'Business Hours: Mon-Sat 8:00-18:00'
        }
    },

    // 初始化
    init() {
        // 获取保存的语言偏好
        this.currentLang = this.getSavedLanguage() || this.defaultLang;

        // 绑定事件
        this.bindEvents();

        // 应用当前语言
        this.applyLanguage();
    },

    // 获取保存的语言偏好
    getSavedLanguage() {
        return localStorage.getItem('preferredLanguage');
    },

    // 切换语言
    switchLanguage(lang) {
        if (!this.supportedLangs.includes(lang)) return;

        // 保存语言偏好
        localStorage.setItem('preferredLanguage', lang);
        this.currentLang = lang;

        // 应用新语言
        this.applyLanguage();
    },

    // 应用语言
    applyLanguage() {
        // 更新HTML lang属性
        document.documentElement.lang = this.currentLang === 'zh' ? 'zh-CN' : 'en';

        // 更新所有带有data-i18n属性的元素
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.getTranslation(key);
            if (translation) {
                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    element.placeholder = translation;
                } else {
                    element.textContent = translation;
                }
            }
        });

        // 更新所有带有data-i18n-html属性的元素（保留HTML）
        document.querySelectorAll('[data-i18n-html]').forEach(element => {
            const key = element.getAttribute('data-i18n-html');
            const translation = this.getTranslation(key);
            if (translation) {
                element.innerHTML = translation;
            }
        });

        // 显示/隐藏语言特定内容
        document.querySelectorAll('[data-lang]').forEach(element => {
            const elementLang = element.getAttribute('data-lang');
            if (elementLang === this.currentLang) {
                element.style.display = '';
            } else {
                element.style.display = 'none';
            }
        });

        // 更新语言切换按钮状态
        document.querySelectorAll('[data-lang-switch]').forEach(button => {
            const btnLang = button.getAttribute('data-lang-switch');
            if (btnLang === this.currentLang) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    },

    // 获取翻译
    getTranslation(key) {
        if (this.translations[key] && this.translations[key][this.currentLang]) {
            return this.translations[key][this.currentLang];
        }
        return null;
    },

    // 动态添加翻译
    addTranslation(key, translations) {
        this.translations[key] = translations;
    },

    // 批量添加翻译
    addTranslations(translations) {
        Object.assign(this.translations, translations);
    },

    // 绑定事件
    bindEvents() {
        // 语言切换按钮
        document.querySelectorAll('[data-lang-switch]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const targetLang = button.getAttribute('data-lang-switch');
                this.switchLanguage(targetLang);
            });
        });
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