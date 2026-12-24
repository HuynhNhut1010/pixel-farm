# Pixel Farm

A local 3D classroom garden. Each student has a farm, a points balance, crops and a harvest inventory.

## Run locally

Install Node.js and npm (tested with Node.js 26). In the project folder run:

```sh
npm ci
node server.js
```

Open http://127.0.0.1:5188/ in a WebGL-capable browser. On Windows, after installing dependencies, you can also double-click MoVuon.cmd.

## Classroom use

Choose New class, add a student and use Add points. Press Enter to confirm. Select a plot to plant, water or fertilize. Harvest at level 15 and open Rewards to exchange produce for seeds or prizes.

Edit CARE at the top of farm.js to set the cost and growth XP for watering and fertilizing. The 3D scene is in field.js, audio in sound.js and the interface in index.html and gifts.css.

## Data

Data stays in localStorage for the current browser profile and origin. Use Farm settings to export a JSON backup before clearing browser data or changing devices. Importing a backup adds classes. Keep student backups out of Git.

The server listens on loopback only. Teacher controls have no authentication. Use on a trusted machine.
