/* ==========================================================================
   DevConnect Application Controller
   Handles global state, routing, SSE client stream, and UI overlay bindings.
   ========================================================================== */

import { API } from './api.js';

// Global Application State
export const state = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    currentPage: 'home',
    onlineUsers: [],
    notifications: [],
    sseSource: null
};

// --- ROUTER ---
export async function navigate() {
    const hash = window.location.hash || '#/';
    const appContainer = document.getElementById('app');
    
    // Show spinner during loading
    appContainer.innerHTML = '<div class="page-loader"><div class="spinner"></div></div>';
    
    // Close notifications menu if open
    document.getElementById('notif-menu').classList.remove('active');

    // Parse route params, e.g. #/profile/john
    const parts = hash.split('/');
    const primaryRoute = parts[1] || '';
    const param = parts[2] || '';

    // Route checks
    state.currentPage = primaryRoute || 'home';
    
    // Update active nav link indicator
    updateNavLinks();

    // Guard private pages
    const publicRoutes = ['', 'about', 'login', 'register'];
    if (!state.token && !publicRoutes.includes(primaryRoute)) {
        window.location.hash = '#/login';
        showToast('Please login to access this page', 'info');
        return;
    }

    try {
        // Import rendering methods lazily to prevent circular imports on init
        const pages = await import('./pages.js');
        
        switch (primaryRoute) {
            case '':
            case 'home':
                pages.renderHome();
                break;
            case 'about':
                pages.renderAbout();
                break;
            case 'login':
                if (state.token) { window.location.hash = '#/dashboard'; break; }
                pages.renderAuth('login');
                break;
            case 'register':
                if (state.token) { window.location.hash = '#/dashboard'; break; }
                pages.renderAuth('register');
                break;
            case 'dashboard':
                await pages.renderDashboard();
                break;
            case 'feed':
                await pages.renderFeed();
                break;
            case 'profile':
                await pages.renderProfile(param || state.user?.username);
                break;
            case 'chat':
                await pages.renderChat(param); // optional companion user ID
                break;
            case 'contests':
                await pages.renderContests();
                break;
            case 'jobs':
                await pages.renderJobs();
                break;
            case 'settings':
                await pages.renderSettings();
                break;
            default:
                appContainer.innerHTML = `
                    <div class="card" style="text-align: center; margin: 40px auto; max-width: 500px;">
                        <h2>404 - Page Not Found</h2>
                        <p style="margin: 14px 0; color: var(--text-secondary);">The requested link does not exist or has been moved.</p>
                        <a href="#/" class="btn btn-primary">Return Home</a>
                    </div>
                `;
        }
    } catch (err) {
        console.error('Routing Error:', err);
        appContainer.innerHTML = `
            <div class="card" style="text-align: center; margin: 40px auto; max-width: 500px; border-color: var(--danger);">
                <h2>Application Load Failure</h2>
                <p style="margin: 14px 0; color: var(--text-secondary);">${err.message}</p>
                <button onclick="window.location.reload()" class="btn btn-secondary">Retry</button>
            </div>
        `;
    }
}

