/**
 * Shared Components for Anti Gravity Portfolio
 * Handles Navigation and other common UI elements
 * 
 * @file components.js
 * @description Centralized navigation component and global search functionality.
 *              All searchable content is indexed here for site-wide search.
 * 
 * Performance Notes:
 * - Debounce: 300ms delay on search input to reduce DOM updates on slow devices
 * - Lazy loading: All images use loading="lazy" decoding="async" except LCP
 * - WebP only: All assets are WebP format for 2G network optimization
 */

// =============================================================================
// NAVIGATION DATA
// =============================================================================
// Main navigation items displayed in the floating dock
const navItems = [
    { 
        href: 'index.html', 
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>', 
        label: 'Home' 
    },
    { 
        href: 'experience.html', 
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>', 
        label: 'Experience' 
    },
    { 
        href: 'achievements.html', 
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2"/><path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2"/><path d="M4 5h16v6a8 8 0 0 1-16 0V5z"/><path d="M12 17v4"/><path d="M8 21h8"/></svg>', 
        label: 'Awards' 
    },
    { 
        href: 'education.html', 
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>', 
        label: 'Education' 
    },
    { 
        href: 'volunteering.html', 
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>', 
        label: 'POR' 
    },
    { 
        href: 'blogs.html', 
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>', 
        label: 'Blogs' 
    },
    { 
        href: 'lets_connect.html', 
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>', 
        label: 'Connect' 
    }
];

// =============================================================================
// SEARCH INDEX
// =============================================================================
/**
 * Global search index containing all searchable content across the site.
 * Each entry has:
 * - title: Display name in search results
 * - url: Page URL with optional anchor (e.g., 'achievements.html#cert-lean-six-sigma')
 * - category: Grouping for filtering (Page, Certification, Achievement, etc.)
 * - snippet: Short description shown below title
 * - keywords: Space-separated search terms for matching
 */
