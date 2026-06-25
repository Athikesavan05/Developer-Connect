/* ==========================================================================
   DevConnect API Helper (Local Mock Version)
   Simulates all database and backend services locally inside the browser.
   ========================================================================== */

// --- 1. MOCK DATABASE & SEED DATA ---
const DEFAULT_DB = {
    users: [
        {
            id: 9999,
            username: 'dev_bot',
            email: 'bot@devconnect.com',
            password: 'bot_password_123_xyz',
            name: 'DevConnect Bot 🤖',
            profile_pic: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
            bio: 'I am your friendly AI companion. Chat with me! I will respond immediately and answer your coding queries.',
            skills: 'AI, Python, WebSockets, JavaScript',
            college: 'DevConnect Academy',
            points: 1000,
            github_username: '',
            linkedin_url: ''
        },
        {
            id: 1001,
            username: 'alice_coder',
            email: 'alice@example.com',
            password: 'password123',
            name: 'Alice Smith',
            profile_pic: 'https://api.dicebear.com/7.x/adventurer/svg?seed=alice_coder',
            bio: 'Senior React Developer | UI Designer | CSS Wizard',
            skills: 'React, CSS, JavaScript, Webpack',
            college: 'Stanford University',
            points: 450,
            github_username: 'alice_coder',
            linkedin_url: 'https://linkedin.com'
        },
        {
            id: 1002,
            username: 'bob_dev',
            email: 'bob@example.com',
            password: 'password123',
            name: 'Bob Jones',
            profile_pic: 'https://api.dicebear.com/7.x/adventurer/svg?seed=bob_dev',
            bio: 'Backend Enthusiast | Python developer | Database Specialist',
            skills: 'Python, Flask, SQLite, SQL',
            college: 'MIT',
            points: 300,
            github_username: 'bob_dev',
            linkedin_url: 'https://linkedin.com'
        }
    ],
    projects: [
        {
            id: 1,
            user_id: 1001,
            title: 'Sleek Canvas Design',
            description: 'A dynamic grid-based canvas drawing toolkit built in pure CSS and vanilla Javascript, featuring smooth transitions and local persistence.',
            tech_stack: 'HTML5, CSS3, JavaScript',
            github_link: 'https://github.com/alice_coder/canvas-draw',
            live_demo: 'https://alice_coder.github.io/canvas-draw',
            image_url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400',
            created_at: '2026-06-23T10:00:00.000Z',
            username: 'alice_coder',
            name: 'Alice Smith',
            profile_pic: 'https://api.dicebear.com/7.x/adventurer/svg?seed=alice_coder'
        }
    ],
    posts: [
        {
            id: 1,
            user_id: 1001,
            content: 'Just deployed the new layout templates for DevConnect! Extremely happy with the glassmorphism aesthetic. Tell me what you think!',
            image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600',
            code_snippet: '/* Glassmorphism CSS template */\n.card {\n  background: rgba(255, 255, 255, 0.05);\n  backdrop-filter: blur(10px);\n  border: 1px solid rgba(255, 255, 255, 0.1);\n}',
            code_language: 'css',
            created_at: '2026-06-23T09:30:00.000Z',
            username: 'alice_coder',
            name: 'Alice Smith',
            profile_pic: 'https://api.dicebear.com/7.x/adventurer/svg?seed=alice_coder'
        }
    ],
    likes: [],
    comments: [
        {
            id: 1,
            post_id: 1,
            user_id: 1002,
            comment: 'Looks absolutely premium, Alice! Love the theme toggle integration.',
            created_at: '2026-06-23T11:15:00.000Z',
            username: 'bob_dev',
            name: 'Bob Jones',
            profile_pic: 'https://api.dicebear.com/7.x/adventurer/svg?seed=bob_dev'
        }
    ],
    follows: [],
    messages: [
        {
            id: 1,
            sender_id: 9999,
            receiver_id: 1001,
            message: 'Hello Alice! I am DevConnect Bot. How are you doing today?',
            created_at: '2026-06-23T08:00:00.000Z'
        }
    ],
    contests: [
        {
            id: 1,
            title: "Reverse a String",
            description: "Write a function `reverseString(s)` that takes a string and returns it reversed. Example: `reverseString('hello')` should return `'olleh'`.",
            challenge_code: "def reverseString(s):\n    # Write your python code here\n    pass",
            solution_pattern: "return.*s\\[::-1\\]|reversed_str =|for i in|s.reverse|join",
            points: 100,
            start_time: "2026-06-22 00:00:00",
            end_time: "2026-06-29 00:00:00"
        },
        {
            id: 2,
            title: "Find the Max Number",
            description: "Write a function `findMax(arr)` that takes an array of numbers and returns the largest number. Example: `findMax([1, 5, 3])` should return `5`.",
            challenge_code: "def findMax(arr):\n    # Write your python code here\n    pass",
            solution_pattern: "max\\(arr\\)|max_val =|for num in|max_num",
            points: 150,
            start_time: "2026-06-22 00:00:00",
            end_time: "2026-06-29 00:00:00"
        },
        {
            id: 3,
            title: "Check for Palindrome",
            description: "Write a function `isPalindrome(s)` that returns `True` if a string is a palindrome, and `False` otherwise. Example: `isPalindrome('radar')` should return `True`.",
            challenge_code: "def isPalindrome(s):\n    # Write your python code here\n    pass",
            solution_pattern: "s == s\\[::-1\\]|s\\.lower\\(\\)|reversed.*==|palindrome",
            points: 200,
            start_time: "2026-06-22 00:00:00",
            end_time: "2026-06-29 00:00:00"
        }
    ],
    contest_submissions: [],
    notifications: [],
    jobs: [
        {
            id: 1,
            title: "Frontend React Developer",
            company: "Google Developer Services",
            location: "Mountain View, CA (Remote)",
            salary: "$110,000 - $140,000",
            skills_required: "React, HTML, CSS, JavaScript, Redux",
            description: "We are seeking a talented Frontend Engineer specialized in React. You will build user-centric dashboards, maintain high UI/UX excellence, and integrate complex web systems. Experience with CSS animation and responsive layouts is a major plus."
        },
        {
            id: 2,
            title: "Full-Stack Python Engineer",
            company: "OpenAI Solutions",
            location: "San Francisco, CA (Hybrid)",
            salary: "$130,000 - $160,000",
            skills_required: "Python, Flask, SQLite, React, API Integration",
            description: "Join our core development team to build backend RESTful APIs and clean user interfaces. You will work on real-time database management, socket messaging, and high-performance server structures using Flask and Python."
        },
        {
            id: 3,
            title: "Junior Java Developer",
            company: "JPMorgan Chase & Co.",
            location: "New York, NY (On-site)",
            salary: "$85,000 - $105,000",
            skills_required: "Java, Spring Boot, SQL, REST APIs",
            description: "Excellent opportunity for entry-level developers looking to kickstart their banking technology career. You will help build back-office database tables, create Spring Boot MVC controllers, and resolve software bugs."
        }
    ]
};

