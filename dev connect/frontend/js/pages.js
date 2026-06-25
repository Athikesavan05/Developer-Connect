/* ==========================================================================
   DevConnect Page Renderers
   Defines rendering logic and API integrations for all SPA pages.
   ========================================================================== */

import { API } from './api.js';
import { state, showToast, toggleModal, initRealTimeStream, updateNavLinks } from './app.js';
import { createPostCard, createProjectCard, createJobCard, createResumeHtml } from './components.js';

// Get target container
const appContainer = () => document.getElementById('app');

// Helper to escape HTML safely
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// --- MODULE 1 & 2: PUBLIC PAGES ---

// Home Page
export function renderHome() {
    appContainer().innerHTML = `
        <div class="hero-section">
            <h1 class="hero-title">Where Developers Connect, Share & Code</h1>
            <p class="hero-subtitle">DevConnect is the ultimate social sandbox for software engineers. Showcase your projects, compile code challenges, read feeds, and chat in real-time.</p>
            <div class="hero-actions">
                ${state.token ? 
                    `<a href="#/dashboard" class="btn btn-primary">Go to Dashboard</a>` : 
                    `<a href="#/register" class="btn btn-primary">Get Started</a>
                     <a href="#/login" class="btn btn-secondary">Sign In</a>`
                }
            </div>
        </div>
        
        <div class="features-grid">
            <div class="card feature-card">
                <div class="feature-icon"><i class="fa-solid fa-laptop-code"></i></div>
                <h3>Project Showcase</h3>
                <p style="color:var(--text-secondary); font-size:0.9rem;">Upload screenshots, list your tech stack, link your repository source, and highlight your builds directly to recruiters.</p>
            </div>
            
            <div class="card feature-card">
                <div class="feature-icon"><i class="fa-solid fa-trophy"></i></div>
                <h3>Coding Contests</h3>
                <p style="color:var(--text-secondary); font-size:0.9rem;">Solve algorithmic challenges directly inside our live sandbox. Gain ranking points and top the global leaderboards.</p>
            </div>
            
            <div class="card feature-card">
                <div class="feature-icon"><i class="fa-solid fa-comment-dots"></i></div>
                <h3>Real-Time Chat</h3>
                <p style="color:var(--text-secondary); font-size:0.9rem;">Interact with active friends and coordinate coding projects instantly, backed by Server-Sent Events (SSE) notification streams.</p>
            </div>
        </div>
    `;
}

// About Page
export function renderAbout() {
    appContainer().innerHTML = `
        <div class="card" style="max-width: 700px; margin: 40px auto; display:flex; flex-direction:column; gap:16px;">
            <h2 style="font-size:1.8rem; font-weight:700;"><i class="fa-solid fa-circle-info"></i> About DevConnect</h2>
            <p>DevConnect is built to showcase a comprehensive full-stack architecture demonstrating frontend interfaces, backend database routing, session JWT security, and real-time streams.</p>
            
            <h4 style="font-weight:600; margin-top:8px;">Architecture Stack Details:</h4>
            <ul style="padding-left: 20px; display:flex; flex-direction:column; gap:8px; font-size:0.95rem;">
                <li><strong>Backend Engine:</strong> Python Flask serving REST routes and Server-Sent Events (SSE) channels.</li>
                <li><strong>Relational DB:</strong> SQLite relational storage managing multiple table references.</li>
                <li><strong>Frontend Framework:</strong> Single Page Application (SPA) using HTML5, dynamic ES modules, and customized CSS glassmorphic variables.</li>
                <li><strong>Third-Party Integrations:</strong> Proxy cache integrations querying GitHub API statistics.</li>
            </ul>
            <a href="#/" class="btn btn-primary" style="align-self: flex-start; margin-top:12px;">Back to Home</a>
        </div>
    `;
}

