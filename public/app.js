const list = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");

function describe(job) {
  return `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
}

async function loadSaved() {
  const res = await fetch("/api/saved");
  const jobs = await res.json();
  savedList.replaceChildren();
  for (const job of jobs) {
    const li = document.createElement("li");
    li.append(document.createTextNode(describe(job)));
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", async () => {
      await fetch(`/api/saved/${encodeURIComponent(job.id)}`, { method: "DELETE" });
      await loadSaved();
      await show(search.value);
    });
    li.append(button);
    savedList.append(li);
  }
}

async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();
  const savedRes = await fetch("/api/saved");
  const savedJobs = await savedRes.json();
  const savedIds = new Set(savedJobs.map((job) => job.id));
  list.replaceChildren();
  for (const job of jobs) {
    const li = document.createElement("li");
    li.append(document.createTextNode(describe(job)));
    const button = document.createElement("button");
    button.textContent = savedIds.has(job.id) ? "Saved" : "Save";
    button.disabled = savedIds.has(job.id);
    button.addEventListener("click", async () => {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      await loadSaved();
      await show(search.value);
    });
    li.append(button);
    list.append(li);
  }
}

search.addEventListener("input", () => show(search.value));
Promise.all([show(), loadSaved()]);
