/**
 * 彩途金属新闻数据管理文件
 * 新闻中心数据存储和管理
 * 
 * 数据结构说明：
 * - id: 新闻唯一标识
 * - title: 新闻标题
 * - category: 新闻分类（company: 公司新闻, industry: 行业动态, tech: 技术文章）
 * - excerpt: 新闻摘要
 * - content: 新闻详细内容（HTML格式）
 * - image: 新闻配图路径
 * - publishDate: 发布日期
 * - author: 作者
 * - views: 浏览量
 * - tags: 标签数组
 * - featured: 是否为推荐新闻
 */

const NewsData = {
    // 新闻数据数组 - 优化版本，content按需加载
    articles: [
        {
            id: 'news-001',
            title: '彩途金属荣获"2024年度不锈钢行业创新企业"称号',
            category: 'company',
            excerpt: '在刚刚结束的2024年中国不锈钢产业发展峰会上，佛山彩途金属有限公司凭借在彩色不锈钢技术创新和市场应用方面的突出贡献，荣获"年度创新企业"殊荣。',
            content: `
                <div class="article-content">
                    <img src="/assets/images/news/company-award-2024.jpg" alt="彩途金属获奖现场" class="article-image">
                    
                    <p>2024年9月10日，中国不锈钢产业发展峰会在上海隆重举行。佛山彩途金属有限公司在本次峰会上荣获"2024年度不锈钢行业创新企业"称号，这是对公司在技术创新和产品质量方面的充分认可。</p>
                    
                    <h3>技术创新驱动发展</h3>
                    <p>彩途金属始终坚持技术创新驱动发展战略。公司在彩色不锈钢真空镀膜技术方面取得重大突破，开发出具有自主知识产权的无色差批量生产工艺，产品色彩稳定性和耐候性达到国际先进水平。</p>
                    
                    <h3>市场应用广泛</h3>
                    <p>公司生产的彩色不锈钢产品广泛应用于高端建筑装饰、电梯装潢、酒店工程等领域，产品远销海内外，赢得客户一致好评。特别是在抗菌不锈钢领域，公司产品的抗菌率达到99.9%，为后疫情时代的健康环境建设做出重要贡献。</p>
                    
                    <h3>未来发展规划</h3>
                    <p>获得此项殊荣后，彩途金属将继续加大研发投入，计划在2025年推出更多环保、智能的不锈钢新产品，为行业发展和客户需求提供更优质的解决方案。</p>
                </div>
            `,
            image: '/assets/images/news/company-award-2024.jpg',
            publishDate: '2024-09-10',
            author: '彩途金属',
            views: 1250,
            tags: ['企业荣誉', '技术创新', '行业认可'],
            featured: true
        },
        {
            id: 'news-002',
            title: '不锈钢抗菌技术新突破：99.9%抗菌率背后的科学原理',
            category: 'tech',
            excerpt: '随着人们对健康环境的日益重视，抗菌不锈钢成为行业关注焦点。本文深入解析抗菌不锈钢的工作原理、技术优势及应用前景。',
            content: `
                <div class="article-content">
                    <img src="/assets/images/news/antibacterial-tech.jpg" alt="抗菌不锈钢显微镜图像" class="article-image">
                    
                    <p>抗菌不锈钢作为新一代功能性材料，在医疗、食品、公共卫生等领域展现出巨大应用潜力。彩途金属在这一领域的技术突破，为行业发展开辟了新路径。</p>
                    
                    <h3>抗菌机理解析</h3>
                    <p>抗菌不锈钢的抗菌机理主要基于银离子的缓释技术。通过特殊的表面处理工艺，将银离子均匀分布在不锈钢表面，当细菌接触表面时，银离子能够破坏细菌细胞壁，达到杀菌效果。</p>
                    
                    <h3>技术优势分析</h3>
                    <ul>
                        <li><strong>持久性好：</strong>抗菌效果可持续10年以上</li>
                        <li><strong>安全性高：</strong>银离子释放量控制在安全范围内</li>
                        <li><strong>耐腐蚀：</strong>保持不锈钢原有的耐腐蚀性能</li>
                        <li><strong>易清洁：</strong>表面光滑，不易积累污垢</li>
                    </ul>
                    
                    <h3>应用领域</h3>
                    <p>抗菌不锈钢在以下领域具有广阔应用前景：</p>
                    <ul>
                        <li>医疗器械和设备表面</li>
                        <li>食品加工设备</li>
                        <li>公共场所扶手、门把手</li>
                        <li>厨房用具和餐具</li>
                        <li>空调通风系统</li>
                    </ul>
                    
                    <h3>检测标准</h3>
                    <p>抗菌不锈钢的性能评估遵循GB/T 4789.2-2016标准，对大肠杆菌、金黄色葡萄球菌等常见细菌的抗菌率需达到99%以上。彩途金属产品经权威机构检测，抗菌率达到99.9%。</p>
                </div>
            `,
            image: '/assets/images/news/antibacterial-tech.jpg',
            publishDate: '2024-09-05',
            author: '技术研发部',
            views: 1856,
            tags: ['抗菌技术', '产品创新', '技术分享'],
            featured: true
        },
        {
            id: 'news-003',
            title: '2024年第三季度不锈钢市场分析报告',
            category: 'industry',
            excerpt: '第三季度不锈钢市场呈现稳中有升态势，彩色不锈钢需求增长显著。本报告深入分析市场动态、价格走势及未来预期。',
            content: `
                <div class="article-content">
                    <img src="/assets/images/news/market-analysis-q3.jpg" alt="市场分析图表" class="article-image">
                    
                    <p>根据最新统计数据，2024年第三季度不锈钢市场整体表现良好，产量稳步增长，下游需求旺盛，价格保持理性上涨。</p>
                    
                    <h3>市场概况</h3>
                    <p>第三季度全国不锈钢产量达到890万吨，同比增长8.5%。其中，300系不锈钢产量占比67%，200系占比25%，400系占比8%。彩色不锈钢作为细分市场，增长尤为显著，同比增长达到15%。</p>
                    
                    <h3>价格走势</h3>
                    <p>受原材料价格波动影响，不锈钢价格在第三季度呈现先升后稳的态势：</p>
                    <ul>
                        <li>304不锈钢：平均价格15,200元/吨，环比上涨3.2%</li>
                        <li>201不锈钢：平均价格11,800元/吨，环比上涨2.8%</li>
                        <li>彩色不锈钢：溢价率保持在20-35%区间</li>
                    </ul>
                    
                    <h3>需求分析</h3>
                    <p>下游应用领域需求表现不一：</p>
                    <ul>
                        <li><strong>建筑装饰：</strong>需求旺盛，同比增长12%</li>
                        <li><strong>家电行业：</strong>稳定增长，同比增长6%</li>
                        <li><strong>汽车工业：</strong>新能源汽车带动需求增长8%</li>
                        <li><strong>餐饮设备：</strong>后疫情时代需求回暖，增长10%</li>
                    </ul>
                    
                    <h3>四季度展望</h3>
                    <p>预计第四季度不锈钢市场将继续保持稳定增长：</p>
                    <ul>
                        <li>传统旺季到来，下游需求进一步增强</li>
                        <li>基建投资带动建筑用不锈钢需求</li>
                        <li>彩色不锈钢市场份额有望进一步扩大</li>
                        <li>价格预计在当前水平上小幅波动</li>
                    </ul>
                </div>
            `,
            image: '/assets/images/news/market-analysis-q3.jpg',
            publishDate: '2024-09-01',
            author: '市场分析部',
            views: 2341,
            tags: ['市场分析', '行业报告', '价格走势'],
            featured: false
        },
        {
            id: 'news-004',
            title: '彩途金属参加2024广州国际建材展览会',
            category: 'company',
            excerpt: '9月6-8日，彩途金属携最新产品亮相2024广州国际建材展览会，展示了公司在彩色不锈钢和抗菌不锈钢领域的最新成果。',
            content: `
                <div class="article-content">
                    <img src="/assets/images/news/exhibition-2024.jpg" alt="展会现场" class="article-image">
                    
                    <p>2024年9月6-8日，第十八届广州国际建材展览会在广州琶洲国际会展中心盛大举行。佛山彩途金属有限公司携旗下全系列产品精彩亮相，展位号A3-15。</p>
                    
                    <h3>展品亮点</h3>
                    <p>本次展会，彩途金属重点展示了以下产品系列：</p>
                    <ul>
                        <li><strong>彩色不锈钢系列：</strong>包括钛金、玫瑰金、黑钛、宝石蓝等20余种颜色</li>
                        <li><strong>抗菌不锈钢系列：</strong>抗菌率达99.9%的功能性产品</li>
                        <li><strong>压花不锈钢系列：</strong>多种纹理和图案选择</li>
                        <li><strong>定制化解决方案：</strong>针对不同客户需求的个性化服务</li>
                    </ul>
                    
                    <h3>客户反响</h3>
                    <p>展会期间，彩途金属展位人气爆棚，吸引了来自全国各地的经销商、工程商、设计师等专业观众。特别是公司新推出的抗菌不锈钢产品，受到了医疗、食品、公共设施等领域客户的高度关注。</p>
                    
                    <h3>合作成果</h3>
                    <p>展会三天，彩途金属与50多家客户达成初步合作意向，签约金额超过2000万元。其中包括：</p>
                    <ul>
                        <li>与华南地区知名装饰公司签署战略合作协议</li>
                        <li>与医疗器械厂商达成抗菌不锈钢供应合同</li>
                        <li>与电梯制造企业建立长期合作关系</li>
                    </ul>
                    
                    <h3>未来规划</h3>
                    <p>彩途金属将以此次展会为契机，进一步扩大市场影响力，加强与客户的深度合作，为客户提供更优质的产品和服务。</p>
                </div>
            `,
            image: '/assets/images/news/exhibition-2024.jpg',
            publishDate: '2024-09-08',
            author: '市场部',
            views: 987,
            tags: ['展会活动', '产品展示', '市场拓展'],
            featured: false
        },
        {
            id: 'news-005',
            title: '绿色制造：彩途金属环保生产线正式投产',
            category: 'company',
            excerpt: '为响应国家绿色发展号召，彩途金属投资1200万元建设的环保型彩涂生产线正式投产，实现生产过程零排放，树立行业绿色制造标杆。',
            content: `
                <div class="article-content">
                    <img src="/assets/images/news/green-production.jpg" alt="环保生产线" class="article-image">
                    
                    <p>2024年8月28日，彩途金属环保型彩涂生产线正式投产仪式在公司生产基地隆重举行。这条投资1200万元的新生产线，采用国际先进的环保技术，实现了生产过程的零排放。</p>
                    
                    <h3>技术特点</h3>
                    <p>新生产线采用了多项环保技术：</p>
                    <ul>
                        <li><strong>废气回收系统：</strong>99.8%的有机废气得到回收处理</li>
                        <li><strong>水循环利用：</strong>工业用水循环利用率达到95%</li>
                        <li><strong>节能技术：</strong>能耗比传统生产线降低30%</li>
                        <li><strong>智能控制：</strong>全程自动化控制，减少人为操作误差</li>
                    </ul>
                    
                    <h3>产能提升</h3>
                    <p>新生产线的投产将带来显著的产能提升：</p>
                    <ul>
                        <li>年产能从6000吨提升至10000吨</li>
                        <li>产品质量稳定性提高15%</li>
                        <li>生产效率提升25%</li>
                        <li>可生产更多规格的彩色不锈钢产品</li>
                    </ul>
                    
                    <h3>环保效益</h3>
                    <p>环保型生产线的投产，为企业和社会带来多重效益：</p>
                    <ul>
                        <li>年减少废气排放1000吨</li>
                        <li>年节约用水5000立方米</li>
                        <li>年节省电力消耗150万度</li>
                        <li>为周边环境保护做出积极贡献</li>
                    </ul>
                    
                    <h3>行业示范</h3>
                    <p>彩途金属的环保型生产线，为不锈钢行业的绿色发展树立了标杆。公司计划向行业内分享先进经验，推动整个行业的绿色转型升级。</p>
                </div>
            `,
            image: '/assets/images/news/green-production.jpg',
            publishDate: '2024-08-28',
            author: '生产部',
            views: 1432,
            tags: ['绿色制造', '环保技术', '产能提升'],
            featured: true
        },
        {
            id: 'news-006',
            title: '不锈钢表面处理工艺全解析：从拉丝到镜面的技术演进',
            category: 'tech',
            excerpt: '深入解析不锈钢表面处理的各种工艺技术，包括拉丝、镜面、压花、喷砂等处理方法的原理、特点及应用场景。',
            content: `
                <div class="article-content">
                    <img src="/assets/images/news/surface-treatment.jpg" alt="不锈钢表面处理工艺" class="article-image">
                    
                    <p>不锈钢表面处理工艺是决定产品外观和性能的关键技术。随着技术不断发展，表面处理工艺日趋多样化和精细化。</p>
                    
                    <h3>主要处理工艺</h3>
                    
                    <h4>1. 拉丝工艺</h4>
                    <p>拉丝是最常见的表面处理方式，通过砂带研磨形成连续的纹路：</p>
                    <ul>
                        <li><strong>直纹拉丝：</strong>形成平行直线纹路，适用于装饰面板</li>
                        <li><strong>乱纹拉丝：</strong>形成无规律纹路，隐蔽性好</li>
                        <li><strong>波纹拉丝：</strong>形成波浪状纹路，装饰效果强</li>
                    </ul>
                    
                    <h4>2. 镜面工艺</h4>
                    <p>通过逐步抛光达到镜面效果：</p>
                    <ul>
                        <li><strong>6K镜面：</strong>反射率85%，适用于一般装饰</li>
                        <li><strong>8K镜面：</strong>反射率95%，适用于高端装饰</li>
                        <li><strong>10K镜面：</strong>反射率98%，适用于精密仪器</li>
                    </ul>
                    
                    <h4>3. 压花工艺</h4>
                    <p>通过压花辊在不锈钢表面压制各种图案：</p>
                    <ul>
                        <li>几何图案：菱形、方格、蜂窝等</li>
                        <li>仿真纹理：木纹、石纹、皮纹等</li>
                        <li>功能性纹理：防滑、减震等</li>
                    </ul>
                    
                    <h4>4. 喷砂工艺</h4>
                    <p>使用磨料高速喷射表面，形成均匀的磨砂效果：</p>
                    <ul>
                        <li>细砂喷砂：表面细腻，适用于装饰</li>
                        <li>粗砂喷砂：表面粗糙，适用于防滑</li>
                        <li>玻璃珠喷砂：表面光亮，装饰性强</li>
                    </ul>
                    
                    <h3>工艺选择指南</h3>
                    <p>选择合适的表面处理工艺需要考虑以下因素：</p>
                    <ul>
                        <li><strong>使用环境：</strong>室内外、腐蚀性环境等</li>
                        <li><strong>功能需求：</strong>装饰、防滑、易清洁等</li>
                        <li><strong>成本预算：</strong>不同工艺成本差异较大</li>
                        <li><strong>后续加工：</strong>是否需要弯曲、焊接等</li>
                    </ul>
                    
                    <h3>技术发展趋势</h3>
                    <p>表面处理技术正朝着以下方向发展：</p>
                    <ul>
                        <li>工艺精细化：更精确的纹理控制</li>
                        <li>功能化：抗菌、自清洁等功能集成</li>
                        <li>环保化：减少污染物排放</li>
                        <li>智能化：自动化程度不断提高</li>
                    </ul>
                </div>
            `,
            image: '/assets/images/news/surface-treatment.jpg',
            publishDate: '2024-08-20',
            author: '技术研发部',
            views: 2156,
            tags: ['表面处理', '工艺技术', '技术解析'],
            featured: false
        }
    ],

    // 分类配置
    categories: {
        all: { name: '全部', color: '#013D8D' },
        company: { name: '企业资讯', color: '#0250B8' },
        industry: { name: '行业动态', color: '#FFB800' },
        tech: { name: '问题与解答', color: '#E74C3C' }
    },

    // 分页配置
    pagination: {
        itemsPerPage: 6,
        currentPage: 1
    },

    // 获取所有新闻
    getAllNews() {
        return this.articles.sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
    },

    // 根据分类获取新闻
    getNewsByCategory(category) {
        if (category === 'all') {
            return this.getAllNews();
        }
        return this.articles
            .filter(article => article.category === category)
            .sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
    },

    // 根据ID获取单篇新闻
    getNewsById(id) {
        return this.articles.find(article => article.id === id);
    },

    // 获取推荐新闻
    getFeaturedNews() {
        return this.articles
            .filter(article => article.featured)
            .sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
    },

    // 搜索新闻
    searchNews(keyword) {
        const lowercaseKeyword = keyword.toLowerCase();
        return this.articles.filter(article => 
            article.title.toLowerCase().includes(lowercaseKeyword) ||
            article.excerpt.toLowerCase().includes(lowercaseKeyword) ||
            article.tags.some(tag => tag.toLowerCase().includes(lowercaseKeyword))
        ).sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
    },

    // 获取相关新闻（同分类的其他新闻）
    getRelatedNews(currentNewsId, limit = 3) {
        const currentNews = this.getNewsById(currentNewsId);
        if (!currentNews) return [];
        
        return this.articles
            .filter(article => 
                article.id !== currentNewsId && 
                article.category === currentNews.category
            )
            .sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate))
            .slice(0, limit);
    },

    // 增加浏览量
    increaseViews(id) {
        const article = this.getNewsById(id);
        if (article) {
            article.views++;
        }
    },

    // 获取热门新闻（按浏览量排序）
    getPopularNews(limit = 5) {
        return this.articles
            .sort((a, b) => b.views - a.views)
            .slice(0, limit);
    },

    // 获取最新新闻
    getLatestNews(limit = 5) {
        return this.articles
            .sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate))
            .slice(0, limit);
    },

    // 分页处理
    getPaginatedNews(newsArray, page = 1, itemsPerPage = 6) {
        const startIndex = (page - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedNews = newsArray.slice(startIndex, endIndex);
        const totalPages = Math.ceil(newsArray.length / itemsPerPage);
        
        return {
            news: paginatedNews,
            currentPage: page,
            totalPages: totalPages,
            totalItems: newsArray.length,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        };
    },

    // 格式化日期
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    },

    // 性能优化：获取简化的新闻列表（不包含完整内容）
    getNewsListOptimized(category = 'all', limit = 10) {
        let filteredNews = this.articles;
        
        if (category !== 'all') {
            filteredNews = this.articles.filter(article => article.category === category);
        }
        
        // 返回轻量级版本，移除大体积的content字段
        return filteredNews.slice(0, limit).map(article => ({
            id: article.id,
            title: article.title,
            category: article.category,
            excerpt: article.excerpt,
            image: article.image,
            publishDate: article.publishDate,
            author: article.author,
            views: article.views,
            tags: article.tags,
            featured: article.featured
            // content字段被省略以提升加载性能
        }));
    },

    // 按需加载完整文章内容
    getFullArticle(id) {
        return this.articles.find(article => article.id === id);
    }
};

// 如果在浏览器环境中，将NewsData挂载到window对象
if (typeof window !== 'undefined') {
    window.NewsData = NewsData;
}

// 如果在Node.js环境中，导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NewsData;
}