// Login & Register Page
export function renderAuth(mode) {
    const isLogin = mode === 'login';
    
    appContainer().innerHTML = `
        <div class="card auth-container">
            <div class="auth-header">
                <h2>${isLogin ? 'Welcome Back' : 'Join DevConnect'}</h2>
                <p style="color:var(--text-secondary); font-size:0.9rem; margin-top:4px;">
                    ${isLogin ? 'Sign in to access your developer portal' : 'Create your coding profile today'}
                </p>
            </div>
            
            <form id="auth-form">
                ${!isLogin ? `
                <div class="form-group">
                    <label for="reg-name">Display Name</label>
                    <input type="text" id="reg-name" placeholder="John Doe" required>
                </div>
                <div class="form-group">
                    <label for="reg-username">Username</label>
                    <input type="text" id="reg-username" placeholder="johndoe" required>
                </div>
                ` : ''}
                
                <div class="form-group">
                    <label for="auth-email">${isLogin ? 'Username or Email' : 'Email Address'}</label>
                    <input type="text" id="auth-email" placeholder="${isLogin ? 'username or email' : 'john@example.com'}" required>
                </div>
                
                <div class="form-group">
                    <label for="auth-password">Password</label>
                    <input type="password" id="auth-password" placeholder="••••••••" required>
                </div>
                
                ${isLogin ? `
                <div style="text-align:right; margin: -10px 0 16px;">
                    <a href="javascript:void(0)" id="forgot-password-link" style="font-size:0.8rem; color:var(--primary-light);">Forgot Password?</a>
                </div>
                ` : ''}
                
                <button type="submit" class="btn btn-primary" style="width:100%; margin-top:8px;">
                    ${isLogin ? 'Login Portal' : 'Register Account'}
                </button>
            </form>
            
            <div class="auth-footer">
                ${isLogin ? 
                    `Don't have an account? <a href="#/register">Register Now</a>` : 
                    `Already registered? <a href="#/login">Login Now</a>`
                }
            </div>
        </div>
    `;

    // Auth Form Submit
    document.getElementById('auth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        
        try {
            let res;
            if (isLogin) {
                const username_or_email = document.getElementById('auth-email').value;
                const password = document.getElementById('auth-password').value;
                res = await API.post('/api/auth/login', { username_or_email, password });
            } else {
                const name = document.getElementById('reg-name').value;
                const username = document.getElementById('reg-username').value.trim().toLowerCase();
                const email = document.getElementById('auth-email').value;
                const password = document.getElementById('auth-password').value;
                res = await API.post('/api/auth/register', { name, username, email, password });
            }
            
            // Save state
            localStorage.setItem('token', res.token);
            localStorage.setItem('user', JSON.stringify(res.user));
            state.token = res.token;
            state.user = res.user;
            
            showToast(`Welcome back, ${res.user.name}!`, 'success');
            
            // Refresh Header nav menu
            updateNavLinks();
            
            // Connect to Real-Time SSE
            initRealTimeStream();
            
            // Redirect
            window.location.hash = '#/dashboard';
        } catch (err) {
            showToast(err.message, 'error');
            submitBtn.disabled = false;
        }
    });

    // Forgot Password Trigger
    if (isLogin) {
        document.getElementById('forgot-password-link').addEventListener('click', () => {
            const emailInput = prompt("Enter your registered email address to reset password:");
            if (emailInput) {
                API.post('/api/auth/forgot-password', { email: emailInput })
                    .then(res => showToast(res.message, 'success'))
                    .catch(err => showToast(err.message, 'error'));
            }
        });
    }
}

// --- MODULE 3: DASHBOARD ---
export async function renderDashboard() {
    // Render Shell structure
    appContainer().innerHTML = `
        <div class="dashboard-grid">
            
            <!-- Left Panel: User Profile Summary -->
            <div class="sidebar-profile">
                <div class="card dashboard-user-card" id="dash-user-panel">
                    <div class="spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>
                </div>
                
                <div class="card github-stats-card" id="dash-github-panel">
                    <h4 style="font-weight:700;"><i class="fa-brands fa-github"></i> GitHub Statistics</h4>
                    <p style="font-size:0.85rem; color:var(--text-secondary);">Link your GitHub username in settings to fetch statistics.</p>
                </div>
            </div>

            <!-- Middle Panel: Project Showcase List -->
            <div style="display:flex; flex-direction:column; gap:20px;">
                <div class="card" style="display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <h3 style="font-weight:700;">Showcase Projects</h3>
                        <p style="color:var(--text-secondary); font-size:0.85rem;">Display your latest builds and earn +50 points for each upload.</p>
                    </div>
                    <button class="btn btn-primary" id="open-project-modal-btn">
                        <i class="fa-solid fa-plus"></i> Showcase Build
                    </button>
                </div>
                
                <div class="projects-grid" id="dash-projects-list">
                    <div class="spinner" style="margin:20px auto;"><i class="fa-solid fa-spinner fa-spin"></i></div>
                </div>
            </div>

            <!-- Right Panel: Leaderboard & Recommendations -->
            <div style="display:flex; flex-direction:column; gap:24px;">
                <div class="card">
                    <h4 style="font-weight:700; margin-bottom:12px;"><i class="fa-solid fa-ranking-star" style="color:var(--warning)"></i> Global Top Ranked</h4>
                    <div id="dash-leaderboard" style="display:flex; flex-direction:column; gap:10px;">
                        <!-- Top 3 leaderboard list -->
                    </div>
                </div>
                
                <div class="card">
                    <h4 style="font-weight:700; margin-bottom:12px;"><i class="fa-solid fa-user-plus" style="color:var(--primary-light)"></i> Suggested Developers</h4>
                    <div id="dash-recommendations" style="display:flex; flex-direction:column; gap:12px;">
                        <!-- List of recommended users -->
                    </div>
                </div>
            </div>
            
        </div>
    `;

    // Fetch and populate page content
    const loadDashData = async () => {
        try {
            // 1. Fetch current profile
            const me = await API.get('/api/users/me');
            state.user = me;
            localStorage.setItem('user', JSON.stringify(me));
            
            // Render User Sidecard
            const userPanel = document.getElementById('dash-user-panel');
            const skillsChips = me.skills ? me.skills.split(',').map(s => `<span class="chip">${s.trim()}</span>`).join('') : '<span style="font-size:0.8rem; color:var(--text-muted);">No skills added</span>';
            
            userPanel.innerHTML = `
                <img src="${me.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" class="dashboard-avatar" alt="Avatar">
                <div>
                    <h3 style="font-weight:700; font-size:1.15rem;">${escapeHTML(me.name)}</h3>
                    <p style="font-size:0.8rem; color:var(--text-secondary);">@${me.username}</p>
                </div>
                <p style="font-size:0.85rem; color:var(--text-secondary); line-height:1.4;">${escapeHTML(me.bio || 'Add a bio in settings')}</p>
                
                <div class="tech-chips" style="justify-content:center;">${skillsChips}</div>
                
                <button class="btn btn-secondary btn-sm" id="view-resume-btn" style="width:100%; margin-top:8px;">
                    <i class="fa-solid fa-file-invoice"></i> Generate Resume
                </button>
            `;

            // Wire Resume Generator Trigger
            document.getElementById('view-resume-btn').addEventListener('click', async () => {
                const paper = document.getElementById('resume-paper-content');
                paper.innerHTML = '<div class="spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>';
                toggleModal('resume-modal', true);
                
                try {
                    const allProjs = await API.get('/api/projects');
                    const myProjs = allProjs.filter(p => p.user_id === me.id);
                    paper.innerHTML = createResumeHtml(me, myProjs);
                } catch (err) {
                    paper.innerHTML = '<p style="color:var(--danger)">Failed to compile resume database profile.</p>';
                }
            });

            // 2. Query GitHub Stats if Username exists
            if (me.github_username) {
                const gitPanel = document.getElementById('dash-github-panel');
                gitPanel.innerHTML = '<div class="spinner" style="margin:10px auto;"><i class="fa-solid fa-spinner fa-spin"></i></div>';
                try {
                    const git = await API.get(`/api/github/repos/${me.github_username}`);
                    gitPanel.innerHTML = `
                        <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
                            <img src="${git.avatar_url}" style="width:34px; height:34px; border-radius:50%; border:1px solid var(--border-color);">
                            <div>
                                <h4 style="font-weight:700;">${git.username}</h4>
                                <a href="https://github.com/${git.username}" target="_blank" style="font-size:0.75rem; color:var(--primary-light);">View GitHub Profile</a>
                            </div>
                        </div>
                        <div class="github-stats-card">
                            <div class="github-stat-line"><span>Followers</span> <span>${git.followers}</span></div>
                            <div class="github-stat-line"><span>Public Repos</span> <span>${git.public_repos}</span></div>
                            <div class="github-stat-line"><span>Repository Stars</span> <span>${git.stars}</span></div>
                        </div>
                    `;
                } catch (err) {
                    gitPanel.innerHTML = '<p style="color:var(--danger)">Error fetching stats</p>';
                }
            }

            // 3. Fetch all projects
            const projs = await API.get('/api/projects');
            const projsContainer = document.getElementById('dash-projects-list');
            if (projs.length === 0) {
                projsContainer.innerHTML = '<div class="card" style="grid-column: 1/-1; text-align:center; padding:40px; color:var(--text-secondary);">No projects uploaded yet. Be the first to showcase!</div>';
            } else {
                projsContainer.innerHTML = '';
                projs.forEach(p => {
                    const card = createProjectCard(p, handleProjectDelete);
                    projsContainer.appendChild(card);
                });
            }

            // 4. Load Top Leaders
            const leaders = await API.get('/api/contests/leaderboard');
            const leadContainer = document.getElementById('dash-leaderboard');
            leadContainer.innerHTML = '';
            leaders.slice(0, 3).forEach((u, i) => {
                let badgeClass = ['gold', 'silver', 'bronze'][i] || '';
                leadContainer.innerHTML += `
                    <div style="display:flex; align-items:center; justify-content:space-between;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <span class="rank-badge ${badgeClass}">${i+1}</span>
                            <img src="${u.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" style="width:28px; height:28px; border-radius:50%;">
                            <a href="#/profile/${u.username}" style="font-weight:600; font-size:0.85rem;">${escapeHTML(u.name)}</a>
                        </div>
                        <span style="font-size:0.85rem; font-weight:700; color:var(--accent);">${u.points} pts</span>
                    </div>
                `;
            });

            // 5. Load recommendations
            const recs = await API.get('/api/users/recommendations');
            const recsContainer = document.getElementById('dash-recommendations');
            if (recs.length === 0) {
                recsContainer.innerHTML = '<p style="font-size:0.8rem; color:var(--text-muted);">No recommendations available</p>';
            } else {
                recsContainer.innerHTML = recs.slice(0, 3).map(u => `
                    <div style="display:flex; align-items:center; justify-content:space-between; font-size:0.85rem;">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <img src="${u.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" style="width:28px; height:28px; border-radius:50%;">
                            <div>
                                <a href="#/profile/${u.username}" style="font-weight:600;">${escapeHTML(u.name)}</a>
                                <div style="font-size:0.7rem; color:var(--text-muted); max-width:140px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHTML(u.bio || 'Developer')}</div>
                            </div>
                        </div>
                        <button class="btn btn-secondary btn-sm follow-quick-btn" data-id="${u.id}"><i class="fa-solid fa-user-plus"></i></button>
                    </div>
                `).join('');

                // Wire follow quick listeners
                recsContainer.querySelectorAll('.follow-quick-btn').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        btn.disabled = true;
                        try {
                            const uid = btn.dataset.id;
                            await API.post(`/api/follows/${uid}`);
                            showToast('User followed successfully', 'success');
                            loadDashData(); // refresh dashboard
                        } catch (err) {
                            showToast(err.message, 'error');
                            btn.disabled = false;
                        }
                    });
                });
            }

        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Helper: Project Delete Handler
    const handleProjectDelete = async (id) => {
        try {
            await API.delete(`/api/projects/${id}`);
            showToast('Project deleted successfully', 'success');
            loadDashData();
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Initial Dashboard data load trigger
    await loadDashData();

    // Setup Modal buttons
    document.getElementById('open-project-modal-btn').addEventListener('click', () => {
        toggleModal('project-modal', true);
    });

    // Handle AI Project Description Generator Trigger
    document.getElementById('ai-gen-btn').addEventListener('click', async () => {
        const title = document.getElementById('proj-title').value.trim();
        const tech = document.getElementById('proj-tech').value.trim();
        if (!title || !tech) {
            showToast('Please specify a title and tech stack first', 'warning');
            return;
        }

        const aiBtn = document.getElementById('ai-gen-btn');
        aiBtn.disabled = true;
        aiBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles fa-spin"></i> Writing...';

        try {
            const res = await API.post('/api/projects/generate-description', { title, tech_stack: tech });
            document.getElementById('proj-desc').value = res.description;
            showToast('AI Description populated!', 'success');
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            aiBtn.disabled = false;
            aiBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> AI Generator';
        }
    });

    // Form submission
    document.getElementById('create-project-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('proj-title').value;
        const description = document.getElementById('proj-desc').value;
        const tech_stack = document.getElementById('proj-tech').value;
        const github_link = document.getElementById('proj-github').value;
        const live_demo = document.getElementById('proj-demo').value;
        const image_url = document.getElementById('proj-image').value;

        const submit = e.target.querySelector('button[type="submit"]');
        submit.disabled = true;

        try {
            await API.post('/api/projects', { title, description, tech_stack, github_link, live_demo, image_url });
            showToast('Project uploaded successfully. +50 points awarded!', 'success');
            toggleModal('project-modal', false);
            e.target.reset();
            loadDashData(); // reload
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            submit.disabled = false;
        }
    });
}

// --- MODULE 4 & 5: SOCIAL FEED & LIKES ---
export async function renderFeed() {
    appContainer().innerHTML = `
        <div style="max-width: 680px; margin: 0 auto; display:flex; flex-direction:column; gap:24px;">
            
            <!-- Creator Card Trigger -->
            <div class="card" style="display:flex; flex-direction:column; gap:16px;">
                <h3 style="font-weight:700;"><i class="fa-solid fa-hashtag"></i> Developer Feed</h3>
                <div class="create-post-trigger" id="open-post-modal-btn">
                    <img src="${state.user?.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" alt="Avatar">
                    <div class="trigger-box">Share code achievements or post a snippet...</div>
                </div>
            </div>

            <!-- Feed list target -->
            <div class="feed-content" id="feed-list">
                <div class="spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>
            </div>
            
        </div>
    `;

    // Load Posts function
    const loadPosts = async () => {
        const feedList = document.getElementById('feed-list');
        try {
            const posts = await API.get('/api/posts');
            if (posts.length === 0) {
                feedList.innerHTML = '<div class="card" style="text-align:center; padding:40px; color:var(--text-secondary);">No posts in feed yet. Start the conversation!</div>';
                return;
            }
            
            feedList.innerHTML = '';
            posts.forEach(post => {
                const card = createPostCard(post, handleLikeToggle, commentCallbackService);
                feedList.appendChild(card);
            });
        } catch (err) {
            feedList.innerHTML = '<p style="color:var(--danger)">Failed to load social feed posts.</p>';
        }
    };

    // Callbacks to pass to components
    const handleLikeToggle = async (postId, cardNode) => {
        try {
            const res = await API.post(`/api/posts/${postId}/like`);
            const likeBtn = cardNode.querySelector('.like-btn');
            const count = likeBtn.querySelector('.likes-count');
            
            count.textContent = res.likes_count;
            if (res.is_liked) {
                likeBtn.classList.add('liked');
                likeBtn.querySelector('i').className = 'fa-solid fa-heart';
            } else {
                likeBtn.classList.remove('liked');
                likeBtn.querySelector('i').className = 'fa-regular fa-heart';
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const commentCallbackService = {
        fetchComments: async (postId) => {
            return await API.get(`/api/posts/${postId}/comments`);
        },
        addComment: async (postId, text) => {
            return await API.post(`/api/posts/${postId}/comment`, { comment: text });
        }
    };

    // Load feed
    await loadPosts();

    // Trigger buttons
    document.getElementById('open-post-modal-btn').addEventListener('click', () => {
        toggleModal('post-modal', true);
    });

    // Accordion for code attachments toggle
    const accBtn = document.getElementById('toggle-code-fields');
    const accFields = document.getElementById('code-fields');
    accBtn.addEventListener('click', () => {
        accFields.classList.toggle('hidden');
    });

    // Handle Form Submit
    document.getElementById('create-post-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const content = document.getElementById('post-content').value;
        const image_url = document.getElementById('post-image').value;
        
        let code_snippet = null;
        let code_language = null;
        if (!accFields.classList.contains('hidden')) {
            code_snippet = document.getElementById('post-code').value;
            code_language = document.getElementById('post-code-lang').value;
        }

        const submit = e.target.querySelector('button[type="submit"]');
        submit.disabled = true;

        try {
            await API.post('/api/posts', { content, image_url, code_snippet, code_language });
            showToast('Post shared to feed!', 'success');
            toggleModal('post-modal', false);
            e.target.reset();
            accFields.classList.add('hidden'); // collapse fields
            loadPosts(); // reload feed
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            submit.disabled = false;
        }
    });
}

// --- MODULE 6 & 8: DEVELOPER PROFILE & GITHUB API ---
export async function renderProfile(username) {
    appContainer().innerHTML = `
        <div style="display:flex; flex-direction:column; gap:24px;">
            
            <!-- Hero Header Card -->
            <div class="card profile-header-card" id="profile-hero-card">
                <div class="spinner" style="margin:20px auto;"><i class="fa-solid fa-spinner fa-spin"></i></div>
            </div>

            <!-- Profile columns -->
            <div class="profile-layout-grid">
                
                <!-- Left Details Box -->
                <div class="sidebar-profile">
                    <div class="card" style="display:flex; flex-direction:column; gap:16px;">
                        <h4 style="font-weight:700;"><i class="fa-solid fa-graduation-cap"></i> Education</h4>
                        <div id="profile-school" style="font-size:0.9rem; color:var(--text-secondary);">No university details provided</div>
                    </div>
                    
                    <div class="card" style="display:flex; flex-direction:column; gap:16px;">
                        <h4 style="font-weight:700;"><i class="fa-solid fa-envelope"></i> Contact Links</h4>
                        <div class="profile-social-links" id="profile-socials">
                            <!-- Linked social tags -->
                        </div>
                    </div>
                </div>

                <!-- Right Tabs Area -->
                <div class="profile-tabs-wrapper">
                    <div class="tab-nav">
                        <button class="tab-btn active" data-tab="tab-projects"><i class="fa-solid fa-laptop-code"></i> Projects</button>
                        <button class="tab-btn" data-tab="tab-posts"><i class="fa-solid fa-hashtag"></i> Posts</button>
                        <button class="tab-btn" data-tab="tab-github"><i class="fa-brands fa-github"></i> GitHub Repos</button>
                    </div>
                    
                    <div class="tab-content" id="tab-projects">
                        <div class="projects-grid" id="profile-projects-list">
                            <!-- User's projects -->
                        </div>
                    </div>
                    
                    <div class="tab-content hidden" id="tab-posts">
                        <div class="feed-content" id="profile-posts-list">
                            <!-- User's posts -->
                        </div>
                    </div>
                    
                    <div class="tab-content hidden" id="tab-github">
                        <div id="profile-github-list">
                            <p style="color:var(--text-secondary); text-align:center; padding:30px;">Enter a GitHub username in Settings to view repositories here.</p>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    `;

    // Fetch and Populate profile data
    const loadProfileData = async () => {
        try {
            const data = await API.get(`/api/users/profile/${username}`);
            const p = data.profile;

            // Render Profile Hero Card
            const hero = document.getElementById('profile-hero-card');
            
            // Build follow controls
            let followBtnHtml = '';
            if (p.id !== state.user?.id) {
                if (data.is_following) {
                    followBtnHtml = `<button class="btn btn-secondary btn-sm" id="follow-toggle-btn"><i class="fa-solid fa-user-check"></i> Following</button>`;
                } else {
                    followBtnHtml = `<button class="btn btn-primary btn-sm" id="follow-toggle-btn"><i class="fa-solid fa-user-plus"></i> Follow</button>`;
                }
            } else {
                followBtnHtml = `<a href="#/settings" class="btn btn-secondary btn-sm"><i class="fa-solid fa-user-gear"></i> Edit Profile</a>`;
            }

            const skillsList = p.skills ? p.skills.split(',').map(s => `<span class="chip">${s.trim()}</span>`).join('') : '<span style="color:var(--text-muted); font-size:0.8rem;">No skills specified</span>';

            hero.innerHTML = `
                <div class="profile-info-block">
                    <img src="${p.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" class="profile-hero-pic" alt="Avatar">
                    <div class="profile-main-meta">
                        <h2 class="profile-name">${escapeHTML(p.name)}</h2>
                        <p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:4px;">@${p.username}</p>
                        <p style="font-size:0.9rem; line-height:1.4; max-width:400px; margin-top:2px;">${escapeHTML(p.bio || 'Full stack developer')}</p>
                        <div class="tech-chips" style="margin-top:8px;">${skillsList}</div>
                    </div>
                </div>
                
                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:16px;">
                    ${followBtnHtml}
                    <div class="profile-stats-card">
                        <div class="stat-item"><div class="stat-val">${data.followers_count}</div><div class="stat-lbl">Followers</div></div>
                        <div class="stat-item"><div class="stat-val">${data.following_count}</div><div class="stat-lbl">Following</div></div>
                        <div class="stat-item"><div class="stat-val">${data.projects_count}</div><div class="stat-lbl">Projects</div></div>
                    </div>
                </div>
            `;

            // Bind follow action listener
            const followBtn = document.getElementById('follow-toggle-btn');
            if (followBtn && p.id !== state.user?.id) {
                followBtn.addEventListener('click', async () => {
                    followBtn.disabled = true;
                    try {
                        if (data.is_following) {
                            await API.delete(`/api/follows/${p.id}`);
                            showToast(`Unfollowed @${p.username}`, 'info');
                        } else {
                            await API.post(`/api/follows/${p.id}`);
                            showToast(`Following @${p.username}!`, 'success');
                        }
                        // Reload statistics
                        loadProfileData();
                    } catch (err) {
                        showToast(err.message, 'error');
                        followBtn.disabled = false;
                    }
                });
            }

            // Render School details
            document.getElementById('profile-school').innerHTML = `
                <div style="font-weight:600; color:var(--text-primary);"><i class="fa-solid fa-graduation-cap"></i> College</div>
                <div style="margin-top:2px;">${escapeHTML(p.college || 'Not specified')}</div>
            `;

            // Render Social links
            const socContainer = document.getElementById('profile-socials');
            let socHtml = `<a><i class="fa-solid fa-envelope"></i> ${p.email}</a>`;
            if (p.github_username) {
                socHtml += `<a href="https://github.com/${p.github_username}" target="_blank"><i class="fa-brands fa-github"></i> github.com/${p.github_username}</a>`;
            }
            if (p.linkedin_url) {
                socHtml += `<a href="${p.linkedin_url}" target="_blank"><i class="fa-brands fa-linkedin"></i> LinkedIn</a>`;
            }
            socContainer.innerHTML = socHtml;

            // Render Project lists
            const projList = document.getElementById('profile-projects-list');
            if (data.projects.length === 0) {
                projList.innerHTML = '<p style="color:var(--text-secondary); text-align:center; padding:30px; grid-column:1/-1;">No showcase projects published yet.</p>';
            } else {
                projList.innerHTML = '';
                data.projects.forEach(proj => {
                    const card = createProjectCard(proj);
                    projList.appendChild(card);
                });
            }

            // Render Post lists
            const postList = document.getElementById('profile-posts-list');
            if (data.posts.length === 0) {
                postList.innerHTML = '<p style="color:var(--text-secondary); text-align:center; padding:30px;">No feed posts shared yet.</p>';
            } else {
                postList.innerHTML = '';
                data.posts.forEach(post => {
                    // Populate post elements manually or using components
                    const card = createPostCard({
                        ...post,
                        username: p.username,
                        name: p.name,
                        profile_pic: p.profile_pic,
                        likes_count: 0,
                        comments_count: 0,
                        is_liked: false
                    }, handleLikeToggleProfile, commentCallbackProfile);
                    postList.appendChild(card);
                });
            }

            // Fetch GitHub Repos if linked
            const gitContainer = document.getElementById('profile-github-list');
            if (p.github_username) {
                gitContainer.innerHTML = '<div class="spinner" style="margin:20px auto;"><i class="fa-solid fa-spinner fa-spin"></i></div>';
                try {
                    const git = await API.get(`/api/github/repos/${p.github_username}`);
                    
                    let reposHtml = git.repos.map(r => `
                        <div class="github-repo-card">
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                                <a href="${r.html_url}" target="_blank" style="font-weight:700; font-size:1.05rem; color:var(--primary-light);">
                                    <i class="fa-solid fa-book-bookmark" style="font-size:0.9rem;"></i> ${escapeHTML(r.name)}
                                </a>
                                <div style="display:flex; gap:10px; font-size:0.8rem; color:var(--text-secondary);">
                                    <span><i class="fa-regular fa-star"></i> ${r.stars}</span>
                                    <span><i class="fa-solid fa-code-fork"></i> ${r.forks}</span>
                                </div>
                            </div>
                            <p style="font-size:0.85rem; color:var(--text-secondary); margin-top:6px; line-height:1.4;">${escapeHTML(r.description || 'No repository description available')}</p>
                            ${r.language ? `<span class="chip" style="margin-top:8px; font-size:0.7rem; background-color:rgba(16, 185, 129, 0.08); color:var(--success);">${r.language}</span>` : ''}
                        </div>
                    `).join('');
                    
                    gitContainer.innerHTML = `
                        <div class="card" style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:20px; text-align:center; padding:16px;">
                            <div><div style="font-weight:700; font-size:1.2rem;">${git.public_repos}</div><div style="font-size:0.75rem; color:var(--text-muted);">Repositories</div></div>
                            <div><div style="font-weight:700; font-size:1.2rem;">${git.followers}</div><div style="font-size:0.75rem; color:var(--text-muted);">Followers</div></div>
                            <div><div style="font-weight:700; font-size:1.2rem;">${git.stars}</div><div style="font-size:0.75rem; color:var(--text-muted);">GitHub Stars</div></div>
                        </div>
                        ${reposHtml}
                    `;
                } catch (e) {
                    gitContainer.innerHTML = '<p style="color:var(--danger); text-align:center;">Failed to load GitHub statistics.</p>';
                }
            }

        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Profile Feed callbacks
    const handleLikeToggleProfile = async (postId, cardNode) => {
        try {
            const res = await API.post(`/api/posts/${postId}/like`);
            const count = cardNode.querySelector('.likes-count');
            count.textContent = res.likes_count;
        } catch (err) {
            showToast(err.message, 'error');
        }
    };
    
    const commentCallbackProfile = {
        fetchComments: async (postId) => {
            return await API.get(`/api/posts/${postId}/comments`);
        },
        addComment: async (postId, text) => {
            return await API.post(`/api/posts/${postId}/comment`, { comment: text });
        }
    };

    // Load profile
    await loadProfileData();

    // Tab Nav listener hooks
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
            
            btn.classList.add('active');
            const tabId = btn.dataset.tab;
            document.getElementById(tabId).classList.remove('hidden');
        });
    });
}

// --- MODULE 7: REAL-TIME CHAT & BOT AUTO-REPLY ---
export async function renderChat(activeUserId = null) {
    appContainer().innerHTML = `
        <div class="chat-container-layout">
            
            <!-- Left Conversions List -->
            <div class="chat-inbox-pane">
                <div class="chat-inbox-header">Conversations</div>
                <div class="inbox-list" id="chat-users-list">
                    <div class="spinner" style="margin:20px auto;"><i class="fa-solid fa-spinner fa-spin"></i></div>
                </div>
            </div>

            <!-- Right Active Messages pane -->
            <div class="chat-active-pane">
                <div id="chat-window-content" style="display:flex; flex-direction:column; height:100%; justify-content:center; text-align:center; padding:40px; color:var(--text-secondary);">
                    <i class="fa-regular fa-comments" style="font-size:3rem; margin-bottom:14px; color:var(--text-muted)"></i>
                    <h3>Select a developer to start chatting</h3>
                    <p style="font-size:0.9rem;">Chat messages appear instantly without refreshing.</p>
                </div>
            </div>
            
        </div>
    `;

    // Load active contacts
    const loadInboxContacts = async () => {
        try {
            // Fetch users list (reusing recommendations + mock bot)
            const recs = await API.get('/api/users/recommendations');
            
            // Fetch bot details
            const contacts = [...recs];
            
            // Add bot as a contact
            contacts.unshift({
                id: 9999,
                username: 'dev_bot',
                name: 'DevConnect Bot 🤖',
                profile_pic: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
                bio: 'Friendly bot helper'
            });

            const contactsList = document.getElementById('chat-users-list');
            contactsList.innerHTML = '';
            
            contacts.forEach(u => {
                const isOnline = state.onlineUsers.includes(u.id) || u.id === 9999;
                contactsList.innerHTML += `
                    <div class="inbox-user-card ${activeUserId && activeUserId == u.id ? 'active' : ''}" data-id="${u.id}">
                        <div class="avatar-wrapper">
                            <img src="${u.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" alt="Avatar">
                            ${isOnline ? '<div class="online-dot"></div>' : ''}
                        </div>
                        <div style="flex:1; overflow:hidden;">
                            <div style="font-weight:600; font-size:0.9rem;">${escapeHTML(u.name)}</div>
                            <div style="font-size:0.75rem; color:var(--text-secondary); text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">
                                ${escapeHTML(u.bio || 'Click to send message')}
                            </div>
                        </div>
                    </div>
                `;
            });

            // Bind click handlers to contact cards
            contactsList.querySelectorAll('.inbox-user-card').forEach(card => {
                card.addEventListener('click', () => {
                    const uid = card.dataset.id;
                    const selected = contacts.find(c => c.id == uid);
                    openActiveChatPanel(selected);
                });
            });

            // Auto-select if activeUserId passed in route
            if (activeUserId) {
                const activeUserObj = contacts.find(c => c.id == activeUserId);
                if (activeUserObj) openActiveChatPanel(activeUserObj);
            }

        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Load active messaging panels
    const openActiveChatPanel = async (recipient) => {
        // Highlight active contact
        document.querySelectorAll('.inbox-user-card').forEach(c => c.classList.remove('active'));
        const card = document.querySelector(`.inbox-user-card[data-id="${recipient.id}"]`);
        if (card) card.classList.add('active');

        const activePane = document.querySelector('.chat-active-pane');
        activePane.innerHTML = `
            <div class="chat-active-header">
                <input type="hidden" id="chat-companion-id" value="${recipient.id}">
                <img src="${recipient.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" alt="Avatar">
                <div>
                    <div style="font-weight:700;">${escapeHTML(recipient.name)}</div>
                    <div style="font-size:0.75rem; color:var(--text-secondary);">
                        ${recipient.id === 9999 || state.onlineUsers.includes(recipient.id) ? 
                            '<span style="color:var(--success); font-weight:600;">● Online</span>' : 
                            '<span style="color:var(--text-muted);">Offline</span>'
                        }
                    </div>
                </div>
            </div>
            
            <div class="chat-log" id="chat-messages-log">
                <div class="spinner" style="margin:20px auto;"><i class="fa-solid fa-spinner fa-spin"></i></div>
            </div>
            
            <!-- Typing Indicator (Hidden by default) -->
            <div id="chat-typing" class="hidden" style="padding:0 24px 8px;">
                <div class="typing-indicator">
                    <span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>
                </div>
            </div>
            
            <div class="chat-input-bar">
                <!-- Emoji Panel Toggle -->
                <div class="emoji-picker-container">
                    <button class="btn-icon btn-sm" id="emoji-btn" title="Add Emoji"><i class="fa-regular fa-face-smile"></i></button>
                    <div class="emoji-panel hidden" id="emoji-list">
                        <button class="emoji-btn" type="button">👍</button>
                        <button class="emoji-btn" type="button">🔥</button>
                        <button class="emoji-btn" type="button">🎉</button>
                        <button class="emoji-btn" type="button">🚀</button>
                        <button class="emoji-btn" type="button">💻</button>
                    </div>
                </div>
                
                <form id="chat-send-form">
                    <input type="text" id="chat-message-input" placeholder="Type a message..." required autocomplete="off">
                    <button type="submit" class="btn btn-primary"><i class="fa-solid fa-paper-plane"></i> Send</button>
                </form>
            </div>
        `;

        const log = document.getElementById('chat-messages-log');

        // Scroll to bottom
        const scrollToBottom = () => {
            log.scrollTop = log.scrollHeight;
        };

        // Render message lists
        const renderMessages = (messages) => {
            log.innerHTML = '';
            if (messages.length === 0) {
                log.innerHTML = `<div style="text-align:center; padding:40px 0; color:var(--text-secondary); font-size:0.9rem;">
                    No messages yet. Send a greeting to start chatting!
                </div>`;
                return;
            }
            
            messages.forEach(m => {
                const isSent = m.sender_id === state.user.id;
                log.innerHTML += `
                    <div class="chat-bubble-row ${isSent ? 'sent' : 'received'}">
                        <div class="chat-bubble">
                            <div>${escapeHTML(m.message)}</div>
                            <div style="font-size:0.6rem; color:rgba(255,255,255,0.6); margin-top:4px; text-align:right;">
                                ${new Date(m.created_at + 'Z').toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                        </div>
                    </div>
                `;
            });
            scrollToBottom();
        };

        // Fetch logs
        try {
            const history = await API.get(`/api/chat/history/${recipient.id}`);
            renderMessages(history);
        } catch (err) {
            log.innerHTML = '<p style="color:var(--danger); text-align:center;">Failed to load chat history.</p>';
        }

        // Emoji Click Trigger
        const emojiBtn = document.getElementById('emoji-btn');
        const emojiList = document.getElementById('emoji-list');
        emojiBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            emojiList.classList.toggle('hidden');
        });
        
        document.addEventListener('click', () => emojiList.classList.add('hidden'));

        emojiList.querySelectorAll('.emoji-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const input = document.getElementById('chat-message-input');
                input.value += btn.textContent;
                input.focus();
            });
        });

        // Submit form
        document.getElementById('chat-send-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const input = document.getElementById('chat-message-input');
            const message = input.value.trim();
            if (!message) return;

            input.value = '';
            
            // Add typing indicator temporarily if bot recipient
            if (recipient.id === 9999) {
                setTimeout(() => {
                    const typing = document.getElementById('chat-typing');
                    if (typing) typing.classList.remove('hidden');
                }, 400);
            }

            try {
                const msgPayload = await API.post('/api/chat/send', { receiver_id: recipient.id, message });
                
                // Append message row immediately
                const bubbleRow = document.createElement('div');
                bubbleRow.className = 'chat-bubble-row sent';
                bubbleRow.innerHTML = `
                    <div class="chat-bubble">
                        <div>${escapeHTML(msgPayload.message)}</div>
                        <div style="font-size:0.6rem; color:rgba(255,255,255,0.6); margin-top:4px; text-align:right;">
                            ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                    </div>
                `;
                
                // Remove placeholder if present
                if (log.innerHTML.includes('No messages yet')) log.innerHTML = '';
                log.appendChild(bubbleRow);
                scrollToBottom();
            } catch (err) {
                showToast(err.message, 'error');
            }
        });
    };

    // Load default inbox contacts
    await loadInboxContacts();

    // SSE Real-time chat listener update
    const onNewMessageReceived = async (e) => {
        const msg = e.detail;
        const activeComp = document.getElementById('chat-companion-id');
        
        // If current chat is open and is from sender
        if (activeComp && activeComp.value == msg.sender_id) {
            // Hide typing indicator
            const typing = document.getElementById('chat-typing');
            if (typing) typing.classList.add('hidden');

            const log = document.getElementById('chat-messages-log');
            const bubbleRow = document.createElement('div');
            bubbleRow.className = 'chat-bubble-row received';
            bubbleRow.innerHTML = `
                <div class="chat-bubble">
                    <div>${escapeHTML(msg.message)}</div>
                    <div style="font-size:0.6rem; color:var(--text-muted); margin-top:4px; text-align:right;">
                        ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                </div>
            `;
            if (log.innerHTML.includes('No messages yet')) log.innerHTML = '';
            log.appendChild(bubbleRow);
            log.scrollTop = log.scrollHeight;
        }
    };

    window.addEventListener('newChatMessage', onNewMessageReceived);
    
    // Clean up event listener when navigating away
    const cleanUpListener = () => {
        window.removeEventListener('newChatMessage', onNewMessageReceived);
        window.removeEventListener('onlineStatusChanged', onOnlineStatusChanged);
        window.removeEventListener('hashchange', cleanUpListener);
    };
    
    // Watch online updates dynamically
    const onOnlineStatusChanged = () => {
        loadInboxContacts();
    };
    
    window.addEventListener('onlineStatusChanged', onOnlineStatusChanged);
    window.addEventListener('hashchange', cleanUpListener);
}

// --- MODULE 9: CODING CONTESTS ---
export async function renderContests() {
    appContainer().innerHTML = `
        <div class="contest-split">
            
            <!-- Left Pane: Contests List & Sandbox -->
            <div style="display:flex; flex-direction:column; gap:24px;">
                <div class="card" style="display:flex; flex-direction:column; gap:16px;">
                    <h3 style="font-weight:700;"><i class="fa-solid fa-trophy" style="color:var(--warning)"></i> Coding Contests Arena</h3>
                    <p style="font-size:0.9rem; color:var(--text-secondary);">Participate in live algorithmic challenges. Submit solution algorithms and earn points immediately.</p>
                </div>
                
                <div id="active-challenge-sandbox">
                    <div class="card" style="text-align:center; padding:40px; color:var(--text-secondary);">
                        <i class="fa-solid fa-keyboard" style="font-size:3rem; margin-bottom:12px; color:var(--text-muted)"></i>
                        <h3>Select a contest challenge from the sidebar to launch the IDE Sandbox</h3>
                    </div>
                </div>
            </div>

            <!-- Right Pane: Contests Selector & Rankings Leaderboard -->
            <div style="display:flex; flex-direction:column; gap:24px;">
                
                <!-- Challenges selector -->
                <div class="card">
                    <h4 style="font-weight:700; margin-bottom:12px;"><i class="fa-solid fa-list-check"></i> Active Contests</h4>
                    <div id="contests-selector-list" style="display:flex; flex-direction:column; gap:8px;">
                        <div class="spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>
                    </div>
                </div>
                
                <!-- Detailed Leaderboard Rankings -->
                <div class="card">
                    <h4 style="font-weight:700; margin-bottom:12px;"><i class="fa-solid fa-medal" style="color:var(--warning)"></i> Global Rankings</h4>
                    <table class="leaderboard-table">
                        <thead>
                            <tr>
                                <th>Developer</th>
                                <th style="text-align:right;">Points</th>
                            </tr>
                        </thead>
                        <tbody id="contests-leaderboard-body">
                            <!-- Ranked Developers rows -->
                        </tbody>
                    </table>
                </div>
                
            </div>
            
        </div>
    `;

    // Fetch and render data lists
    const loadContestData = async () => {
        try {
            // 1. Fetch Contests
            const contests = await API.get('/api/contests');
            const selectorList = document.getElementById('contests-selector-list');
            selectorList.innerHTML = '';
            
            contests.forEach(c => {
                const sub = c.user_submission;
                const isSolved = sub && sub.status === 'PASSED';
                
                selectorList.innerHTML += `
                    <button class="btn btn-secondary select-contest-btn" data-id="${c.id}" style="width:100%; display:flex; justify-content:space-between; align-items:center; text-align:left;">
                        <div>
                            <div style="font-weight:600; font-size:0.9rem;">${escapeHTML(c.title)}</div>
                            <span style="font-size:0.7rem; color:var(--text-secondary);">${c.points} Points</span>
                        </div>
                        ${isSolved ? 
                            '<span class="chip" style="background-color:rgba(16, 185, 129, 0.1); color:var(--success);">Solved</span>' : 
                            '<span class="chip" style="background-color:rgba(245, 158, 11, 0.1); color:var(--warning);">Unsolved</span>'
                        }
                    </button>
                `;
            });

            // Bind selectors triggers
            selectorList.querySelectorAll('.select-contest-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const cid = btn.dataset.id;
                    const match = contests.find(item => item.id == cid);
                    if (match) launchSandboxPlayground(match);
                });
            });

            // 2. Fetch Leaderboard rows
            const leaderboard = await API.get('/api/contests/leaderboard');
            const tbody = document.getElementById('contests-leaderboard-body');
            tbody.innerHTML = '';
            
            leaderboard.forEach((u, i) => {
                tbody.innerHTML += `
                    <tr>
                        <td style="display:flex; align-items:center; gap:10px;">
                            <span class="rank-badge ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}">${i+1}</span>
                            <img src="${u.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" style="width:26px; height:26px; border-radius:50%;">
                            <a href="#/profile/${u.username}" style="font-weight:600; font-size:0.85rem;">${escapeHTML(u.name)}</a>
                        </td>
                        <td style="text-align:right; font-weight:700; color:var(--accent);">${u.points}</td>
                    </tr>
                `;
            });

        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Open active compile playground
    const launchSandboxPlayground = (contest) => {
        const sandbox = document.getElementById('active-challenge-sandbox');
        const isSolved = contest.user_submission?.status === 'PASSED';
        
        sandbox.innerHTML = `
            <div class="card contest-sandbox">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h3 style="font-weight:700; color:var(--primary-light);">${escapeHTML(contest.title)}</h3>
                    <span class="chip" style="font-size:0.8rem; padding: 4px 10px;">+${contest.points} Points</span>
                </div>
                
                <p style="font-size:0.95rem; line-height:1.5;">${escapeHTML(contest.description)}</p>
                
                <div class="code-editor-area">
                    <div class="code-editor-header">Python Sandbox Playground</div>
                    <textarea class="code-editor-textarea" id="sandbox-editor" rows="10">${escapeHTML(contest.user_submission?.submitted_code || contest.challenge_code)}</textarea>
                </div>
                
                <div id="sandbox-status" style="font-size:0.9rem; font-weight:600; border-radius:var(--border-radius-sm); padding:10px 14px; display:none;"></div>
                
                <div style="display:flex; gap:12px; justify-content:flex-end;">
                    <button class="btn btn-secondary" id="sandbox-run-btn"><i class="fa-solid fa-play"></i> Run Tests</button>
                    <button class="btn btn-primary" id="sandbox-submit-btn" ${isSolved ? 'disabled style="opacity:0.5"' : ''}>
                        <i class="fa-solid fa-circle-check"></i> ${isSolved ? 'Solved' : 'Submit Solution'}
                    </button>
                </div>
            </div>
        `;

        const runBtn = document.getElementById('sandbox-run-btn');
        const submitBtn = document.getElementById('sandbox-submit-btn');
        const editor = document.getElementById('sandbox-editor');
        const statusBox = document.getElementById('sandbox-status');

        // Regex helper test validation
        const validateSolution = (code) => {
            const pattern = new RegExp(contest.solution_pattern, 'i');
            return pattern.test(code);
        };

        runBtn.addEventListener('click', () => {
            const code = editor.value;
            statusBox.style.display = 'block';
            statusBox.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Running test compilation check...';
            statusBox.className = 'status-msg';
            
            setTimeout(() => {
                const passed = validateSolution(code);
                if (passed) {
                    statusBox.innerHTML = '<i class="fa-solid fa-circle-check" style="color:var(--success)"></i> Code check completed successfully! Pre-tests Passed.';
                    statusBox.style.backgroundColor = 'rgba(16, 185, 129, 0.08)';
                    statusBox.style.color = 'var(--success)';
                } else {
                    statusBox.innerHTML = '<i class="fa-solid fa-circle-xmark" style="color:var(--danger)"></i> Compilation Error or Logic Mismatch. Ensure you implement the function correctly and return output.';
                    statusBox.style.backgroundColor = 'rgba(239, 68, 68, 0.08)';
                    statusBox.style.color = 'var(--danger)';
                }
            }, 800);
        });

        submitBtn.addEventListener('click', async () => {
            const code = editor.value;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
            
            try {
                const res = await API.post(`/api/contests/${contest.id}/submit`, { code });
                statusBox.style.display = 'block';
                
                if (res.status === 'PASSED') {
                    statusBox.innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--success)"></i> SUCCESS: ${res.message}`;
                    statusBox.style.backgroundColor = 'rgba(16, 185, 129, 0.08)';
                    statusBox.style.color = 'var(--success)';
                    
                    showToast('Contest completed successfully!', 'success');
                    // Refresh data lists
                    loadContestData();
                } else {
                    statusBox.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color:var(--danger)"></i> FAILED: ${res.message}`;
                    statusBox.style.backgroundColor = 'rgba(239, 68, 68, 0.08)';
                    statusBox.style.color = 'var(--danger)';
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Submit Solution';
                }
            } catch (err) {
                showToast(err.message, 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Submit Solution';
            }
        });
    };

    // Load initial contest lists
    await loadContestData();
}

