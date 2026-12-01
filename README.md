# Job Application Dashboard

A React + TypeScript + Vite dashboard for tracking job applications: filter by
status, sort by date, and log new applications.

## Running it

```sh
npm install
npm run dev
```

The app loads sample data from `public/job_applications.json`. Every company
and application in it is fictional.

## Using your own data

Real application data stays out of git and out of production builds:

1. Keep your tracker at `data/job_applications.csv` with the columns
   `company,role,date_applied,source,status,last_update,notes`.
2. Run `npm run data:private` to convert it to
   `public/private/job_applications.json`.
3. Create `.env.development.local` containing:

   ```
   VITE_APPLICATIONS_URL=/private/job_applications.json
   ```

`npm run dev` then shows your data. The CSV, the generated JSON, and the env
file are all gitignored. `npm run build` ignores the env file and removes
`public/private/` from `dist/`, so a build always ships the sample data.