const searchIndex = [
    // --- Main Pages ---
    { title: 'Home', url: 'index.html', category: 'Page', snippet: 'Portfolio homepage featuring bio, skills, timeline, and featured projects', keywords: 'home portfolio bio nitish kumar introduction profile main' },
    { title: 'Experience', url: 'experience.html', category: 'Page', snippet: 'Professional work history including internships and full-time roles', keywords: 'experience work history jobs internships employment career' },
    { title: 'Education', url: 'education.html', category: 'Page', snippet: 'Academic background from school to PGDM at Great Lakes', keywords: 'education degrees college school university academic' },
    { title: 'Achievements', url: 'achievements.html', category: 'Page', snippet: 'Awards, certifications, and recognition in various competitions', keywords: 'achievements awards certificates certifications competitions recognition' },
    { title: 'Volunteering & POR', url: 'volunteering.html', category: 'Page', snippet: 'Leadership roles and positions of responsibility in clubs and organizations', keywords: 'volunteering leadership por positions responsibility clubs' },
    { title: 'Blogs & Insights', url: 'blogs.html', category: 'Page', snippet: 'Articles, event coverage, and insights on technology and career', keywords: 'blogs articles insights writing events workshops' },
    { title: 'Let\'s Connect', url: 'lets_connect.html', category: 'Page', snippet: 'Contact information, resume download, and video introduction', keywords: 'contact resume connect email phone reach message form cv download video' },

    // --- Experience Details ---
    { title: 'Business Management Trainee @ Incorp Advisory', url: 'experience.html', category: 'Experience', snippet: 'Tech Transformation, AI automation, KYC/eSign, OCR APIs & Copilot evaluation at Incorp Advisory', keywords: 'incorp advisory business management trainee tech transformation ai automation kyc copilot ocr' },
    { title: 'Data Scientist @ L&T Realty', url: 'experience.html', category: 'Experience', snippet: 'Voice bots and process automation using ML and data analytics at L&T Realty, Chennai', keywords: 'l&t realty data scientist voice bots process automation machine learning chennai' },
    { title: 'Intern @ Zigma Technologies', url: 'experience.html', category: 'Experience', snippet: 'Apache Superset, IPFS, and system administration on Ubuntu servers', keywords: 'zigma technologies intern apache superset ipfs system administration ubuntu decentralized' },
    { title: 'Intern @ FSS', url: 'experience.html', category: 'Experience', snippet: 'Banking data anomaly detection and customer segmentation at Financial Software Systems', keywords: 'fss financial software systems intern banking data anomaly detection customer segmentation' },
    { title: 'Intern @ NSIC', url: 'experience.html', category: 'Experience', snippet: 'Image processing and object detection using OpenCV at NSIC', keywords: 'nsic intern image processing opencv object detection computer vision' },

    // --- Education Details ---
    { title: 'PGDM at Great Lakes', url: 'education.html', category: 'Education', snippet: 'Post Graduate Diploma in Management (2025-27) at Great Lakes Institute, Chennai', keywords: 'great lakes institute management pgdm mba business administration chennai glim' },
    { title: 'B.Tech in AI & Data Science', url: 'education.html', category: 'Education', snippet: 'Bachelor of Technology (2020-24) at Easwari Engineering College with 8.22 CGPA', keywords: 'easwari engineering college b.tech artificial intelligence data science srm group btech' },
    { title: '12th Grade - Velammal', url: 'education.html', category: 'Education', snippet: 'Higher Secondary education at Velammal Matriculation School (2020)', keywords: 'velammal matriculation school 12th grade higher secondary' },
    { title: '10th Grade - Infant Jesus', url: 'education.html', category: 'Education', snippet: 'Secondary education at Infant Jesus Matriculation School (2018)', keywords: 'infant jesus matriculation school 10th grade secondary' },

    // --- Skills ---
    { title: 'Generative AI', url: 'index.html', category: 'Skill', snippet: 'Building LLM workflows, prompt engineering, and GenAI solutions', keywords: 'gen ai generative ai llm prompt artificial intelligence' },
    { title: 'Vibe Coding', url: 'index.html', category: 'Skill', snippet: 'AI-assisted rapid software development and prototyping', keywords: 'vibe coding ai coding assistant prototyping rapid development' },
    { title: 'Agentic AI', url: 'index.html', category: 'Skill', snippet: 'Designing autonomous AI agents and workflow orchestration', keywords: 'agentic ai ai agents workflow automation autonomous systems n8n' },
    { title: 'Data Analytics', url: 'index.html', category: 'Skill', snippet: 'Business analytics, data visualization, and statistical analysis', keywords: 'data analytics business analytics tableau visualization statistics jupyter knime' },
    { title: 'Product Management', url: 'index.html', category: 'Skill', snippet: 'Product lifecycle management, user research, and strategy', keywords: 'product management pm lifecycle strategy roadmap user research' },
    { title: 'Supply Chain Management', url: 'index.html', category: 'Skill', snippet: 'Operations, demand forecasting, and inventory management', keywords: 'supply chain management operations demand forecasting inventory logistics' },
    { title: 'Linux & System Admin', url: 'index.html', category: 'Skill', snippet: 'Ubuntu server administration and shell scripting', keywords: 'linux system admin ubuntu server shell bash' },

    // --- Projects ---
    { title: 'Naan Mudhalvan Project', url: 'index.html#projects', category: 'Project', snippet: 'Smart Vegetation Management using satellite imagery and ML for agricultural optimization', keywords: 'naan mudhalvan smart vegetation management satellite imagery machine learning agricultural optimization government tamil nadu' },
    { title: 'WAGA Voice Assistant', url: 'index.html#projects', category: 'Project', snippet: 'User experience enhancement through AI voice assistant and artistic web design', keywords: 'waga user experience voice assistant ai web design artistic ux' },

    // --- Awards (with anchor IDs) ---
    { title: 'Naan Mudhalvan Top 100', url: 'achievements.html#award-naan-mudhalvan', category: 'Achievement', snippet: 'Selected among top 100 teams in state-level Naan Mudhalvan competition', keywords: 'naan mudhalvan top 100 teams government tamil nadu competition award winner' },
    { title: 'IC ACM-23 Paper Presentation', url: 'achievements.html#award-ic-acm', category: 'Achievement', snippet: 'Research paper presented at International Conference ACM-23, funded by DST SERB', keywords: 'ic acm international conference paper publication dst serb research' },
    { title: 'Paper Presentation Winner', url: 'achievements.html#award-paper-presentation', category: 'Achievement', snippet: 'First place in Paper Presentation at Symposium Resurgam 2023', keywords: 'paper presentation winner resurgam symposium first place' },
    { title: 'Ideathon Winner', url: 'achievements.html#award-ideathon', category: 'Achievement', snippet: 'Winner of Ideathon event at Symposium Resurgam 2023', keywords: 'ideathon winner resurgam symposium innovation ideas' },

    // --- Certifications - Management & Business (with anchor IDs) ---
    { title: 'Produscope 2025', url: 'achievements.html#cert-produscope-2025', category: 'Certification', snippet: 'IIT Guwahati management certification program', keywords: 'produscope iit guwahati management business strategy 2025' },
    { title: 'Introduction to Management Consulting', url: 'achievements.html#cert-management-consulting', category: 'Certification', snippet: 'Management consulting certification from Emory University via Coursera', keywords: 'management consulting emory university coursera business strategy' },
    { title: 'Lean Six Sigma White Belt', url: 'achievements.html#cert-lean-six-sigma', category: 'Certification', snippet: 'Process improvement and quality management certification from Udemy', keywords: 'lean six sigma white belt udemy process improvement quality' },
    { title: 'Influencer Content Marketing', url: 'achievements.html#cert-influencer-marketing', category: 'Certification', snippet: 'Digital marketing and influencer strategies from Udemy', keywords: 'influencer content marketing udemy digital marketing social media' },
    { title: 'Business Analysis Overview', url: 'achievements.html#cert-business-analysis', category: 'Certification', snippet: 'Business analysis fundamentals from Percipio', keywords: 'business analysis percipio ba fundamentals requirements' },
    { title: 'Management Information System', url: 'achievements.html#cert-mis-nptel', category: 'Certification', snippet: 'MIS certification from NPTEL', keywords: 'management information system mis nptel information technology' },
    { title: 'Getting Influencer Marketing Right', url: 'achievements.html#cert-influencer-upgrad', category: 'Certification', snippet: 'Influencer marketing strategies from upGrad', keywords: 'influencer marketing upgrad digital marketing social media' },

    // --- Certifications - AI & Data Science (with anchor IDs) ---
    { title: 'Data Science Foundations', url: 'achievements.html#cert-data-science-ibm', category: 'Certification', snippet: 'IBM Data Science foundations certification', keywords: 'data science ibm foundations python analytics' },
    { title: 'KPMG AU Data Analytics', url: 'achievements.html#cert-kpmg-analytics', category: 'Certification', snippet: 'Virtual experience in data analytics from KPMG via Forage', keywords: 'kpmg data analytics forage virtual experience' },
    { title: 'Recognizing Hallucinations/Bias in AI', url: 'achievements.html#cert-ai-hallucinations', category: 'Certification', snippet: 'AI ethics and bias recognition from Percipio', keywords: 'ai hallucinations bias ethics percipio artificial intelligence' },
    { title: 'Machine Learning Foundations', url: 'achievements.html#cert-ml-foundations', category: 'Certification', snippet: 'ML fundamentals from University of Washington', keywords: 'machine learning foundations university washington uw ml algorithms' },
    { title: 'Data Science (Exposys)', url: 'achievements.html#cert-data-science-exposys', category: 'Certification', snippet: 'Data science training from Exposys Data Labs', keywords: 'data science exposys training python analytics' },
    { title: 'Introduction to Data Science', url: 'achievements.html#cert-intro-data-science', category: 'Certification', snippet: 'Data science fundamentals from Cognitive Class', keywords: 'introduction data science cognitive class ibm fundamentals' },

    // --- Certifications - Cloud & Cybersecurity (with anchor IDs) ---
    { title: 'CCSP Cloud Computing Concepts', url: 'achievements.html#cert-cloud-computing', category: 'Certification', snippet: 'Cloud computing concepts from Percipio CCSP 2022', keywords: 'ccsp cloud computing percipio concepts security' },
    { title: 'Blockchain and its Applications', url: 'achievements.html#cert-blockchain-nptel', category: 'Certification', snippet: 'Blockchain technology certification from NPTEL', keywords: 'blockchain nptel applications cryptocurrency distributed ledger' },

    // --- Certifications - Enterprise & Professional (with anchor IDs) ---
    { title: 'Data Analytics Job Simulation', url: 'achievements.html#cert-kpmg-simulation', category: 'Certification', snippet: 'KPMG job simulation via Forage', keywords: 'kpmg data analytics job simulation forage virtual experience' },
    { title: 'Data Analytics and Visualization', url: 'achievements.html#cert-accenture-analytics', category: 'Certification', snippet: 'Accenture virtual experience via Forage', keywords: 'accenture data analytics visualization forage virtual experience' },
    { title: 'Creativity & Problem Solving', url: 'achievements.html#cert-creativity-ict', category: 'Certification', snippet: 'Creative problem solving from ICT Academy', keywords: 'creativity problem solving ict academy soft skills' },
    { title: 'Step into RPA', url: 'achievements.html#cert-rpa-uipath', category: 'Certification', snippet: 'Robotic Process Automation from UiPath', keywords: 'rpa robotic process automation uipath automation bots' },
    { title: 'RAKSHIN Certification', url: 'achievements.html#cert-rakshin-nss', category: 'Certification', snippet: 'NSS RAKSHIN program certification', keywords: 'rakshin nss national service scheme volunteer' },

    // --- Certifications - Language (with anchor IDs) ---
    { title: 'German Language Exam', url: 'achievements.html#cert-german-language', category: 'Certification', snippet: 'German language certification from inlingua', keywords: 'german language inlingua exam foreign language' },

    // --- Competitions (with anchor IDs) ---
    { title: 'Accenture Innovation Challenge 2023', url: 'achievements.html#comp-accenture-2023', category: 'Competition', snippet: 'Participated in Accenture national innovation challenge via Unstop', keywords: 'accenture innovation challenge 2023 unstop competition national' },
    { title: 'Tata Imagination Challenge 2023', url: 'achievements.html#comp-tata-2023', category: 'Competition', snippet: 'Participated in Tata Group prestigious competition via Unstop', keywords: 'tata imagination challenge 2023 unstop competition tata group' },
    { title: 'EY Techathon 4.0', url: 'achievements.html#comp-ey-techathon', category: 'Competition', snippet: 'Participated in EY technology hackathon via Unstop', keywords: 'ey techathon 4.0 unstop competition hackathon technology' },

    // --- Leadership Roles ---
    { title: 'GDSC Coordinator', url: 'volunteering.html', category: 'Leadership', snippet: 'Google Developer Student Clubs coordinator organizing tech workshops', keywords: 'google developer student clubs gdsc coordinator volunteer hackathon event' },
    { title: 'ANDRIOS Club President', url: 'volunteering.html', category: 'Leadership', snippet: 'Led ANDRIOS Club organizing 10+ technical workshops and hackathons', keywords: 'andrios club president leadership easwari engineering college workshops' },
    { title: 'Department PRO', url: 'volunteering.html', category: 'Leadership', snippet: 'Public Relations Officer managing department communications and events', keywords: 'pro public relations officer department communications media' },
    { title: 'Founder - World is NFT', url: 'volunteering.html', category: 'Leadership', snippet: 'Founder of World is NFT, an NFT creation and sales organisation', keywords: 'world is nft founder nft creation sales entrepreneur' },
    { title: 'Founding Member - WiMAX Community', url: 'volunteering.html', category: 'Leadership', snippet: 'Head of Digital Media and founding member of the WiMAX Community', keywords: 'wimax community founding member digital media head' },
    { title: 'NSS Volunteer', url: 'volunteering.html', category: 'Leadership', snippet: 'National Service Scheme volunteer organizing community events', keywords: 'nss national service scheme volunteer community events energy club engineering college student' },

    // --- Blogs/Events ---
    { title: 'Google Cloud Study Jams', url: 'blogs.html', category: 'Blog', snippet: 'Achieved Tier II in Google Cloud Study Jams and received Google swag', keywords: 'google cloud study jams tier swag gdsc' },
    { title: 'Datronix 2k23 PRO', url: 'blogs.html', category: 'Blog', snippet: 'Served as PRO for Datronix 2k23 national symposium', keywords: 'datronix 2k23 pro national symposium outreach' },
    { title: 'Agile Network India Campus Connect', url: 'blogs.html', category: 'Blog', snippet: 'Event manager for Agile Network India campus series', keywords: 'agile network india campus connect agile event manager student community' },
    { title: 'Gaming Extravaganza', url: 'blogs.html', category: 'Blog', snippet: 'Spearheaded national-level virtual gaming event', keywords: 'gaming extravaganza gaming virtual event national level esports' },
    { title: 'Ethical Hacking Workshop', url: 'blogs.html', category: 'Blog', snippet: 'Organized national-level virtual workshop on ethical hacking and web development', keywords: 'ethical hacking workshop national level virtual web mobile development' },
    { title: 'Techie Conclave 2021', url: 'blogs.html', category: 'Blog', snippet: 'Organized technical summit connecting students with industry leaders', keywords: 'techie conclave 2021 technical summit industry leaders' }
];

