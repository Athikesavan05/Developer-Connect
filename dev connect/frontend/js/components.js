/* ==========================================================================
   DevConnect Reusable UI Components
   Defines HTML visual render structures for Feed posts, projects, resumes, and code runner blocks.
   ========================================================================== */

import { state } from './app.js';

// --- POST CARD COMPONENT ---
export function createPostCard(post, onLike, onComment) {
    const card = document.createElement('div');
    card.className = 'card post-card';
    card.dataset.id = post.id;

    // Format code block if present
    let codeHtml = '';
    if (post.code_snippet) {
        codeHtml = `
            <div class="post-code-block">
                <div class="code-header-bar">
                    <span>${post.code_language ? post.code_language.toUpperCase() : 'CODE'}</span>
                    <button class="copy-code-btn" data-code="${encodeURIComponent(post.code_snippet)}">
                        <i class="fa-regular fa-copy"></i> Copy
                    </button>
                </div>
                <pre><code class="language-${post.code_language || 'javascript'}">${escapeHTML(post.code_snippet)}</code></pre>
            </div>
        `;
    }

    // Attachment Image
    let imgHtml = '';
    if (post.image_url) {
        imgHtml = `<img src="${post.image_url}" class="post-image-attach" alt="Post attachment">`;
    }

    card.innerHTML = `
        <div class="post-header">
            <div class="post-user-info">
                <a href="#/profile/${post.username}">
                    <img src="${post.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" class="post-user-avatar" alt="Avatar">
                </a>
                <div class="post-meta">
                    <a href="#/profile/${post.username}" class="post-user-name">${post.name}</a>
                    <span class="post-time">${formatTimeAgo(post.created_at)}</span>
                </div>
            </div>
        </div>
        
        <div class="post-body">
            <p>${formatPostContent(post.content)}</p>
            ${imgHtml}
            ${codeHtml}
        </div>
        
        <div class="post-actions">
            <button class="action-btn like-btn ${post.is_liked ? 'liked' : ''}">
                <i class="${post.is_liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                <span class="likes-count">${post.likes_count}</span> Likes
            </button>
            <button class="action-btn comment-toggle-btn">
                <i class="fa-regular fa-comment"></i>
                <span>${post.comments_count}</span> Comments
            </button>
        </div>

        <!-- Comments Drawer (Hidden by default) -->
        <div class="comments-drawer hidden" id="drawer-${post.id}">
            <div class="comments-list" id="comments-list-${post.id}">
                <div class="spinner-small" style="text-align:center; padding:10px;"><i class="fa-solid fa-spinner fa-spin"></i> Loading comments...</div>
            </div>
            
            <form class="comment-form" id="comment-form-${post.id}">
                <input type="text" placeholder="Write a comment..." required>
                <button type="submit" class="btn btn-primary btn-sm"><i class="fa-solid fa-paper-plane"></i></button>
            </form>
        </div>
    `;

    // --- Action Listeners ---

    // Like Toggle
    const likeBtn = card.querySelector('.like-btn');
    likeBtn.addEventListener('click', async () => {
        likeBtn.disabled = true;
        await onLike(post.id, card);
        likeBtn.disabled = false;
    });

    // Toggle comments drawer
    const commentToggleBtn = card.querySelector('.comment-toggle-btn');
    const drawer = card.querySelector(`.comments-drawer`);
    commentToggleBtn.addEventListener('click', async () => {
        const isHidden = drawer.classList.contains('hidden');
        if (isHidden) {
            drawer.classList.remove('hidden');
            const commentsContainer = card.querySelector(`#comments-list-${post.id}`);
            try {
                // Fetch comments from callback
                const comments = await onComment.fetchComments(post.id);
                renderCommentsList(commentsContainer, comments);
            } catch (err) {
                commentsContainer.innerHTML = '<div style="color:var(--danger); font-size:0.8rem;">Failed to load comments</div>';
            }
        } else {
            drawer.classList.add('hidden');
        }
    });

    // Add Comment submit
    const cForm = card.querySelector(`#comment-form-${post.id}`);
    cForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = cForm.querySelector('input');
        const text = input.value.trim();
        if (!text) return;

        const submitBtn = cForm.querySelector('button');
        submitBtn.disabled = true;
        try {
            const comment = await onComment.addComment(post.id, text);
            input.value = '';
            
            // Re-render comments
            const commentsContainer = card.querySelector(`#comments-list-${post.id}`);
            const comments = await onComment.fetchComments(post.id);
            renderCommentsList(commentsContainer, comments);
            
            // Update comments count on card
            const countText = commentToggleBtn.querySelector('span');
            countText.textContent = comments.length;
        } catch (err) {
            alert('Failed to add comment');
        } finally {
            submitBtn.disabled = false;
        }
    });

    // Copy Code Helper
    const copyBtn = card.querySelector('.copy-code-btn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const code = decodeURIComponent(copyBtn.dataset.code);
            navigator.clipboard.writeText(code);
            const icon = copyBtn.querySelector('i');
            copyBtn.innerHTML = '<i class="fa-solid fa-check" style="color:var(--success)"></i> Copied';
            setTimeout(() => {
                copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
            }, 2000);
        });
    }

    return card;
}

