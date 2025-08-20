// ====== GLOBAL HELPERS ======
function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function toggleCreatePost() {
  let section = document.getElementById("create-post-section");
  section.style.display = section.style.display === "none" ? "block" : "none";
}


// ====== SIGNUP ======
function signup() {
  let username = document.getElementById("signup-username").value.trim();
  let email = document.getElementById("signup-email").value.trim();
  let password = document.getElementById("signup-password").value.trim();

  if (!username || !email || !password) {
    alert("All fields are required!");
    return;
  }

  let users = getData("users");
  if (users.find(u => u.username === username)) {
    alert("Username already exists!");
    return;
  }

  users.push({ username, email, password });
  setData("users", users);

  alert("Signup successful! Please login.");
  window.location.href = "login.html";
}

// ====== LOGIN ======
function login() {
  let username = document.getElementById("login-username").value.trim();
  let password = document.getElementById("login-password").value.trim();

  let users = getData("users");
  let user = users.find(u => u.username === username && u.password === password);

  if (user) {
    localStorage.setItem("currentUser", username);
    window.location.href = "home.html";
  } else {
    alert("Invalid credentials!");
  }
}

// ====== LOGOUT ======
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

// ====== CHECK LOGIN STATUS ======
function checkAuth() {
  let currentUser = localStorage.getItem("currentUser");
  if (!currentUser) {
    window.location.href = "home.html";
  }
}
function addComment(postId) {
  let posts = getData("posts");
  let post = posts.find(p => p.id === postId);
  if (!post) return;

  let input = document.getElementById(`comment-input-${postId}`);
  let commentText = input.value.trim();
  if (!commentText) {
    alert('Comment cannot be empty!');
    return;
  }

  let currentUser = localStorage.getItem("currentUser") || 'anonymous';

  // Add new comment object
  post.comments.push({ user: currentUser, text: commentText });
  setData("posts", posts);
  input.value = "";
  displayPosts();
}


// ====== CREATE POST ======
function createPost() {
  checkAuth();
  let text = document.getElementById("post-text").value.trim();
  let fileInput = document.getElementById("post-image");
  let url = document.getElementById("post-url").value.trim();
  document.getElementById("create-post-section").style.display = "none";
  if (!text && !fileInput.files.length && !url) {
    alert("Post cannot be empty!");
    return;
  }

  let imageData = "";
  if (fileInput.files.length > 0) {
    let file = fileInput.files[0];
    let reader = new FileReader();
    reader.onload = function(e) {
      savePost(text, e.target.result);
    };
    reader.readAsDataURL(file);
  } else {
    savePost(text, url);
  }

  document.getElementById("post-text").value = "";
  document.getElementById("post-url").value = "";
  fileInput.value = "";
}

function savePost(text, imageData) {
  let posts = getData("posts");
  let username = localStorage.getItem("currentUser");

  let newPost = {
    id: Date.now(),
    username,
    text,
    image: imageData,
    likes: [],
    comments: []
  };

  posts.unshift(newPost);
  setData("posts", posts);
  displayPosts();
}

// ====== DISPLAY POSTS ======
function displayPosts() {
  let container = document.getElementById("posts");
  if (!container) return;

  let posts = getData("posts");
  container.innerHTML = "";

  posts.forEach(post => {
    let postDiv = document.createElement("div");
    postDiv.className = "post";

    let currentUser = localStorage.getItem("currentUser");

    // Place the comment HTML here
    let commentsHtml = `
      <div class="comments">
        <div class="comment-list">
          ${post.comments.map(c => `<p>@${c.user}: ${c.text}</p>`).join("")}
        </div>
        <input type="text" id="comment-input-${post.id}" placeholder="Write a comment..." />
        <button onclick="addComment(${post.id})">Comment</button>
      </div>
    `;

    postDiv.innerHTML = `
      <h3>@${post.username}</h3>
      <p>${post.text ? post.text : ""}</p>
      ${post.image ? `<img src="${post.image}" class="post-img"/>` : ""}
      <div class="actions">
        ${post.username === currentUser ? `<button onclick="deletePost(${post.id})">Delete</button>` : ""}
        <button onclick="likePost(${post.id})">❤️ ${post.likes.length}</button>
      </div>
      ${commentsHtml}  <!-- include comments HTML here -->
    `;

    container.appendChild(postDiv);
  });
}


function deletePost(postId) {
  let posts = getData("posts");
  posts = posts.filter(post => post.id !== postId);
  setData("posts", posts);
  displayPosts();
}

function searchPosts() {
  let username = document.getElementById("search-username").value.trim().toLowerCase();
  let container = document.getElementById("posts");
  let posts = getData("posts");
  if(username){
    posts = posts.filter(post => post.username.toLowerCase().includes(username));
  }
  container.innerHTML = "";
  let currentUser = localStorage.getItem("currentUser");
  posts.forEach(post => {
    let postDiv = document.createElement("div");
    postDiv.className = "post";
    postDiv.innerHTML = `
      <h3>@${post.username}</h3>
      <p>${post.text ? post.text : ""}</p>
      ${post.image ? `<img src="${post.image}" class="post-img"/>` : ""}
      <div class="actions">
        ${post.username === currentUser ? `<button onclick="deletePost(${post.id})">Delete</button>` : ""}
      </div>
    `;
    container.appendChild(postDiv);
  });
}

function clearSearch() {
  document.getElementById("search-username").value = "";
  displayPosts();
}

// ====== LIKE POST ======
function likePost(postId) {
  let username = localStorage.getItem("currentUser");
  let posts = getData("posts");
  let post = posts.find(p => p.id === postId);

  if (!post.likes.includes(username)) {
    post.likes.push(username);
    addNotification(post.username, `${username} liked your post`);
  } else {
    post.likes = post.likes.filter(u => u !== username);
  }

  setData("posts", posts);
  displayPosts();
}

// ====== COMMENTS ======
function toggleComments(postId) {
  let div = document.getElementById(`comments-${postId}`);
  div.style.display = div.style.display === "none" ? "block" : "none";
}

function addComment(postId) {
  let input = document.getElementById(`comment-input-${postId}`);
  let text = input.value.trim();
  if (!text) return;

  let username = localStorage.getItem("currentUser");
  let posts = getData("posts");
  let post = posts.find(p => p.id === postId);

  post.comments.push({ user: username, text });
  setData("posts", posts);

  addNotification(post.username, `${username} commented on your post`);

  input.value = "";
  displayPosts();
}

// ====== NOTIFICATIONS ======
function addNotification(user, message) {
  let notifications = getData("notifications");
  notifications.unshift({ id: Date.now(), user, message });
  setData("notifications", notifications);
}

function displayNotifications() {
  let list = document.getElementById("notifications-list");
  if (!list) return;

  let currentUser = localStorage.getItem("currentUser");
  let notifications = getData("notifications").filter(n => n.user === currentUser);

  list.innerHTML = notifications.map(n => `<li>${n.message}</li>`).join("");
}

// ====== PROFILE ======
function displayProfile() {
  let username = localStorage.getItem("currentUser");
  document.getElementById("profile-username").innerText = "@" + username;

  let userPostsContainer = document.getElementById("user-posts");
  let posts = getData("posts").filter(p => p.username === username);

  userPostsContainer.innerHTML = posts.map(p => `
    <div class="post">
      <p>${p.text}</p>
      ${p.image ? `<img src="${p.image}" class="post-img">` : ""}
    </div>
  `).join("");
}

// ====== INIT ON PAGE LOAD ======
document.addEventListener("DOMContentLoaded", () => {
  displayPosts();
  displayNotifications();
  displayProfile();
});
