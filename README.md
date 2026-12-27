# Every Earth

Every Marvel movie and show on animated, branching timelines. Swipe through universes, tap a hotspot, see the story, cast, crossovers and where to watch.

Live: https://27nvelasquez.github.io/every-earth/

- `data.js`: every title, timeline and crossover, story order (`STORY`), and one timeline per What If...? world (`WORLDS`). Add a row to `TITLES`, then its id to a timeline in `STRANDS`.
- `covers.js`: sets the title cards.
- `tools/posters.mjs` and `.github/workflows/posters.yml`: look up official posters, US watch options and every episode once a day, and save them to the `data` branch.
- `app.js`: layout, the opening, camera, drawing and controls.
- `version.txt`: change it together with `VERSION` in `app.js` and the `?v=` tags in `index.html`, and open phones update themselves.

## Turn on real posters

1. Make a free account at themoviedb.org and request an API key (Settings, then API).
2. In this repository: Settings, Secrets and variables, Actions, New repository secret. Name it `TMDB_KEY` and paste the key.
3. Actions, "Posters and watch options", Run workflow. After that it runs every day.

Without a key the app shows its own title cards. This product uses the TMDB API but is not endorsed or certified by TMDB. Watch options come from JustWatch.

No build step. This is an unofficial fan project, not connected to or endorsed by Marvel, Disney or Sony. Titles and names belong to their owners.
