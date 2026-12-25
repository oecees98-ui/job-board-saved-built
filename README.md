# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs. Pure functions.
- `jobs.json`: the jobs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Your task

See the work sample brief on insiderOne: add saved jobs (save, list, remove),
with tests, and add a short section to this README about what you built.

## Saved jobs

**What I built.** A Save button on each job, a Saved jobs list with Remove, and
`GET`/`POST /api/saved` and `DELETE /api/saved/:jobId`. Saved jobs are kept in
`saved.json`, so they survive reloads and server restarts.

**Run it.** `npm start`, then open http://localhost:3000. Tests: `npm test`.

**One decision.** The file holds job ids, not copies of jobs. Job details then
come from `jobs.json` only, so a saved job can't go out of date. A job that is
taken down simply stops appearing in the list.

**What I would do next.** Give each student their own list (today everyone
shares one), then move to a database if more than one server process is needed.