// --- BONUS: JOBS BOARD ---
export async function renderJobs() {
    appContainer().innerHTML = `
        <div style="max-width:760px; margin:0 auto; display:flex; flex-direction:column; gap:24px;">
            <div class="card" style="display:flex; flex-direction:column; gap:16px;">
                <h3 style="font-weight:700;"><i class="fa-solid fa-briefcase"></i> Developer Job Board</h3>
                <p style="font-size:0.9rem; color:var(--text-secondary);">Browse vacancies curated from top tech firms. Match your profile skills and apply immediately with your profile resume sheet.</p>
            </div>
            
            <div id="jobs-list" style="display:flex; flex-direction:column; gap:16px;">
                <div class="spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>
            </div>
        </div>
    `;

    try {
        const jobs = await API.get('/api/jobs');
        const container = document.getElementById('jobs-list');
        container.innerHTML = '';
        
        if (jobs.length === 0) {
            container.innerHTML = '<div class="card" style="text-align:center; padding:30px; color:var(--text-secondary);">No job postings currently active.</div>';
            return;
        }

        const handleApplySubmit = async (jobId) => {
            await API.post(`/api/jobs/${jobId}/apply`);
            showToast('Application submitted successfully! Recruiter will contact you.', 'success');
        };

        jobs.forEach(job => {
            const card = createJobCard(job, handleApplySubmit);
            container.appendChild(card);
        });

    } catch (err) {
        document.getElementById('jobs-list').innerHTML = '<p style="color:var(--danger)">Failed to fetch jobs listings.</p>';
    }
}

