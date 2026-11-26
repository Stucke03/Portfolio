// ============================================================================
// Portfolio Starter Script
// Loads projects from projects.json, renders category filters, and manages theme
// ============================================================================

const projectsGrid = document.getElementById("projects-grid");
const filterBar = document.getElementById("filter-bar");
const themeToggle = document.getElementById("theme-toggle");
const yearEl = document.getElementById("year");

let allProjects = [];
let activeCategory = "All";

// Set dynamic copyright year
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Theme management (respects saved preference or OS preference)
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

// Build a single project card safely using DOM nodes
function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";

  const meta = document.createElement("div");
  meta.className = "project-meta";

  const category = document.createElement("span");
  category.textContent = project.category || "Project";

  const year = document.createElement("span");
  year.className = "project-year";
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
    repoLink.textContent = "Source Code →";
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

function renderProjects() {
  projectsGrid.innerHTML = "";

  const filtered =
    activeCategory === "All"
      ? allProjects
      : allProjects.filter((p) => p.category === activeCategory);

  if (filtered.length === 0) {
    const msg = document.createElement("p");
    msg.className = "status-message";
    msg.textContent = "No projects found in this category.";
    projectsGrid.appendChild(msg);
    return;
  }

  filtered.forEach((project) => {
    projectsGrid.appendChild(createProjectCard(project));
  });
}

function renderFilters() {
  filterBar.innerHTML = "";
  const categories = ["All", ...new Set(allProjects.map((p) => p.category).filter(Boolean))];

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

async function loadProjects() {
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
      "Could not load projects.json. If you opened index.html directly as a file, run it with VS Code's Live Server extension instead.";
    projectsGrid.appendChild(msg);
    console.error("Failed to load projects.json:", error);
  }
}

loadProjects();