// Project details and editorial notes. No network or API keys are required.
window.PORTFOLIO = {
  projects: [
    {
      id: "correspondence-dashboard",
      title: "Daily Correspondence Dashboard",
      kind: "Reporting & automation",
      category: "automation",
      status: "Interactive demo",
      art: "sheets",
      summary:
        "I built a Google Sheets dashboard that shows which emails and messages still need a reply across 13 departments.",
      tech: ["Google Sheets", "Google Apps Script", "MIS reporting", "CDD", "Department reminders"],
      role: "Dashboard design & scripting",
      stage: "Sample data demo",
      url: null,
      challenge:
        "When a team keeps correspondence in monthly sheets, finding unanswered requests means scanning rows and checking responses across departments.",
      approach:
        "I used Google Apps Script to read the monthly log, group queries by department and refresh the totals and pending list. A query needs both a description and a response to count as complete.",
      features: [
        "Department filters show which team needs to follow up.",
        "A summary separates total queries, completed requests and pending replies.",
        "Department reminders collect open items in a table for the relevant team.",
      ],
      details: "Google Sheets · Google Apps Script · Data validation · MIS reporting · Email reminders",
      outcome:
        "A coordinator can review the daily totals, find unanswered messages and prepare follow-ups without manually compiling a separate list.",
      note: "This browser demo uses fictional examples. The original spreadsheet, team addresses and correspondence remain private.",
    },
    {
      id: "zewelra",
      title: "Zewelra",
      kind: "Full-stack commerce",
      category: "web",
      status: "Deployed project",
      art: "jewellery",
      summary:
        "A jewellery storefront that connects product discovery, virtual try-on, and the complete order journey.",
      tech: ["React", "Node.js", "MongoDB", "MediaPipe"],
      role: "Full-stack development",
      stage: "Deployed project",
      url: "https://zewelra-frontend.onrender.com",
      challenge:
        "Bring a jewellery brand online with a cohesive customer experience and practical tools to manage the business.",
      approach:
        "Built a React storefront and Express APIs, connecting customer accounts, product discovery, wishlist, cart, checkout, and order management.",
      features: [
        "JWT and Google OAuth authentication with role-based admin access.",
        "Product, inventory, order, and customer administration.",
        "Virtual jewellery try-on using MediaPipe Face Mesh.",
        "Transactional email notifications across the order lifecycle.",
      ],
      details: "React · Node.js · Express · MongoDB · REST APIs · Google OAuth · MediaPipe · Render",
      outcome: "One application brings the storefront, customer journey, and admin operations together.",
      note: "Project illustration shown; open the live site to explore the current implementation.",
    },
    {
      id: "roadshare",
      title: "RoadShare",
      kind: "Location-based mobile app",
      category: "mobile",
      status: "In development",
      art: "road",
      summary: "Connecting travellers with people who know the area, one local conversation at a time.",
      tech: ["React Native", "Expo", "TypeScript", "Firebase"],
      role: "Mobile application development",
      stage: "In development",
      url: null,
      challenge:
        "A map can show a route, but local knowledge can explain what travelling that route is actually like.",
      approach:
        "Developing a mobile experience with traveller and local roles, account access, and profile setup as the foundation for local discovery.",
      features: [
        "Expo and TypeScript application with a consistent purple visual system.",
        "Email sign-in and sign-up foundation using Firebase Authentication.",
        "Traveller, local, and combined profile roles.",
        "Planned nearby-local discovery, chat, and location-sharing flows.",
      ],
      details: "React Native · Expo Router · TypeScript · Firebase Auth · Firestore · Expo Location",
      outcome:
        "The app foundation is in progress. Local discovery, live chat, and route-sharing integrations remain on the roadmap.",
      note: "Concept interface illustration. This project is still being developed.",
    },
    {
      id: "data-suite",
      title: "Data Transformation Suite",
      kind: "Data quality & analytics",
      category: "data",
      status: "Portfolio project",
      art: "data",
      summary:
        "A data-focused interface for turning raw CSV and JSON inputs into a clearer view of data quality.",
      tech: ["Data analysis", "CSV / JSON", "Data quality"],
      role: "Data-focused product interface",
      stage: "Portfolio project",
      url: null,
      challenge:
        "Before drawing conclusions from a dataset, its completeness and consistency need to be understood.",
      approach:
        "A portfolio interface centred on file input and three visible data-quality signals: completeness, accuracy, and consistency.",
      features: [
        "CSV and JSON upload interface.",
        "Separate completeness, accuracy, and consistency summaries.",
        "A focused dashboard that keeps data-quality signals visible.",
      ],
      details: "Data analysis · CSV / JSON · Data quality · Dashboard UI",
      outcome:
        "The interface is ready for review. This portfolio shows the design and its three data quality measures.",
      note: "Interface screenshot.",
    },
    {
      id: "chakbandi",
      title: "Chakbandi",
      kind: "Geospatial & ML exploration",
      category: "data",
      status: "Prototype",
      art: "map",
      summary: "Exploring how geospatial data and machine learning can support land-consolidation workflows.",
      tech: ["Python", "GIS", "Machine learning"],
      role: "Geospatial application exploration",
      stage: "Prototype",
      url: null,
      challenge:
        "Land-consolidation workflows involve geographic context and complex records that need to be understood together.",
      approach: "Exploring a web application that connects geographic information with ML-assisted analysis.",
      features: [
        "Geospatial data as the foundation for the workflow.",
        "Python-based analysis and machine-learning exploration.",
        "Web application concept for making geographic information easier to work with.",
      ],
      details: "Python · GIS · Machine learning · Web application",
      outcome:
        "An exploratory project. Production deployment, model evaluation, and measured outcomes are not presented.",
      note: "Conceptual map illustration; the shapes are not actual land records.",
    },
    {
      id: "ai-platform",
      title: "AI Business Platform",
      kind: "AI product website",
      category: "web",
      status: "Live link available",
      art: "ai",
      summary:
        "A focused web experience introducing AI capabilities, use cases, and a path from idea to product.",
      tech: ["Web development", "Responsive UI", "AI"],
      role: "Website development",
      stage: "Live link available",
      url: "https://modern-ai-startup-website.vercel.app/",
      challenge:
        "Communicate an AI product clearly without overwhelming visitors with dense technical information.",
      approach:
        "A product website organised around AI capabilities, business use cases, and a guided startup journey.",
      features: [
        "A clear entry point to product capabilities.",
        "Sections covering AI models, processing, privacy, and infrastructure.",
        "A step-by-step business journey from research to iteration.",
      ],
      details: "Web development · Responsive design · AI product communication",
      outcome: "The live site walks visitors through product features and the steps to launch an AI startup.",
      note: "Website screenshot.",
    },
    {
      id: "lead-generator",
      title: "AI Lead Generator",
      kind: "Automation interface",
      category: "automation",
      status: "Portfolio prototype",
      art: "lead",
      summary:
        "A compact lead-generation interface built around business inputs and an AI-assisted workflow.",
      tech: ["Automation", "AI", "Web UI"],
      role: "Application interface",
      stage: "Portfolio prototype",
      url: null,
      challenge: "Make the starting point for lead research structured and easy to use.",
      approach:
        "A focused form collects business context and places the generated-results area alongside the inputs.",
      features: [
        "A single-screen, form-driven workflow.",
        "Clear separation between inputs and results.",
        "An interface for AI-assisted lead generation.",
      ],
      details: "Automation · AI-assisted workflow · Web interface",
      outcome: "The prototype shows how to enter business details and review leads side by side.",
      note: "Interface screenshot.",
    },
  ],
  notes: [
    {
      id: "interface-details",
      category: "Development",
      title: "The details that make an interface feel right.",
      time: "3 min",
      intro: "The best interfaces remove friction before a user has to think about it.",
      paragraphs: [
        [
          "Start with the next action",
          "Every screen should make its main action clear. A strong heading, a useful description, and a well-placed button are often more effective than adding another visual element. Start by deciding what the visitor needs to do, then design the hierarchy around that decision.",
        ],
        [
          "Design the states, not just the screen",
          "A polished interface needs more than a happy path. Loading, empty, error, success, and keyboard-focus states are all part of the experience. A filter that matches nothing should explain what happened and offer a simple reset. A form should explain what it will do before it asks for information.",
        ],
        [
          "Let motion explain",
          "Use transitions to connect an action to its result. A subtle card movement can show interactivity; a filter update can help the user follow a change. Honour reduced-motion preferences and keep core content usable without animation.",
        ],
        [
          "Make mobile a first-class experience",
          "Readable text, comfortable touch targets, and a navigation menu that works with a keyboard matter more than shrinking a desktop layout. Test the content at narrow widths and let sections stack naturally.",
        ],
      ],
    },
    {
      id: "data-before-dashboard",
      category: "Data & analytics",
      title: "Before the dashboard, understand the data.",
      time: "3 min",
      intro: "A clean chart cannot rescue unclear definitions or unreliable inputs.",
      paragraphs: [
        [
          "Define what each row means",
          "Before cleaning or visualising anything, identify the unit of analysis. Is each row an order, a customer, a daily total, or a status update? Mixing those levels can create plausible-looking numbers that answer the wrong question.",
        ],
        [
          "Check the input",
          "Inspect missing values, duplicate keys, dates, and unexpected categories. Keep a record of the transformations you apply. A repeatable cleaning step is easier to explain and maintain than a one-time manual correction.",
        ],
        [
          "Agree on the metric",
          "Write down the numerator, denominator, time window, and exclusions. Two teams can use the same label for different calculations. Making the definition explicit is part of building a useful reporting system.",
        ],
        [
          "Build for a decision",
          "Ask what action the dashboard should support. Show enough context to make the metric useful, keep labels readable, and allow the reader to inspect the period or category that matters.",
        ],
      ],
    },
    {
      id: "full-stack-flow",
      category: "Engineering",
      title: "Think in flows, from interface to database.",
      time: "3 min",
      intro: "Full-stack development is about understanding what happens between the layers.",
      paragraphs: [
        [
          "Trace one complete journey",
          "Take a small feature such as saving a profile. Follow the user input through validation, the request, authentication, the database write, and the response. Looking at the whole journey helps reveal the assumptions between the layers.",
        ],
        [
          "Keep responsibilities clear",
          "The interface can explain and validate input, but the server must still validate requests and enforce permissions. The data model should capture the rules that need to remain consistent even when the interface changes.",
        ],
        [
          "Make failures understandable",
          "A timeout, a validation error, and a permission failure need different responses. Keep helpful detail in development logs while giving the person using the app a clear explanation and a sensible next action.",
        ],
        [
          "Ship a small, complete slice",
          "A small flow that works end to end is a strong foundation. Add the next feature once its boundaries are clear, and keep checking how the change affects the existing journey.",
        ],
      ],
    },
  ],
};