function renderCommentsList(container, comments) {
    if (comments.length === 0) {
        container.innerHTML = '<div style="color:var(--text-muted); font-size:0.8rem; padding: 6px 0;">No comments yet. Be the first to comment!</div>';
        return;
    }
    container.innerHTML = comments.map(c => `
        <div class="comment-item">
            <a href="#/profile/${c.username}">
                <img src="${c.profile_pic || 'https://api.dicebear.com/7.x/adventurer/svg'}" alt="Avatar">
            </a>
            <div class="comment-bubble">
                <div>
                    <a href="#/profile/${c.username}" style="font-weight:600;">${c.name}</a>
                    <span style="font-size:0.7rem; color:var(--text-muted); float:right;">${formatTimeAgo(c.created_at)}</span>
                </div>
                <div style="margin-top:2px;">${escapeHTML(c.comment)}</div>
            </div>
        </div>
    `).join('');
}

// --- PROJECT SHOWCASE CARD ---
export function createProjectCard(proj, onDelete = null) {
    const card = document.createElement('div');
    card.className = 'card project-card';
    
    // Tech Stack Chips
    const chips = proj.tech_stack.split(',').map(tech => `<span class="chip">${tech.trim()}</span>`).join('');
    
    // Delete Button (visible only if owned)
    let delBtnHtml = '';
    if (onDelete && state.user && proj.user_id === state.user.id) {
        delBtnHtml = `<button class="btn-icon btn-sm delete-proj-btn" style="color:var(--danger); border-color:rgba(239, 68, 68, 0.2);" title="Delete Showcase"><i class="fa-regular fa-trash-can"></i></button>`;
    }

    // Default project image if missing
    const previewImg = proj.image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400';

    card.innerHTML = `
        <div class="project-preview" style="background-image: url('${previewImg}')"></div>
        <div class="project-body">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <h4 style="font-size:1.1rem; font-weight:700;">${escapeHTML(proj.title)}</h4>
                ${delBtnHtml}
            </div>
            
            <p style="font-size:0.8rem; color:var(--text-muted);">
                By <a href="#/profile/${proj.username}" style="color:var(--primary-light); font-weight:500;">@${proj.username}</a>
            </p>
            
            <div class="tech-chips">${chips}</div>
            
            <p class="project-desc">${formatPostContent(proj.description)}</p>
        </div>
        
        <div class="project-footer">
            <div class="project-links">
                ${proj.github_link ? `<a href="${proj.github_link}" target="_blank" title="GitHub Source"><i class="fa-brands fa-github"></i> Source</a>` : ''}
                ${proj.live_demo ? `<a href="${proj.live_demo}" target="_blank" title="Live Site"><i class="fa-solid fa-arrow-up-right-from-square"></i> Demo</a>` : ''}
            </div>
            <span style="font-size:0.7rem; color:var(--text-muted);">${new Date(proj.created_at + 'Z').toLocaleDateString()}</span>
        </div>
    `;

    if (onDelete) {
        const delBtn = card.querySelector('.delete-proj-btn');
        if (delBtn) {
            delBtn.addEventListener('click', async () => {
                if (confirm(`Are you sure you want to delete "${proj.title}"?`)) {
                    delBtn.disabled = true;
                    await onDelete(proj.id);
                }
            });
        }
    }

    return card;
}

