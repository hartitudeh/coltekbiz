/**
 * Coltekbiz Full Blog Page Controller
 * Renders featured spotlight, filterable/searchable grid, full article reader,
 * and listens for live real-time updates from the Admin Dashboard.
 */
(function () {
  "use strict";

  const Blog = window.ColtekbizBlog;
  if (!Blog) return;

  // DOM references
  const listView = document.getElementById("blogListView");
  const readerView = document.getElementById("articleReaderView");
  const featuredSection = document.getElementById("featuredSection");
  const featuredContainer = document.getElementById("featuredContainer");
  const categoryChips = document.getElementById("categoryChips");
  const blogGrid = document.getElementById("blogGrid");
  const blogEmpty = document.getElementById("blogEmpty");
  const blogEmptyText = document.getElementById("blogEmptyText");
  const resultsCount = document.getElementById("resultsCount");
  const searchInput = document.getElementById("blogSearch");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const sortSelect = document.getElementById("blogSort");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  // Reader DOM
  const backToBlogBtn = document.getElementById("backToBlogBtn");
  const relatedAllBtn = document.getElementById("relatedAllBtn");
  const articleBreadcrumb = document.getElementById("articleBreadcrumb");
  const articleHeader = document.getElementById("articleHeader");
  const articleCoverWrap = document.getElementById("articleCoverWrap");
  const articleProse = document.getElementById("articleProse");
  const articleTagsRow = document.getElementById("articleTagsRow");
  const shareWhatsappBtn = document.getElementById("shareWhatsappBtn");
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  const relatedSection = document.getElementById("relatedSection");
  const relatedGrid = document.getElementById("relatedGrid");

  // Common UI DOM
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  const header = document.getElementById("header");
  const toTop = document.getElementById("toTop");
  const toast = document.getElementById("toast");
  const newsForm = document.getElementById("newsForm");

  let activeCategory = "all";
  let searchQuery = "";
  let sortBy = "newest";
  let currentArticleId = null;

  function notify(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(notify._t);
    notify._t = setTimeout(() => toast.classList.remove("show"), 3400);
  }

  function getCoverHtml(post) {
    const resolved = Blog.resolveAssetUrl(post.coverImage, true);
    if (resolved) {
      return `<img src="${Blog.escapeHtml(resolved)}" alt="${Blog.escapeHtml(post.title)}" loading="lazy" />`;
    }
    const theme = Blog.getCategoryTheme(post.category);
    return `
      <div class="post-cover-fallback" style="background: ${theme.bg};">
        <span class="fallback-ico">${theme.icon}</span>
        <span class="fallback-cat">${Blog.escapeHtml(post.category)}</span>
      </div>`;
  }

  function authorInitials(name) {
    const parts = String(name || "CB").trim().split(/\s+/);
    return ((parts[0]?.[0] || "C") + (parts[1]?.[0] || parts[0]?.[1] || "B")).toUpperCase();
  }

  function renderCategoryChips(allPosts) {
    const counts = { all: allPosts.length };
    Blog.CATEGORIES.forEach(c => { counts[c] = 0; });
    allPosts.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    const items = ["all", ...Blog.CATEGORIES.filter(c => counts[c] > 0 || activeCategory === c)];
    categoryChips.innerHTML = items.map(cat => {
      const label = cat === "all" ? "All Posts" : cat;
      const isActive = activeCategory === cat ? "active" : "";
      return `
        <button type="button" class="blog-cat-chip ${isActive}" data-cat="${Blog.escapeHtml(cat)}">
          ${Blog.escapeHtml(label)}
          <span class="chip-count">${counts[cat] || 0}</span>
        </button>`;
    }).join("");
  }

  function renderCardHtml(post) {
    const readTime = Blog.estimateReadTime(post.content);
    const dateStr = Blog.formatDate(post.createdAt);
    return `
      <article class="blog-card" data-post-slug="${Blog.escapeHtml(post.slug)}" tabindex="0" role="button" aria-label="Read ${Blog.escapeHtml(post.title)}">
        <div class="blog-card-thumb">
          <span class="blog-card-cat">${Blog.escapeHtml(post.category)}</span>
          ${getCoverHtml(post)}
        </div>
        <div class="blog-card-body">
          <div class="blog-card-meta">
            <span>📅 ${Blog.escapeHtml(dateStr)}</span>
            <span>⏱ ${Blog.escapeHtml(readTime)}</span>
          </div>
          <h3>${Blog.escapeHtml(post.title)}</h3>
          <p class="blog-card-excerpt">${Blog.escapeHtml(post.excerpt)}</p>
          <div class="blog-card-footer">
            <span class="blog-card-author">
              <span class="author-dot">${Blog.escapeHtml(authorInitials(post.author))}</span>
              ${Blog.escapeHtml(post.author)}
            </span>
            <span class="read-more-link">Read Article →</span>
          </div>
        </div>
      </article>`;
  }

  function renderListing() {
    const allPublished = Blog.getPosts({ includeDrafts: false });
    renderCategoryChips(allPublished);

    // Pick featured post only when viewing unfiltered "all" with no search
    const showFeatured = activeCategory === "all" && !searchQuery.trim() && allPublished.length > 0;
    let featuredPost = null;

    if (showFeatured) {
      featuredPost = allPublished.find(p => p.featured) || allPublished[0];
      featuredSection.classList.remove("hidden");
      featuredContainer.innerHTML = `
        <article class="featured-card" data-post-slug="${Blog.escapeHtml(featuredPost.slug)}" tabindex="0" role="button">
          <div class="featured-media">
            ${getCoverHtml(featuredPost)}
          </div>
          <div class="featured-body">
            <div class="featured-badges">
              <span class="featured-pill">★ Featured Article</span>
              <span class="cat-pill">${Blog.escapeHtml(featuredPost.category)}</span>
            </div>
            <h2>${Blog.escapeHtml(featuredPost.title)}</h2>
            <p>${Blog.escapeHtml(featuredPost.excerpt)}</p>
            <div class="post-meta-row">
              <span>✍️ ${Blog.escapeHtml(featuredPost.author)}</span>
              <span>📅 ${Blog.escapeHtml(Blog.formatDate(featuredPost.createdAt))}</span>
              <span>⏱ ${Blog.escapeHtml(Blog.estimateReadTime(featuredPost.content))}</span>
              <span>👁 ${Number(featuredPost.views || 0).toLocaleString()} reads</span>
            </div>
            <div>
              <span class="btn btn-orange">Read Full Article →</span>
            </div>
          </div>
        </article>`;
    } else {
      featuredSection.classList.add("hidden");
      featuredContainer.innerHTML = "";
    }

    // Filter
    const q = searchQuery.trim().toLowerCase();
    let filtered = allPublished.filter(post => {
      if (activeCategory !== "all" && post.category !== activeCategory) return false;
      if (q) {
        const hay = [
          post.title,
          post.excerpt,
          post.content,
          post.category,
          post.author,
          (post.tags || []).join(" ")
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Sort
    if (sortBy === "oldest") {
      filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === "popular") {
      filtered.sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0));
    } else {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Avoid duplicating the featured post in the grid if there are multiple posts
    const gridPosts = (featuredPost && filtered.length > 1)
      ? filtered.filter(p => p.id !== featuredPost.id)
      : filtered;

    resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "article" : "articles"}`;

    if (filtered.length === 0) {
      blogGrid.innerHTML = "";
      blogEmpty.classList.remove("hidden");
      blogEmptyText.textContent = allPublished.length === 0
        ? "No blog posts have been published yet. Check back soon!"
        : "Try adjusting your search keywords or selecting another category.";
      resetFiltersBtn.classList.toggle("hidden", allPublished.length === 0);
    } else {
      blogEmpty.classList.add("hidden");
      blogGrid.innerHTML = gridPosts.map(renderCardHtml).join("");
    }
  }

  function openArticle(slug, pushHistory) {
    const post = Blog.getPostBySlug(slug);
    if (!post || post.status !== "published") {
      closeArticle(false);
      notify("Article not found or no longer published.");
      return;
    }

    const isNewOpen = currentArticleId !== post.id;
    currentArticleId = post.id;

    if (isNewOpen) {
      Blog.incrementViews(post.id);
    }
    const freshPost = Blog.getPostById(post.id) || post;

    // Update URL query ?post=slug
    if (pushHistory !== false && window.history && window.history.pushState) {
      const url = new URL(window.location.href);
      url.searchParams.set("post", freshPost.slug);
      window.history.pushState({ slug: freshPost.slug }, "", url.toString());
    }

    document.title = `${freshPost.title} | Coltekbiz Blog`;
    articleBreadcrumb.textContent = `Blog / ${freshPost.category}`;

    articleHeader.innerHTML = `
      <span class="cat-pill">${Blog.escapeHtml(freshPost.category)}</span>
      <h1>${Blog.escapeHtml(freshPost.title)}</h1>
      <div class="article-meta">
        <span>✍️ By <strong>${Blog.escapeHtml(freshPost.author)}</strong></span>
        <span>📅 ${Blog.escapeHtml(Blog.formatDate(freshPost.createdAt))}</span>
        <span>⏱ ${Blog.escapeHtml(Blog.estimateReadTime(freshPost.content))}</span>
        <span>👁 ${Number(freshPost.views || 0).toLocaleString()} reads</span>
      </div>`;

    articleCoverWrap.innerHTML = getCoverHtml(freshPost);
    articleProse.innerHTML = Blog.renderContentHtml(freshPost.content);

    const tags = freshPost.tags || [];
    if (tags.length) {
      articleTagsRow.classList.remove("hidden");
      articleTagsRow.innerHTML = tags
        .map(t => `<span class="article-tag">#${Blog.escapeHtml(t)}</span>`)
        .join("");
    } else {
      articleTagsRow.classList.add("hidden");
      articleTagsRow.innerHTML = "";
    }

    // Share actions
    shareWhatsappBtn.onclick = () => {
      const shareText = encodeURIComponent(`${freshPost.title}\nRead on Coltekbiz Blog: ${window.location.href}`);
      window.open(`https://wa.me/?text=${shareText}`, "_blank", "noopener");
    };

    copyLinkBtn.onclick = () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href)
          .then(() => notify("🔗 Article link copied to clipboard!"))
          .catch(() => notify("Copy the link from your browser address bar."));
      } else {
        notify("Copy the link from your browser address bar.");
      }
    };

    // Related articles
    const allPublished = Blog.getPosts({ includeDrafts: false }).filter(p => p.id !== freshPost.id);
    const sameCat = allPublished.filter(p => p.category === freshPost.category);
    const others = allPublished.filter(p => p.category !== freshPost.category);
    const related = [...sameCat, ...others].slice(0, 2);

    if (related.length) {
      relatedSection.classList.remove("hidden");
      relatedGrid.innerHTML = related.map(renderCardHtml).join("");
    } else {
      relatedSection.classList.add("hidden");
    }

    listView.classList.add("hidden");
    readerView.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeArticle(pushHistory) {
    currentArticleId = null;
    document.title = "Blog & Exam Updates | Coltekbiz Accredited CBT Centre";
    readerView.classList.add("hidden");
    listView.classList.remove("hidden");

    if (pushHistory !== false && window.history && window.history.pushState) {
      const url = new URL(window.location.href);
      url.searchParams.delete("post");
      window.history.pushState({}, "", url.toString());
    }

    renderListing();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Event listeners
  categoryChips.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderListing();
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    clearSearchBtn.classList.toggle("hidden", !searchQuery);
    renderListing();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    searchInput.focus();
    renderListing();
  });

  sortSelect.addEventListener("change", () => {
    sortBy = sortSelect.value;
    renderListing();
  });

  resetFiltersBtn.addEventListener("click", () => {
    activeCategory = "all";
    searchQuery = "";
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    sortBy = "newest";
    sortSelect.value = "newest";
    renderListing();
  });

  // Delegate clicks/Enter on blog cards (featured, grid, related)
  function handleCardActivation(e) {
    const card = e.target.closest("[data-post-slug]");
    if (!card) return;
    openArticle(card.dataset.postSlug, true);
  }

  document.addEventListener("click", handleCardActivation);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const card = e.target.closest("[data-post-slug]");
      if (card) {
        e.preventDefault();
        openArticle(card.dataset.postSlug, true);
      }
    }
  });

  backToBlogBtn.addEventListener("click", () => closeArticle(true));
  relatedAllBtn.addEventListener("click", () => closeArticle(true));

  window.addEventListener("popstate", () => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("post");
    if (slug) {
      openArticle(slug, false);
    } else {
      closeArticle(false);
    }
  });

  // Real-time live sync when admin publishes, edits, or deletes a post!
  Blog.subscribe((event) => {
    if (event && event.type === "post_viewed") return;

    if (currentArticleId) {
      const updated = Blog.getPostById(currentArticleId);
      if (updated && updated.status === "published") {
        openArticle(updated.slug, false);
      } else {
        closeArticle(true);
      }
    } else {
      renderListing();
    }

    if (event && event.type === "post_created" && event.meta && event.meta.status === "published") {
      notify(`🆕 New post published: "${event.meta.title}"`);
    } else if (event && event.type !== "post_viewed") {
      notify("🔄 Blog updated with the latest posts!");
    }
  });

  // Header, mobile nav, back-to-top, newsletter, year
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("open");
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach(a =>
      a.addEventListener("click", () => {
        hamburger.classList.remove("open");
        navLinks.classList.remove("open");
      })
    );
  }

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 20);
    if (toTop) toTop.classList.toggle("show", y > 500);
  });

  if (toTop) {
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  if (newsForm) {
    newsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      notify("🎉 Subscribed to Coltekbiz exam updates!");
    });
  }

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Initial route check (?post=slug)
  const initialSlug = new URLSearchParams(window.location.search).get("post");
  if (initialSlug) {
    openArticle(initialSlug, false);
  } else {
    renderListing();
  }
})();
