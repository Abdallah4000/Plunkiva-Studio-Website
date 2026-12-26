/* ==========================================================================
   GAMES — the whole site is generated from this list.
   To add a game: copy the template at the bottom, paste it into the list,
   fill it in, save, refresh the browser. That's it.

   status:     "released" | "in-development" | "coming-soon"
   colors:     two colours used for the game's cover art and page theme
   cover:      optional image path, e.g. "assets/games/mochiplop/cover.png"
               (if empty, a branded placeholder cover tinted with the game's colours is used)
   icon:       optional square image (512x512), shown on the game page
   screenshots: list of image paths
   trailer:    YouTube video ID only (the part after v=), or ""
   video:      optional trailer file on this site (used instead of trailer), with its picture in poster
   film, logo, compare, phones, places: optional big sections of the game page (see Downtown Cats)
   playUrl:    URL of the WebGL build to embed (itch.io / CrazyGames embed, or
               a local folder like "play/mochiplop/index.html"), or ""
   links:      store pages; empty = shown as "coming soon"
   legal:      the game's folder with its privacy policy and terms (written by Unity: Tools > Plunkiva > Legal Pages), or ""
   featured:   true = shown on the home page
   ========================================================================== */
window.GAMES = [
  {
    id: "downtowncats",
    number: 1,
    title: "Downtown Cats",
    subtitle: "Café Empire",
    tagline: "Adopt cats, run Basha's café and grow the coziest street downtown!",
    description: [
      "Pick a box and meet your new cat, then open the Nap Corner, Basha's Café, The Chalkboard and many more. Each place keeps your cats happy and earns coins.",
      "Upgrade and decorate every room, hire managers to run them for you, and travel from downtown to Khan el-Khalili, Orman Forest, Snowy Sinai and Neon City."
    ],
    genre: "Idle · Tycoon",
    status: "coming-soon",
    releaseDate: "",
    platforms: ["Android"],
    colors: ["#ff7a45", "#7c5cff"],
    features: ["Build and upgrade your own cat café", "Adopt cute cats and give them a home", "Earn coins while you relax", "Play day and night", "Fun mini-games", "New towns to travel to"],
    cover: "assets/games/downtowncats/cover.jpg",
    icon: "assets/games/downtowncats/icon.jpg",
    screenshots: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `assets/games/downtowncats/${n}.jpg`),
    trailer: "",
    video: "assets/games/downtowncats/trailer.mp4",
    poster: "assets/games/downtowncats/trailer.jpg",
    logo: "assets/games/downtowncats/logo.webp",
    film: "assets/games/downtowncats/hero.mp4",
    filmPoster: "assets/games/downtowncats/hero.jpg",
    compare: {
      title: "From an empty room to a full house",
      text: "Start with one table. Add a fridge, lights and flags, and watch the cats move in. Every level changes how the room looks.",
      hint: "Drag the picture to upgrade the café.",
      before: "assets/games/downtowncats/cafe-before.jpg", beforeAlt: "Basha's Café at the start: one counter and one table",
      after: "assets/games/downtowncats/cafe-after.jpg", afterAlt: "Basha's Café fully upgraded and full of cats"
    },
    phones: {
      title: "A quick game while the coffee brews",
      text: "Tidy the tray, catch the orders, find the pairs. Win coins, gems and cat boxes for your street.",
      images: ["assets/games/downtowncats/game-tray.jpg", "assets/games/downtowncats/game-rush.jpg", "assets/games/downtowncats/game-memory.jpg"]
    },
    places: {
      title: "Then take the café on the road",
      text: "Every town has its own rooms, weather and outfits.",
      items: [
        ["assets/games/downtowncats/town-khan.jpg", "Khan el-Khalili", "Cats in fez hats in the shops of Khan el-Khalili"],
        ["assets/games/downtowncats/town-sinai.jpg", "Snowy Sinai", "Cats keeping warm in snowy rooms"],
        ["assets/games/downtowncats/town-orman.jpg", "Orman Forest", "Cats in green rooms with wooden walls"],
        ["assets/games/downtowncats/town-alex.jpg", "Alexandria Beach", "Cafés on the beach next to the sea"],
        ["assets/games/downtowncats/town-neon.jpg", "Neon City", "Glowing rooms at night"]
      ]
    },
    playUrl: "",
    links: { itch: "", crazygames: "", googleplay: "", appstore: "" },
    legal: "downtowncats",
    featured: true
  }

  /* Tiny Rex waits here: take it out of this comment (with a comma after the game above it) to show it again.
  {
    id: "tinyrex",
    number: 1,
    title: "Tiny Rex",
    subtitle: "Dino Town",
    tagline: "Hatch cute baby dinos and build the coziest little dino town!",
    description: [
      "Crack open eggs and meet Rexes, Trikes, Long-necks, Stegos and the rare Golden Rex. Every egg is a surprise!",
      "Open a Nursery, a Café, a Playground, a School and many more. Each place makes your little dinos happy and earns coins."
    ],
    genre: "Idle · Tycoon",
    status: "coming-soon",
    releaseDate: "",
    platforms: ["Android"],
    colors: ["#ff9f5a", "#5fbf5a"],
    features: ["Hatch and collect cute baby dinos", "Build and grow your own dino town", "Decorate cozy rooms", "Dress up your dinos"],
    cover: "assets/games/tinyrex/cover.jpg",
    icon: "assets/games/tinyrex/icon.jpg",
    screenshots: [],
    trailer: "",
    playUrl: "",
    links: { itch: "", crazygames: "", googleplay: "", appstore: "" },
    legal: "tinyrex",
    featured: true
  }
  */

  /* Games are added here one by one when they're announced.
     Mochiplop is kept below as a ready-to-use entry — remove the comment markers to publish it.
  {
    id: "mochiplop",
    number: 1,
    title: "Mochiplop",
    subtitle: "Merge Drop",
    tagline: "Drop squishy mochi. Merge flavours. Don't let the cup overflow.",
    description: [
      "Drop squishy mochi into a teacup. When two of the same flavour touch, they plop together into a bigger, rounder mochi. Chain the merges, reach the target flavour, and keep everything below the rim.",
      "Every mochi is a jiggly little character that squishes when it lands and smiles when it merges — from humble sesame all the way up to the legendary Golden Mochi. Brew a cup, put on the lofi, and plop."
    ],
    genre: "Merge · Physics puzzle",
    status: "in-development",
    releaseDate: "", // e.g. "2026-12-15"
    platforms: ["Web", "Android"],
    colors: ["#ff8fb1", "#ffd36e"],
    features: [
      "Satisfying chain-merge physics",
      "Squishy mochi with faces that react",
      "Flavour tiers from sesame to Golden Mochi",
      "Cozy Japanese café vibe and lofi music",
      "Short levels — perfect for a quick break"
    ],
    cover: "",
    icon: "",
    screenshots: [],
    trailer: "",
    playUrl: "",
    links: { itch: "", crazygames: "", googleplay: "", appstore: "" },
    featured: true
  }
  */

  /* ---------- TEMPLATE: copy from { to }, add a comma after the previous game ----------
  ,{
    id: "my-game",                 // lowercase, no spaces — used in the URL
    number: 2,
    title: "My Game",
    subtitle: "",
    tagline: "One sentence that sells the game.",
    description: [
      "First paragraph.",
      "Second paragraph."
    ],
    genre: "Arcade",
    status: "coming-soon",
    releaseDate: "",
    platforms: ["Web", "Android"],
    colors: ["#7c5cff", "#3fd6b0"],
    features: ["Feature one", "Feature two"],
    cover: "",
    icon: "",
    screenshots: [],
    trailer: "",
    playUrl: "",
    links: { itch: "", crazygames: "", googleplay: "", appstore: "" },
    legal: "",
    featured: true
  }
  ------------------------------------------------------------------------------------- */
];
