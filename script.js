// ============================================================================
// Portfolio Script (shared by index.html and projects.html)
// Loads projects from projects.json, supports featured mode, filters, and search
// ============================================================================

const projectsGrid = document.getElementById("projects-grid");
const filterBar = document.getElementById("filter-bar");
const searchInput = document.getElementById("project-search");
const countEl = document.getElementById("projects-count");
const themeToggle = document.getElementById("theme-toggle");
const yearEl = document.getElementById("year");

const mode = projectsGrid?.dataset.projectsMode || "all";

let allProjects = [];
let activeCategory = "All";
let searchQuery = "";

// Dynamic copyright year
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Theme management
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("portfolio-theme", theme);
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  }
}

(function initTheme() {
  const saved = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
})();

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });
}

// Build a single project card using safe DOM nodes
function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";

  const meta = document.createElement("div");
  meta.className = "project-meta";

  const category = document.createElement("span");
  category.textContent = project.category || "Project";

  const year = document.createElement("span");
  year.textContent = project.year ? String(project.year) : "";

  meta.append(category, year);

  const title = document.createElement("h3");
  title.textContent = project.title;

  const summary = document.createElement("p");
  summary.className = "project-summary";
  summary.textContent = project.summary;

  const tagList = document.createElement("ul");
  tagList.className = "tag-list";
  (project.tags || []).forEach((tag) => {
    const li = document.createElement("li");
    li.textContent = tag;
    tagList.appendChild(li);
  });

  const links = document.createElement("div");
  links.className = "project-links";

  if (project.repoUrl) {
    const repoLink = document.createElement("a");
    repoLink.href = project.repoUrl;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = "Source →";
    links.appendChild(repoLink);
  }

  if (project.demoUrl) {
    const demoLink = document.createElement("a");
    demoLink.href = project.demoUrl;
    demoLink.target = "_blank";
    demoLink.rel = "noopener noreferrer";
    demoLink.textContent = "Live Demo →";
    links.appendChild(demoLink);
  }

  card.append(meta, title, summary, tagList, links);
  return card;
}

function getVisibleProjects() {
  if (mode === "featured") {
    const featured = allProjects.filter((p) => p.featured);
    return featured.length > 0 ? featured : allProjects.slice(0, 3);
  }

  const q = searchQuery.trim().toLowerCase();

  return allProjects.filter((project) => {
    const matchesCategory =
      activeCategory === "All" || project.category === activeCategory;
    if (!matchesCategory) return false;
    if (!q) return true;

    const haystack = [
      project.title,
      project.summary,
      project.category,
      ...(project.tags || []),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
}

function renderProjects() {
  if (!projectsGrid) return;
  projectsGrid.innerHTML = "";

  const visible = getVisibleProjects();

  if (countEl) {
    countEl.textContent = `Showing ${visible.length} of ${allProjects.length} projects`;
  }

  if (visible.length === 0) {
    const msg = document.createElement("p");
    msg.className = "status-message";
    msg.textContent = "No matching projects found.";
    projectsGrid.appendChild(msg);
    return;
  }

  visible.forEach((project) => {
    projectsGrid.appendChild(createProjectCard(project));
  });
}

function renderFilters() {
  if (!filterBar) return;
  filterBar.innerHTML = "";

  const categories = [
    "All",
    ...new Set(allProjects.map((p) => p.category).filter(Boolean)),
  ];

  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-btn${cat === activeCategory ? " is-active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      renderFilters();
      renderProjects();
    });
    filterBar.appendChild(btn);
  });
}

if (searchInput) {
  searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    renderProjects();
  });
}

async function loadProjects() {
  if (!projectsGrid) return;

  try {
    const response = await fetch("./projects.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    allProjects = await response.json();
    renderFilters();
    renderProjects();
  } catch (error) {
    projectsGrid.innerHTML = "";
    const msg = document.createElement("p");
    msg.className = "status-message";
    msg.textContent =
      "Could not load projects.json. Preview the site with VS Code's Live Server extension instead of opening the HTML file directly.";
    projectsGrid.appendChild(msg);
    console.error("Failed to load projects.json:", error);
  }
}

loadProjects();

// Copy-to-clipboard buttons in Contact section
document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
  const labelEl = btn.querySelector(".copy-btn-text");
  let resetTimer = null;

  btn.addEventListener("click", async () => {
    const value = btn.getAttribute("data-copy");
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      btn.classList.add("is-copied");
      if (labelEl) labelEl.textContent = "Copied";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        btn.classList.remove("is-copied");
        if (labelEl) labelEl.textContent = "Copy";
      }, 1800);
    } catch {
      if (labelEl) labelEl.textContent = "Failed";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (labelEl) labelEl.textContent = "Copy";
      }, 1800);
    }
  });
});

// Contact form validation and direct submission via FormSubmit
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

if (contactForm && formStatus) {
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const subjectInput = document.getElementById("contact-subject");
  const messageInput = document.getElementById("contact-message");
  const honeyInput = document.getElementById("contact-honey");
  const submitBtn = document.getElementById("contact-submit");

  const clearInvalid = (el) => el?.removeAttribute("aria-invalid");
  [nameInput, emailInput, messageInput].forEach((el) => {
    el?.addEventListener("input", () => clearInvalid(el));
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const subject = subjectInput?.value.trim() || "Portfolio inquiry";
    const message = messageInput?.value.trim() || "";
    const honey = honeyInput?.value || "";

    let hasError = false;
    if (!name) {
      nameInput?.setAttribute("aria-invalid", "true");
      hasError = true;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailInput?.setAttribute("aria-invalid", "true");
      hasError = true;
    }
    if (!message) {
      messageInput?.setAttribute("aria-invalid", "true");
      hasError = true;
    }

    if (hasError) {
      formStatus.hidden = false;
      formStatus.classList.add("is-error");
      formStatus.textContent = "Please fill in your name, a valid email address, and a message.";
      return;
    }

    formStatus.hidden = true;
    formStatus.classList.remove("is-error");

    const defaultBtnText = submitBtn?.textContent || "Send Message";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }

    try {
      const response = await fetch("https://formsubmit.co/ajax/nathan@rot26.net", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          _replyto: email,
          _subject: subject,
          message,
          _honey: honey,
          _captcha: "false",
          _template: "table",
        }),
      });

      const data = await response.json().catch(() => ({}));
      const succeeded =
        response.ok && (data.success === true || data.success === "true");

      if (!succeeded) {
        throw new Error(data.message || `Request failed (${response.status})`);
      }

      formStatus.hidden = false;
      formStatus.classList.remove("is-error");
      formStatus.textContent = "Message sent! Thanks for reaching out — I'll get back to you soon.";
      contactForm.reset();
    } catch (error) {
      console.error("Contact form submission failed:", error);
      formStatus.hidden = false;
      formStatus.classList.add("is-error");
      formStatus.textContent =
        "Could not send message right now. Please try again or email nathan@rot26.net directly.";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultBtnText;
      }
    }
  });
}