function getDB() {
    let db = localStorage.getItem('devconnect_db');
    if (!db) {
        localStorage.setItem('devconnect_db', JSON.stringify(DEFAULT_DB));
        return DEFAULT_DB;
    }
    try {
        return JSON.parse(db);
    } catch (e) {
        localStorage.setItem('devconnect_db', JSON.stringify(DEFAULT_DB));
        return DEFAULT_DB;
    }
}

function saveDB(db) {
    localStorage.setItem('devconnect_db', JSON.stringify(db));
}

function getCurrentUserFromToken() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const db = getDB();
    if (token.startsWith('token_mock_user_')) {
        const userId = parseInt(token.replace('token_mock_user_', ''), 10);
        return db.users.find(u => u.id === userId) || null;
    }
    const userStr = localStorage.getItem('user');
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            return db.users.find(u => u.id === user.id) || null;
        } catch (e) {}
    }
    return null;
}

// --- 2. NOTIFICATION AND BOT HELPERS ---
function addNotification(userId, senderId, type, messageText, postId = null) {
    const db = getDB();
    const newNotif = {
        id: db.notifications.length ? Math.max(...db.notifications.map(n => n.id)) + 1 : 1,
        user_id: userId,
        sender_id: senderId,
        type,
        message: messageText,
        post_id: postId,
        is_read: 0,
        created_at: new Date().toISOString()
    };
    db.notifications.push(newNotif);
    saveDB(db);
    
    if (window.mockSseSource) {
        window.mockSseSource.dispatchUpdate('notification', {
            message: messageText,
            type
        });
    }
}

