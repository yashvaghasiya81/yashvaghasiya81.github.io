const USERNAME = "yashvaghasiya81";

const FEATURED_OVERRIDES = {
  "finrecon-databricks": {
    description: "Financial reconciliation platform built with Databricks, PySpark, Delta Lake, and automated data workflows.",
    language: "Python"
  },
  "automated-medallion-architecture": {
    description: "Metadata-driven data ingestion framework automating Bronze, Silver, and Gold lakehouse processing.",
    language: "Python"
  }
};

const TOOLS = [
  { name: "Microsoft Fabric", detail: "Lakehouse, Synapse Data Warehouse, Dataflow Gen2, Eventstream & KQL Eventhouse" },
  { name: "PySpark & Databricks", detail: "Distributed ETL pipelines, Delta Lake optimization, and schema validation" },
  { name: "Python", detail: "Data engineering automation, FastAPI microservices, and LLM orchestration" },
  { name: "Azure Data Factory", detail: "Hybrid cloud-to-on-prem ingestion pipelines and watermark incremental loads" },
  { name: "SQL & T-SQL", detail: "Dimensional modeling, SCD Type 2 warehousing, and query performance tuning" },
  { name: "Azure AI & RAG", detail: "Vector embeddings, hybrid retrieval, agentic workflows, and MCP integrations" },
  { name: "Power BI", detail: "Semantic models, DirectLake reporting, and DAX time-intelligence analytics" },
  { name: "Docker & Git", detail: "Containerized pipelines and automated CI/CD deployment workflows" }
];

// 1. Typewriter Hero Prompt
const commands = [
  "whoami --role 'Azure Data & AI Engineer'",
  "spark-submit --deploy-mode cluster medallion_etl.py",
  "python run_rag_agent.py --index fabric-lakehouse"
];
let cmdIdx = 0, charIdx = 0, deleting = false;
const typeEl = document.getElementById("typewriter");

function tickTypewriter() {
  const current = commands[cmdIdx];
  typeEl.textContent = deleting ? current.slice(0, --charIdx) : current.slice(0, ++charIdx);
  if (!deleting && charIdx === current.length) {
    deleting = true;
    setTimeout(tickTypewriter, 1800);
    return;
  }
  if (deleting && charIdx === 0) {
    deleting = false;
    cmdIdx = (cmdIdx + 1) % commands.length;
  }
  setTimeout(tickTypewriter, deleting ? 30 : 55);
}
tickTypewriter();

// 2. Load Contribution Calendar (from daily GitHub Action JSON, with fallback)
async function initContributions() {
  let days = [];
  let totalContributions = 0;

  try {
    const res = await fetch("data/contributions.json", { cache: "no-store" });
    if (!res.ok) throw new Error("No local contribution JSON yet");
    const data = await res.json();
    days = data.days || [];
    totalContributions = data.totalContributions || 0;
  } catch {
    // Fallback 365-day placeholder until first GitHub Action run completes
    const today = new Date();
    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      days.push({ date: d.toISOString().slice(0, 10), count: 0 });
    }
  }

  renderHeatmap(days, totalContributions);
}

function getLevel(count) {
  if (count === 0) return "l0";
  if (count <= 2) return "l1";
  if (count <= 5) return "l2";
  if (count <= 9) return "l3";
  return "l4";
}

