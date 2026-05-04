// Mobile menu toggle
const menuBtn = document.getElementById('menuBtn');
const mainNav = document.getElementById('mainNav');

if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    mainNav.classList.toggle('active');
  });
}

// Firebase configuration (REPLACE WITH YOUR FIREBASE CONFIG)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "visasureguide.firebaseapp.com",
  projectId: "visasureguide",
  storageBucket: "visasureguide.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase if not already initialized
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

// ============ BLOG FUNCTIONS ============

// Load all blog posts for blog.html page
async function loadAllBlogPosts() {
  const container = document.getElementById('blogPostsContainer');
  if (!container) return;
  
  try {
    const snapshot = await db.collection('blogPosts').orderBy('date', 'desc').get();
    
    if (snapshot.empty) {
      container.innerHTML = '<p style="text-align:center;">No blog posts yet. Check back soon!</p>';
      return;
    }
    
    container.innerHTML = '';
    snapshot.forEach(doc => {
      const post = doc.data();
      container.innerHTML += `
        <div class="blog-card">
          <div class="blog-card-content">
            <div class="blog-date">📅 ${post.date}</div>
            <h3>${escapeHtml(post.title)}</h3>
            <p>${escapeHtml(post.excerpt.substring(0, 120))}...</p>
            <a href="blog-post.html?id=${doc.id}" class="read-more">Read More →</a>
          </div>
        </div>
      `;
    });
  } catch (error) {
    console.error('Error loading posts:', error);
    container.innerHTML = '<p style="text-align:center;">Error loading posts. Please try again later.</p>';
  }
}

// Load blog preview for homepage (3 latest posts)
async function loadBlogPreview() {
  const container = document.getElementById('blogPreview');
  if (!container) return;
  
  try {
    const snapshot = await db.collection('blogPosts').orderBy('date', 'desc').limit(3).get();
    
    if (snapshot.empty) {
      container.innerHTML = '<p style="text-align:center;">Check back soon for new articles!</p>';
      return;
    }
    
    container.innerHTML = '';
    snapshot.forEach(doc => {
      const post = doc.data();
      container.innerHTML += `
        <div class="blog-card">
          <div class="blog-card-content">
            <div class="blog-date">📅 ${post.date}</div>
            <h3>${escapeHtml(post.title)}</h3>
            <p>${escapeHtml(post.excerpt.substring(0, 100))}...</p>
            <a href="blog-post.html?id=${doc.id}" class="read-more">Read More →</a>
          </div>
        </div>
      `;
    });
  } catch (error) {
    console.error('Error loading preview:', error);
    container.innerHTML = '<p style="text-align:center;">Unable to load latest posts.</p>';
  }
}

// Load single blog post for blog-post.html
async function loadSingleBlogPost() {
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get('id');
  const container = document.getElementById('singlePostContent');
  
  if (!container) return;
  
  if (!postId) {
    container.innerHTML = '<h2>Post not found</h2><p>No post ID specified.</p>';
    return;
  }
  
  try {
    const doc = await db.collection('blogPosts').doc(postId).get();
    
    if (!doc.exists) {
      container.innerHTML = '<h2>Post not found</h2><p>The article you\'re looking for doesn\'t exist.</p>';
      return;
    }
    
    const post = doc.data();
    container.innerHTML = `
      <article>
        <h1>${escapeHtml(post.title)}</h1>
        <p style="color: #f5a623; margin-bottom: 30px;">📅 Published: ${post.date}</p>
        ${post.image ? `<img src="${post.image}" alt="${escapeHtml(post.title)}" style="width: 100%; max-height: 400px; object-fit: cover; border-radius: 16px; margin-bottom: 30px;">` : ''}
        <div style="font-size: 1.1rem; line-height: 1.8;">
          ${post.content}
        </div>
      </article>
    `;
  } catch (error) {
    console.error('Error loading post:', error);
    container.innerHTML = '<h2>Error</h2><p>Unable to load the requested post.</p>';
  }
}

// Helper function to escape HTML
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Export functions for use in HTML pages
window.loadAllBlogPosts = loadAllBlogPosts;
window.loadBlogPreview = loadBlogPreview;
window.loadSingleBlogPost = loadSingleBlogPost;