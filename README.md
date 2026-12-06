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

- Added Save buttons and a Saved jobs list with remove controls on the job page.
- `POST /api/saved` saves a job, `GET /api/saved` lists saved job records, and
  `DELETE /api/saved/:jobId` removes one. Saved job IDs are stored in
  `saved-jobs.json` and persist across server restarts.
- Run with Node 20 or newer: `npm start`, then open `http://localhost:3000`.
  Run the tests with `npm test`.
- Decision: store only job IDs in JSON, then load the current job details when
  listing. This avoids copying job data and keeps saved entries aligned with
  the jobs source file.
- Next: add a confirmation or undo option for removing a saved job.
- Tooling note: AI coding assistance was used to implement the API, interface,
  tests, and this README update; the changes were reviewed and tested.