// --- JOB POST CARD ---
export function createJobCard(job, onApply) {
    const card = document.createElement('div');
    card.className = 'card job-card';
    
    const skills = job.skills_required.split(',').map(s => `<span class="chip" style="background-color:rgba(6, 182, 212, 0.1); color:var(--accent);">${s.trim()}</span>`).join('');

    card.innerHTML = `
        <div class="job-info">
            <h4 style="font-size:1.15rem; font-weight:700; color:var(--primary-light);">${escapeHTML(job.title)}</h4>
            <div style="font-weight:600; font-size:0.9rem;">${escapeHTML(job.company)}</div>
            <div class="job-meta-line" style="margin: 4px 0 8px;">
                <span><i class="fa-solid fa-location-dot"></i> ${escapeHTML(job.location)}</span>
                <span><i class="fa-solid fa-money-bill-wave"></i> ${escapeHTML(job.salary || 'Competitive')}</span>
            </div>
            <div class="tech-chips" style="margin-bottom:8px;">${skills}</div>
            <p style="font-size:0.85rem; color:var(--text-secondary); line-height:1.4;">${escapeHTML(job.description)}</p>
        </div>
        <div>
            <button class="btn btn-primary apply-job-btn"><i class="fa-solid fa-paper-plane"></i> Apply</button>
        </div>
    `;
    
    card.querySelector('.apply-job-btn').addEventListener('click', async (e) => {
        const btn = e.target.closest('button');
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Applying';
        try {
            await onApply(job.id);
            btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Applied';
            btn.className = 'btn btn-secondary';
        } catch (err) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Apply';
        }
    });

    return card;
}

// --- PRINTABLE RESUME TEMPLATE ---
export function createResumeHtml(profile, projects) {
    const skillsList = profile.skills ? profile.skills.split(',').map(s => `<span class="resume-skill-tag">${s.trim()}</span>`).join('') : '<p>No skills specified</p>';
    
    const projectsList = projects.map(p => `
        <div class="resume-project-item">
            <div class="resume-project-title">
                <span>${escapeHTML(p.title)}</span>
                <span style="font-size:0.85rem; font-weight:400; font-family:var(--font-mono);">${escapeHTML(p.tech_stack)}</span>
            </div>
            <p style="font-size:0.85rem; margin: 4px 0 6px;">${escapeHTML(p.description)}</p>
            <div style="font-size:0.75rem; color:#666666;">
                ${p.github_link ? `GitHub: <a href="${p.github_link}" target="_blank">${p.github_link}</a>` : ''}
                ${p.live_demo ? ` | Live Demo: <a href="${p.live_demo}" target="_blank">${p.live_demo}</a>` : ''}
            </div>
        </div>
    `).join('');

    return `
        <div class="resume-header">
            <div>
                <h1>${escapeHTML(profile.name)}</h1>
                <p style="color:#555555; font-weight:500; font-size:1.05rem; margin-top:2px;">${escapeHTML(profile.bio || 'Full Stack Software Engineer')}</p>
                <p style="font-size:0.85rem; color:#666666; margin-top:4px;">
                    <i class="fa-solid fa-graduation-cap"></i> ${escapeHTML(profile.college || 'Developer Education Academy')}
                </p>
            </div>
            <div style="text-align:right; font-size:0.85rem; display:flex; flex-direction:column; gap:4px;">
                ${profile.github_username ? `<span><i class="fa-brands fa-github"></i> github.com/${profile.github_username}</span>` : ''}
                ${profile.linkedin_url ? `<span><i class="fa-brands fa-linkedin"></i> linkedin.com/in/${profile.linkedin_url.split('/').pop()}</span>` : ''}
                <span><i class="fa-solid fa-envelope"></i> ${profile.email}</span>
            </div>
        </div>
        
        <div>
            <h3 class="resume-section-title">Technical Skills</h3>
            <div class="resume-skill-list">${skillsList}</div>
        </div>
        
        <div>
            <h3 class="resume-section-title">Showcase Projects</h3>
            ${projectsList.length > 0 ? projectsList : '<p style="font-size:0.85rem;">No projects uploaded yet.</p>'}
        </div>
        
        <div style="margin-top:30px; border-top:1px solid #EEEEEE; padding-top:12px; font-size:0.75rem; text-align:center; color:#888888;">
            Generated via DevConnect Profile Sheet. Powered by SQLite and Python.
        </div>
    `;
}

// --- UTILITIES / FORMATTERS ---

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

function formatPostContent(text) {
    if (!text) return '';
    // Basic escapes
    let escaped = escapeHTML(text);
    // Replace newlines with breaks
    escaped = escaped.replace(/\n/g, '<br>');
    // Parse tags (e.g. #java)
    escaped = escaped.replace(/#(\w+)/g, '<span style="color:var(--primary-light); font-weight:600;">#$1</span>');
    return escaped;
}

function formatTimeAgo(dateStr) {
    try {
        const utcDate = new Date(dateStr + 'Z'); // parse as UTC
        const now = new Date();
        const diffMs = now - utcDate;
        
        const seconds = Math.floor(diffMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (seconds < 60) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days}d ago`;
        
        return utcDate.toLocaleDateString();
    } catch (e) {
        return dateStr;
    }
}
