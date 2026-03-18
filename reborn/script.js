document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.querySelector('.sidebar');
    const navItems = document.querySelectorAll('.sidebar .nav-item');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    const viewTitle = document.getElementById('view-title');
    const gauges = document.querySelectorAll('.gauge');
    const searchModal = document.getElementById('search-modal');
    const priceRange = document.getElementById('price-range');
    const rangeValue = document.getElementById('range-value');
    const provinceFilter = document.getElementById('province-filter');

    // Toggle Sidebar Dropdowns
    window.toggleDropdown = function (id) {
        const dropdown = document.getElementById(id);
        const isOpen = dropdown.classList.contains('open');

        // Close others
        document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));

        if (!isOpen) {
            dropdown.classList.add('open');
        }
    };

    // Global Search Modal Logic (V6 Hybrid)
    window.openSearch = function () {
        searchModal.classList.add('active');
        document.getElementById('global-search-input').focus();
    };

    window.closeSearch = function () {
        searchModal.classList.remove('active');
    };

    // Close modal on ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchModal.classList.contains('active')) closeSearch();
    });

    // Pricing Slider Update (V6 Hybrid)
    if (priceRange) {
        priceRange.addEventListener('input', (e) => {
            const formattedValue = new Intl.NumberFormat().format(e.target.value);
            rangeValue.innerText = `${formattedValue}+`;
        });
    }

    // Province Selection Logic (V6 Hybrid)
    if (provinceFilter) {
        provinceFilter.addEventListener('change', (e) => {
            const province = e.target.value;
            console.log(`Switching to province context: ${province}`);
            // Update table mock data contextually
            populateMockData(province);
        });
    }

    // Role Switching Logic (V7 Simulation)
    window.switchRole = function (role) {
        const isAdmin = role === 'admin';

        // Toggle Buttons
        document.getElementById('btn-admin').classList.toggle('active', isAdmin);
        document.getElementById('btn-student').classList.toggle('active', !isAdmin);

        // Toggle Sidebar Items
        document.querySelectorAll('.admin-nav').forEach(el => {
            if (el.classList.contains('nav-section')) {
                el.style.display = isAdmin ? 'block' : 'none';
            } else {
                el.style.display = isAdmin ? 'flex' : 'none';
            }
        });
        document.querySelectorAll('.student-nav').forEach(el => {
            if (el.classList.contains('nav-section')) {
                el.style.display = isAdmin ? 'none' : 'block';
            } else {
                el.style.display = isAdmin ? 'none' : 'flex';
            }
        });

        // Initial View for each role
        if (isAdmin) {
            switchView('dashboard');
        } else {
            switchView('student-dashboard');
        }
    };

    window.startTestSimulation = function () {
        switchView('student-exam-mode');
    };

    // Section View Switching (V4 Enhanced)
    function switchView(viewName) {
        // Toggle view containers
        document.querySelectorAll('.content-view').forEach(view => {
            view.classList.remove('active');
        });
        const targetView = document.getElementById(`${viewName}-view`);
        if (targetView) targetView.classList.add('active');

        // Update View Title
        const viewDisplayNames = {
            'dashboard': 'Dashboard',
            'qbank-categories': 'Categories Manager',
            'qbank-subjects': 'Subjects Registry',
            'qbank-chapters': 'Chapters Manager',
            'qbank-topics': 'Topics Manager',
            'qbank-add-mcqs': 'MCQ Creator',
            'qbank-manage-mcqs': 'MCQ Bank',
            'qbank-study-material': 'Study Material',
            'qbank-lectures': 'Lecture Bank',
            'qbank-bulk-import': 'Bulk Importer',
            'test-sessions': 'Test Sessions',
            'tests': 'Examination laboratory',
            'subscriptions': 'Subscription Plans',
            'manage-subscriptions': 'Live Subscriptions',
            'students': 'Students Registry',
            'test-results': 'Performance Analytics',
            'profile': 'Account Settings',
            'notifications': 'System Notifications',
            'branding': 'Branding Studio',
            // Student Views (V7)
            'student-dashboard': 'Study Center',
            'student-vault': 'The Medix Vault',
            'student-quiz-builder': 'Medix Quiz Engine',
            'student-test-sessions': 'My Test Sessions',
            'student-stats': 'Performance Analytics',
            'student-exam-mode': 'Examination Lab'
        };

        if (viewDisplayNames[viewName]) {
            viewTitle.innerText = viewDisplayNames[viewName];
        }

        // Handle Active states in Sidebar
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-view') === viewName) {
                item.classList.add('active');
            }
        });

        // Re-animate gauges if entering dashboard
        if (viewName === 'dashboard') {
            animateGauges();
        }
    }

    // Custom Event Listener for Quick Actions
    document.addEventListener('switchView', (e) => {
        switchView(e.detail);
    });

    // Add Click Listeners to Sidebar
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const view = item.getAttribute('data-view');
            if (view !== 'logout') {
                switchView(view);
            } else {
                alert('Logging out...');
            }
        });
    });

    // Add Click Listeners to Mobile Nav
    mobileNavItems.forEach(item => {
        item.addEventListener('click', () => {
            const view = item.getAttribute('data-view');
            switchView(view);
        });
    });

    // Animate Gauges on Load (V3 Enhanced)
    function animateGauges() {
        gauges.forEach(gauge => {
            const isPercentage = gauge.innerText.includes('%');
            const finalValue = parseFloat(gauge.innerText.replace('%', ''));
            let currentValue = 0;
            const duration = 2000; // 2s

            const start = performance.now();

            function update(timestamp) {
                const elapsed = timestamp - start;
                const progress = Math.min(elapsed / duration, 1);

                // Ease Out Expo
                const easeOut = 1 - Math.pow(2, -10 * progress);
                currentValue = finalValue * easeOut;

                const displayValue = Math.floor(currentValue);
                gauge.style.setProperty('--p', isPercentage ? displayValue : (displayValue / 15 * 100)); // Map streak to 15 max for gauge color
                gauge.innerHTML = `<span>${displayValue}${isPercentage ? '%' : ''}</span>`;

                if (progress < 1) {
                    requestAnimationFrame(update);
                }
            }

            requestAnimationFrame(update);
        });
    }

    // Mock Data Population (V6 Hybrid Contextual)
    function populateMockData(province = 'punjab') {
        const data = {
            categories: [
                { name: "MDCAT Biology", type: "MCQs", subjects: "Biology, Botany" },
                { name: "Full Syllabus", type: "MCQs", subjects: "All" }
            ],
            subjects: [
                { id: "S1", name: "PTB Biology" },
                { id: "S2", name: "FTB Chemistry" }
            ],
            chapters: [
                { id: "C1", name: "Cell Structure", sub: "Biology" },
                { id: "C2", name: "Bioenergetics", sub: "Biology" }
            ],
            topics: [
                { id: "T1", name: "Mitochondria", ch: "Cell", sub: "Biology" },
                { id: "T2", name: "Glycolysis", ch: "Bioenergetics", sub: "Biology" }
            ],
            mcqs: [
                { q: "Mitochondria is known as...", s: "Biology", c: "Cell", t: "Organelles" },
                { q: "Enzymes are made of...", s: "Biology", c: "Enzymes", t: "Structure" }
            ],
            sessions: [
                { id: "SS1", name: "MDCAT Demo Tests" },
                { id: "SS2", name: "Final Countdown FLPs" }
            ],
            students: [
                { name: "Faiza", email: "faizatas@gmail.com", city: "Karachi", status: "Active" },
                { name: "Abdul Rehman", email: "sqy@gmail.com", city: "Lodhran", status: "Pending" }
            ],
            subs: [
                { user: "Faiza", plan: "MDCAT 60 Days", expiry: "2026-02-25", status: "Active" }
            ],
            results: [
                { user: "Abdul", test: "Bio Chapter 1", score: "92%", date: "2025-12-25" }
            ]
        };

        const fillTable = (id, items, mapFn) => {
            const el = document.querySelector(`#${id} tbody`);
            if (el) el.innerHTML = items.map(mapFn).join('');
        };

        fillTable('categories-table', data.categories, i => `<tr><td><strong>${i.name}</strong></td><td>${i.type}</td><td>${i.subjects}</td><td><button class="round-btn"><i class="fas fa-edit"></i></button></td></tr>`);
        fillTable('subjects-table', data.subjects, i => `<tr><td>${i.id}</td><td><strong>${i.name}</strong></td><td><button class="round-btn"><i class="fas fa-edit"></i></button></td></tr>`);
        fillTable('chapters-table', data.chapters, i => `<tr><td>${i.id}</td><td><strong>${i.name}</strong></td><td>${i.sub}</td><td><button class="round-btn"><i class="fas fa-edit"></i></button></td></tr>`);
        fillTable('topics-table', data.topics, i => `<tr><td>${i.id}</td><td><strong>${i.name}</strong></td><td>${i.ch}</td><td>${i.sub}</td><td><button class="round-btn"><i class="fas fa-edit"></i></button></td></tr>`);
        fillTable('manage-mcqs-table', data.mcqs, i => `<tr><td><strong>${i.q}</strong></td><td class="badge-col"><span class="badge badge-success">${i.s}</span></td><td>${i.c}</td><td>${i.t}</td><td><button class="round-btn"><i class="fas fa-edit"></i></button></td></tr>`);
        fillTable('sessions-table', data.sessions, i => `<tr><td>${i.id}</td><td><strong>${i.name}</strong></td><td><button class="round-btn"><i class="fas fa-edit"></i></button></td></tr>`);
        fillTable('students-table', data.students, i => `<tr><td><strong>${i.name}</strong></td><td>${i.email}</td><td>${i.city}</td><td><span class="badge ${i.status === 'Active' ? 'badge-success' : 'badge-warning'}">${i.status}</span></td><td><button class="round-btn"><i class="fas fa-eye"></i></button></td></tr>`);
        fillTable('manage-subs-table', data.subs, i => `<tr><td><strong>${i.user}</strong></td><td>${i.plan}</td><td>${i.expiry}</td><td><span class="badge badge-success">${i.status}</span></td></tr>`);
        fillTable('results-table', data.results, i => `<tr><td><strong>${i.user}</strong></td><td>${i.test}</td><td>${i.score}</td><td>${i.date}</td></tr>`);

        const notifList = document.getElementById('full-notification-list');
        if (notifList) {
            notifList.innerHTML = `
                <div class="announcement"><span class="date">Dec 26</span><p>New MCQ Batch uploaded for Chemistry.</p></div>
                <div class="announcement"><span class="date">Dec 25</span><p>Site maintenance scheduled for 2 AM.</p></div>
            `;
        }
    }

    // Initialize
    animateGauges();
    populateMockData();

    // =========================================
    // BRANDING STUDIO (V8)
    // =========================================
    const brandPrimary = document.getElementById('brand-primary');
    const brandPrimaryHex = document.getElementById('brand-primary-hex');
    const brandSecondary = document.getElementById('brand-secondary');
    const brandSecondaryHex = document.getElementById('brand-secondary-hex');
    const brandAccent = document.getElementById('brand-accent');
    const brandAccentHex = document.getElementById('brand-accent-hex');
    const brandFont = document.getElementById('brand-font');
    const fontPreview = document.getElementById('font-preview');
    const brandBannerUrl = document.getElementById('brand-banner-url');
    const bannerPreview = document.getElementById('banner-preview');
    const brandPortalName = document.getElementById('brand-portal-name');

    // Sync color picker with hex input
    if (brandPrimary) {
        brandPrimary.addEventListener('input', (e) => { brandPrimaryHex.value = e.target.value; });
        brandPrimaryHex.addEventListener('input', (e) => { brandPrimary.value = e.target.value; });
    }
    if (brandSecondary) {
        brandSecondary.addEventListener('input', (e) => { brandSecondaryHex.value = e.target.value; });
        brandSecondaryHex.addEventListener('input', (e) => { brandSecondary.value = e.target.value; });
    }
    if (brandAccent) {
        brandAccent.addEventListener('input', (e) => { brandAccentHex.value = e.target.value; });
        brandAccentHex.addEventListener('input', (e) => { brandAccent.value = e.target.value; });
    }

    // Font Preview
    if (brandFont) {
        brandFont.addEventListener('change', (e) => {
            fontPreview.style.fontFamily = e.target.value;
        });
    }

    // Banner Preview
    if (brandBannerUrl) {
        brandBannerUrl.addEventListener('input', (e) => {
            const url = e.target.value;
            if (url) {
                bannerPreview.innerHTML = '';
                bannerPreview.style.backgroundImage = `url('${url}')`;
            } else {
                bannerPreview.innerHTML = '<span>No banner set. Enter URL above.</span>';
                bannerPreview.style.backgroundImage = '';
            }
        });
    }

    // Apply Branding
    window.applyBranding = function () {
        const root = document.documentElement;
        root.style.setProperty('--primary', brandPrimary.value);
        root.style.setProperty('--secondary', brandSecondary.value);
        root.style.setProperty('--accent', brandAccent.value);
        root.style.setProperty('--font-main', brandFont.value);

        // Update title
        const title = document.querySelector('.sidebar .logo span');
        if (title && brandPortalName) title.textContent = brandPortalName.value;

        // Update banner on dashboard
        const dashboardBanner = document.querySelector('.welcome-banner');
        if (dashboardBanner && brandBannerUrl.value) {
            dashboardBanner.style.backgroundImage = `url('${brandBannerUrl.value}')`;
            dashboardBanner.style.backgroundSize = 'cover';
        }

        // Save to localStorage
        const brandingSettings = {
            primary: brandPrimary.value,
            secondary: brandSecondary.value,
            accent: brandAccent.value,
            font: brandFont.value,
            bannerUrl: brandBannerUrl.value,
            portalName: brandPortalName.value
        };
        localStorage.setItem('medixBranding', JSON.stringify(brandingSettings));

        alert('Branding applied successfully!');
    };

    // Reset Branding
    window.resetBranding = function () {
        localStorage.removeItem('medixBranding');
        location.reload();
    };

    // Load saved branding on page load
    function loadSavedBranding() {
        const saved = localStorage.getItem('medixBranding');
        if (saved) {
            const s = JSON.parse(saved);
            const root = document.documentElement;
            root.style.setProperty('--primary', s.primary);
            root.style.setProperty('--secondary', s.secondary);
            root.style.setProperty('--accent', s.accent);
            root.style.setProperty('--font-main', s.font);

            if (brandPrimary) brandPrimary.value = s.primary;
            if (brandPrimaryHex) brandPrimaryHex.value = s.primary;
            if (brandSecondary) brandSecondary.value = s.secondary;
            if (brandSecondaryHex) brandSecondaryHex.value = s.secondary;
            if (brandAccent) brandAccent.value = s.accent;
            if (brandAccentHex) brandAccentHex.value = s.accent;
            if (brandFont) brandFont.value = s.font;
            if (fontPreview) fontPreview.style.fontFamily = s.font;
            if (brandBannerUrl) brandBannerUrl.value = s.bannerUrl || '';
            if (bannerPreview && s.bannerUrl) bannerPreview.style.backgroundImage = `url('${s.bannerUrl}')`;
            if (brandPortalName) brandPortalName.value = s.portalName || 'Medix Portal';

            const title = document.querySelector('.sidebar .logo span');
            if (title && s.portalName) title.textContent = s.portalName;

            const dashboardBanner = document.querySelector('.welcome-banner');
            if (dashboardBanner && s.bannerUrl) {
                dashboardBanner.style.backgroundImage = `url('${s.bannerUrl}')`;
                dashboardBanner.style.backgroundSize = 'cover';
            }
        }
    }
    loadSavedBranding();
});
