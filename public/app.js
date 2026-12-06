const list = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");
const resultCount = document.getElementById("result-count");
const jobsCaption = document.getElementById("jobs-caption");
const savedCount = document.getElementById("saved-count");
const notice = document.getElementById("notice");

let latestRequest = 0;
let debounceTimer;

function describeStipend(job) {
  return `Rs ${job.stipend.toLocaleString("en-IN")} / month`;
}

function setNotice(message = "", kind = "success") {
  notice.textContent = message;
  notice.dataset.kind = kind;
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

function addDetail(parent, text) {
  const detail = document.createElement("span");
  detail.className = "job-detail";
  const dot = document.createElement("span");
  dot.className = "detail-dot";
  dot.setAttribute("aria-hidden", "true");
  detail.append(dot, document.createTextNode(text));
  parent.append(detail);
}

function renderJobs(jobs, savedIds) {
  list.replaceChildren();
  resultCount.textContent = String(jobs.length);
  jobsCaption.textContent = jobs.length === 1 ? "1 role to explore" : `${jobs.length} roles to explore`;

  if (jobs.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    const heading = document.createElement("strong");
    heading.textContent = "Nothing just yet.";
    empty.append(heading, document.createTextNode("Try another search — the right opportunity may be around the corner."));
    list.append(empty);
    list.setAttribute("aria-busy", "false");
    return;
  }

  for (const job of jobs) {
    const item = document.createElement("li");
    item.className = "job-item";

    const content = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "job-title";
    title.textContent = job.title;
    const company = document.createElement("p");
    company.className = "job-company";
    company.textContent = job.company;
    const details = document.createElement("div");
    details.className = "job-details";
    addDetail(details, job.location);
    addDetail(details, describeStipend(job));
    content.append(title, company, details);

    const isSaved = savedIds.has(job.id);
    const button = document.createElement("button");
    button.className = `job-action${isSaved ? " is-saved" : ""}`;
    button.type = "button";
    button.textContent = isSaved ? "Saved" : "Save";
    button.disabled = isSaved;
    button.setAttribute("aria-label", isSaved ? `${job.title} at ${job.company} is saved` : `Save ${job.title} at ${job.company}`);
    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "Saving…";
      setNotice("");
      try {
        const response = await fetch("/api/saved", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jobId: job.id }),
        });
        if (!response.ok) throw new Error("Could not save this job. Please try again.");
        const updated = await refreshBoard(search.value);
        setNotice(updated ? `${job.title} was added to your saved jobs.` : "The job was saved, but the list couldn’t refresh. Please try again.", updated ? "success" : "error");
      } catch {
        button.disabled = false;
        button.textContent = "Save";
        setNotice("Could not save this job. Please try again.", "error");
      }
    });

    item.append(content, button);
    list.append(item);
  }
  list.setAttribute("aria-busy", "false");
}

function renderSaved(jobs) {
  savedList.replaceChildren();
  savedCount.textContent = `${jobs.length} saved`;
  if (jobs.length === 0) {
    const empty = document.createElement("li");
    empty.className = "saved-empty";
    const heading = document.createElement("strong");
    heading.textContent = "Your shortlist starts here.";
    empty.append(heading, document.createTextNode("Save a role that catches your eye and it’ll be waiting here."));
    savedList.append(empty);
    savedList.setAttribute("aria-busy", "false");
    return;
  }

  for (const job of jobs) {
    const item = document.createElement("li");
    item.className = "saved-item";
    const title = document.createElement("h3");
    title.className = "saved-title";
    title.textContent = job.title;
    const company = document.createElement("p");
    company.className = "saved-company";
    company.textContent = job.company;
    const meta = document.createElement("p");
    meta.className = "saved-meta";
    meta.textContent = `${job.location} · ${describeStipend(job)}`;
    const button = document.createElement("button");
    button.className = "remove-button";
    button.type = "button";
    button.textContent = "Remove";
    button.setAttribute("aria-label", `Remove ${job.title} at ${job.company} from saved jobs`);
    button.addEventListener("click", async () => {
      button.disabled = true;
      setNotice("");
      try {
        const response = await fetch(`/api/saved/${encodeURIComponent(job.id)}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Could not remove this job. Please try again.");
        const updated = await refreshBoard(search.value);
        setNotice(updated ? `${job.title} was removed from your saved jobs.` : "The job was removed, but the list couldn’t refresh. Please try again.", updated ? "success" : "error");
      } catch {
        button.disabled = false;
        setNotice("Could not remove this job. Please try again.", "error");
      }
    });
    item.append(title, company, meta, button);
    savedList.append(item);
  }
  savedList.setAttribute("aria-busy", "false");
}

async function refreshBoard(query = "") {
  const requestId = ++latestRequest;
  list.setAttribute("aria-busy", "true");
  savedList.setAttribute("aria-busy", "true");
  try {
    const [jobs, savedJobs] = await Promise.all([
      getJson(`/api/jobs?q=${encodeURIComponent(query)}`),
      getJson("/api/saved"),
    ]);
    if (requestId !== latestRequest) return false;
    const savedIds = new Set(savedJobs.map((job) => job.id));
    renderJobs(jobs, savedIds);
    renderSaved(savedJobs);
    return true;
  } catch {
    if (requestId !== latestRequest) return false;
    list.setAttribute("aria-busy", "false");
    savedList.setAttribute("aria-busy", "false");
    setNotice("We couldn’t load the opportunities just now. Please try again.", "error");
    if (list.childElementCount === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = "Opportunities are temporarily unavailable.";
      list.append(empty);
    }
    return false;
  }
}

search.addEventListener("input", () => {
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => refreshBoard(search.value), 160);
});

refreshBoard();