// --- BONUS: USER SETTINGS ---
export async function renderSettings() {
    appContainer().innerHTML = `
        <div class="card" style="max-width: 600px; margin: 20px auto; display:flex; flex-direction:column; gap:20px;">
            <h3 style="font-weight:700;"><i class="fa-solid fa-user-gear"></i> Settings</h3>
            
            <form id="settings-form" style="display:flex; flex-direction:column; gap:16px;">
                <div class="form-group">
                    <label for="set-name">Display Name</label>
                    <input type="text" id="set-name" required>
                </div>
                <div class="form-group">
                    <label for="set-pic">Profile Photo URL</label>
                    <input type="url" id="set-pic">
                </div>
                <div class="form-group">
                    <label for="set-bio">Biography</label>
                    <textarea id="set-bio" rows="3" placeholder="Full Stack Developer specialized in Python..."></textarea>
                </div>
                <div class="form-group">
                    <label for="set-skills">Skills (comma-separated)</label>
                    <input type="text" id="set-skills" placeholder="React, Node.js, Python, Flask">
                </div>
                <div class="form-group">
                    <label for="set-college">College / University</label>
                    <input type="text" id="set-college">
                </div>
                <div class="form-group">
                    <label for="set-github">GitHub Username</label>
                    <input type="text" id="set-github" placeholder="username">
                </div>
                <div class="form-group">
                    <label for="set-linkedin">LinkedIn URL</label>
                    <input type="url" id="set-linkedin" placeholder="https://linkedin.com/in/username">
                </div>
                
                <button type="submit" class="btn btn-primary" style="align-self:flex-end;"><i class="fa-solid fa-floppy-disk"></i> Save Profile Settings</button>
            </form>
        </div>
    `;

    const u = state.user;
    if (u) {
        document.getElementById('set-name').value = u.name || '';
        document.getElementById('set-pic').value = u.profile_pic || '';
        document.getElementById('set-bio').value = u.bio || '';
        document.getElementById('set-skills').value = u.skills || '';
        document.getElementById('set-college').value = u.college || '';
        document.getElementById('set-github').value = u.github_username || '';
        document.getElementById('set-linkedin').value = u.linkedin_url || '';
    }

    document.getElementById('settings-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('set-name').value;
        const profile_pic = document.getElementById('set-pic').value;
        const bio = document.getElementById('set-bio').value;
        const skills = document.getElementById('set-skills').value;
        const college = document.getElementById('set-college').value;
        const github_username = document.getElementById('set-github').value.trim();
        const linkedin_url = document.getElementById('set-linkedin').value;

        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;

        try {
            const updated = await API.put('/api/users/profile', { name, profile_pic, bio, skills, college, github_username, linkedin_url });
            state.user = updated;
            localStorage.setItem('user', JSON.stringify(updated));
            updateNavLinks();
            showToast('Settings saved successfully!', 'success');
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            btn.disabled = false;
        }
    });
}
