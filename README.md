# StepsTracker
A website where anyone can create an account, record daily steps and see progress.
- 
`server/`: TypeScript, Express and MongoDB. It needs `MONGODB_URI` in `server/.env`.
- 
`client/`: TypeScript, React, Vite and Tailwind.
## Run it while working on it
In one terminal, run `npm run dev` in `server`. In another, run `npm run dev` in `client`.
Then open http://localhost:5173.
## Where the steps come from
- 
People type in the number from their phone's health app.
- 
Or they press Count my steps. It is an estimate, and it only counts while the page is open and the screen is on.
- 
A website can't read Apple Health or Health Connect. That takes an app installed on the phone.
The two ways are added together, so use only one of them for the same walk.
## Privacy
- 
Steps are private. Nobody can see another person's daily steps in the app.
- 
A name and weekly total show to everyone with an account, only if that person turns on sharing.
- 
Each account has a recovery code, shown once, for setting a new password. Nobody else can reset it.
- 
Whoever manages the database can read the steps in it. Passwords and codes there are scrambled.
- 
Anyone can download their data or delete their account in Settings.
