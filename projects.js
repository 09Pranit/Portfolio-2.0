"use strict";

// Project copy, evidence and illustrations are shared by both layouts and the detail view.
const projects = [
  {
    id: "smriva",
    title: "Smriva",
    summary: "Offline-first school records for unreliable networks",
    kind: "Team project · BIOS Hackathon",
    deck: "A teacher can finish taking attendance even if the school loses its connection halfway through class.",
    stack: ["React", "TypeScript", "IndexedDB", "Node.js", "SQLite"],
    screen: "smriva",
    phone: "smobile",
    alt: "Smriva landing page and mobile interface",
    links: [
      ["Live demo", "https://bios09.vercel.app/"],
      ["GitHub", "https://github.com/09Pranit/BIOS"],
    ],
    heading: "What happens when two edits disagree?",
    notes: [
      "Our team designed Smriva around the time between a local edit and a successful sync. A teacher’s device stores changes locally. When it reconnects, a village hub compares the incoming changes with its own record.",
      "If two people have changed the same entry, the app presents both versions for review. A timestamp alone never decides which teacher’s work survives.",
      "The interface distinguishes a local save from a successful sync in English, Hindi and Punjabi. Easy mode keeps the same records and permissions, with larger controls and simpler instructions.",
    ],
    images: [
      ["Desktop view", "smriva"],
      ["Mobile view", "smobile"],
    ],
  },
  {
    id: "lunargrid",
    title: "LunarGrid",
    summary: "Matching lunar terrain across satellite images",
    kind: "Smart India Hackathon · Prototype",
    deck: "Chandra-Align helps compare two views of the same stretch of lunar terrain, even when they arrive at different scales or offsets.",
    stack: ["Python", "FastAPI", "OpenCV", "Celery", "React"],
    links: [
      ["Live demo", "https://lunargrid-chandra-align.vercel.app/"],
      ["GitHub", "https://github.com/09Pranit/LunarGrid-ChandraAlign"],
    ],
    alt: "Tycho crater with a lunar coordinate grid",
    heading: "Separating the demo from the measurement",
    notes: [
      "The registration workflow reads image metadata, finds corresponding features, filters poor matches and warps one image into the other’s coordinate system. A background worker keeps that processing separate from the interface.",
      "The public demo uses two shifted copies of one Tycho crater photograph. Its match points and accuracy figures are simulated. Testing real sensor pairs requires the processing service and independently checked reference points.",
    ],
    demo: "lunar",
  },
  {
    id: "udyam",
    title: "UdyamSakhi",
    summary: "Group purchasing and bookkeeping for rural businesses",
    kind: "Full-stack application · Prototype",
    deck: "A single workspace for small business owners to pool orders, compare supplies and keep a record of daily income and expenses.",
    stack: ["TypeScript", "Node.js", "SQLite", "Playwright"],
    screen: "udyam",
    phone: "umobile",
    alt: "UdyamSakhi dashboard in English and Hindi",
    heading: "A retry should never double an order",
    notes: [
      "When a buyer changes a commitment from five units to eight, the system replaces the first quantity. Sending the same request again leaves the total at eight.",
      "Prices are calculated on the server in integer paise. The app reserves stock in a database transaction and restores it once if an eligible order is cancelled. Buyers can see an estimate while the group grows, then place an order at the confirmed rate.",
      "The interface supports English, Hindi and Punjabi. I checked 12 screens in each language at both phone and desktop widths.",
    ],
    images: [
      ["Dashboard", "udyam"],
      ["Hindi interface", "umobile"],
      ["Group ordering", "umarket"],
    ],
    demo: "order",
  },
  {
    id: "jarvis",
    title: "JARVIS",
    summary: "Voice commands and local document search for Windows",
    kind: "Desktop assistant · Design exploration",
    deck: "One place to open an app, find a line in a scanned PDF or ask a question about a document.",
    stack: ["Node.js", "JavaScript", "OCR", "Speech APIs", "RAG"],
    alt: "Concept illustration of a voice waveform",
    links: [["Project on GitHub", "https://github.com/09Pranit/JARVIS"]],
    heading: "When is a language model useful?",
    notes: [
      "A request to open Calculator has a precise answer. JARVIS routes supported commands directly, with a confirmation step for power actions. The same controls accept typed input.",
      "For documents, local search returns excerpts from extracted text. Scans go through optical character recognition first. An optional retrieval step can pass relevant passages to a language model when the user wants a generated answer.",
    ],
  },
  {
    id: "foodbridge",
    title: "FoodBridge",
    summary: "Coordinating surplus food donations and pickups",
    kind: "Full-stack application · Prototype",
    deck: "A free donation marketplace where canteens and event teams can offer surplus food to community organisations.",
    stack: ["Next.js", "React", "TypeScript", "Supabase"],
    screen: "foodbridge",
    alt: "FoodBridge donation marketplace homepage",
    heading: "Counting only completed pickups",
    notes: [
      "A listing can attract two claims for the same food. FoodBridge reserves portions, expires uncollected reservations and uses a pickup code to confirm the handover.",
      "The collection plan considers deadlines, quantity and distance when a location is available. The impact dashboard counts completed handovers so a listing alone cannot inflate the total.",
    ],
    images: [
      ["Homepage", "foodbridge"],
      ["Demo pickup flow", "fclaim"],
    ],
  },
  {
    id: "robot",
    title: "ESP32 Robot",
    summary: "A Wi-Fi motor controller you can drive from a phone",
    kind: "Embedded systems · Controller prototype",
    deck: "A microcontroller serves its own control panel over Wi-Fi. Each direction maps to a pair of motor outputs.",
    stack: ["ESP32", "C++", "PWM", "JavaScript"],
    alt: "Circuit board illustration with an ESP32 chip and traces",
    heading: "Turning one command into two speeds",
    notes: [
      "The web interface repeats the selected command while a direction is held. The controller translates it into separate left and right outputs, using opposite directions to pivot and half speed on the inside wheel for a gentle turn.",
      "The controls below illustrate that mixing logic. They run entirely in this page and are disconnected from hardware.",
    ],
    demo: "motor",
  },
  {
    id: "house",
    title: "Home Sweet Build",
    summary: "A playable farming and home-building game",
    kind: "Creative coding · Browser game",
    deck: "Start with a small plot, grow food, meet neighbours and build a home in six stages.",
    stack: ["JavaScript", "Canvas 2D", "Local storage"],
    screen: "house",
    alt: "A pixel farm with crops and a construction site",
    links: [["Play the game", "home-sweet-build.html"]],
    heading: "A small world in one file",
    notes: [
      "Each day has a limited amount of energy. The player chooses how much time to spend farming, talking to neighbours or gathering materials for the next stage of the house.",
      "Canvas renders the world while regular HTML handles menus and the journal. The game saves progress in the browser and supports both touch and keyboard controls.",
    ],
    images: [["Game screen", "house"]],
  },
];

