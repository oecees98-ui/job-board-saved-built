const list = document.getElementById("jobs");
const savedList = document.getElementById("saved");
const empty = document.getElementById("empty");
const message = document.getElementById("message");
const search = document.getElementById("search");

let jobs = [];
let saved = [];

async function request(path, options) {
  const res = await fetch(path, options);
  if (!res.ok) throw new Error(`${options?.method ?? "GET"} ${path} failed: ${res.status}`);
  return res.status === 204 ? null : res.json();
}

/** Runs an action and tells the person if it fails. */
async function attempt(action) {
  message.textContent = "";
  try {
    await action();
  } catch (err) {
    console.error(err);
    message.textContent = "Something went wrong. Please reload and try again.";
  }
}

function jobItem(job, label, onClick, disabled = false) {
  const li = document.createElement("li");
  const text = document.createElement("span");
  text.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
  const button = document.createElement("button");
  button.textContent = label;
  button.disabled = disabled;
  button.setAttribute("aria-label", `${label}: ${job.title} at ${job.company}`);
  button.addEventListener("click", () => attempt(onClick));
  li.append(text, button);
  return li;
}

function render() {
  const savedIds = new Set(saved.map((job) => job.id));
  list.replaceChildren(
    ...jobs.map((job) => {
      const isSaved = savedIds.has(job.id);
      return jobItem(job, isSaved ? "Saved" : "Save", () => save(job.id), isSaved);
    }),
  );
  savedList.replaceChildren(...saved.map((job) => jobItem(job, "Remove", () => remove(job.id))));
  empty.hidden = saved.length > 0;
}

async function loadSaved() {
  saved = await request("/api/saved");
  render();
}

async function loadJobs() {
  jobs = await request(`/api/jobs?q=${encodeURIComponent(search.value)}`);
  render();
}

async function save(jobId) {
  await request("/api/saved", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobId }),
  });
  await loadSaved();
}

async function remove(jobId) {
  await request(`/api/saved/${encodeURIComponent(jobId)}`, { method: "DELETE" });
  await loadSaved();
}

search.addEventListener("input", () => attempt(loadJobs));
attempt(async () => {
  await loadSaved();
  await loadJobs();
});
