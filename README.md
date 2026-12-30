# Ration Setu

Ration Setu is a student prototype for making Fair Price Shop (FPS) ration
distribution easier to access and less crowded.

## The idea

Online bookings and in-shop QR tokens both enter **one shared queue**. A
beneficiary can check their ration information and queue status; a dealer can
call the next token and record a distribution. This shared queue is the main
idea to explain in a presentation.

## How this demo works

- The interface is built with React and Vite.
- The user interface opens in Hindi by default and includes a site-wide toggle
  for switching the interface to English. Public service shortcuts open the
  selected service after the user chooses a sample beneficiary profile.
- Sample beneficiary records are provided by
  `frontend/app/services/beneficiaryRepository.js`.
- Queue actions and demo activity are stored in the browser, so the demo works
  without a database or API.
- Sign-in screens and data are demonstrations only; they are not real
  authentication or government data.
- After signing in, portal switching is hidden. Use the portal's logout action to
  return to the portal-selection screen before entering another role.

To try the demo, start it with `npm run dev`. Choose a sample beneficiary,
shop operator, or district administration account from the visible account
cards. Public service shortcuts take the beneficiary directly to the selected
service after profile selection. For beneficiary sign-in, any six-digit OTP
works in this prototype. Logout returns to portal selection rather than
switching directly to the beneficiary home screen.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with:

```bash
npm run build
```

The built website is written to `dist/`.

## Deploy the demo to Vercel

1. Create a GitHub repository and upload the **contents** of this project
   folder, including `package.json` and `index.html` at the repository root.
2. In Vercel, choose **Add New → Project** and import that GitHub repository.
3. Use the Vite defaults: build command `npm run build`, output directory
   `dist`, and no environment variables for the demo.
4. Deploy. Later pushes to the connected GitHub branch will trigger new
   deployments.

The Vercel deployment is the frontend demo. Do not set
`VITE_BENEFICIARY_API_URL` unless a separately hosted API is ready; without it,
the app uses its local sample records.

## Project file and folder guide

```text
Ration-setu-master-master/             Project root; frontend, optional API, and setup files
├── frontend/                          All browser application source and visual assets
│   ├── app/                           React application code
│   │   ├── App.jsx                    Top-level React wrapper that renders RationSetuApp
│   │   ├── i18n.js                    English translations for the site-wide language toggle
│   │   ├── main.jsx                   Starts React and imports the global CSS
│   │   ├── components/                Screens, navigation, demo data, and portal behavior
│   │   │   └── RationSetuApp.jsx      Main beneficiary, dealer, and admin demo application
│   │   └── services/                  Frontend data and external-service adapters
│   │       ├── beneficiaryRepository.js Demo beneficiary data and optional beneficiary API calls
│   │       └── whatsappRepository.js  Optional Supabase persistence for demo message records
│   ├── assets/                        Images used by the frontend
│   │   ├── login-bg.png               Login-screen background image
│   │   └── ration-setu-logo.png       Project logo and browser icon image
│   └── css/                           Global stylesheets
│       └── index.css                  Tailwind directives and base page styles
├── backend/                           Optional Express and MongoDB backend prototype
│   ├── server.js                      API routes for beneficiary lookup and token operations
│   ├── models.js                      Mongoose schemas, indexes, and database connection
│   ├── seed.js                        Loads sample beneficiary records into MongoDB
│   └── README.md                      Hindi explanation of the backend for presentations
├── index.html                         Browser document, page metadata, and React mount element
├── package.json                       Project scripts and direct dependency declarations
├── package-lock.json                  Exact dependency versions for repeatable installs
├── vite.config.js                     Vite React plugin and production build settings
├── tailwind.config.js                 Files scanned by Tailwind for utility classes
├── postcss.config.js                  PostCSS plugins used to process Tailwind CSS
├── .env.example                       Example environment-variable names and local defaults
├── .gitignore                         Files and folders Git should not upload
├── dist/                              Generated production website created by npm run build
└── node_modules/                      Installed packages created by npm install
```

`dist/` and `node_modules/` are generated folders; do not edit or commit them.

## What works now

These features work as a **browser-based presentation demo**:

- Sample beneficiary, shop-operator, and administration sign-in flows; demo
  credentials are not real authentication.
- Beneficiary profile, ration-card details, entitlement, read-only family list,
  notices, and sample past-distribution history.
- Online time booking and an in-shop QR-token flow that simulates scanning.
- A shared in-browser queue, token status and cancellation, dealer call-next,
  no-show handling, and demo distribution confirmation.
- Complaint submission and simulated status progression, plus sample dealer
  and administration dashboards.
- Demo state is saved in the browser, so the main demonstration can run without
  a database or API.

Some screens are deliberately limited: family members cannot be added or
edited; the receipt detail can be viewed but its download button is not
implemented; QR scanning does not use the device camera; and token, queue,
distribution, and complaint actions are not persisted to MongoDB. The backend
has beneficiary and token API routes, but the frontend's token actions are not
connected to those routes. WhatsApp records may optionally be saved to
Supabase, but the app does not send real WhatsApp messages.

## Future work

- Connect token booking/cancellation and the queue, distribution, complaint,
  family, and receipt records to the MongoDB API.
- Add secure role-based authentication and deliver real one-time passwords
  through an approved provider.
- Use Google Maps or another mapping service to locate the nearest Fair Price
  Shop, show distance and directions, and handle location permission.
- Implement camera-based QR scanning and a downloadable receipt (for example,
  PDF).
- Connect real SMS/WhatsApp notifications and add automated tests for core
  flows.
- Host the Express API and MongoDB separately from the Vercel frontend, then
  configure the production API URL, CORS, and secrets.

## Presentation walkthrough

1. **Problem:** People may wait in long or uncertain queues at FPS shops.
2. **Solution:** Let beneficiaries book online or get an in-shop QR token.
3. **Core feature:** Both methods join the same queue, so the dealer sees one
   ordered list.
4. **Beneficiary view:** Show the ration profile, entitlements, and token.
5. **Dealer view:** Call the next token and record whether distribution is
   completed or the person did not arrive.
6. **Admin view:** Review simulated shop and distribution information.
7. **Future scope:** Explain secure authentication, database integration,
   nearest-shop maps, camera scanning, and real notifications.

## Backend folder: future scope

`backend/` is kept so the API and database design can be explained as future
work. It contains an Express API, MongoDB models, and sample seed data. It is
**not started or deployed by Vercel's static frontend build**. To configure
the optional local API, copy the root `.env.example` to `.env`, set
`MONGODB_URI`, and run `npm run api:seed` followed by `npm run api`.
Production use requires hosting the API and database separately and setting
the frontend API URL. The Hindi backend presentation guide is in
`backend/README.md`.

The API, seeded data, demo login, and optional Supabase WhatsApp persistence
are prototypes. They are not production authentication, secure personal-data
storage, or an official government service. Never commit `.env` files,
database passwords, or Supabase service-role keys.