function triggerBotReply(userId, messageText) {
    setTimeout(() => {
        const db = getDB();
        const msgLow = messageText.toLowerCase();
        let reply = '';
        if (msgLow.includes('hello') || msgLow.includes('hi') || msgLow.includes('hey')) {
            reply = "Hello developer! 👋 Welcome to DevConnect. I'm a simulated chat bot designed to show real-time messaging. Try asking me about 'projects', 'contests', 'github', or 'skills'!";
        } else if (msgLow.includes('project')) {
            reply = "Showcasing projects is crucial for your career. Click 'Showcase Project' on the Dashboard, use the AI generator, and gain +50 points instantly!";
        } else if (msgLow.includes('contest') || msgLow.includes('challenge')) {
            reply = "Go to the 'Coding Contests' tab to solve coding questions. Solve them to gain points and rank on the global Leaderboard!";
        } else if (msgLow.includes('github')) {
            reply = "We integrated the GitHub API! Enter your GitHub username in Settings and view your stars, followers, and public repos directly in your Profile page.";
        } else if (msgLow.includes('skills')) {
            reply = "Excellent skill set! You can update your skills list in the settings tab, which displays them beautifully as colored tech-chips on your profile page.";
        } else {
            reply = `Awesome input! 🚀 DevConnect leverages local client-side memory database storage, and simulated EventSource stream threads for instant updates.`;
        }
        
        const newMsg = {
            id: db.messages.length ? Math.max(...db.messages.map(m => m.id)) + 1 : 1,
            sender_id: 9999,
            receiver_id: userId,
            message: reply,
            created_at: new Date().toISOString()
        };
        db.messages.push(newMsg);
        saveDB(db);
        
        if (window.mockSseSource) {
            window.mockSseSource.dispatchUpdate('chat_message', newMsg);
        }
    }, 1500);
}

// --- 3. POLYFILL MOCK EVENTSOURCE ---
class MockEventSource {
    constructor(url) {
        this.url = url;
        this.listeners = {};
        
        setTimeout(() => {
            this.dispatchEvent('connected', {});
            
            const db = getDB();
            const onlineUsers = [9999]; // Bot is online
            const me = getCurrentUserFromToken();
            if (me) {
                onlineUsers.push(me.id);
            }
            db.users.forEach(u => {
                if (u.id !== 9999 && (!me || u.id !== me.id)) {
                    onlineUsers.push(u.id);
                }
            });
            this.dispatchUpdate('online_status', onlineUsers);
        }, 150);
        
        window.mockSseSource = this;
    }
    
    addEventListener(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }
    