// --- NAVIGATION LAYOUT UPDATE ---
export function updateNavLinks() {
    const navMenu = document.getElementById('nav-links');
    const profileWidget = document.getElementById('profile-widget');
    const notifWrapper = document.getElementById('notif-dropdown-wrapper');
    
    if (state.token && state.user) {
        // Authenticated User Menu
        navMenu.innerHTML = `
            <a href="#/dashboard" class="nav-link ${state.currentPage === 'dashboard' ? 'active' : ''}"><i class="fa-solid fa-gauge"></i> Dashboard</a>
            <a href="#/feed" class="nav-link ${state.currentPage === 'feed' ? 'active' : ''}"><i class="fa-solid fa-hashtag"></i> Feed</a>
            <a href="#/chat" class="nav-link ${state.currentPage === 'chat' ? 'active' : ''}"><i class="fa-solid fa-comment-dots"></i> Chat</a>
            <a href="#/contests" class="nav-link ${state.currentPage === 'contests' ? 'active' : ''}"><i class="fa-solid fa-trophy"></i> Contests</a>
            <a href="#/jobs" class="nav-link ${state.currentPage === 'jobs' ? 'active' : ''}"><i class="fa-solid fa-briefcase"></i> Jobs</a>
        `;
        
        notifWrapper.style.display = 'block';
        
        profileWidget.innerHTML = `
            <div class="profile-widget-user">
                <a href="#/profile/${state.user.username}" title="View profile">
                    <img src="${state.user.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" alt="Avatar">
                    <span class="user-name-span">${state.user.name.split(' ')[0]}</span>
                </a>
                <button id="logout-btn" class="btn-icon" title="Log Out"><i class="fa-solid fa-right-from-bracket"></i></button>
            </div>
        `;
        
        // Add logout handler
        document.getElementById('logout-btn').addEventListener('click', handleLogout);
    } else {
        // Guest Menu
        navMenu.innerHTML = `
            <a href="#/" class="nav-link ${state.currentPage === 'home' ? 'active' : ''}">Home</a>
            <a href="#/about" class="nav-link ${state.currentPage === 'about' ? 'active' : ''}">About</a>
        `;
        notifWrapper.style.display = 'none';
        
        profileWidget.innerHTML = `
            <a href="#/login" class="btn btn-secondary btn-sm">Login</a>
            <a href="#/register" class="btn btn-primary btn-sm">Register</a>
        `;
    }
}

// --- LOGOUT HANDLER ---
function handleLogout() {
    // Close SSE if open
    if (state.sseSource) {
        state.sseSource.close();
        state.sseSource = null;
    }
    
    localStorage.clear();
    state.user = null;
    state.token = null;
    state.onlineUsers = [];
    state.notifications = [];
    
    showToast('Logged out successfully', 'success');
    window.location.hash = '#/';
    updateNavLinks();
}

// --- REAL-TIME EVENT STREAM (SSE) ---
export function initRealTimeStream() {
    if (!state.token) return;
    
    if (state.sseSource) {
        state.sseSource.close();
    }
    
    const sseUrl = `${window.location.origin}/api/chat/stream?token=${state.token}`;
    const source = new EventSource(sseUrl);
    state.sseSource = source;
    
    source.addEventListener('update', (e) => {
        try {
            const payload = JSON.parse(e.data);
            handleRealTimeUpdate(payload);
        } catch (err) {
            console.error('SSE Update error:', err);
        }
    });

    source.addEventListener('connected', () => {
        console.log('SSE Pipeline Connected!');
        // Load initial notifications
        loadNotifications();
    });

    source.onerror = (e) => {
        console.error('SSE Error. Reconnecting...', e);
    };
}

async function handleRealTimeUpdate(payload) {
    const { type, data } = payload;
    
    if (type === 'online_status') {
        state.onlineUsers = data;
        // Dispatch global event for pages to update if they are active
        window.dispatchEvent(new CustomEvent('onlineStatusChanged', { detail: data }));
    } 
    else if (type === 'chat_message') {
        // Dispatch global event so chat page can catch it
        window.dispatchEvent(new CustomEvent('newChatMessage', { detail: data }));
        
        // Show toast if not on the chat page with this user active
        const isChatActive = state.currentPage === 'chat';
        const isCurrentCompanion = document.getElementById('chat-companion-id')?.value == data.sender_id;
        
        if (!isChatActive || !isCurrentCompanion) {
            // Find user details or fallback
            showToast(`New message: "${data.message.substring(0, 30)}..."`, 'info');
        }
    } 
    else if (type === 'notification') {
        showToast(data.message, data.type || 'info');
        loadNotifications();
    }
}