function artwork(project) {
  const photo = (file, cls) =>
    '<img class="' + cls + '" src="assets/' + file + '.webp" alt="" draggable="false" decoding="async">';
  let inside = "";
  if (project.screen) {
    inside = photo(project.screen, "screen") + (project.phone ? photo(project.phone, "mobile-screen") : "");
  } else if (project.id === "lunargrid") {
    inside =
      photo("lunar", "moon") + '<span class="art-title"><small>Chandra-Align / 01</small>LunarGrid</span>';
  } else if (project.id === "jarvis") {
    const curves = Array.from(
      { length: 50 },
      (_, i) =>
        `<ellipse cx="205" cy="175" rx="${54 + i * 1.5}" ry="142" transform="rotate(${i * 3.6} 205 175)" stroke="hsl(${224 + i},95%,${42 + i / 2}%)"/>`,
    ).join("");
    inside = `<svg class="art-graphic" viewBox="0 0 410 350" fill="none" stroke-width="1.6">${curves}</svg>
      <span class="art-title"><small>Voice interface</small>JARVIS</span>`;
  } else {
    const traces = Array.from(
      { length: 10 },
      (
        _,
        i,
      ) => `<path d="M${147 + i * 13} 118v-26l${(i - 4.5) * 11} -36V0" stroke="#28769a" stroke-width="2" fill="none"/>
      <rect x="${143 + i * 13}" y="98" width="7" height="22" rx="2" fill="#34505b"/>`,
    ).join("");
    inside = `<svg class="art-graphic" viewBox="0 0 410 350"><g transform="translate(35 0) rotate(25 205 175)">
      ${[0, 90, 180, 270].map((angle) => '<g transform="rotate(' + angle + ' 205 175)">' + traces + "</g>").join("")}
      <rect x="132" y="102" width="146" height="146" rx="8" fill="#152d42"/>
      <rect x="144" y="114" width="122" height="122" rx="4" fill="#285074"/>
      <circle cx="158" cy="129" r="4" fill="#93eaff"/>
      <text x="205" y="182" fill="#d3f9ff" text-anchor="middle" font-family="Mono,monospace" font-size="23">ESP32</text>
      </g></svg><span class="art-title"><small>Wi-Fi controller</small>ESP32<br>Robot</span>`;
  }
  return `<span class="art" aria-hidden="true">${inside}</span>`;
}