function renderHeatmap(days, totalContributions) {
  const grid = document.getElementById("heatmap-grid");
  const monthRow = document.getElementById("month-labels");
  const tooltip = document.getElementById("tooltip");
  const banner = document.getElementById("selected-day-banner");

  grid.innerHTML = "";
  monthRow.innerHTML = "";

  let activeDays = 0;
  let currentStreak = 0;
  let bestStreak = 0;
  let peakDay = { date: "—", count: 0 };

  days.forEach((d) => {
    if (d.count > 0) {
      activeDays++;
      currentStreak++;
      if (currentStreak > bestStreak) bestStreak = currentStreak;
      if (d.count > peakDay.count) peakDay = d;
    } else {
      currentStreak = 0;
    }
  });

  document.getElementById("stat-total").textContent = totalContributions.toLocaleString();
  document.getElementById("stat-active-days").textContent = `${activeDays} active coding days`;
  document.getElementById("stat-streak").textContent = `${bestStreak}d`;
  document.getElementById("stat-peak").textContent = peakDay.count;
  document.getElementById("stat-peak-date").textContent = peakDay.count > 0 ? `On ${peakDay.date}` : "Waiting for sync";

  // Month headers
  let lastMonth = "";
  days.forEach((d, idx) => {
    if (idx % 7 === 0) {
      const m = new Date(d.date + "T00:00:00").toLocaleString("en-US", { month: "short" });
      const span = document.createElement("span");
      if (m !== lastMonth) {
        span.textContent = m;
        lastMonth = m;
      }
      monthRow.appendChild(span);
    }
  });

  // Day squares
  days.forEach((d) => {
    const cell = document.createElement("div");
    cell.className = `day-cell ${getLevel(d.count)}`;
    cell.dataset.date = d.date;
    cell.dataset.count = d.count;

    const formattedDate = new Date(d.date + "T00:00:00").toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    cell.addEventListener("mouseenter", (e) => {
      tooltip.innerHTML = `<strong>${d.count} contribution${d.count === 1 ? "" : "s"}</strong> on ${formattedDate}`;
      tooltip.classList.remove("hidden");
      moveTooltip(e);
    });

    cell.addEventListener("mousemove", moveTooltip);

    cell.addEventListener("mouseleave", () => {
      tooltip.classList.add("hidden");
    });

    cell.addEventListener("click", () => {
      document.querySelectorAll(".day-cell.selected").forEach((el) => el.classList.remove("selected"));
      cell.classList.add("selected");
      banner.innerHTML = `Selected: <strong>${formattedDate}</strong> — <span style="color:var(--accent);font-weight:600">${d.count} contribution${d.count === 1 ? "" : "s"}</span>`;
    });

    grid.appendChild(cell);
  });

  function moveTooltip(e) {
    tooltip.style.left = `${Math.min(e.clientX + 14, window.innerWidth - 260)}px`;
    tooltip.style.top = `${e.clientY - 38}px`;
  }

  // Filter buttons
  document.querySelectorAll("#heatmap-section .pill, .heatmap-section .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".heatmap-section .pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.filter;
      document.querySelectorAll(".day-cell").forEach((cell) => {
        const count = Number(cell.dataset.count);
        const show =
          mode === "all" ||
          (mode === "active" && count > 0) ||
          (mode === "high" && count >= 5);
        cell.classList.toggle("dimmed", !show);
      });
    });
  });
}

// 3. Load Live Repositories from GitHub Public API
async function initRepos() {
  const grid = document.getElementById("projects-grid");
  try {
    const res = await fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`);
    const repos = await res.json();
    const publicRepos = repos.filter((r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase());

    document.getElementById("stat-repos").textContent = publicRepos.length;

    // Prioritize featured repos first, then most recently pushed
    publicRepos.sort((a, b) => {
      const aFeat = FEATURED_OVERRIDES[a.name] ? 1 : 0;
      const bFeat = FEATURED_OVERRIDES[b.name] ? 1 : 0;
      return bFeat - aFeat || b.stargazers_count - a.stargazers_count;
    });

    const topRepos = publicRepos.slice(0, 6);

    function drawRepos(langFilter) {
      grid.innerHTML = "";
      topRepos
        .filter((r) => langFilter === "ALL" || (r.language || "Other") === langFilter)
        .forEach((repo) => {
          const override = FEATURED_OVERRIDES[repo.name];
          const desc = override?.description || repo.description || "Data & AI engineering repository.";
          const lang = override?.language || repo.language || "Code";

          const card = document.createElement("a");
          card.className = "project-card";
          card.href = repo.html_url;
          card.target = "_blank";
          card.rel = "noopener";
          card.innerHTML = `
            <div>
              <div class="project-title">${repo.name}</div>
              <p class="project-desc">${desc}</p>
            </div>
            <div class="project-meta">
              <span class="lang-badge"><span class="lang-dot"></span>${lang} · ★ ${repo.stargazers_count}</span>
              <span class="open-link">open repo →</span>
            </div>
          `;
          grid.appendChild(card);
        });
    }

    drawRepos("ALL");

    document.querySelectorAll("#repo-filters .pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#repo-filters .pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        drawRepos(btn.dataset.lang);
      });
    });
  } catch {
    grid.innerHTML = `<p class="muted-hint">Unable to reach GitHub API right now.</p>`;
  }
}

// 4. Interactive Tools Matrix
function initTools() {
  const container = document.getElementById("tools-grid");
  const detailEl = document.getElementById("tool-detail");

  TOOLS.forEach((t) => {
    const btn = document.createElement("button");
    btn.className = "tool-pill";
    btn.textContent = t.name;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tool-pill").forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
      detailEl.textContent = `${t.name}: ${t.detail}`;
    });
    container.appendChild(btn);
  });
}

initContributions();
initRepos();
initTools();