/**
 * Coltekbiz Admin Dashboard Controller
 * URL: /admin (localhost/admin -> coltekbiz.com/admin)
 * Credentials: username = "coltekbiz", password = "Admin"
 * Publishes posts directly to ColtekbizBlog store with immediate real-time sync to /blog.
 */
(function () {
  "use strict";

  const Blog = window.ColtekbizBlog;
  if (!Blog) return;

  // Admin credentials
  const ADMIN_USER = "coltekbiz";
  const ADMIN_PASS = "Admin";
  const AUTH_STORAGE_KEY = "coltekbiz_admin_auth_v1";

  // Login DOM
  const loginScreen = document.getElementById("loginScreen");
  const loginCard = document.getElementById("loginCard");
  const loginForm = document.getElementById("loginForm");
  const loginError = document.getElementById("loginError");
  const usernameInput = document.getElementById("adminUsername");
  const passwordInput = document.getElementById("adminPassword");
  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const rememberCheckbox = document.getElementById("rememberSession");

  // Shell & Nav DOM
  const adminShell = document.getElementById("adminShell");
  const adminSidebar = document.getElementById("adminSidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
  const navItems = document.querySelectorAll(".sidebar-nav .nav-item[data-section]");
  const composerNavLabel = document.getElementById("composerNavLabel");
  const pageHeading = document.getElementById("pageHeading");
  const logoutBtn = document.getElementById("logoutBtn");
  const loggedInUser = document.getElementById("loggedInUser");

  // Sections
  const sections = {
    overview: document.getElementById("section-overview"),
    composer: document.getElementById("section-composer"),
    tools: document.getElementById("section-tools")
  };

  // Overview DOM
  const statTotal = document.getElementById("statTotal");
  const statPublished = document.getElementById("statPublished");
  const statDrafts = document.getElementById("statDrafts");
  const statViews = document.getElementById("statViews");
  const adminSearch = document.getElementById("adminSearch");
  const adminStatusFilter = document.getElementById("adminStatusFilter");
  const adminCategoryFilter = document.getElementById("adminCategoryFilter");
  const adminPostsList = document.getElementById("adminPostsList");
  const quickNewPostBtn = document.getElementById("quickNewPostBtn");
  const bannerWriteBtn = document.getElementById("bannerWriteBtn");

  // Composer DOM
  const postForm = document.getElementById("postForm");
  const editingPostId = document.getElementById("editingPostId");
  const composerModeEyebrow = document.getElementById("composerModeEyebrow");
  const composerHeading = document.getElementById("composerHeading");
  const postTitle = document.getElementById("postTitle");
  const slugPreview = document.getElementById("slugPreview");
  const postExcerpt = document.getElementById("postExcerpt");
  const postContent = document.getElementById("postContent");
  const wordCounter = document.getElementById("wordCounter");
  const postCategory = document.getElementById("postCategory");
  const postAuthor = document.getElementById("postAuthor");
  const postTags = document.getElementById("postTags");
  const postStatus = document.getElementById("postStatus");
  const postFeatured = document.getElementById("postFeatured");
  const publishPostBtn = document.getElementById("publishPostBtn");
  const saveDraftBtn = document.getElementById("saveDraftBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  // Cover upload DOM
  const uploadDropzone = document.getElementById("uploadDropzone");
  const coverFileInput = document.getElementById("coverFileInput");
  const dropzonePlaceholder = document.getElementById("dropzonePlaceholder");
  const coverPreviewBox = document.getElementById("coverPreviewBox");
  const coverPreviewImg = document.getElementById("coverPreviewImg");
  const removeCoverBtn = document.getElementById("removeCoverBtn");
  const coverUrlInput = document.getElementById("coverUrlInput");

  // Composer Preview Tabs
  const composerTabBtns = document.querySelectorAll("[data-composer-tab]");
  const composerPreviewPane = document.getElementById("composerPreviewPane");
  const livePreviewContent = document.getElementById("livePreviewContent");
  const backToEditorBtn = document.getElementById("backToEditorBtn");
  const publishFromPreviewBtn = document.getElementById("publishFromPreviewBtn");

  // Tools DOM
  const exportJsonBtn = document.getElementById("exportJsonBtn");
  const importJsonBtn = document.getElementById("importJsonBtn");
  const importJsonInput = document.getElementById("importJsonInput");
  const resetDemoBtn = document.getElementById("resetDemoBtn");

  // Modal & Toast
  const confirmModal = document.getElementById("confirmModal");
  const confirmTitle = document.getElementById("confirmTitle");
  const confirmMessage = document.getElementById("confirmMessage");
  const confirmCancelBtn = document.getElementById("confirmCancelBtn");
  const confirmOkBtn = document.getElementById("confirmOkBtn");
  const toast = document.getElementById("toast");

  let uploadedCoverDataUrl = "";
  let pendingConfirmAction = null;

  function notify(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(notify._t);
    notify._t = setTimeout(() => toast.classList.remove("show"), 3400);
  }

  /* ==================== AUTHENTICATION ==================== */
  function isAuthenticated() {
    try {
      return (
        sessionStorage.getItem(AUTH_STORAGE_KEY) === ADMIN_USER ||
        localStorage.getItem(AUTH_STORAGE_KEY) === ADMIN_USER
      );
    } catch {
      return false;
    }
  }

  function setAuthenticated(remember) {
    try {
      sessionStorage.setItem(AUTH_STORAGE_KEY, ADMIN_USER);
      if (remember) {
        localStorage.setItem(AUTH_STORAGE_KEY, ADMIN_USER);
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  function clearAuthentication() {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  function showDashboard() {
    loginScreen.classList.add("hidden");
    adminShell.classList.remove("hidden");
    loggedInUser.textContent = ADMIN_USER;
    renderDashboard();
  }

  function showLogin() {
    adminShell.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    loginForm.reset();
    loginError.classList.add("hidden");
    setTimeout(() => usernameInput.focus(), 50);
  }

  togglePasswordBtn.addEventListener("click", () => {
    const isPw = passwordInput.type === "password";
    passwordInput.type = isPw ? "text" : "password";
    togglePasswordBtn.textContent = isPw ? "🙈" : "👁";
    togglePasswordBtn.setAttribute("aria-label", isPw ? "Hide password" : "Show password");
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = usernameInput.value.trim();
    const pass = passwordInput.value;

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      loginError.classList.add("hidden");
      setAuthenticated(rememberCheckbox.checked);
      showDashboard();
      notify("✅ Welcome back, coltekbiz!");
    } else {
      loginError.textContent = "Invalid username or password. Please try again.";
      loginError.classList.remove("hidden");
      loginCard.classList.remove("shake");
      void loginCard.offsetWidth; // trigger reflow for animation
      loginCard.classList.add("shake");
      passwordInput.value = "";
      passwordInput.focus();
    }
  });

  logoutBtn.addEventListener("click", () => {
    clearAuthentication();
    showLogin();
    notify("Signed out of Admin Dashboard.");
  });

  /* ==================== NAVIGATION ==================== */
  function closeMobileSidebar() {
    adminSidebar.classList.remove("open");
    sidebarBackdrop.classList.add("hidden");
  }

  mobileMenuBtn.addEventListener("click", () => {
    adminSidebar.classList.add("open");
    sidebarBackdrop.classList.remove("hidden");
  });

  sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
  sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  function switchSection(sectionKey) {
    Object.keys(sections).forEach(k => {
      sections[k].classList.toggle("hidden", k !== sectionKey);
    });
    navItems.forEach(item => {
      item.classList.toggle("active", item.dataset.section === sectionKey);
    });

    const titles = {
      overview: "Blog Dashboard",
      composer: editingPostId.value ? "Edit Blog Post" : "Publish New Blog Post",
      tools: "Backup & Data Tools"
    };
    pageHeading.textContent = titles[sectionKey] || "Blog Dashboard";
    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const target = item.dataset.section;
      if (target === "composer" && !editingPostId.value) {
        resetComposer();
      }
      switchSection(target);
    });
  });

  function openNewPostComposer() {
    resetComposer();
    switchSection("composer");
    setTimeout(() => postTitle.focus(), 100);
  }

  quickNewPostBtn.addEventListener("click", openNewPostComposer);
  bannerWriteBtn.addEventListener("click", openNewPostComposer);

  /* ==================== POPULATE CATEGORIES ==================== */
  function populateCategories() {
    const optsHtml = Blog.CATEGORIES
      .map(cat => `<option value="${Blog.escapeHtml(cat)}">${Blog.escapeHtml(cat)}</option>`)
      .join("");
    postCategory.innerHTML = optsHtml;
    adminCategoryFilter.innerHTML = `<option value="all">All Categories</option>` + optsHtml;
  }

  /* ==================== OVERVIEW & POSTS LIST ==================== */
  function renderDashboard() {
    const allPosts = Blog.getPosts({ includeDrafts: true });
    const published = allPosts.filter(p => p.status === "published");
    const drafts = allPosts.filter(p => p.status === "draft");
    const totalViews = allPosts.reduce((sum, p) => sum + (Number(p.views) || 0), 0);

    statTotal.textContent = allPosts.length.toLocaleString();
    statPublished.textContent = published.length.toLocaleString();
    statDrafts.textContent = drafts.length.toLocaleString();
    statViews.textContent = totalViews.toLocaleString();

    const q = adminSearch.value.trim().toLowerCase();
    const statusF = adminStatusFilter.value;
    const catF = adminCategoryFilter.value;

    const filtered = allPosts.filter(p => {
      if (statusF !== "all" && p.status !== statusF) return false;
      if (catF !== "all" && p.category !== catF) return false;
      if (q) {
        const hay = `${p.title} ${p.category} ${p.author} ${(p.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      adminPostsList.innerHTML = `
        <div class="admin-empty-list">
          <p>${allPosts.length ? "No posts match your current filters." : "No blog posts yet. Click '+ New Post' to publish your first article!"}</p>
        </div>`;
      return;
    }

    adminPostsList.innerHTML = filtered.map(post => {
      const resolvedCover = Blog.resolveAssetUrl(post.coverImage, true);
      const theme = Blog.getCategoryTheme(post.category);
      const thumbHtml = resolvedCover
        ? `<div class="admin-post-thumb"><img src="${Blog.escapeHtml(resolvedCover)}" alt="" /></div>`
        : `<div class="admin-post-thumb" style="background:${theme.bg}">${theme.icon}</div>`;

      const statusLabel = post.status === "published" ? "Published" : "Draft";
      const toggleStatusLabel = post.status === "published" ? "Unpublish" : "Publish Now";
      const liveHref = `../blog/?post=${encodeURIComponent(post.slug)}`;

      return `
        <div class="admin-post-row" data-id="${Blog.escapeHtml(post.id)}">
          ${thumbHtml}
          <div class="admin-post-info">
            <h4>${Blog.escapeHtml(post.title)}</h4>
            <div class="admin-post-badges">
              <span class="status-badge ${post.status}">${statusLabel}</span>
              <span class="cat-badge">${Blog.escapeHtml(post.category)}</span>
              ${post.featured ? `<span class="featured-star-badge">★ Featured</span>` : ""}
              <span>📅 ${Blog.escapeHtml(Blog.formatDate(post.createdAt))}</span>
              <span>👁 ${Number(post.views || 0).toLocaleString()} reads</span>
            </div>
          </div>
          <div class="admin-post-actions">
            ${post.status === "published"
              ? `<a class="act-btn" href="${liveHref}" target="_blank" rel="noopener">View ↗</a>`
              : ""}
            <button type="button" class="act-btn edit" data-action="edit">Edit</button>
            <button type="button" class="act-btn publish" data-action="toggle-status">${toggleStatusLabel}</button>
            <button type="button" class="act-btn star ${post.featured ? "active" : ""}" data-action="toggle-featured" title="Toggle featured spotlight">★</button>
            <button type="button" class="act-btn danger" data-action="delete">Delete</button>
          </div>
        </div>`;
    }).join("");
  }

  adminSearch.addEventListener("input", renderDashboard);
  adminStatusFilter.addEventListener("change", renderDashboard);
  adminCategoryFilter.addEventListener("change", renderDashboard);

  adminPostsList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const row = btn.closest(".admin-post-row");
    if (!row) return;
    const id = row.dataset.id;
    const action = btn.dataset.action;
    const post = Blog.getPostById(id);
    if (!post) return;

    if (action === "edit") {
      loadPostIntoComposer(post);
    } else if (action === "toggle-status") {
      const nextStatus = post.status === "published" ? "draft" : "published";
      const res = Blog.updatePost(id, { status: nextStatus });
      if (res.ok) {
        renderDashboard();
        notify(nextStatus === "published"
          ? `🚀 "${post.title}" is now live on the Blog!`
          : `📄 "${post.title}" moved to Drafts.`);
      }
    } else if (action === "toggle-featured") {
      const nextFeat = !post.featured;
      const res = Blog.updatePost(id, { featured: nextFeat });
      if (res.ok) {
        renderDashboard();
        notify(nextFeat
          ? `★ "${post.title}" set as Featured Article!`
          : `Removed Featured status from "${post.title}".`);
      }
    } else if (action === "delete") {
      openConfirmModal(
        "Delete Blog Post?",
        `Are you sure you want to permanently delete "${post.title}"? This will immediately remove it from the Blog page.`,
        "Delete Post",
        () => {
          const res = Blog.deletePost(id);
          if (res.ok) {
            if (editingPostId.value === id) resetComposer();
            renderDashboard();
            notify("🗑️ Blog post deleted.");
          }
        }
      );
    }
  });

  /* ==================== COMPOSER & COVER IMAGE ==================== */
  function setComposerTab(mode) {
    composerTabBtns.forEach(b => b.classList.toggle("active", b.dataset.composerTab === mode));
    const isPreview = mode === "preview";
    postForm.classList.toggle("hidden", isPreview);
    composerPreviewPane.classList.toggle("hidden", !isPreview);
    if (isPreview) renderLivePreview();
  }

  composerTabBtns.forEach(b => {
    b.addEventListener("click", () => setComposerTab(b.dataset.composerTab));
  });
  backToEditorBtn.addEventListener("click", () => setComposerTab("write"));
  publishFromPreviewBtn.addEventListener("click", () => {
    setComposerTab("write");
    submitPost("published");
  });

  function getActiveCoverImage() {
    return uploadedCoverDataUrl || coverUrlInput.value.trim();
  }

  function updateCoverPreview(src) {
    if (src) {
      const resolved = Blog.resolveAssetUrl(src, true);
      coverPreviewImg.src = resolved;
      dropzonePlaceholder.classList.add("hidden");
      coverPreviewBox.classList.remove("hidden");
    } else {
      coverPreviewImg.removeAttribute("src");
      coverPreviewBox.classList.add("hidden");
      dropzonePlaceholder.classList.remove("hidden");
    }
  }

  function updateSlugAndWordCount() {
    const slug = Blog.slugify(postTitle.value || "your-post-title");
    slugPreview.textContent = `coltekbiz.com/blog/?post=${slug}`;

    const words = postContent.value.trim().split(/\s+/).filter(Boolean).length;
    const readTime = Blog.estimateReadTime(postContent.value);
    wordCounter.textContent = `${words} ${words === 1 ? "word" : "words"} · ${readTime}`;
  }

  postTitle.addEventListener("input", updateSlugAndWordCount);
  postContent.addEventListener("input", updateSlugAndWordCount);

  // Formatting toolbar buttons
  document.querySelector(".format-toolbar").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fmt]");
    if (!btn) return;
    const fmt = btn.dataset.fmt;
    const el = postContent;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = el.value.slice(start, end);

    let insert = "";
    if (fmt === "h2") insert = `\n## ${selected || "Section Heading"}\n`;
    else if (fmt === "h3") insert = `\n### ${selected || "Subheading"}\n`;
    else if (fmt === "bold") insert = `**${selected || "important text"}**`;
    else if (fmt === "list") insert = `\n- ${selected || "First item"}\n- Second item\n`;
    else if (fmt === "quote") insert = `\n> ${selected || "Key tip or important notice for readers."}\n`;

    el.setRangeText(insert, start, end, "end");
    el.focus();
    updateSlugAndWordCount();
  });

  // Cover upload via click or drag-and-drop
  uploadDropzone.addEventListener("click", (e) => {
    if (e.target.closest("#removeCoverBtn")) return;
    coverFileInput.click();
  });

  uploadDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadDropzone.classList.add("dragover");
  });

  uploadDropzone.addEventListener("dragleave", () => {
    uploadDropzone.classList.remove("dragover");
  });

  uploadDropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadDropzone.classList.remove("dragover");
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  });

  coverFileInput.addEventListener("change", () => {
    const file = coverFileInput.files && coverFileInput.files[0];
    if (file) handleImageFile(file);
    coverFileInput.value = "";
  });

  async function handleImageFile(file) {
    try {
      notify("⏳ Optimizing cover image...");
      const dataUrl = await Blog.compressImage(file, 1200, 0.82);
      uploadedCoverDataUrl = dataUrl;
      coverUrlInput.value = "";
      updateCoverPreview(dataUrl);
      notify("✅ Cover image ready!");
    } catch (err) {
      notify("⚠️ " + (err.message || "Could not process image."));
    }
  }

  coverUrlInput.addEventListener("input", () => {
    uploadedCoverDataUrl = "";
    updateCoverPreview(coverUrlInput.value.trim());
  });

  removeCoverBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    uploadedCoverDataUrl = "";
    coverUrlInput.value = "";
    updateCoverPreview("");
  });

  function renderLivePreview() {
    const title = postTitle.value.trim() || "Untitled Blog Post";
    const category = postCategory.value || "Centre News";
    const author = postAuthor.value.trim() || "Coltekbiz Editorial";
    const content = postContent.value.trim() || "Start writing your article to preview it here...";
    const cover = getActiveCoverImage();
    const resolvedCover = Blog.resolveAssetUrl(cover, true);

    livePreviewContent.innerHTML = `
      <div class="preview-article">
        <span class="cat-badge">${Blog.escapeHtml(category)}</span>
        <h1>${Blog.escapeHtml(title)}</h1>
        <div class="preview-meta">
          <span>✍️ ${Blog.escapeHtml(author)}</span>
          <span>📅 ${Blog.escapeHtml(Blog.formatDate(new Date().toISOString()))}</span>
          <span>⏱ ${Blog.escapeHtml(Blog.estimateReadTime(content))}</span>
        </div>
        ${resolvedCover ? `<img class="preview-cover" src="${Blog.escapeHtml(resolvedCover)}" alt="Cover preview" />` : ""}
        <div class="preview-prose">
          ${Blog.renderContentHtml(content)}
        </div>
      </div>`;
  }

  function resetComposer() {
    editingPostId.value = "";
    postForm.reset();
    postAuthor.value = "Coltekbiz Editorial";
    postStatus.value = "published";
    postFeatured.checked = false;
    uploadedCoverDataUrl = "";
    coverUrlInput.value = "";
    updateCoverPreview("");
    composerModeEyebrow.textContent = "New Article";
    composerHeading.textContent = "Create & Publish Blog Post";
    composerNavLabel.textContent = "Publish New Post";
    publishPostBtn.textContent = "🚀 Publish to Blog Immediately";
    setComposerTab("write");
    updateSlugAndWordCount();
  }

  function loadPostIntoComposer(post) {
    editingPostId.value = post.id;
    postTitle.value = post.title;
    postCategory.value = post.category;
    postAuthor.value = post.author || "Coltekbiz Editorial";
    postExcerpt.value = post.excerpt || "";
    postContent.value = post.content || "";
    postTags.value = (post.tags || []).join(", ");
    postStatus.value = post.status || "published";
    postFeatured.checked = Boolean(post.featured);

    if (post.coverImage && post.coverImage.startsWith("data:")) {
      uploadedCoverDataUrl = post.coverImage;
      coverUrlInput.value = "";
    } else {
      uploadedCoverDataUrl = "";
      coverUrlInput.value = post.coverImage || "";
    }
    updateCoverPreview(post.coverImage || "");

    composerModeEyebrow.textContent = "Editing Article";
    composerHeading.textContent = `Edit: ${post.title}`;
    composerNavLabel.textContent = "Editing Post";
    publishPostBtn.textContent = "💾 Update & Sync Live";
    setComposerTab("write");
    updateSlugAndWordCount();
    switchSection("composer");
  }

  function submitPost(forcedStatus) {
    const title = postTitle.value.trim();
    const content = postContent.value.trim();
    if (!title) {
      notify("⚠️ Please enter a blog post title.");
      postTitle.focus();
      return;
    }
    if (!content) {
      notify("⚠️ Please write the blog post content.");
      postContent.focus();
      return;
    }

    const payload = {
      title,
      category: postCategory.value,
      author: postAuthor.value.trim() || "Coltekbiz Editorial",
      excerpt: postExcerpt.value.trim(),
      content,
      tags: postTags.value,
      coverImage: getActiveCoverImage(),
      status: forcedStatus || postStatus.value,
      featured: postFeatured.checked
    };

    const id = editingPostId.value;
    const res = id ? Blog.updatePost(id, payload) : Blog.createPost(payload);

    if (!res.ok) {
      notify("⚠️ " + (res.error || "Failed to save post."));
      return;
    }

    const isPublished = res.post.status === "published";
    resetComposer();
    renderDashboard();
    switchSection("overview");

    if (id) {
      notify(isPublished
        ? "✅ Post updated and synced live to the Blog page!"
        : "✅ Draft updated.");
    } else {
      notify(isPublished
        ? "🚀 Published! Your new post is live on the Blog page now."
        : "📄 Post saved as draft.");
    }
  }

  postForm.addEventListener("submit", (e) => {
    e.preventDefault();
    submitPost(null);
  });

  saveDraftBtn.addEventListener("click", () => {
    submitPost("draft");
  });

  cancelEditBtn.addEventListener("click", () => {
    resetComposer();
    switchSection("overview");
  });

  /* ==================== BACKUP & DATA TOOLS ==================== */
  exportJsonBtn.addEventListener("click", () => {
    const json = Blog.exportJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coltekbiz-blog-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify("⬇️ Blog backup downloaded!");
  });

  importJsonBtn.addEventListener("click", () => importJsonInput.click());

  importJsonInput.addEventListener("change", () => {
    const file = importJsonInput.files && importJsonInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = Blog.importJSON(reader.result);
      if (res.ok) {
        renderDashboard();
        notify(`✅ Imported ${res.count} blog posts and synced live!`);
      } else {
        notify("⚠️ " + (res.error || "Import failed."));
      }
    };
    reader.readAsText(file);
    importJsonInput.value = "";
  });

  resetDemoBtn.addEventListener("click", () => {
    openConfirmModal(
      "Restore Default Starter Articles?",
      "This will replace current blog posts with the 4 starter Coltekbiz articles. Export a backup first if you want to keep your custom posts.",
      "Restore Defaults",
      () => {
        const res = Blog.resetDemoPosts();
        if (res.ok) {
          resetComposer();
          renderDashboard();
          notify("🔄 Default starter articles restored!");
        }
      }
    );
  });

  /* ==================== CONFIRMATION MODAL ==================== */
  function openConfirmModal(title, message, okLabel, onConfirm) {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    confirmOkBtn.textContent = okLabel || "Confirm";
    pendingConfirmAction = onConfirm;
    confirmModal.classList.remove("hidden");
  }

  function closeConfirmModal() {
    confirmModal.classList.add("hidden");
    pendingConfirmAction = null;
  }

  confirmCancelBtn.addEventListener("click", closeConfirmModal);
  confirmModal.addEventListener("click", (e) => {
    if (e.target === confirmModal) closeConfirmModal();
  });
  confirmOkBtn.addEventListener("click", () => {
    const fn = pendingConfirmAction;
    closeConfirmModal();
    if (typeof fn === "function") fn();
  });

  // Real-time refresh if another tab updates views or posts
  Blog.subscribe(() => {
    if (isAuthenticated()) {
      renderDashboard();
    }
  });

  /* ==================== INIT ==================== */
  populateCategories();
  resetComposer();
  if (isAuthenticated()) {
    showDashboard();
  } else {
    showLogin();
  }
})();
