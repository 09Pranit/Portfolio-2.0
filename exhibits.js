"use strict";
// Display order, wall proportions and the photographs in each folio.
const Exhibition = (() => {
  const photo = (file, alt, ratio = 1) => ({ src: "assets/" + file + ".webp", alt, ratio });
  const print = (file, alt, r) => photo("gallery/" + file, alt, r);
  const covers = {
    robot: photo("controller", "Concept render of the ESP32 board on a vermilion background", 4 / 3),
    smriva: print("smriva", "Smriva on desktop and mobile in the mountains", 9 / 7),
    jarvis: print("voice", "An illustrated voice signal for JARVIS", 0.8),
    house: photo("house", "Game screen with the farm and house building controls", 749 / 655),
    foodbridge: photo("foodbridge", "FoodBridge donation marketplace homepage", 1440 / 1100),
    udyam: print("udyam", "UdyamSakhi on a desktop and phone", 9 / 7),
    lunargrid: photo("lunar", "Tycho crater photographed by LROC WAC"),
  };
  function project(id) {
    const p = projects.find((v) => v.id === id);
    return {
      id,
      title: p.title,
      meta: p.kind,
      description: p.deck,
      body: p.notes[0],
      photos: [
        covers[id],
        ...(p.images || [])
          .filter(([, key]) => covers[id].src !== "assets/" + key + ".webp")
          .map(([alt, key]) => photo(key, p.title + " · " + alt)),
      ],
      links: [["Full case study", "./#project-" + p.id], ...(p.links || [])],
      credit:
        id === "lunargrid"
          ? "Tycho crater · NASA / GSFC / Arizona State University"
          : id === "robot"
            ? "Concept render of the controller board"
            : id === "jarvis"
              ? "Voice interface concept"
              : "",
    };
  }
  const built = [
    project("robot"),
    project("smriva"),
    project("jarvis"),
    project("house"),
    project("foodbridge"),
    {
      id: "fixfolk",
      title: "FixFolk",
      meta: "Community project · GNDU",
      description: "A student community for finding collaborators around problems we see on campus.",
      body: "I started FixFolk to give students a place to bring an unfinished idea. We describe the problem, look for someone with a different skill and decide what the first small test should be.",
      photos: [
        print("fixfolk", "FixFolk community banner against a violet and yellow landscape", 2056 / 765),
      ],
      links: [
        ["Experience", "./#journey"],
        ["Get in touch", "./#contact"],
      ],
    },
    project("udyam"),
    {
      id: "snake",
      title: "Snake",
      meta: "Creative coding · Browser game",
      description: "A short, playable break tucked into my GitHub profile.",
      body: "Steer the snake towards food and leave yourself room for the next turn. Each piece of food makes the route back a little harder.",
      photos: [print("snake", "A green pixel poster for Snake")],
      links: [["Play Snake", "https://09pranit.github.io/09Pranit/"]],
      credit: "Gallery poster",
    },
    project("lunargrid"),
  ];
  function event(id, title, date, format, slug, description, body, photos) {
    return {
      id,
      title,
      meta: date + " 2026 · " + format,
      description,
      body,
      photos,
      links: [
        ["Event page", "https://luma.com/" + slug],
        ["GNDU calendar", "https://luma.com/openai-collective-Gndu"],
      ],
    };
  }
  const workshops = [
    event(
      "prompt-to-production",
      "Prompt to Production",
      "14 Oct",
      "GNDU, Amritsar",
      "6az9f14m",
      "How do you turn “make me a website” into a page someone can actually use?",
      "I co-hosted a beginner workshop on building a campus webpage. We started with the audience and the one thing a visitor should be able to do. Students used ChatGPT to draft the HTML and CSS, then checked the links, type and phone layout in a browser.",
      [
        print("live-build", "A live webpage demonstration at the front of the classroom", 4 / 3),
        print("podium", "The two campus leads presenting at the lectern", 0.75),
        photo("campus", "A group photograph after the workshop at GNDU", 4 / 3),
        print("prompt", "Event cover with two illustrated keyboard keys"),
      ],
    ),
    event(
      "game-mode",
      "Game Mode",
      "22 Oct",
      "GNDU, Amritsar",
      "wlesfwx0",
      "Build a game a classmate can pick up and play before the session ends.",
      "Teams chose a player, a rule and a way to win. Our live build showed how to turn those decisions into a browser game. The useful part came when someone else tried the controls and found a rule that needed explaining.",
      [
        print("game", "Build your own game with AI · workshop poster"),
        print("game-class", "View from the back of the game workshop", 16 / 9),
        print("game-demo", "Demonstrating game controls on the classroom projector", 1403 / 875),
        print("first-row", "Students working together in the game workshop", 2136 / 924),
      ],
    ),
    event(
      "building-smarter",
      "Building Smarter with AI",
      "2 Nov",
      "GNDU × Tech Titans",
      "xcnzc42h",
      "A hands-on workshop with Tech Titans (CESS) about getting past the blank screen.",
      "We brought a practical question into the computer lab. If you have an idea but no plan, what could you try in the next ten minutes? The session focused on breaking a problem down, asking for alternatives and choosing one small experiment.",
      [
        print("tech-titans", "Students and organisers in the GNDU computer lab", 4 / 3),
        print("computer-lab", "The workshop in progress across rows of workstations", 4 / 3),
        print("smarter", "Building Smarter with AI · Tech Titans collaboration poster"),
      ],
    ),
    event(
      "beyond-dimensions",
      "Beyond Dimensions",
      "22 Nov",
      "Online workshop",
      "5twkfy68",
      "A workshop on preparing for exams with material from your own course.",
      "For the final workshop of the semester, we took a syllabus and worked backwards from exam day. We used ChatGPT to organise revision, explain a difficult topic and make practice questions to check what we understood.",
      [print("dimensions", "The Next Dimension · poster for the online workshop")],
    ),
  ];
  const studio = [
    [
      "Build a game",
      "23 Oct",
      "7bkja14a",
      "Bring a game from the previous day’s workshop or start with a new idea.",
      "The session gave students time to try a game mechanic, share a first build and work through questions about controls and rules.",
      "Grab and Talk · illustrated studio poster",
    ],
    [
      "Building projects with AI",
      "28 Oct",
      "vcudxeb9",
      "A studio for moving a personal project forward, one change at a time.",
      "We worked from students’ own ideas. The first step was to name a specific task, write a prompt for it and check the result before asking for another change.",
      "A violet and yellow technology poster",
    ],
    [
      "Brainstorm with AI",
      "5 Nov",
      "i59zrpvz",
      "A Diwali session about finding an idea worth making.",
      "We used a festive theme to explore several creative directions. Each participant could pick an idea, add their own constraints and sketch a first version.",
      "Pink Diwali poster with a hand and a lamp",
    ],
    [
      "Wannabe AI Builder",
      "9 Nov",
      "p6evrn9f",
      "An online hour for sharing work in progress and getting unstuck.",
      "Students could bring anything from a rough idea to a nearly working prototype. We looked at what each person was trying to do, where it stopped working and what they could test next.",
      "Studio session four event artwork",
    ],
    [
      "Build something nice",
      "14 Nov",
      "rqwoo39p",
      "Our closing studio invited students to bring a project they kept putting off.",
      "A tiny website, a creative experiment or a useful tool all fit the brief. We kept the scope small enough to try an idea together and leave with a next step.",
      "Build something nice with ChatGPT · closing studio poster",
    ],
  ].map(([title, date, slug, description, body, alt], i) =>
    event("session-" + (i + 1), title, date, "Studio session 0" + (i + 1), slug, description, body, [
      print("studio" + (i + 1), alt, i === 3 ? 750 / 1120 : 1),
    ]),
  );
  const rooms = [
    {
      id: "projects",
      name: "Projects",
      items: built.slice(),
      intro:
        "I build web apps, games and hardware prototypes. These pieces pair the working screens with the decisions behind them.",
    },
    {
      id: "workshops",
      name: "Workshops",
      items: workshops,
      intro:
        "At Guru Nanak Dev University, I co-host hands-on workshops. We start with a live demo, then students build, test and share their own version.",
    },
    {
      id: "sessions",
      name: "Studio sessions",
      items: studio,
      intro:
        "Our smaller studio sessions give students time to bring their own projects, compare approaches and debug together. These are the original event posters.",
    },
  ];
  function update(posts) {
    rooms[0].items = [
      ...built,
      ...posts.map((p) => ({
        id: p.id,
        title: p.title,
        meta: p.tags || "New project",
        description: p.summary || new URL(p.live || p.github).hostname,
        body: "",
        photos: [{ generated: true, alt: "Gallery print for " + p.title, ratio: 1 }],
        links: [
          ["Project details", "./#project-" + p.id],
          ["Live project", p.live],
          ["GitHub", p.github],
        ].filter(([, href]) => href),
      })),
    ];
  }
  return {
    rooms,
    update,
    about: {
      id: "about",
      title: "What we do",
      meta: "Amritsar · India",
      description:
        "I’m Pranit Kumar. I study electronics at GNDU and build software that people can try for themselves.",
      body: "The gallery brings together my projects and the workshops and studio sessions I co-host through the OpenAI Student Collective at GNDU. In workshops we build something together, from a first website to a playable game. In studio sessions, students set the agenda with their own ideas and questions.",
      photos: [
        photo("campus", "After a workshop at Guru Nanak Dev University", 4 / 3),
        print("collective", "Pranit’s badge at a Student Collective event", 0.5625),
      ],
      links: [
        ["About me", "./#about"],
        ["GNDU calendar", "https://luma.com/openai-collective-Gndu"],
        ["Contact", "./#contact"],
      ],
    },
  };
})();