// --- NOTIFICATIONS MANAGEMENT ---
export async function loadNotifications() {
    if (!state.token) return;
    
    try {
        const notifs = await API.get('/api/notifications');
        state.notifications = notifs;
        
        const unread = notifs.filter(n => n.is_read === 0);
        const badge = document.getElementById('notif-badge');
        
        if (unread.length > 0) {
            badge.textContent = unread.length;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
        
        renderNotificationsDropdown();
    } catch (err) {
        console.error('Error loading notifications:', err);
    }
}

function renderNotificationsDropdown() {
    const notifList = document.getElementById('notif-list');
    if (!notifList) return;
    
    if (state.notifications.length === 0) {
        notifList.innerHTML = '<div class="empty-state">No notifications yet</div>';
        return;
    }
    
    notifList.innerHTML = state.notifications.map(n => {
        let icon = '<i class="fa-solid fa-bell"></i>';
        if (n.type === 'like') icon = '<i class="fa-solid fa-heart" style="color: var(--danger)"></i>';
        if (n.type === 'comment') icon = '<i class="fa-solid fa-comment" style="color: var(--primary)"></i>';
        if (n.type === 'follow') icon = '<i class="fa-solid fa-user-plus" style="color: var(--success)"></i>';
        if (n.type === 'contest') icon = '<i class="fa-solid fa-trophy" style="color: var(--warning)"></i>';
        
        return `
            <div class="dropdown-item ${n.is_read === 0 ? 'unread' : ''}" data-id="${n.id}">
                <div class="feature-icon btn-sm" style="width:30px; height:30px; border-radius:50%; font-size:0.8rem; padding:0; flex-shrink:0;">
                    ${icon}
                </div>
                <div style="flex:1;">
                    <div style="font-weight:500;">${n.message}</div>
                    <div style="font-size:0.7rem; color:var(--text-muted); margin-top:2px;">
                        ${new Date(n.created_at + 'Z').toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// --- UI OVERLAYS: MODALS & TOASTS ---

// Toast Handler
export function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '<i class="fa-solid fa-circle-info"></i>';
    if (type === 'success') icon = '<i class="fa-solid fa-circle-check"></i>';
    if (type === 'error') icon = '<i class="fa-solid fa-circle-xmark"></i>';
    if (type === 'warning') icon = '<i class="fa-solid fa-triangle-exclamation"></i>';
    
    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);
    
    // Auto remove
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.25s reverse forwards';
        setTimeout(() => toast.remove(), 250);
    }, 4000);
}

// Modal Toggle Helper
export function toggleModal(modalId, show = true) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    if (show) {
        modal.classList.add('active');
    } else {
        modal.classList.remove('active');
    }
}

// --- GLOBAL EVENT BINDINGS & INIT ---
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Routing
    window.addEventListener('hashchange', navigate);
    navigate();
    
    // 2. SSE Stream setup if token exists
    if (state.token) {
        initRealTimeStream();
    }
    
    // 3. Theme Toggle Setup
    const themeToggle = document.getElementById('theme-toggle');
    const storedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', storedTheme);
    updateThemeIcon(storedTheme);
    
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem('theme', nextTheme);
        updateThemeIcon(nextTheme);
        showToast(`Theme switched to ${nextTheme} mode`, 'success');
    });

    // 4. Notifications Dropdown Toggle
    const notifBtn = document.getElementById('notif-btn');
    const notifMenu = document.getElementById('notif-menu');
    
    notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifMenu.classList.toggle('active');
    });
    
    document.addEventListener('click', () => {
        notifMenu.classList.remove('active');
    });
    
    notifMenu.addEventListener('click', (e) => e.stopPropagation());
    
    // Mark read button
    document.getElementById('mark-read-btn').addEventListener('click', async () => {
        try {
            await API.post('/api/notifications/read');
            loadNotifications();
            showToast('All notifications marked as read', 'success');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // 5. Global Modal Closing clicks
    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.getAttribute('data-close');
            toggleModal(modalId, false);
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
            e.target.classList.remove('active');
        }
    });
});

function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-toggle i');
    if (!icon) return;
    if (theme === 'light') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}
