# Plunkiva Studio website

The studio's public website: home page with all the games, a page per game, press kit, and every game's privacy policy and terms.
Hosted on **Cloudflare Pages** from this repo: every push to `main` puts it online. Contact: plunkivastudio@gmail.com.

| Path | What | Made by |
|---|---|---|
| `/`, `/games.html`, `/game.html?id=<game>`, `/press.html`, `/privacy.html` | Studio website | `Website/` in the Plunkiva-Studio repo (`publish-site.bat` copies it here). Don't edit it here |
| `/legal/` | List of all game policies | Unity: Tools → Plunkiva → Legal Pages |
| `/<game>/privacy-policy/`, `/<game>/terms-of-service/` | One game's policies | Unity: Tools → Plunkiva → Legal Pages |
| `/app-ads.txt` | Proves to AdMob that the games are ours | by hand |

Keep the `google-site-verification` line in `index.html` (Google Search Console).

## Cloudflare Pages setup (once)
Workers & Pages → Create → Pages → Connect to Git → this repo. Project name `plunkiva-studio`, framework preset *None*,
build command empty, output directory `/`.
