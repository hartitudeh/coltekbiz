/**
 * Coltekbiz Blog Data Store & Real-Time Sync Engine
 * Pure Vanilla JavaScript (localStorage + BroadcastChannel + Storage Event)
 * Shared by index.html, blog/index.html, and admin/index.html
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "coltekbiz_blog_posts_v1";
  const INIT_KEY = "coltekbiz_blog_initialized_v1";
  const CHANNEL_NAME = "coltekbiz_blog_sync_v1";

  const CATEGORIES = [
    "JAMB & UTME",
    "WAEC & NECO",
    "NYSC & NERD",
    "ICT & Tech",
    "Education Tips",
    "Centre News"
  ];

  const CATEGORY_THEMES = {
    "JAMB & UTME": { bg: "linear-gradient(135deg, #0A2E8A, #1E4FD8)", badge: "#0A2E8A", accent: "#F7931E", icon: "🎓" },
    "WAEC & NECO": { bg: "linear-gradient(135deg, #061B54, #0A2E8A)", badge: "#1E4FD8", accent: "#FF6B00", icon: "📝" },
    "NYSC & NERD": { bg: "linear-gradient(135deg, #0b5d3b, #0A2E8A)", badge: "#0b5d3b", accent: "#F7931E", icon: "🇳🇬" },
    "ICT & Tech": { bg: "linear-gradient(135deg, #1E4FD8, #0f172a)", badge: "#0f172a", accent: "#38bdf8", icon: "🌐" },
    "Education Tips": { bg: "linear-gradient(135deg, #F7931E, #FF6B00)", badge: "#d95d00", accent: "#0A2E8A", icon: "💡" },
    "Centre News": { bg: "linear-gradient(135deg, #0A2E8A, #F7931E)", badge: "#7c2d12", accent: "#F7931E", icon: "📢" }
  };

  const DEFAULT_POSTS = [
    {
      id: "post-jamb-utme-guide",
      slug: "complete-jamb-utme-registration-checklist-and-profile-code-guide",
      title: "Complete JAMB UTME Registration Checklist: NIN, Profile Code & e-PIN Guide",
      category: "JAMB & UTME",
      author: "Coltekbiz Editorial",
      excerpt: "Avoid common registration delays at the CBT centre. Here is everything you need to prepare before walking in for your JAMB UTME or Direct Entry registration.",
      content: `Preparing early for JAMB UTME or Direct Entry registration saves hours of stress and helps prevent costly bio-data mistakes that can affect your admission later.

## 1. Confirm Your NIN Details First
Before generating your JAMB profile code, double-check that your full name, date of birth, gender, and state of origin on your National Identification Number (NIN) slip are 100% accurate. JAMB pulls your biodata directly from NIMC, so any discrepancy must be corrected before registration.

## 2. Generate Your 10-Digit JAMB Profile Code
Use a personal, active phone number (not previously used by another candidate) and send an SMS in this format:
- Text **NIN [space] your 11-digit NIN** to **55019** or **66019**
- Ensure you have at least ₦50 airtime on the line
- Keep the phone number safe throughout your admission process

## 3. Documents to Bring to Coltekbiz CBT Centre
- Your 10-digit JAMB Profile Code
- Active personal email address
- O'Level results (WAEC/NECO/NABTEB) if available, or indicate Awaiting Result
- Choice of 4 institutions and preferred courses
- Passport photograph (also captured live via biometrics at our centre)

> Pro Tip: Always verify your subject combination on the official JAMB IBASS brochure before final submission. Our certified staff at Coltekbiz review every candidate's combination with you before printing your registration slip.

## Fast, Stress-Free Registration at Sangotedo, Ajah
As an accredited JAMB CBT centre, Coltekbiz provides instant JAMB e-PINs, biometric capture, profile code troubleshooting, and official registration slip printing — usually completed in under 20 minutes.`,
      coverImage: "../assets/coltekbiz.jpeg",
      tags: ["JAMB", "UTME", "Profile Code", "CBT Centre"],
      status: "published",
      featured: true,
      views: 428,
      createdAt: "2026-11-28T09:30:00.000Z",
      updatedAt: "2026-11-28T09:30:00.000Z"
    },
    {
      id: "post-waec-neco-checker",
      slug: "how-to-check-waec-and-neco-results-instantly-with-genuine-tokens",
      title: "How to Check Your WAEC & NECO Results Instantly Using Genuine Scratch Cards",
      category: "WAEC & NECO",
      author: "Coltekbiz Exam Desk",
      excerpt: "Step-by-step instructions for checking your WASSCE and NECO results online, how many times a PIN can be used, and how to avoid invalid scratch cards.",
      content: `Result checking season is always exciting, but buying unverified PINs or entering wrong exam details can quickly lock out your card. Follow this simple guide to check and print your results smoothly.

## Checking Your WAEC Result (WASSCE)
- Visit the official WAECDirect portal at **www.waecdirect.org**
- Enter your 10-digit Examination Number (7-digit centre number + 3-digit seat number)
- Select your Examination Year and Examination Type (School Candidate or Private/GCE)
- Enter the Scratch Card Serial Number and PIN, then click Submit

Each genuine WAEC Result Checker PIN allows up to **5 result checks** for a single candidate's exam number.

## Checking Your NECO Result
- Visit **results.neco.gov.ng**
- Select Examination Year and Examination Type (SSCE Internal or External)
- Enter your NECO Token Number and Registration Number
- Click **Check Result** to view and download your official result slip

> Need an instant PIN or Token? You can walk into our Sangotedo centre or order via WhatsApp and receive your verified WAEC PIN, NECO Token, or NABTEB card in seconds.

## Keep Printed & Digital Copies Ready
We recommend printing at least two clear colour copies and saving a PDF copy to your email or cloud drive for university screening and scholarship applications.`,
      coverImage: "",
      tags: ["WAEC", "NECO", "Result Checker", "Scratch Cards"],
      status: "published",
      featured: false,
      views: 315,
      createdAt: "2026-11-21T14:15:00.000Z",
      updatedAt: "2026-11-21T14:15:00.000Z"
    },
    {
      id: "post-nysc-mobilization-tips",
      slug: "nysc-online-registration-and-green-card-checklist-for-graduates",
      title: "NYSC Online Registration & Green Card Checklist for Prospective Corps Members",
      category: "NYSC & NERD",
      author: "Coltekbiz Editorial",
      excerpt: "Heading for NYSC mobilization? Make sure your JAMB matriculation list status, thumbprint biometrics, and call-up documents are error-free.",
      content: `Mobilization for the National Youth Service Corps (NYSC) requires careful attention to detail. Errors made during online registration — especially with biometrics or institution details — can delay your call-up letter.

## Before the NYSC Portal Opens
- Confirm your name appears on the **JAMB Matriculation List**
- Check your institution's Senate Approved List on the NYSC portal
- Prepare an active email address and phone number
- Have a clean, white-background passport photograph ready

## Why Accredited Biometric Capture Matters
NYSC strictly prohibits proxy registration and poor-quality thumbprint scans. At Coltekbiz, we use compliant biometric scanners to ensure your thumbprints capture cleanly on the first attempt so you never run into verification issues at orientation camp.

## Essential Documents to Print Before Camp
- NYSC Green Card (signed)
- Call-Up Letter (colour print, do not laminate!)
- Statement of Result / Certificate and School ID Card
- Medical Fitness Certificate from a government or military hospital

> Reminder: Never laminate your NYSC Call-Up Letter or Green Card — camp officials stamp and sign directly on the original paper copies.

Visit Coltekbiz for complete NYSC registration, NERD documentation, colour printing, and passport photography under one roof.`,
      coverImage: "",
      tags: ["NYSC", "NERD", "Green Card", "Graduates"],
      status: "published",
      featured: false,
      views: 264,
      createdAt: "2026-11-12T11:00:00.000Z",
      updatedAt: "2026-11-12T11:00:00.000Z"
    },
    {
      id: "post-school-cbt-lab-setup",
      slug: "setting-up-a-modern-cbt-computer-lab-for-schools-in-lagos",
      title: "5 Key Essentials for Setting Up a Reliable School CBT & ICT Lab",
      category: "ICT & Tech",
      author: "Coltekbiz ICT Team",
      excerpt: "Planning to build or upgrade a Computer-Based Test lab for your school or organization? Discover the networking, power, and hardware standards that prevent downtime.",
      content: `As secondary schools and training institutions embrace Computer-Based Testing (CBT), building a dependable lab requires more than simply buying desktop computers. Reliability during exam sessions comes down to infrastructure.

## 1. Structured LAN Cabling & Managed Switches
Wi-Fi alone can become unstable when 50 to 250 students submit tests simultaneously. A structured Cat6 wired Local Area Network (LAN) powered by Gigabit managed switches guarantees consistent speed and zero packet drop.

## 2. Dedicated Local Server & Backup Strategy
Hosting exam software on a well-configured local server keeps exams running smoothly even if external internet fluctuates. Always pair it with automated database backups.

## 3. Clean Power Backup (Inverter + Surge Protection)
Power interruptions mid-exam can corrupt candidate sessions. Plan for properly sized inverters/solar backup and dedicated UPS units for servers and network racks.

## 4. CCTV Monitoring & Access Control
For accredited exam centres and modern school labs, high-definition IP CCTV cameras ensure transparency, exam integrity, and equipment security.

## 5. Preventive Maintenance Contracts
Regular OS updates, antivirus protection, dust cleaning, and cable audits keep your lab ready year-round.

> Need expert installation? Coltekbiz designs, cables, configures, and maintains CBT labs, school networks, Wi-Fi hotspots, and CCTV systems across Lagos and beyond. Contact our ICT team for a free site assessment.`,
      coverImage: "",
      tags: ["ICT", "Networking", "CBT Lab", "Schools"],
      status: "published",
      featured: false,
      views: 192,
      createdAt: "2026-11-03T16:45:00.000Z",
      updatedAt: "2026-11-03T16:45:00.000Z"
    }
  ];

  // BroadcastChannel for immediate cross-tab synchronization
  let channel = null;
  try {
    if ("BroadcastChannel" in global) {
      channel = new BroadcastChannel(CHANNEL_NAME);
    }
  } catch (err) {
    channel = null;
  }

  function safeRead() {
    try {
      const initialized = localStorage.getItem(INIT_KEY);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!initialized && !raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_POSTS));
        localStorage.setItem(INIT_KEY, "true");
        return DEFAULT_POSTS.slice();
      }
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error("ColtekbizBlog: Failed to read storage", err);
      return DEFAULT_POSTS.slice();
    }
  }

  function safeWrite(posts, eventType, meta) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
      localStorage.setItem(INIT_KEY, "true");
      const payload = {
        type: eventType || "updated",
        timestamp: Date.now(),
        meta: meta || {}
      };
      if (channel) {
        channel.postMessage(payload);
      }
      return { ok: true };
    } catch (err) {
      console.error("ColtekbizBlog: Failed to save storage", err);
      const isQuota = err && (err.name === "QuotaExceededError" || err.code === 22);
      return {
        ok: false,
        error: isQuota
          ? "Browser storage limit reached. Try using a smaller cover image or an image URL."
          : "Could not save blog post to browser storage."
      };
    }
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 80) || "post";
  }

  function makeUniqueSlug(title, posts, excludeId) {
    const base = slugify(title);
    let candidate = base;
    let counter = 2;
    while (posts.some(p => p.slug === candidate && p.id !== excludeId)) {
      candidate = `${base}-${counter++}`;
    }
    return candidate;
  }

  function generateId() {
    return "post-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function makeExcerpt(content, customExcerpt) {
    const cleanCustom = String(customExcerpt || "").trim();
    if (cleanCustom) return cleanCustom;
    const plain = String(content || "")
      .replace(/^#+\s+/gm, "")
      .replace(/^[-*]\s+/gm, "")
      .replace(/^>\s+/gm, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
    return plain.length > 165 ? plain.slice(0, 162).trim() + "..." : plain;
  }

  function estimateReadTime(content) {
    const words = String(content || "").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.ceil(words / 200));
    return `${mins} min read`;
  }

  function formatDate(isoStr) {
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return "";
      return d.toLocaleDateString("en-NG", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return "";
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatInline(text) {
    let safe = escapeHtml(text);
    // Bold **text**
    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    // Italic *text*
    safe = safe.replace(/(^|[^*])\*(?!\s)(.+?)(?<!\s)\*(?!\*)/g, "$1<em>$2</em>");
    // Inline code `code`
    safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
    return safe;
  }

  /**
   * Renders plain text / lightweight markdown safely into clean HTML blocks
   * Supports: ## headings, ### subheadings, - bullet lists, > blockquotes, **bold**, paragraphs
   */
  function renderContentHtml(rawContent) {
    const lines = String(rawContent || "").replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let inList = false;

    function closeList() {
      if (inList) {
        html.push("</ul>");
        inList = false;
      }
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) {
        closeList();
        continue;
      }

      if (line.startsWith("### ")) {
        closeList();
        html.push(`<h3>${formatInline(line.slice(4))}</h3>`);
      } else if (line.startsWith("## ")) {
        closeList();
        html.push(`<h2>${formatInline(line.slice(3))}</h2>`);
      } else if (line.startsWith("# ")) {
        closeList();
        html.push(`<h2>${formatInline(line.slice(2))}</h2>`);
      } else if (line.startsWith("> ")) {
        closeList();
        html.push(`<blockquote>${formatInline(line.slice(2))}</blockquote>`);
      } else if (line.startsWith("- ") || line.startsWith("* ")) {
        if (!inList) {
          html.push("<ul>");
          inList = true;
        }
        html.push(`<li>${formatInline(line.slice(2))}</li>`);
      } else {
        closeList();
        html.push(`<p>${formatInline(line)}</p>`);
      }
    }

    closeList();
    return html.join("\n");
  }

  function resolveAssetUrl(url, isSubfolder) {
    if (!url) return "";
    const trimmed = String(url).trim();
    if (
      trimmed.startsWith("data:") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("/")
    ) {
      return trimmed;
    }
    // Default stored local paths use "../assets/..."
    if (!isSubfolder && trimmed.startsWith("../")) {
      return trimmed.slice(3);
    }
    if (isSubfolder && trimmed.startsWith("assets/")) {
      return "../" + trimmed;
    }
    return trimmed;
  }

  function getPosts(options) {
    const opts = options || {};
    let posts = safeRead();
    if (!opts.includeDrafts) {
      posts = posts.filter(p => p.status === "published");
    }
    posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return posts;
  }

  function getPostById(id) {
    return safeRead().find(p => p.id === id) || null;
  }

  function getPostBySlug(slug) {
    return safeRead().find(p => p.slug === slug) || null;
  }

  function normalizeTags(tagsInput) {
    if (Array.isArray(tagsInput)) {
      return tagsInput.map(t => String(t).trim()).filter(Boolean);
    }
    return String(tagsInput || "")
      .split(",")
      .map(t => t.trim())
      .filter(Boolean)
      .slice(0, 8);
  }

  function createPost(data) {
    const posts = safeRead();
    const now = new Date().toISOString();
    const id = generateId();
    const post = {
      id,
      slug: makeUniqueSlug(data.title, posts, null),
      title: String(data.title || "").trim(),
      category: CATEGORIES.includes(data.category) ? data.category : "Centre News",
      author: String(data.author || "Coltekbiz Editorial").trim() || "Coltekbiz Editorial",
      excerpt: makeExcerpt(data.content, data.excerpt),
      content: String(data.content || "").trim(),
      coverImage: String(data.coverImage || "").trim(),
      tags: normalizeTags(data.tags),
      status: data.status === "draft" ? "draft" : "published",
      featured: Boolean(data.featured),
      views: 0,
      createdAt: now,
      updatedAt: now
    };

    // If marking as featured, unfeature other posts so only one hero spotlight exists
    if (post.featured) {
      posts.forEach(p => { p.featured = false; });
    }

    posts.unshift(post);
    const result = safeWrite(posts, "post_created", { id: post.id, title: post.title, status: post.status });
    return result.ok ? { ok: true, post } : result;
  }

  function updatePost(id, updates) {
    const posts = safeRead();
    const idx = posts.findIndex(p => p.id === id);
    if (idx === -1) return { ok: false, error: "Post not found." };

    const existing = posts[idx];
    const nextTitle = updates.title !== undefined ? String(updates.title).trim() : existing.title;
    const nextContent = updates.content !== undefined ? String(updates.content).trim() : existing.content;
    const nextFeatured = updates.featured !== undefined ? Boolean(updates.featured) : existing.featured;

    if (nextFeatured) {
      posts.forEach(p => { if (p.id !== id) p.featured = false; });
    }

    const updated = {
      ...existing,
      title: nextTitle,
      slug: nextTitle !== existing.title ? makeUniqueSlug(nextTitle, posts, id) : existing.slug,
      category: updates.category !== undefined && CATEGORIES.includes(updates.category) ? updates.category : existing.category,
      author: updates.author !== undefined ? (String(updates.author).trim() || "Coltekbiz Editorial") : existing.author,
      content: nextContent,
      excerpt: updates.excerpt !== undefined ? makeExcerpt(nextContent, updates.excerpt) : existing.excerpt,
      coverImage: updates.coverImage !== undefined ? String(updates.coverImage).trim() : existing.coverImage,
      tags: updates.tags !== undefined ? normalizeTags(updates.tags) : existing.tags,
      status: updates.status !== undefined ? (updates.status === "draft" ? "draft" : "published") : existing.status,
      featured: nextFeatured,
      updatedAt: new Date().toISOString()
    };

    posts[idx] = updated;
    const result = safeWrite(posts, "post_updated", { id: updated.id, title: updated.title, status: updated.status });
    return result.ok ? { ok: true, post: updated } : result;
  }

  function deletePost(id) {
    const posts = safeRead();
    const target = posts.find(p => p.id === id);
    if (!target) return { ok: false, error: "Post not found." };
    const remaining = posts.filter(p => p.id !== id);
    const result = safeWrite(remaining, "post_deleted", { id, title: target.title });
    return result.ok ? { ok: true } : result;
  }

  function incrementViews(id) {
    const posts = safeRead();
    const idx = posts.findIndex(p => p.id === id);
    if (idx === -1) return;
    posts[idx].views = (Number(posts[idx].views) || 0) + 1;
    safeWrite(posts, "post_viewed", { id });
  }

  function resetDemoPosts() {
    return safeWrite(DEFAULT_POSTS.slice(), "posts_reset", {});
  }

  function exportJSON() {
    return JSON.stringify(safeRead(), null, 2);
  }

  function importJSON(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed)) {
        return { ok: false, error: "Invalid JSON format: expected an array of blog posts." };
      }
      const cleaned = parsed
        .filter(item => item && item.title && item.content)
        .map(item => ({
          id: item.id || generateId(),
          slug: item.slug || slugify(item.title),
          title: String(item.title).trim(),
          category: CATEGORIES.includes(item.category) ? item.category : "Centre News",
          author: String(item.author || "Coltekbiz Editorial").trim(),
          excerpt: makeExcerpt(item.content, item.excerpt),
          content: String(item.content).trim(),
          coverImage: String(item.coverImage || "").trim(),
          tags: normalizeTags(item.tags),
          status: item.status === "draft" ? "draft" : "published",
          featured: Boolean(item.featured),
          views: Number(item.views) || 0,
          createdAt: item.createdAt || new Date().toISOString(),
          updatedAt: item.updatedAt || new Date().toISOString()
        }));

      if (!cleaned.length) {
        return { ok: false, error: "No valid posts found in file." };
      }
      const res = safeWrite(cleaned, "posts_imported", { count: cleaned.length });
      return res.ok ? { ok: true, count: cleaned.length } : res;
    } catch {
      return { ok: false, error: "Could not parse JSON file." };
    }
  }

  /**
   * Compress an uploaded image File to a lightweight Data URL using HTML5 Canvas
   */
  function compressImage(file, maxWidth, quality) {
    const widthLimit = maxWidth || 1200;
    const jpegQuality = quality || 0.82;
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid image file (JPG, PNG, or WebP)."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.onload = function (ev) {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid or corrupted image file."));
        img.onload = function () {
          let w = img.width;
          let h = img.height;
          if (w > widthLimit) {
            h = Math.round((h * widthLimit) / w);
            w = widthLimit;
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          try {
            const dataUrl = canvas.toDataURL("image/jpeg", jpegQuality);
            resolve(dataUrl);
          } catch {
            resolve(ev.target.result);
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /**
   * Subscribe to real-time blog updates from other tabs (e.g., Admin -> Blog)
   */
  function subscribe(callback) {
    if (typeof callback !== "function") return () => {};

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        callback({ type: "storage_sync", timestamp: Date.now() });
      }
    };
    global.addEventListener("storage", onStorage);

    const onMessage = (e) => {
      callback(e.data || { type: "channel_sync", timestamp: Date.now() });
    };
    if (channel) {
      channel.addEventListener("message", onMessage);
    }

    return function unsubscribe() {
      global.removeEventListener("storage", onStorage);
      if (channel) {
        channel.removeEventListener("message", onMessage);
      }
    };
  }

  function getCategoryTheme(category) {
    return CATEGORY_THEMES[category] || CATEGORY_THEMES["Centre News"];
  }

  global.ColtekbizBlog = {
    CATEGORIES,
    getCategoryTheme,
    getPosts,
    getPostById,
    getPostBySlug,
    createPost,
    updatePost,
    deletePost,
    incrementViews,
    resetDemoPosts,
    exportJSON,
    importJSON,
    compressImage,
    subscribe,
    estimateReadTime,
    formatDate,
    escapeHtml,
    renderContentHtml,
    resolveAssetUrl,
    slugify
  };
})(window);
