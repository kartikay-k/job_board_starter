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

## Saved jobs

We added Save buttons and a same-page saved-jobs list with remove controls.
Saved job IDs are kept in `saved-jobs.json` through `POST /api/saved`,
`GET /api/saved`, and `DELETE /api/saved/:jobId`.

- **Run:** `npm start`, then open `http://localhost:3000` (Node 20+).
- **Test:** `npm test`.
- **Decision:** Store only job IDs, then look up job details when listing. This
  avoids duplicating job data and keeps saved jobs aligned with `jobs.json`.
- **Next:** Add an undo option after removing a saved job.

AI coding assistance helped implement the feature, UI, tests, and this README
update; the changes were reviewed and tested.