// =============================================================================
// CATEGORY COLOR MAPPING
// =============================================================================
/**
 * Color assignments for search result category badges.
 * Each category has a distinct color for visual differentiation.
 * Colors are used with transparency (e.g., #3b82f620 for 12.5% opacity background)
 */
const categoryColors = {
    'Page': '#3b82f6',        // Royal blue - main navigation pages
    'Experience': '#22c55e',   // Green - work history
    'Education': '#a855f7',    // Purple - academic background
    'Skill': '#f97316',        // Orange - technical skills
    'Project': '#ec4899',      // Pink - portfolio projects
    'Achievement': '#eab308',  // Yellow - awards and recognition
    'Certification': '#2563eb', // Cyan - professional certifications
    'Competition': '#f43f5e',  // Rose - hackathons and challenges
    'Leadership': '#8b5cf6',   // Violet - POR and volunteering
    'Blog': '#64748b'          // Slate - articles and events
};

// Result icons: the menu icon of the page a result lives on, plus a few for things without one
const categoryPages = {
    'Experience': 'experience.html', 'Education': 'education.html', 'Achievement': 'achievements.html',
    'Leadership': 'volunteering.html', 'Blog': 'blogs.html'
};
const categoryIcons = {
    'Skill': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
    'Project': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/></svg>',
    'Certification': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/></svg>',
    'Competition': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h13l-3 4.5 3 4.5H5"/></svg>'
};
function resultIcon(item) {
    const page = categoryPages[item.category] || item.url;
    return categoryIcons[item.category] || navItems.find((nav) => nav.href === page)?.icon || '';
}