    removeEventListener(event, callback) {
        if (!this.listeners[event]) return;
        this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
    
    dispatchEvent(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
    
    dispatchUpdate(type, data) {
        this.dispatchEvent('update', {
            data: JSON.stringify({ type, data })
        });
    }
    
    close() {
        if (window.mockSseSource === this) {
            window.mockSseSource = null;
        }
    }
}

window.EventSource = MockEventSource;

// --- 4. MOCK API ROUTER REQUEST HANDLER ---
async function request(method, endpoint, data = null) {
    // Simulated short latency delay
    await new Promise(resolve => setTimeout(resolve, 150));
    
    const db = getDB();
    const currentUser = getCurrentUserFromToken();
    
    // Auth logic
    if (endpoint === '/api/auth/register' && method === 'POST') {
        const { name, username, email, password } = data;
        if (!name || !username || !email || !password) {
            throw new Error('All fields are required');
        }
        const lowerUsername = username.trim().toLowerCase();
        const lowerEmail = email.trim().toLowerCase();
        if (db.users.some(u => u.username === lowerUsername || u.email === lowerEmail)) {
            throw new Error('Username or Email already exists');
        }
        
        const newUser = {
            id: db.users.length ? Math.max(...db.users.map(u => u.id)) + 1 : 1000,
            username: lowerUsername,
            email: lowerEmail,
            password, 
            name,
            points: 0,
            profile_pic: `https://api.dicebear.com/7.x/adventurer/svg?seed=${lowerUsername}`,
            bio: '',
            skills: '',
            college: '',
            github_username: '',
            linkedin_url: ''
        };
        db.users.push(newUser);
        saveDB(db);
        
        const token = `token_mock_user_${newUser.id}`;
        return { token, user: newUser };
    }
    
    if (endpoint === '/api/auth/login' && method === 'POST') {
        const { username_or_email, password } = data;
        if (!username_or_email || !password) {
            throw new Error('All fields are required');
        }
        const val = username_or_email.trim().toLowerCase();
        const user = db.users.find(u => u.username === val || u.email === val);
        if (!user || user.password !== password) {
            throw new Error('Invalid credentials');
        }
        const token = `token_mock_user_${user.id}`;
        return { token, user };
    }
    
    if (endpoint === '/api/auth/forgot-password' && method === 'POST') {
        const { email } = data;
        if (!email) {
            throw new Error('Email is required');
        }
        const user = db.users.find(u => u.email === email.trim().toLowerCase());
        if (!user) {
            throw new Error('Email not found in our records.');
        }
        user.password = 'reset123';
        saveDB(db);
        return { message: 'Password has been temporarily reset to "reset123". Please log in and change it immediately.' };
    }
    
    // Protected Routes Validation
    if (!currentUser) {
        localStorage.clear();
        setTimeout(() => {
            if (window.location.hash !== '#/login' && window.location.hash !== '#/register' && window.location.hash !== '#/') {
                window.location.hash = '#/login';
            }
        }, 0);
        throw new Error('Unauthorized access. Please login.');
    }
    
    if (endpoint === '/api/users/me' && method === 'GET') {
        return currentUser;
    }
    
    if (endpoint === '/api/users/profile' && method === 'PUT') {
        const { name, bio, skills, college, github_username, linkedin_url, profile_pic } = data;
        if (!name) {
            throw new Error('Name is required');
        }
        const dbUser = db.users.find(u => u.id === currentUser.id);
        dbUser.name = name;
        dbUser.bio = bio;
        dbUser.skills = skills;
        dbUser.college = college;
        dbUser.github_username = github_username;
        dbUser.linkedin_url = linkedin_url;
        dbUser.profile_pic = profile_pic || dbUser.profile_pic;
        
        saveDB(db);
        return dbUser;
    }
    
    if (endpoint === '/api/users/recommendations' && method === 'GET') {
        const currentUserId = currentUser.id;
        const followedIds = db.follows.filter(f => f.follower_id === currentUserId).map(f => f.following_id);
        const recommendations = db.users.filter(u => u.id !== currentUserId && u.id !== 9999 && !followedIds.includes(u.id));
        recommendations.sort((a, b) => (b.points || 0) - (a.points || 0));
        return recommendations.slice(0, 5);
    }
    
    if (endpoint.startsWith('/api/users/profile/') && method === 'GET') {
        const username = endpoint.replace('/api/users/profile/', '');
        const targetUser = db.users.find(u => u.username === username);
        if (!targetUser) {
            throw new Error('User not found');
        }
        const followersCount = db.follows.filter(f => f.following_id === targetUser.id).length;
        const followingCount = db.follows.filter(f => f.follower_id === targetUser.id).length;
        const projectsCount = db.projects.filter(p => p.user_id === targetUser.id).length;
        const isFollowing = db.follows.some(f => f.follower_id === currentUser.id && f.following_id === targetUser.id);
        
        const userProjects = db.projects.filter(p => p.user_id === targetUser.id).map(p => ({
            ...p,
            username: targetUser.username,
            name: targetUser.name,
            profile_pic: targetUser.profile_pic
        })).sort((a, b) => b.id - a.id);
        
        const userPosts = db.posts.filter(p => p.user_id === targetUser.id).map(post => {
            const likesCount = db.likes.filter(l => l.post_id === post.id).length;
            const commentsCount = db.comments.filter(c => c.post_id === post.id).length;
            const isLiked = db.likes.some(l => l.post_id === post.id && l.user_id === currentUser.id);
            return {
                ...post,
                username: targetUser.username,
                name: targetUser.name,
                profile_pic: targetUser.profile_pic,
                likes_count: likesCount,
                comments_count: commentsCount,
                is_liked: isLiked
            };
        }).sort((a, b) => b.id - a.id);
        
        const profileClean = { ...targetUser };
        delete profileClean.password;
        
        return {
            profile: profileClean,
            followers_count: followersCount,
            following_count: followingCount,
            projects_count: projectsCount,
            is_following: isFollowing,
            projects: userProjects,
            posts: userPosts
        };
    }
    
    // Follow Logic
    if (endpoint.startsWith('/api/follows/') && method === 'POST') {
        const followingId = parseInt(endpoint.replace('/api/follows/', ''), 10);
        if (currentUser.id === followingId) {
            throw new Error('You cannot follow yourself');
        }
        if (!db.follows.some(f => f.follower_id === currentUser.id && f.following_id === followingId)) {
            db.follows.push({ follower_id: currentUser.id, following_id: followingId });
            saveDB(db);
            addNotification(followingId, currentUser.id, 'follow', `${currentUser.name} started following you.`);
        }
        return { success: true };
    }
    
    if (endpoint.startsWith('/api/follows/') && method === 'DELETE') {
        const followingId = parseInt(endpoint.replace('/api/follows/', ''), 10);
        db.follows = db.follows.filter(f => !(f.follower_id === currentUser.id && f.following_id === followingId));
        saveDB(db);
        return { success: true };
    }
    
    // Projects Logic
    if (endpoint === '/api/projects' && method === 'GET') {
        return db.projects.map(p => {
            const user = db.users.find(u => u.id === p.user_id) || {};
            return {
                ...p,
                username: user.username,
                name: user.name,
                profile_pic: user.profile_pic
            };
        }).sort((a, b) => b.id - a.id);
    }
    
    if (endpoint === '/api/projects' && method === 'POST') {
        const { title, description, tech_stack, github_link, live_demo, image_url } = data;
        if (!title || !description || !tech_stack) {
            throw new Error('Title, description and tech stack are required');
        }
        const newProj = {
            id: db.projects.length ? Math.max(...db.projects.map(p => p.id)) + 1 : 1,
            user_id: currentUser.id,
            title,
            description,
            tech_stack,
            github_link,
            live_demo,
            image_url,
            created_at: new Date().toISOString()
        };
        db.projects.push(newProj);
        
        const dbUser = db.users.find(u => u.id === currentUser.id);
        dbUser.points = (dbUser.points || 0) + 50;
        
        saveDB(db);
        return { id: newProj.id, message: 'Project uploaded successfully and +50 points awarded!' };
    }
    
    if (endpoint.startsWith('/api/projects/') && method === 'DELETE') {
        const projId = parseInt(endpoint.replace('/api/projects/', ''), 10);
        const proj = db.projects.find(p => p.id === projId);
        if (!proj) {
            throw new Error('Project not found');
        }
        if (proj.user_id !== currentUser.id) {
            throw new Error('Unauthorized');
        }
        db.projects = db.projects.filter(p => p.id !== projId);
        saveDB(db);
        return { success: true, message: 'Project deleted successfully' };
    }
    
    if (endpoint === '/api/projects/generate-description' && method === 'POST') {
        const { title, tech_stack } = data;
        const description = `🚀 **${title || 'Developer Project'}** is a state-of-the-art software application built using the modern tech stack: **${tech_stack || 'React, Node.js'}**.\n\n### Key Architectures & Implementations:\n• **Optimized Frontend Engineering**: Modular local components rendering dynamic panels.\n• **Dynamic User Interfaces**: Seamless CSS styling grids and light/dark theme switches.\n• **Robust State Management**: Client-side storage caching for instant response speeds.`;
        return { description };
    }
    
    // Social Feed Logic
    if (endpoint === '/api/posts' && method === 'GET') {
        return db.posts.map(post => {
            const creator = db.users.find(u => u.id === post.user_id) || {};
            const likesCount = db.likes.filter(l => l.post_id === post.id).length;
            const commentsCount = db.comments.filter(c => c.post_id === post.id).length;
            const isLiked = db.likes.some(l => l.post_id === post.id && l.user_id === currentUser.id);
            
            return {
                ...post,
                username: creator.username,
                name: creator.name,
                profile_pic: creator.profile_pic,
                likes_count: likesCount,
                comments_count: commentsCount,
                is_liked: isLiked
            };
        }).sort((a, b) => b.id - a.id);
    }
    
    if (endpoint === '/api/posts' && method === 'POST') {
        const { content, image_url, code_snippet, code_language } = data;
        if (!content) {
            throw new Error('Post content is required');
        }
        const newPost = {
            id: db.posts.length ? Math.max(...db.posts.map(p => p.id)) + 1 : 1,
            user_id: currentUser.id,
            content,
            image_url,
            code_snippet,
            code_language,
            created_at: new Date().toISOString()
        };
        db.posts.push(newPost);
        saveDB(db);
        
        return {
            ...newPost,
            username: currentUser.username,
            name: currentUser.name,
            profile_pic: currentUser.profile_pic,
            likes_count: 0,
            comments_count: 0,
            is_liked: false
        };
    }
    
    if (endpoint.endsWith('/like') && method === 'POST') {
        const postId = parseInt(endpoint.split('/')[3], 10);
        const post = db.posts.find(p => p.id === postId);
        if (!post) throw new Error('Post not found');
        
        const likeIndex = db.likes.findIndex(l => l.post_id === postId && l.user_id === currentUser.id);
        let isLiked = false;
        if (likeIndex >= 0) {
            db.likes.splice(likeIndex, 1);
        } else {
            db.likes.push({ post_id: postId, user_id: currentUser.id });
            isLiked = true;
            if (post.user_id !== currentUser.id) {
                addNotification(post.user_id, currentUser.id, 'like', `${currentUser.name} liked your post.`, postId);
            }
        }
        saveDB(db);
        const likesCount = db.likes.filter(l => l.post_id === postId).length;
        return { likes_count: likesCount, is_liked: isLiked };
    }
    
    if (endpoint.endsWith('/comment') && method === 'POST') {
        const postId = parseInt(endpoint.split('/')[3], 10);
        const post = db.posts.find(p => p.id === postId);
        if (!post) throw new Error('Post not found');
        
        const { comment } = data;
        if (!comment) throw new Error('Comment content is required');
        
        const newComment = {
            id: db.comments.length ? Math.max(...db.comments.map(c => c.id)) + 1 : 1,
            post_id: postId,
            user_id: currentUser.id,
            comment,
            created_at: new Date().toISOString()
        };
        db.comments.push(newComment);
        saveDB(db);
        
        if (post.user_id !== currentUser.id) {
            addNotification(post.user_id, currentUser.id, 'comment', `${currentUser.name} commented on your post: "${comment.substring(0, 20)}..."`, postId);
        }
        
        return {
            ...newComment,
            username: currentUser.username,
            name: currentUser.name,
            profile_pic: currentUser.profile_pic
        };
    }
    
    if (endpoint.endsWith('/comments') && method === 'GET') {
        const postId = parseInt(endpoint.split('/')[3], 10);
        return db.comments.filter(c => c.post_id === postId).map(c => {
            const user = db.users.find(u => u.id === c.user_id) || {};
            return {
                ...c,
                username: user.username,
                name: user.name,
                profile_pic: user.profile_pic
            };
        }).sort((a, b) => a.id - b.id);
    }
    
    // Chat Message Logic
    if (endpoint.startsWith('/api/chat/history/') && method === 'GET') {
        const otherUserId = parseInt(endpoint.replace('/api/chat/history/', ''), 10);
        return db.messages.filter(m => 
            (m.sender_id === currentUser.id && m.receiver_id === otherUserId) ||
            (m.sender_id === otherUserId && m.receiver_id === currentUser.id)
        ).sort((a, b) => a.id - b.id);
    }
    
    if (endpoint === '/api/chat/send' && method === 'POST') {
        const { receiver_id, message, image_url } = data;
        const recId = parseInt(receiver_id, 10);
        if (!message && !image_url) {
            throw new Error('Message content cannot be empty');
        }
        const newMsg = {
            id: db.messages.length ? Math.max(...db.messages.map(m => m.id)) + 1 : 1,
            sender_id: currentUser.id,
            receiver_id: recId,
            message,
            image_url,
            created_at: new Date().toISOString()
        };
        db.messages.push(newMsg);
        saveDB(db);
        
        if (window.mockSseSource) {
            window.mockSseSource.dispatchUpdate('chat_message', newMsg);
        }
        
        if (recId === 9999) {
            triggerBotReply(currentUser.id, message);
        }
        
        return newMsg;
    }
    
    // Coding Contests Logic
    if (endpoint === '/api/contests' && method === 'GET') {
        return db.contests.map(c => {
            const sub = db.contest_submissions.find(s => s.contest_id === c.id && s.user_id === currentUser.id && s.status === 'PASSED');
            return {
                ...c,
                user_submission: sub ? { status: sub.status, points: sub.points_awarded, submitted_code: sub.submitted_code } : { status: 'UNSOLVED', points: 0 }
            };
        });
    }
    
    if (endpoint === '/api/contests/leaderboard' && method === 'GET') {
        return db.users.map(u => ({
            id: u.id,
            username: u.username,
            name: u.name,
            profile_pic: u.profile_pic,
            points: u.points || 0
        })).sort((a, b) => b.points - a.points);
    }
    
    if (endpoint.endsWith('/submit') && endpoint.includes('/api/contests/') && method === 'POST') {
        const contestId = parseInt(endpoint.split('/')[3], 10);
        const contest = db.contests.find(c => c.id === contestId);
        if (!contest) throw new Error('Contest not found');
        
        const { code } = data;
        if (!code) throw new Error('Code is required');
        
        const alreadySolved = db.contest_submissions.some(s => s.contest_id === contestId && s.user_id === currentUser.id && s.status === 'PASSED');
        const passed = new RegExp(contest.solution_pattern, 'i').test(code);
        
        const status = passed ? 'PASSED' : 'FAILED';
        const pointsAwarded = (passed && !alreadySolved) ? contest.points : 0;
        
        db.contest_submissions.push({
            id: db.contest_submissions.length ? Math.max(...db.contest_submissions.map(s => s.id)) + 1 : 1,
            user_id: currentUser.id,
            contest_id: contestId,
            submitted_code: code,
            status,
            points_awarded: pointsAwarded,
            created_at: new Date().toISOString()
        });
        
        if (pointsAwarded > 0) {
            const dbUser = db.users.find(u => u.id === currentUser.id);
            dbUser.points = (dbUser.points || 0) + pointsAwarded;
            addNotification(currentUser.id, 9999, 'contest', `Contest challenge '${contest.title}' solved successfully! +${pointsAwarded} points earned.`);
        }
        saveDB(db);
        
        return {
            status,
            points_awarded: pointsAwarded,
            message: passed ? 'Challenge Solved!' : 'Solution Failed. Make sure you correctly implement and return the requested logic.'
        };
    }
    
    // Jobs Logic
    if (endpoint === '/api/jobs' && method === 'GET') {
        return db.jobs;
    }
    
    if (endpoint.endsWith('/apply') && endpoint.includes('/api/jobs/') && method === 'POST') {
        const jobId = parseInt(endpoint.split('/')[3], 10);
        const job = db.jobs.find(j => j.id === jobId);
        if (!job) throw new Error('Job not found');
        
        addNotification(currentUser.id, 9999, 'job', `Successfully applied for '${job.title}' at '${job.company}'. The hiring team has been notified!`);
        return { success: true, message: 'Application submitted!' };
    }
    
    // Notifications Logic
    if (endpoint === '/api/notifications' && method === 'GET') {
        return db.notifications.filter(n => n.user_id === currentUser.id).map(n => {
            const sender = db.users.find(u => u.id === n.sender_id) || {};
            return {
                ...n,
                username: sender.username,
                name: sender.name,
                profile_pic: sender.profile_pic
            };
        }).sort((a, b) => b.id - a.id);
    }
    
    if (endpoint === '/api/notifications/read' && method === 'POST') {
        db.notifications.forEach(n => {
            if (n.user_id === currentUser.id) {
                n.is_read = 1;
            }
        });
        saveDB(db);
        return { success: true };
    }
    
    // GitHub Repos Proxied Integration
    if (endpoint.startsWith('/api/github/repos/') && method === 'GET') {
        const username = endpoint.replace('/api/github/repos/', '');
        try {
            const userRes = await fetch(`https://api.github.com/users/${username}`);
            const repoRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=10&sort=updated`);
            
            if (!userRes.ok || !repoRes.ok) {
                throw new Error('GitHub API Error');
            }
            
            const userData = await userRes.json();
            const repoData = await repoRes.json();
            
            const stars = repoData.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
            const reposList = repoData.slice(0, 5).map(r => ({
                name: r.name,
                description: r.description,
                stars: r.stargazers_count || 0,
                forks: r.forks_count || 0,
                language: r.language,
                html_url: r.html_url
            }));
            
            return {
                username,
                followers: userData.followers || 0,
                public_repos: userData.public_repos || 0,
                stars,
                avatar_url: userData.avatar_url,
                repos: reposList
            };
        } catch (e) {
            return {
                is_mock: true,
                username,
                followers: 15,
                public_repos: 12,
                stars: 42,
                avatar_url: `https://api.dicebear.com/7.x/identicon/svg?seed=${username}`,
                repos: [
                    { name: 'react-devconnect-dashboard', description: 'Developer social network UI panels.', stars: 18, forks: 5, language: 'JavaScript', html_url: '#' },
                    { name: 'flask-sqlite-sse-backend', description: 'Real-time SSE notification pipelines and database schemas.', stars: 15, forks: 2, language: 'Python', html_url: '#' },
                    { name: 'algorithm-challenges-python', description: 'Regex parsing coding sandboxes.', stars: 9, forks: 1, language: 'Python', html_url: '#' }
                ]
            };
        }
    }
    
    throw new Error(`Mock endpoint ${method} ${endpoint} not implemented`);
}

export const API = {
    get: (endpoint) => request('GET', endpoint),
    post: (endpoint, data) => request('POST', endpoint, data),
    put: (endpoint, data) => request('PUT', endpoint, data),
    delete: (endpoint) => request('DELETE', endpoint)
};