class NavigationComponent {
    constructor() {
        this.currentPath = window.location.pathname.split('/').pop() || 'index.html';
        this.debounceTimer = null;
        this.selectedIndex = -1;
        this.recentSearchesKey = 'portfolio_recent_searches';
        this.render();
        this.renderSearchButton();
        this.renderSearchModal();
    }

    getRecentSearches() {
        try {
            const data = localStorage.getItem(this.recentSearchesKey);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    saveRecentSearch(query) {
        if (!query || !query.trim()) return;
        try {
            let recents = this.getRecentSearches().filter(q => q.toLowerCase() !== query.toLowerCase().trim());
            recents.unshift(query.trim());
            if (recents.length > 5) recents = recents.slice(0, 5);
            localStorage.setItem(this.recentSearchesKey, JSON.stringify(recents));
        } catch (e) {}
    }

    removeRecentSearch(query) {
        try {
            let recents = this.getRecentSearches().filter(q => q.toLowerCase() !== query.toLowerCase().trim());
            localStorage.setItem(this.recentSearchesKey, JSON.stringify(recents));
            this.resetResults();
        } catch (e) {}
    }

    clearAllRecentSearches() {
        try {
            localStorage.removeItem(this.recentSearchesKey);
            this.resetResults();
        } catch (e) {}
    }

    // Escape user-typed text before it is placed into innerHTML (query terms are untrusted input)
    escapeHtml(text) {
        return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    isActive(href) {
        if (this.currentPath === '' && href === 'index.html') return true;
        if (this.currentPath === href) return true;
        if (href.includes('#')) {
            const [base, hash] = href.split('#');
            if (base === this.currentPath && window.location.hash === '#' + hash) return true;
        }
        return false;
    }

    render() {
        const navContainer = document.getElementById('navigation-container');
        if (!navContainer) return;

        const navHTML = `
            <div class="floating-dock-container reveal active">
                <nav class="floating-dock" role="navigation" aria-label="Main navigation">
                    ${navItems.map(item => `
                        <a href="${item.href}" 
                           class="dock-item ${this.isActive(item.href) ? 'active' : ''}" 
                           ${this.isActive(item.href) ? 'aria-current="page"' : ''}
                           aria-label="${item.label}">
                            <span class="dock-icon">${item.icon}</span>
                            <span class="dock-label">${item.label}</span>
                        </a>
                    `).join('')}
                </nav>
            </div>
        `;

        navContainer.innerHTML = navHTML;
    }

    renderSearchButton() {
        // Remove existing button if present
        const existingBtn = document.getElementById('floating-search-btn');
        if (existingBtn) existingBtn.remove();

        const btnHTML = `
            <button id="floating-search-btn" class="floating-search-btn js-search-trigger" aria-label="Search portfolio (Ctrl+K)">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.9-4.9"/></svg>
            </button>
        `;
        document.body.insertAdjacentHTML('beforeend', btnHTML);

        document.getElementById('floating-search-btn').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.toggleSearchModal();
        });
    }

    renderSearchModal() {
        if (document.getElementById('search-modal')) return;

        const modalHTML = `
            <div id="search-modal" class="search-modal-overlay" role="dialog" aria-modal="true" aria-label="Search portfolio">
                <div class="search-modal-content glass-panel">
                    <div class="search-header">
                        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                        <input type="text" id="search-input" placeholder="Search pages, skills, experience..." autocomplete="off" spellcheck="false">
                        <button id="close-search" class="search-close-btn" aria-label="Close">&times;</button>
                    </div>
                    <div id="search-results" class="search-results"></div>
                    <div class="search-footer">
                        <span class="search-shortcut"><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
                        <span class="search-shortcut"><kbd>Enter</kbd> Select</span>
                        <span class="search-shortcut"><kbd>Esc</kbd> Close</span>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Event Listeners
        document.getElementById('close-search').addEventListener('click', () => this.toggleSearchModal());
        document.getElementById('search-modal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('search-modal')) this.toggleSearchModal();
        });

        // Recent-search chips (delegated, so no inline handlers are needed)
        document.getElementById('search-results').addEventListener('click', (e) => {
            const recent = e.target.closest('[data-recent]');
            const remove = e.target.closest('[data-remove-recent]');
            if (e.target.closest('[data-clear-recents]')) this.clearAllRecentSearches();
            else if (remove) this.removeRecentSearch(remove.getAttribute('data-remove-recent'));
            else if (recent) this.selectRecent(recent.getAttribute('data-recent'));
        });

        // Search with debounce
        const input = document.getElementById('search-input');
        input.addEventListener('input', (e) => {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => this.performSearch(e.target.value), 260);
        });

        // Keyboard navigation
        input.addEventListener('keydown', (e) => this.handleKeyNavigation(e));

        // Escape and Tab must work wherever focus is inside the open dialog
        const dialog = document.getElementById('search-modal');
        document.addEventListener('keydown', (e) => {
            if (!dialog.classList.contains('active')) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                this.toggleSearchModal();
            } else if (e.key === 'Tab') {
                const items = [...dialog.querySelectorAll('input, button, a[href]')];
                const first = items[0];
                const last = items[items.length - 1];
                if (!dialog.contains(document.activeElement) || (e.shiftKey && document.activeElement === first)) {
                    e.preventDefault();
                    (e.shiftKey ? last : first).focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });

        this.resetResults();
    }

    toggleSearchModal() {
        const modal = document.getElementById('search-modal');
        if (!modal) return;

        if (!modal.classList.contains('active')) {
            // Close an open milestone popup first so search never opens behind it
            document.querySelector('#timeline-modal.active .modal-close')?.click();
            this.returnFocus = document.activeElement;
        }

        modal.classList.toggle('active');
        if (modal.classList.contains('active')) {
            const input = document.getElementById('search-input');
            setTimeout(() => input.focus(), 100);
            document.body.style.overflow = 'hidden';
            this.selectedIndex = -1;
            this.resetResults();
        } else {
            document.body.style.overflow = '';
            document.getElementById('search-input').value = '';
            this.resetResults();
            if (this.returnFocus && this.returnFocus.focus) this.returnFocus.focus();
        }
    }

    resetResults() {
        const container = document.getElementById('search-results');
        if (!container) return;

        const recents = this.getRecentSearches();
        let recentHTML = '';

        if (recents.length > 0) {
            recentHTML = `
                <div class="recent-searches-section" style="padding: 0.75rem 1rem 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.06);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <span style="font-size: 0.75rem; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">Recent Searches</span>
                        <button type="button" data-clear-recents style="background: none; border: none; color: #64748b; font-size: 0.75rem; cursor: pointer; padding: 0;">Clear all</button>
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
                        ${recents.map(query => `
                            <span class="recent-chip" style="display: inline-flex; align-items: center; gap: 0.35rem; background: rgba(59, 130, 246, 0.12); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 9999px; padding: 0.25rem 0.65rem; font-size: 0.8rem; color: #e2e8f0; cursor: pointer;">
                                <span data-recent="${this.escapeHtml(query)}">${this.escapeHtml(query)}</span>
                                <button type="button" data-remove-recent="${this.escapeHtml(query)}" aria-label="Remove recent search ${this.escapeHtml(query)}" style="background: none; border: none; color: #94a3b8; font-size: 0.9rem; cursor: pointer; padding: 0; line-height: 1;">&times;</button>
                            </span>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        container.innerHTML = `
            ${recentHTML}
            <div class="search-hint">
                <span>Try: "voice bots", "Python", "volunteering"</span>
            </div>
        `;
        this.selectedIndex = -1;
    }

    selectRecent(query) {
        const input = document.getElementById('search-input');
        if (input) {
            input.value = query;
            this.performSearch(query);
        }
    }

    performSearch(query) {
        const resultsContainer = document.getElementById('search-results');

        if (!query.trim()) {
            this.resetResults();
            return;
        }

        const lowerQuery = query.toLowerCase();
        const matches = searchIndex.filter(item =>
            item.title.toLowerCase().includes(lowerQuery) ||
            item.keywords.toLowerCase().includes(lowerQuery) ||
            item.snippet.toLowerCase().includes(lowerQuery) ||
            item.category.toLowerCase().includes(lowerQuery)
        );

        // Sort by relevance (title match first, then category, then keywords)
        matches.sort((a, b) => {
            const aTitle = a.title.toLowerCase().includes(lowerQuery) ? 0 : 1;
            const bTitle = b.title.toLowerCase().includes(lowerQuery) ? 0 : 1;
            if (aTitle !== bTitle) return aTitle - bTitle;
            return 0;
        });

        // Limit to 8 results
        const limitedMatches = matches.slice(0, 8);

        if (limitedMatches.length > 0) {
            const fragment = document.createDocumentFragment();
            limitedMatches.forEach((match, index) => {
                let categoryExtraStyle = '';
                if (match.category === 'Experience') {
                    categoryExtraStyle = 'border-left: 3px solid #3b82f6;';
                } else if (match.category === 'Achievement') {
                    categoryExtraStyle = 'border-left: 3px solid #fbbf24;';
                }

                const item = document.createElement('a');
                item.href = match.url;
                item.className = `search-result-item ${index === this.selectedIndex ? 'selected' : ''}`;
                item.setAttribute('data-index', index);
                item.id = 'sr-' + index;
                if (categoryExtraStyle) {
                    item.style.cssText = categoryExtraStyle;
                }
                item.onclick = (event) => handleSearchResultClick(event, match.url, match.title, match.category);
                item.innerHTML = `
                    <div class="result-icon" aria-hidden="true">${resultIcon(match)}</div>
                    <div class="result-info">
                        <div class="result-header">
                            <h4>${this.highlightMatch(match.title, query)}</h4>
                            <span class="result-category" style="background: ${categoryColors[match.category] || '#64748b'}20; color: ${categoryColors[match.category] || '#64748b'}; border: 1px solid ${categoryColors[match.category] || '#64748b'}40;">
                                ${match.category}
                            </span>
                        </div>
                        <p class="result-snippet">${this.highlightMatch(match.snippet, query)}</p>
                    </div>
                `;
                fragment.appendChild(item);
            });
            resultsContainer.textContent = '';
            resultsContainer.appendChild(fragment);
        } else {
            resultsContainer.innerHTML = `
                <div class="empty-state">
                    <p>No results found for "<strong>${this.escapeHtml(query)}</strong>"</p>
                    <span class="empty-hint">Try different keywords or check spelling</span>
                </div>
            `;
        }

        this.selectedIndex = -1;
    }

    highlightMatch(text, query) {
        if (!query.trim()) return text;
        const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    handleKeyNavigation(e) {
        const results = document.querySelectorAll('.search-result-item');
        if (results.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            this.selectedIndex = Math.min(this.selectedIndex + 1, results.length - 1);
            this.updateSelection(results);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
            this.updateSelection(results);
        } else if (e.key === 'Enter' && this.selectedIndex >= 0) {
            e.preventDefault();
            results[this.selectedIndex].click();
        }
    }

    updateSelection(results) {
        results.forEach((item, index) => {
            item.classList.toggle('selected', index === this.selectedIndex);
        });
        if (this.selectedIndex >= 0) {
            results[this.selectedIndex].scrollIntoView({ block: 'nearest' });
        }
    }
}

// Global Toast Notification helper
function showSearchToast(message) {
    let toast = document.getElementById('search-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'search-toast';
        toast.style.cssText = `
            position: fixed;
            top: 2rem;
            left: 50%;
            transform: translateX(-50%) translateY(-20px);
            background: rgba(15, 23, 42, 0.92);
            color: #ffffff;
            border: 1px solid rgba(59, 130, 246, 0.35);
            padding: 0.65rem 1.25rem;
            border-radius: 9999px;
            font-size: 0.88rem;
            font-weight: 500;
            z-index: 10000;
            backdrop-filter: blur(12px);
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        `;
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(-20px)';
    }, 1800);
}

// Global function to handle search result clicks with smooth scroll
function handleSearchResultClick(event, url, title, category) {
    // Let Ctrl/Cmd/Shift-click open the result in a new tab or window
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();

    // Save query to recent searches
    const input = document.getElementById('search-input');
    if (input && input.value && window.navInstance) {
        window.navInstance.saveRecentSearch(input.value);
    }

    // Close the modal and reset state
    const modal = document.getElementById('search-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (input) input.value = '';

    const toastMessage = `Jumped to ${category ? category + ' → ' : ''}${title || 'Destination'}`;

    // Parse the URL for hash anchor
    const [basePath, hash] = url.split('#');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // If same page with anchor, smooth scroll
    if (hash && (basePath === currentPage || basePath === '')) {
        const element = document.getElementById(hash);
        if (element) {
            showSearchToast(toastMessage);
            setTimeout(() => {
                element.scrollIntoView({ behavior: 'smooth', block: element.offsetHeight > window.innerHeight * 0.7 ? 'start' : 'center' });
                element.style.transition = 'box-shadow 0.3s ease';
                element.style.boxShadow = '0 0 20px rgba(59, 130, 246, 0.4)';
                setTimeout(() => {
                    element.style.boxShadow = '';
                }, 2000);
            }, 100);
            return;
        }
    }

    // Store toast message for next page
    try {
        sessionStorage.setItem('search_jump_toast', toastMessage);
    } catch (e) {}

    // Navigate to different page
    window.location.href = url;
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.navInstance = new NavigationComponent();

    // Check for pending search jump toast
    try {
        const pendingToast = sessionStorage.getItem('search_jump_toast');
        if (pendingToast) {
            sessionStorage.removeItem('search_jump_toast');
            setTimeout(() => showSearchToast(pendingToast), 300);
        }
    } catch (e) {}

    window.addEventListener('hashchange', () => {
        window.navInstance = new NavigationComponent();
    });

    // Global keyboard shortcut for search (Ctrl/Cmd + K)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            // Reuse the component's toggle so focus, scroll lock and the input/results reset stay consistent
            if (window.navInstance) window.navInstance.toggleSearchModal();
        }
    });

    // Handle hash on page load (for deep links from search)
    const hash = window.location.hash.slice(1);
    if (hash) {
        setTimeout(() => {
            const element = document.getElementById(hash);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: element.offsetHeight > window.innerHeight * 0.7 ? 'start' : 'center' });
                element.style.transition = 'box-shadow 0.3s ease';
                element.style.boxShadow = '0 0 20px rgba(59, 130, 246, 0.4)';
                setTimeout(() => {
                    element.style.boxShadow = '';
                }, 2000);
            }
        }, 300);
    }
});
