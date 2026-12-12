/**
 * ─────────────────────────────────────────────────────────────────────────────
 * THIS IS THE ONLY FILE YOU NEED TO EDIT TO CHANGE THE SITE'S CONTENT.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * FORMATTING
 *   Wrap anything in **double asterisks** to render it as a highlighted stat.
 *   Use it on real numbers: "**450+** video ads", "**top 7%** of 700 teams".
 *
 * LANES
 *   'art'     → 3D Art
 *   'techart' → Tech Art
 *   'product' → Product + Marketing
 *   A role or project can sit in more than one lane.
 *
 * PROGRESSION
 *   For roles you were promoted within, list every title oldest-first:
 *     progression: [{ role: 'Ambassador' }, { role: 'Vice President' }]
 *   The accordion header shows your current title; the panel shows the climb.
 *
 * DATES
 *   Leave `start` empty and the date line hides itself rather than showing a
 *   guess. Roles marked "⚠ NEEDS DATES" below are waiting on you.
 *
 * EXPERIENCE TYPES  coop | internship | research | studio | client | leadership | volunteer
 * PROJECT TYPES     art | techart | product
 */

const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

export const portfolioData = {
  profile: {
    name: 'Milo Lin',
    // The line under the name on the home page, and the handwritten note
    // pinned beside it. Edit either here.
    heroLine: 'Product \u00b7 Marketing \u00b7 CGI',
    heroBlurb: 'Hi! Thank you for checking out milolinonline.com!',

    tagline: '3D Art · Tech Art · Product + Marketing',
    location: 'Boston, MA',
    email: 'm.jiexi.lin@gmail.com',
    linkedin: 'https://www.linkedin.com/in/milo-lin-99b5b526a/',
    site: 'https://www.milolinonline.com',
    youtube: 'https://www.youtube.com/@MiloLin',
    linktree: 'https://linktr.ee/MiloLin',

    // The little tabs tucked under the bulletin board. Add or remove freely —
    // the strip lays itself out. `icon` is one of:
    // mail | linkedin | youtube | linktree | file
    // The tabs tucked under the bulletin board. `href` starting with '#'
    // scrolls to that section of this page rather than leaving it.
    contacts: [
      { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/milo-lin-99b5b526a/' },
      { label: 'Resume', icon: 'file', href: '#experience' },
      { label: 'Email', icon: 'mail', href: 'mailto:m.jiexi.lin@gmail.com' },
      { label: 'CGI reel', icon: 'play', href: '#reel-cgi' },
      { label: 'Motion reel', icon: 'play', href: '#reel-motion' },
    ],

    // The two reels at the foot of the page. The contact tabs link to these
    // ids. Paste a YouTube or Vimeo link into `url`, or drop a REEL.mp4 into
    // the matching content folder.
    reels: [
      { id: 'reel-cgi', label: 'CGI + Games reel', url: null },
      { id: 'reel-motion', label: 'Motion graphics reel', url: null },
    ],

    // Home page reel. Paste a YouTube or Vimeo link (or a bare video ID).
    // A content/REEL.mp4 or content/REEL.txt overrides this.
    reelUrl: null,


    // Written on the paper under the board's feature piece.
    featureCaption: 'Done by Milo Lin',


    // The scrap of lined paper pinned to the bulletin board.
    boardScrap: {
      heading: 'currently',
      roles: [
        {
          role: 'Product Management Co-op',
          org: 'WB Games Boston \u2014 Warner Bros. Discovery',
          when: 'Jun 2026 \u2014 Present',
        },
        {
          role: 'Motion Graphics Co-op',
          org: 'DraftKings',
          when: 'Jan 2026 \u2014 May 2026',
        },
      ],
      credits: 'Credited on: Among Us 3D, Game of Thrones Conquest, and more',
    },

    connectLine: 'Tell me what you\u2019re building and I\u2019ll tell you how I\u2019d help.',

    // ── The home page question: "What are YOU most interested in?" ────────
    // Each entry becomes a sticky note. `go` is where it sends people:
    // 'home' for this page, or a section key: 'art', 'techart', 'product'.
    // Edit the wording freely — the notes lay themselves out.
    // The note faces use EXACTLY the wording Milo gave, verbatim. Don't
    // "improve" the casing or punctuation here — the handwriting is the style,
    // the words are hers. `go` is where the note sends people: 'home' or a
    // section key ('art', 'techart', 'product').
    stickyNotes: [
      {
        title: 'learning about Milo Lin',
        blurb: 'Who I am and how I work.',
        go: 'home',
      },
      {
        title: 'consulting expertise',
        blurb: 'Art direction, scope negotiation, production systems.',
        go: 'product',
      },
      {
        title: 'CGI and game art!',
        blurb: 'Environments, foliage systems, look dev, animation.',
        go: 'art',
      },
      {
        title: 'Videography and corporate marketing work',
        blurb: 'Shoots, edits, motion graphics, internal series.',
        go: 'product',
      },
      {
        title: 'Product management Case Studies',
        blurb: 'Live-service events, dashboards, $234k in a day.',
        go: 'product',
      },
    ],

    // Full frame, uncropped.
    photo: asset('media/profile.webp'),
    photo2x: asset('media/profile@2x.webp'),
    photoAlt: 'Milo Lin at SIGGRAPH 2025, standing behind the conference logo sculpture',
    // Background-removed portrait, shown beside the name. Replace the files
    // at public/media/profile-cutout.webp (and @2x) to change it.
    // The masthead is one graphic: hand-drawn name with the photo set between
    // the words. Replace these two files to change it.
    wordmark: asset('media/wordmark.webp'),
    // The hero version: white letters, no photo, for sitting over footage.
    wordmarkWhite: asset('media/wordmark-white.webp'),
    wordmarkWhite2x: asset('media/wordmark-white@2x.webp'),
    // The headshot beside the name in the top bar.
    avatar: asset('media/avatar.webp'),
    avatar2x: asset('media/avatar@2x.webp'),
    wordmark2x: asset('media/wordmark@2x.webp'),

    photoCutout: asset('media/profile-cutout.webp'),
    photoCutout2x: asset('media/profile-cutout@2x.webp'),

    // ── Drop-in textures ──────────────────────────────────────────────────
    // Each one is optional. Put a file at the path and it is used; leave the
    // path pointing at nothing and the painted/CSS version shows instead —
    // a missing file just doesn't paint, it doesn't break anything.
    //
    //   background  → the whole page, behind everything
    //   board       → the cork of the bulletin board
    //   sticky      → the paper of the post-it notes
    //   titlePlate  → the coloured plates behind skill category headings
    //
    // Replace `null` with asset('media/your-file.webp') when you have one.
    // Run new photos through tools/convert_photo.py first — iPhone exports
    // are Display P3 / HDR and look washed out otherwise.
    textures: {
      background: null,
      board: null,
      sticky: null,
      titlePlate: null,
    },

    education: {
      school: 'Northeastern University',
      degree: 'Animation, College of Arts, Media and Design',
      minor: 'Minors in Philosophy and Computer Science',
      detail: 'Dean\u2019s List · GPA 3.92 · Study abroad in Madrid, Spain',
      period: 'Sep 2022 — Apr 2027',
    },

    // ── ABOUT ME ──────────────────────────────────────────────────────────
    about: [
      'I\u2019m an animation and motion design artist at Northeastern working across 3D art, motion graphics, video production, and game development. My work runs from marketing campaigns for game studios to stylized 3D environments, XR research, and client-facing creative direction.',
      'I sit in both halves of the pipeline on purpose. I taught myself Blender, Houdini, and node-based workflows outside a curriculum that only covered Maya and Substance Painter, and I picked up Blueprint, C++, Arduino, and JavaScript because it\u2019s the fastest way to actually talk to the engineers I work with.',
      'What I care about most is that art isn\u2019t decoration. Great art creates the gameplay behind the gameplay \u2014 the tiny ground shake in Hollow Knight that tells you something\u2019s hidden down there. I want visuals that teach and guide a player before they consciously notice.',
      'I\u2019m energized by fast, collaborative work: jams, 24-hour challenges, hackathons, conference floors. And I\u2019m a loud advocate for art teams getting autonomy, credit, and a real vote in production decisions.',
    ],




    // ── Skills ────────────────────────────────────────────────────────────
    // Three categories, each a plain list of apps and methods. The colour is
    // used for that category's fish on the bulletin board. Palette tokens:
    // ocean, lagoon, shallow, coral, mango, apricot, sunshine, deep.
    skills: [
      {
        name: 'Product + Data',
        color: 'ocean',
        items: [
          'Looker', 'Airtable', 'Confluence', 'Jira', 'Google Sheets', 'Cursor',
          'Brightcove', 'Hootsuite', 'A/B testing',
        ],
      },
      {
        name: 'Video, Animation, + Games',
        color: 'mango',
        items: [
          'Blender', 'Maya', 'Houdini', 'ZBrush', 'Substance Painter', 'After Effects',
          'Premiere Pro', 'Unreal Engine', 'Unity', 'RenderMan', 'Arnold', 'FreeMoCap',
        ],
      },
      {
        name: 'Production + Workflows',
        color: 'deep',
        items: [
          'Agile Methodologies', 'Waterfall', 'Scrum', 'Notion', 'Trello', 'Monday',
          'Workfront', 'Miro', 'Figma',
        ],
      },
    ],

    awards: [
      'PEAK Summit Research Grant — Fall 2025',
      '24-Hour Animation Challenge — top 7% of 700+ teams, Oct 2025',
      '14th Blizzard Student Art Competition entrant',
      'Student Showcase 2024, Artistry Magazine — theme "Saturate"',
      'Dean\u2019s List, Northeastern University',
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // EXPERIENCE
  // ═══════════════════════════════════════════════════════════════════════════
  experienceGroups: [
    {
      key: 'professional',
      label: 'Professional Experience',
      note: 'Co-ops, internships, studio and lab work',
      items: [
        {
          id: 'wb-games',
          type: 'coop',
          role: 'Product Management Co-op',
          org: 'Warner Bros. Games / Discovery',
          orgShort: 'WB Games',
          brand: '#0F4C9E',
          logo: asset('logos/wbgames_logo.png'),
          start: 'Jun 2026',
          end: null,
          startISO: '2026-06',
          location: 'Boston, MA',
          mode: 'Co-op',
          lanes: ['product'],
          summary:
            'Live-service product work on Game of Thrones: Conquest \u2014 the events players see, and the data that says how they landed.',
          bullets: [
            "Designing in-game events for 30k DAC and 90k+ DAU and bundle offers, making ~300k in one day from my offer bundles",
            "Building dashboards and running A/B tests with retention, conversion, LTV, % contribution and more for changes to our early user experience in Looker, creating readouts to present KPI results to dev + PM teams and tagging new changes in our data classifiers",
            "Designing events, writing quick feature proposals & detailed specs, and restructuring roadmap for 30k customers & 170k users",
            "Creating a 3-tier priority system for offers and rescheduling 35 monthly events towards better synergy and player enjoyment",
          ],
          tools: ['Looker', 'Airtable', 'Confluence', 'A/B testing', 'Live ops'],
        },
        {
          id: 'draftkings',
          type: 'coop',
          role: 'Motion Design / Art Co-op',
          org: 'DraftKings',
          orgShort: 'DraftKings',
          brand: '#53D337',
          logo: asset('logos/draftkings_logo.png'),
          start: 'Jan 2026',
          end: 'May 2026',
          startISO: '2026-01',
          location: 'Boston, MA',
          mode: 'Hybrid',
          lanes: ['product', 'art'],
          summary:
            'Motion design at real volume \u2014 billboards, rinks and airport screens \u2014 and the scripting that makes that volume survivable.',
          bullets: [
            "Wrote in JavaScript to batch-render 380 animations for social media graphics, making our delivery time 64% more efficient",
            "Works with clients and takes designs from copywriters to create moving graphics in Figma and After Effects for billboards, socials, and communicating with Legal to ensure all graphics follow responsible gaming policies",
            "Tagging video, managing old mograph templates, organizing plugins for faster onboarding for new teammates",
            "Picked up tickets and projects from recent layoffs immediately to support remaining team members, communicating with PA's",
          ],
          tools: ['After Effects', 'JavaScript', 'Figma', 'Premiere Pro'],
        },
        {
          id: 'schell',
          type: 'internship',
          role: 'Marketing / Media / Product Intern',
          org: 'Schell Games',
          orgShort: 'Schell Games',
          brand: '#E8502E',
          logo: asset('logos/schellgames_logo.png'),
          start: 'Jun 2025',
          end: 'Aug 2025',
          startISO: '2025-06',
          location: 'Pittsburgh, PA',
          mode: 'Internship',
          lanes: ['product', 'art'],
          summary:
            'Campaign work on Among Us 3D/VR, plus the template system that let the team keep making 3D content without me.',
          bullets: [
            "Tracked and collaborated on 6 campaigns/creative projects, increasing average social media interactions by 600 - 1.1K",
            "Designs and codes with JavaScript to create mograph templates with full customizability and documented tutorial docs for my team",
            "Performed A/B testing with different YouTube thumbnails, using that data to make decisions to promote future content",
            "Aided in QA testing: Asset/UI and MTX review + ticketing for interactive and game experiences to be shipped worldwide",
          ],
          tools: ['After Effects', 'JavaScript', 'Hootsuite', 'Jira', 'Blender'],
        },
        {
          id: 'goodwin',
          type: 'coop',
          role: 'Digital Multimedia & Marketing Co-op',
          org: 'Goodwin Law',
          orgShort: 'Goodwin',
          brand: '#0B7B6B',
          logo: asset('logos/goodwin_logo.png'),
          start: 'Jan 2025',
          end: 'May 2025',
          startISO: '2025-01',
          location: 'Boston, MA',
          mode: 'Co-op',
          lanes: ['product', 'art'],
          summary:
            'Booked it, shot it, cut it, published it, analysed it \u2014 then pitched a series of my own and made that too.',
          bullets: [
            "Won the Goodwin innovation challenge with strategies for better new-hire retention workflows: merch packages, loyalty programs",
            "Self-led a video campaign and scheduled up to 58 interviews and film sessions while keeping track of other stakeholder deadlines",
            "Researched and analyzed competitors' high-performing video marketing and presented data to 30 stakeholders",
            "Managed our internal streaming platform with video posting, tagging, company announcements page, and new content banners",
          ],
          tools: ['Premiere Pro', 'After Effects', 'Sony FX6', 'NewTek', 'Blender'],
        },
        {
          id: 'lyko',
          type: 'studio',
          role: 'Environment Art & Unity Implementor',
          org: 'Lyko Studios \u2014 I Wanna Be a Game Dev',
          orgShort: 'Lyko Studios',
          brand: '#7A5CFF',
          logo: asset('logos/lykostudios_logo.png'),
          start: 'Aug 2025',
          end: null,
          startISO: '2025-08',
          location: 'Remote',
          mode: 'Shipped on Steam',
          lanes: ['art', 'techart'],
          summary: 'Environment art on a title that actually shipped, plus the file structure that keeps the team out of each other\u2019s way.',
          bullets: [
            "Concepts, models, textures, and implements models and urban environments. Pushes changes and light scenes in Unity",
            "Creates GeoNode setups for organic terrain generation, creates basic scenes and simulations for potential cut scenes",
            "Collaborates across departments and creates or produces renders for future socials, community events, and marketing material",
            "Helps set up file structure in Unity and Google Drive for project 2 from scratch, saving time when onboarding new members",
          ],
          tools: ['Unity', 'Blender', 'Geometry Nodes', 'Substance Painter'],
        },
        {
          id: 'deeplight',
          type: 'studio',
          role: 'Contract Artist',
          org: 'Deeplight Games',
          orgShort: 'Deeplight',
          brand: '#2C4C7C',
          logo: asset('logos/deeplight_logo.png'),
          start: 'Apr 2026',
          end: null,
          startISO: '2026-04',
          location: 'Remote',
          mode: 'Contract',
          lanes: ['art'],
          summary: 'Props and weapons built to be rigged and handed on.',
          bullets: [
            "Creating weapons and props to later be mechanically rigged, animating tests to pass off to animators",
          ],
          tools: ['Maya', 'ZBrush', 'Substance Painter', 'Blender'],
        },
        {
          id: 'sentry',
          type: 'internship',
          role: 'Motion Graphics & Marketing',
          org: 'SENTRY, Northeastern University',
          orgShort: 'SENTRY',
          brand: '#2C4C7C',
          logo: asset('logos/sentry_logo.png'),
          start: 'May 2024',
          end: null,
          startISO: '2024-05',
          recentISO: '2025-09',
          location: 'Boston, MA',
          mode: 'Part-time \u00b7 May 2024 \u2013 Dec 2024, Sep 2025 \u2013 present',
          lanes: ['product', 'art'],
          summary: 'Turning federally funded security research into something a stakeholder will actually watch.',
          bullets: [
            "Worked fast to and adapted to 4 ongoing technical security research projects in order to translate into social content and funding pitches",
            "Digesting research on digital twins, sensing technology, and security into video content for financial and general stakeholders",
            "Assisting with writing video scripts, MoGraph templates, 3D logos/icons, and sourcing music for consistent branding",
            "Researching and analyzing market research on competition, their video demographic, and social media reputation",
          ],
          tools: ['After Effects', 'Premiere Pro', 'Blender', 'Hootsuite'],
        },
        {
          id: 'reinvent-news',
          type: 'internship',
          role: 'Animation & Marketing',
          org: 'Reinvent the News, Northeastern University',
          orgShort: 'Reinvent the News',
          brand: '#C8102E',
          logo: asset('logos/northeastern_logo.png'),
          start: '',
          end: null,
          startISO: '2025-03',
          location: 'Boston, MA',
          mode: 'Research group',
          lanes: ['product', 'art'],
          summary: 'Making news media land with an audience that stopped watching news.',
          bullets: [
            "Researches new trends in the news industry, especially trending with younger audiences, and creating animations that match stylistically",
            "Plans content strategy for our external socials - YouTube, LinkedIn, and Website, making our site unique & easy to navigate",
            "Website redesign and mock ups in Figma using Word Press as the base, redesign to increase our traffic with younger audiences",
            "Talking with journalists at WCVB, CBS New York, and more to understand their needs in promoting news media today",
          ],
          tools: ['Figma', 'WordPress', 'After Effects', 'Content strategy'],
        },
        {
          id: 'stout',
          type: 'research',
          role: '3D Generalist Researcher',
          org: 'William Stout, Northeastern University',
          orgShort: 'Northeastern',
          brand: '#C8102E',
          logo: asset('logos/northeastern_logo.png'),
          start: 'Apr 2024',
          end: 'May 2025',
          startISO: '2024-04',
          location: 'Boston, MA',
          mode: 'Research assistant',
          lanes: ['art', 'techart'],
          summary: 'Non-humanoid character work, researched back to its historical source.',
          bullets: [
            "Character modeling and texturing for 2 non-humanoids in Maya, ZBrush, and Substance Painter",
            "Constantly researching historical usage, reference, or storyline for better models and textures, helped concept the base themes",
            "File Sharing and management using OneDrive, character vis dev with Clip Studio Ex, ticketing in Trello for smoother teamwork",
          ],
          tools: ['Maya', 'ZBrush', 'Substance Painter', 'Clip Studio', 'Trello'],
        },
        {
          id: 'mocap-lab',
          type: 'research',
          role: 'Lab Research Assistant',
          org: 'HuM0N Lab \u2014 FreeMoCap',
          orgShort: 'HuM0N Lab',
          brand: '#1FA8A0',
          logo: asset('logos/humonlab_logo.png'),
          start: 'Apr 2023',
          end: null,
          startISO: '2023-04',
          recentISO: '2025-09',
          location: 'Boston, MA',
          mode: 'Apr 2023 \u2013 Dec 2024, Sep 2025 \u2013 present',
          lanes: ['techart', 'art'],
          summary: 'Markerless motion capture: run the session, clean the data, make it usable.',
          bullets: [
            "Running setup and take-down of video-based and Qualiysis data collection, using Python to run FreeMoCap",
            "Retargetting and editing Qualysis data from assisting clients or NU sports teams with data collection",
            "Creating game cinematics through editing on Blender using self-recorded or processed data",
          ],
          tools: ['FreeMoCap', 'Qualisys', 'Python', 'Blender'],
        },
        {
          id: 'knack',
          type: 'research',
          role: '3D Modeling & Animation Tutor',
          org: 'Knack',
          orgShort: 'Knack',
          brand: '#F2A65A',
          logo: asset('logos/knack_logo.png'),
          start: 'Feb 2024',
          end: 'Dec 2024',
          startISO: '2024-02',
          location: 'Remote',
          mode: 'Part-time',
          lanes: ['art'],
          summary: 'One-on-one teaching across Maya, Blender and Substance \u2014 and whatever the student actually got stuck on.',
          bullets: [
            "Taught Maya, Blender, and Substance Painter workflows for ~8 consistent students 1 on 1",
            "Problem-solving to figure out issues with different student projects, rigs, texture issues, Unity transfers, and more",
            "Researched alternative methods of achieving specific textured looks, node geo, and simulations",
            "Scheduled and advertised for tutoring sessions through fliers, social media, and outreach, obtaining a total of 25 students",
          ],
          tools: ['Maya', 'Blender', 'Substance Painter', 'Unity'],
        },
        {
          id: 'immersive-media-lab',
          type: 'research',
          role: 'Lab Associate, VR',
          org: 'Immersive Media Lab, Northeastern University',
          orgShort: 'Northeastern',
          brand: '#C8102E',
          logo: asset('logos/northeastern_logo.png'),
          start: 'Sep 2023',
          end: 'Dec 2023',
          startISO: '2023-09',
          location: 'Boston, MA',
          mode: 'Part-time',
          lanes: ['techart'],
          summary: 'Keeping an XR lab running, and teaching the people who walked into it.',
          bullets: [
            "Helped students with VR and design projects ranging from using the Quest 3 to HoloLens to even 360 cameras for film projects",
            "Managed over 300 headsets for professors and students, helped work with other clubs on campus to build a community",
            "Worked on a semester-long overarching project in VR with tracking devices and Unreal Engine",
          ],
          tools: ['Unreal Engine', 'Quest 3', 'HoloLens', '360 cameras'],
        },
        {
          id: 'robotics-lab',
          type: 'research',
          role: 'Robotics Lab Tech, Institute of Experiential Robotics',
          org: 'Northeastern University',
          orgShort: 'Northeastern',
          brand: '#C8102E',
          logo: asset('logos/northeastern_logo.png'),
          start: 'Jan 2024',
          end: 'Apr 2024',
          startISO: '2024-01',
          location: 'Boston, MA',
          mode: 'Part-time',
          lanes: ['techart'],
          // NOTE: this role is not in the master bullet list, so these bullets
          // are the earlier wording. Delete the entry or send bullets for it.
          summary: 'Hands on the hardware, and the documentation that lets other people put their hands on it too.',
          bullets: [
            'Reassembled and disassembled lab robots',
            'Experimented with and wrote a safety protocol for lab machinery and shared spaces',
            'Created and augmented the lab\u2019s WordPress website',
          ],
          tools: ['Robotics', 'WordPress', 'Documentation'],
        },
      ],
    },

    {
      key: 'client',
      label: 'Client Projects',
      note: 'Real clients, real deadlines',
      items: [
        {
          id: 'generate-board',
          type: 'client',
          role: 'Art Director',
          org: 'Generate Product Development Studio',
          orgShort: 'Generate',
          brand: '#2F6BFF',
          logo: asset('logos/generate_logo.png'),
          start: 'Jan 2026',
          end: 'Apr 2026',
          startISO: '2026-01',
          location: 'Boston, MA',
          mode: 'On-site',
          client: 'Board (board.fun)',
          lanes: ['art', 'product'],
          progression: [
            { role: 'Art Designer', note: 'joined as the sole 3D artist' },
            { role: 'Art Director', note: 'promoted, leading art on a 23-person team' },
          ],
          summary:
            'Art directing a digital board game for Board \u2014 a 24-inch face-to-face console where physical pieces drive an interactive display.',
          bullets: [
            "Team building, interviewing, and hiring for 23 members over three clients, Board, Deeplight Games, and Sandbox for synergies",
            "Using Figma to create 90% of our final mockups of UI/UX, new features, animations to solve pain points in user clarity of the product",
            "Working directly with art, design, & engineering teams, following lifecycle of our game, bi-weekly playtesting, and documentation to unify our artistic output, create efficiencies in our pipeline, work on cinematics, new frog skins, and more",
            "Tracking our branch's budget of 3k, spending, and resource allocation to 2 project teams within the organization",
          ],
          tools: ['Figma', 'Jira', 'Blender', 'Art direction'],
        },
        {
          id: 'sandbox',
          type: 'client',
          role: 'Project Lead',
          org: 'Sandbox \u2014 software consultancy',
          orgShort: 'Sandbox',
          brand: '#8B5CF6',
          logo: asset('logos/sandbox_logo.png'),
          start: '',
          end: null,
          startISO: '2026-01',
          location: 'Boston, MA',
          mode: 'Client project',
          client: 'Sandbox',
          lanes: ['product'],
          // Only one bullet in the master list isn't a duplicate of Generate's.
          summary: '',
          bullets: [
            "Leads and schedules work sessions, eboard, and general meetings, encouraging & mentoring a 23-person team or group",
          ],
          tools: ['Jira', 'Notion', 'Scheduling'],
        },
        {
          id: 'scout',
          type: 'client',
          role: 'Animator / Videographer',
          org: 'Scout, Northeastern University',
          orgShort: 'Scout',
          brand: '#5FD4C4',
          logo: asset('logos/scout_logo.png'),
          start: '',
          end: null,
          startISO: '2025-09',
          location: 'Boston, MA',
          mode: 'Student-led studio',
          client: 'Good Karma (band)',
          lanes: ['art'],
          summary: 'A music video for an unreleased track, from creative brief through look dev.',
          bullets: [
            "Worked on the brand team to curate an aesthetic and authentic look that also captured attention and increased spotify click rate by 12%",
            "Meets twice weekly with client and core media team, creates animated content for unreleased songs from the band Good Karma",
            "Works in Blender with node-based workflows to create shaders and procedural textures for 2D-looking animation in 3D",
          ],
          tools: ['Blender', 'Shader nodes', 'Look dev'],
        },
        {
          id: 'freelance',
          type: 'client',
          role: 'Project Management + Art Direction',
          org: 'Freelance / Contract',
          orgShort: 'Freelance',
          brand: '#F25C05',
          logo: asset('logos/freelance_logo.png'),
          start: '',
          end: null,
          startISO: '2025-06',
          location: 'Remote',
          mode: 'Freelance',
          client: 'Multiple',
          lanes: ['art', 'product'],
          summary: 'Running several client projects at once, and hiring the teams that deliver them.',
          bullets: [
            "Managing 5 client projects: informational CGI for a documentary, Motion Graphics, game assets, band branding, and card art",
            "Reviewing resumes + hiring/building an art team based on skills, building a project roadmap, and delivering weekly shots",
            "Finding contractors, part times, student interns for client projects, developing team further into a cohesive unit",
            "Structuring the player journey template to understand player motivations and what events pair well to increase engagement",
          ],
          tools: ['Art direction', 'Hiring', 'Roadmapping', 'Spec writing'],
        },
      ],
    },

    {
      key: 'leadership',
      label: 'Leadership & Volunteering',
      note: 'Clubs, conferences and the people side',
      items: [
        {
          id: 'nuvr',
          type: 'leadership',
          role: 'President',
          org: 'NUVR / NUXR Club, Northeastern University',
          orgShort: 'NUVR Club',
          brand: '#8B5CF6',
          logo: asset('logos/nuvr_logo.png'),
          start: 'Sep 2023',
          end: null,
          startISO: '2023-09',
          location: 'Boston, MA',
          mode: 'Student organization',
          lanes: ['techart', 'product'],
          progression: [
            { role: 'Vice President / Project Manager', note: 'ran semester-long club projects' },
            { role: 'President', note: 'current' },
          ],
          summary:
            'Wrote the club\u2019s mission statement, then spent two years building the community it describes.',
          bullets: [
            "Experiments and brings new technologies from VR, mocap, and the games industry to the NUVR community through research and fundraising",
            "Hosts, publicizes, communicates, and organizes large events and panels with speakers from Meta, JP Morgan VR, ICXR, and Petricore",
            "Helps create a budget for new or emerging technologies to make available for the VR/AR community, keeps track of spending",
            "Creates weekly presentations, acts as project manager, set up Jira, Notion, and Sheets to narrow and guide the scope of projects",
          ],
          tools: ['Jira', 'Notion', 'Canva', 'Event production', 'Budgeting'],
        },
        {
          id: 'animation-club',
          type: 'leadership',
          role: 'Vice President & SIGGRAPH Coordinator',
          org: 'Animation Club, Northeastern University',
          orgShort: 'Animation Club',
          brand: '#F2A65A',
          logo: asset('logos/animationclub_logo.png'),
          start: 'Sep 2023',
          end: null,
          startISO: '2023-08',
          location: 'Boston, MA',
          mode: 'Student organization',
          lanes: ['art'],
          progression: [
            { role: 'Ambassador', note: 'recruitment and outreach' },
            { role: 'Vice President', note: 'current' },
          ],
          summary: 'Came in as an Ambassador, moved up to Vice President.',
          bullets: [
            "Helps run workshops for Unreal Engine, Unity, Blender, VR systems, and ideation tutorials",
            "Drafts communications, meeting notes in Notion, and creates Canva designs for newsletters, outreach, promotion, and club connections",
            "Brainstorms event or general meeting ideas weekly, helps plan, execute, and work on creating marketing posters and fliers",
            "Outreach and communications for speakers and panelists, increasing club attendance by 23 members.",
          ],
          tools: ['Notion', 'Canva', 'Workshops', 'Recruitment'],
        },
        {
          id: 'conference-volunteering',
          type: 'volunteer',
          role: 'Conference Ambassador & Volunteer',
          org: 'SIGGRAPH \u00b7 GDC \u00b7 Lightbox \u00b7 PAX \u00b7 BAAFF \u00b7 APIQTWC \u00b7 RECM',
          orgShort: 'Conferences',
          brand: '#4FB3C4',
          logo: asset('logos/siggraph_logo.png'),
          start: '2018',
          end: null,
          startISO: '2018-01',
          location: 'Los Angeles \u00b7 San Francisco \u00b7 Boston \u00b7 NY',
          mode: 'Volunteer',
          lanes: ['product'],
          summary: 'The industry from the other side of the badge.',
          bullets: [
            "Helped organize the line and set up panel spaces for 400+ people, adhering to fire and safety regulations",
            "Answered a diverse range of questions from attendees and gave empathetic and direct advice or encouragement",
            "Made quick and informed decisions to stick to the schedule while dealing with technical issues or complicated situations",
            "Promoted organizations at GDC and Pax, attended and supported networking events and worked set up and take down",
          ],
          tools: ['Crowd flow', 'Queue design', 'Live AV', 'Booth ops'],
        },
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // LANES
  // ═══════════════════════════════════════════════════════════════════════════
  lanes: [
    {
      key: 'product',
      label: 'Product',
      short: 'Product',
      accentVar: '--accent',
      tagline: 'Live-service events, analytics and production systems',
      blurb:
        'Work that gets measured. Live-service events and the dashboards behind them, campaign systems that scale past one person, and the documentation that keeps a team from building three versions of the same thing.',
      reelUrl: null,
      projects: [
        {
          id: 'got-conquest',
          type: 'product',
          title: 'Game of Thrones: Conquest — Live Events & Dashboards',
          subtitle: 'WB Games Boston',
          year: '2026',
          role: 'Product Management Co-op',
          featured: true,
          lanes: ['product'],
          tools: ['Looker', 'Airtable', 'Live service'],
          tags: ['Live service', 'Analytics', 'MTX'],
          bullets: [
            'Helped create in-game events and MTX offers \u2014 one offer/event generated **$234k in a single day**',
            'Built **Looker** dashboards tracking new and returning player data so the team could read event performance directly',
            'Wrote Sheets and Airtable tools that match teams for events, removing a manual workflow that kept producing errors',
          ],
        },
        {
          id: 'way-of-boats',
          type: 'product',
          title: 'Way of Boats — Productivity Site',
          subtitle: 'Self-directed build — gamified habits with an in-game economy',
          year: '2025',
          role: 'Builder',
          lanes: ['product'],
          tools: ['Supabase', 'JavaScript', 'Systems design'],
          tags: ['Side project', 'Systems design'],
          bullets: [
            'Built a collaborative website on **Supabase** giving a productivity club a real in-game economy',
            'Designed the incentive and balance systems so the economy stayed fun instead of farmable',
            'Made an admin account to monitor player merges and keep the experience balanced',
          ],
        },
        {
          id: 'mit-reality',
          type: 'product',
          title: 'MIT Reality Hack 2025',
          subtitle: '72-hour VR build + Founders Track pitch',
          year: '2025',
          role: 'Product Manager',
          lanes: ['product'],
          tools: ['Unity', 'VR', 'Pitch', 'Business plan'],
          tags: ['Hackathon', 'VR', 'Team lead'],
          bullets: [
            'Built a **72-hour** VR experience teaching sustainability and water conservation with a **5-person team**',
            'Also competed in the Founders / Start-up Track \u2014 business plan and pitch to XR industry judges',
            'When the team split mid-hack, I met each member individually to map their goals and find the overlap, then realigned everyone under one direction',
            'Owned the mission statement, budget proposals, and the video explainer',
          ],
        },
        {
          id: 'lightbox-ops',
          type: 'product',
          title: 'Lightbox Expo — Panel Queue Systems',
          subtitle: 'Panels volunteer, 2024 and 2025',
          year: '2025',
          lanes: ['product'],
          tools: ['Queue design', 'Live AV', 'Crowd flow'],
          tags: ['Event ops', 'Live'],
          bullets: [
            'Managed crowds of **500+** and designed queue systems for tickets, overflow, and standby',
            'Rebuilt a ticketing system hours before doors opened and ran a **300-person** room solo',
            'Coordinated sponsor-guest passes for surprise panelists, and handled mic, timing, and panel tech',
          ],
        },
      ],
    },
    {
      key: 'motion',
      label: 'Motion + Video',
      short: 'Motion',
      accentVar: '--accent',
      tagline: 'Motion graphics, video production and campaign work',
      blurb:
        'Shoots, edits, motion graphics and the template systems that let a team keep making them. From a law firm’s internal series to 450+ ads running on billboards, rinks and airport screens.',
      reelUrl: null,
      projects: [
        {
          id: 'draftkings-volume',
          type: 'product',
          title: '450+ Ads Across Five Screen Formats',
          subtitle: 'DraftKings',
          year: '2026',
          role: 'Motion Graphics Co-op',
          lanes: ['motion', 'product'],
          tools: ['After Effects', 'JavaScript', 'Premiere Pro'],
          tags: ['Scale', 'Automation', 'Crisis delivery'],
          bullets: [
            'Produced **450+ video ads and GIFs** for billboards, mobile, hockey rinks, and airport screens',
            'Used **JavaScript** to batch render **380 animations** for email and promo graphics',
            'After team layoffs, absorbed the remaining workload and delivered **18 assets in 2 days** with no access to the original edit files',
            'Advised on studio set composition for talent interviews, including a Super Bowl social post',
          ],
        },
        {
          id: 'gtv-cribs',
          type: 'product',
          title: 'GTV Cribs — Self-Initiated Video Series',
          subtitle: 'Goodwin Law — pitched it, then made all of it',
          year: '2025',
          featured: true,
          role: 'Multimedia & Marketing Co-op',
          lanes: ['motion', 'product'],
          tools: ['Premiere Pro', 'After Effects', 'Brightcove', 'Sony FX6'],
          tags: ['Self-initiated', 'Series', 'Internal comms'],
          bullets: [
            'Pitched a LinkedIn video series riffing on **MTV Cribs** to showcase offices and company culture \u2014 nobody asked me to, and then it got made',
            'Owned scheduling, interview prep, B-roll shooting, editing in both horizontal and vertical cuts, 3D animated elements, GIFs, and audio mixing',
            'Worked with **40 co-ops** across the firm to build the series',
            'Analysed viewer performance in **Brightcove** and managed the firm\u2019s internal streaming platform',
          ],
        },
        {
          id: 'mogrt-templates',
          type: 'product',
          title: 'Artist-First MoGRT Template System',
          subtitle: 'Schell Games',
          year: '2025',
          role: 'Marketing / Product Intern',
          lanes: ['motion', 'product'],
          tools: ['After Effects', 'MoGRTs', 'JavaScript'],
          tags: ['Tooling', 'Team enablement'],
          bullets: [
            'Built reusable **MoGRT** templates and used **JavaScript** to expose exactly the parameters a non-artist should be able to touch',
            'Taught teammates Blender and 3D motion graphics so the capability stayed after I left',
            'Supported **6 concurrent** campaign teams alongside trailer capture and design doc work',
          ],
        },
        {
          id: 'scout-musicvideo',
          lanes: ['motion', 'cgi'],
          type: 'art',
          title: 'Client Music Video — Look Dev',
          subtitle: 'Scout, Northeastern',
          year: '2025',
          tools: ['Blender', 'Procedural nodes', 'Compositing'],
          tags: ['Client work', 'Look dev'],
          bullets: [
            'Concept presentation, inspiration boards, and creative-brief questioning directly with the musicians',
            'Built a look-dev presentation using Blender\u2019s **procedural and compositing node systems**',
            'The song was about childhood and nostalgia \u2014 the whole visual language had to earn that without being literal',
          ],
        },
      ],
    },
    {
      key: 'cgi',
      label: 'CGI + Games',
      short: 'CGI',
      accentVar: '--accent',
      tagline: 'Environments, capture pipelines and shipped games',
      blurb:
        'Environments, foliage systems, look dev and the technical side underneath them — motion capture research, procedural node systems and tools that give a team its afternoon back.',
      reelUrl: null,
      projects: [
        {
          id: 'boardfun',
          type: 'art',
          title: 'CLIENT PROJECT: Board.fun',
          subtitle: 'Art Direction — Generate Product Development Studio',
          year: '2026',
          role: 'Art Director',
          featured: true,
          lanes: ['cgi', 'product'],
          tools: ['Blender', 'Art direction', 'Look dev', 'Client negotiation'],
          tags: ['Client work', 'Tabletop', 'Game design'],
          media: [
            {
              src: asset('media/boardfun-blockout.webp'),
              alt: 'Character blockout posed in the Blender viewport, with the modeling toolbar and outliner visible',
              caption: 'Blockout in Blender — viewport, tools, and all',
            },
            {
              src: asset('media/boardfun-sculpt.webp'),
              alt: 'Grey-shaded sculpted prop form in the Blender viewport',
              caption: 'Prop form study, grey shaded',
            },
          ],
          bullets: [
            'Board is a **24-inch** face-to-face game console \u2014 physical pieces sit directly on an interactive display, so the screen and the tabletop are the same surface',
            'It ships with **7 games** and their custom piece sets, with new titles and free expansions monthly and no subscription',
            'That format rewrites the art brief: everything has to read from **every seat around the table**, at a glance, upside down included',
            'I joined as the sole 3D artist and was promoted to **Art Director** on a **~20-person** team',
            'Negotiated scope directly with the client through shifting priorities, and defended art scope against dev pressure',
            'Ran weekly sprints and a user flow doc so the client\u2019s vision and the team\u2019s build stayed the same thing',
          ],
          links: [{ label: 'board.fun', href: 'https://board.fun/' }],
          note: 'In progress — process shots shown with the Blender UI so you can see the workflow, not just the render.',
        },
        {
          id: 'peak-mocap',
          type: 'techart',
          title: 'PEAK Grant — Motion Capture & Game Design Research',
          subtitle: 'Funded 4-month research project',
          year: '2026',
          featured: true,
          lanes: ['cgi'],
          tools: ['Unreal Engine', 'Blueprint', 'C++', 'Arduino IDE', 'Kinect', 'FreeMoCap'],
          tags: ['Research', 'Grant funded', 'Hardware'],
          bullets: [
            'Won the **PEAK Summit Grant** for a **4-month** project connecting live motion capture to in-game interaction',
            'Built in **Unreal Engine** with **Blueprint and C++**, wired to physical inputs through the **Arduino IDE**',
            'Worked across depth cameras, **Kinect**, webcams, triangulation, and temporal AI mocap to find what actually works cheaply',
            'Prototyped a mocap game experience with physical components including **pressure plates**',
            'Met **twice weekly** with my research mentor, cohort, and animation professor for progress, QA, and goals',
          ],
        },
        {
          id: '24hr',
          lanes: ['cgi'],
          type: 'art',
          title: '24-Hour Animation Challenge',
          subtitle: '**Top 50 of 700+ teams** — top 7%',
          year: '2025',
          featured: true,
          tools: ['Blender', 'Notion', 'Team lead'],
          tags: ['Competition', 'Team lead', 'Speed'],
          bullets: [
            'Placed in the **top 50 of 700+ teams** \u2014 the **top 7%** \u2014 on a **24-hour** clock, October 2025',
            'Led a **5-person team** on a 3D short film themed "Flip Your Perspective"',
            'Built a Notion ticket system, an hour-by-hour timeline, a shot list, and progress checklists before the clock started',
            'Assigned **"final say" leads** for narrative, art direction, composition, and character design \u2014 pre-deciding who breaks ties, which is what kept us out of creative deadlock',
          ],
        },
        {
          id: 'blizzard',
          lanes: ['cgi'],
          type: 'art',
          title: '14th Blizzard Student Art Competition',
          subtitle: 'Hand-painted stylized environment',
          year: '2025',
          tools: ['Blender', 'Geometry Nodes', 'Houdini', 'Substance Painter'],
          tags: ['Competition', 'Stylized', 'Procedural'],
          bullets: [
            'Hand-painted stylized environment in a **World of Warcraft** aesthetic',
            'Instanced stylized grass and leaves, then built **Geometry Nodes** systems to weight-paint foliage distribution across the terrain',
            'Used Houdini alongside Blender GeoNodes for portal effects and falling foliage',
            'Attended mentorship and critique sessions to push the final piece',
          ],
        },
        {
          id: 'freemocap-pipeline',
          lanes: ['cgi'],
          type: 'techart',
          title: 'Markerless Capture → Blender Pipeline',
          subtitle: 'Motion Capture Kinetics Lab',
          year: '2025',
          tools: ['Python', 'FreeMoCap', 'Qualisys', 'Blender'],
          tags: ['Pipeline', 'Markerless capture'],
          bullets: [
            'Ran video-based and Qualisys capture sessions end to end, driving FreeMoCap through **Python**',
            'Retargeted and cleaned capture data from client sessions and NU sports teams',
            'Set the lab up for prospective clients and sponsors',
            'Turned processed data into finished game cinematics in Blender',
          ],
        },
        {
          id: 'foliage-systems',
          lanes: ['cgi'],
          type: 'techart',
          title: 'Procedural Foliage & Portal Systems',
          subtitle: 'Geometry Nodes and Houdini',
          year: '2025',
          tools: ['Blender GeoNodes', 'Houdini', 'Substance Designer'],
          tags: ['Procedural', 'Node systems'],
          bullets: [
            'Built **Geometry Nodes** systems that let me weight-paint foliage distribution directly onto terrain',
            'Instanced stylized grass and leaves for performance instead of hand-placing them',
            'Houdini for portal effects, falling foliage, magic FX, and terrain',
            'Authored fully procedural materials in Substance Designer',
            'Everything built as reusable node groups rather than one-off setups',
          ],
        },
        {
          id: 'candy-rider',
          lanes: ['cgi'],
          type: 'techart',
          title: 'Candy Rider — Ride Engineering Competition',
          subtitle: 'NU Theme Park Engineering Club — theming and safety',
          year: '2025',
          tools: ['Blender', 'Onshape', 'SolidWorks → USDz'],
          tags: ['Theme park', 'Safety', 'Physical build'],
          bullets: [
            'Designed, concepted, and built a "candy rider" take on a **Da Vinci-inspired** ride',
            'Worked with mechanical engineers and the safety team, using game design technique to make safety legible \u2014 walkway routing and signage that reads without instructions',
            'Created safety signage and marketing packets, painted the physical ride, and modeled a cinematic for the video explainer',
            'Moved SolidWorks files to **USDz** so the proposal could be shown to anyone, on anything',
          ],
        },
        {
          id: 'game-jams',
          lanes: ['cgi'],
          type: 'art',
          title: 'Game Jams — Lead Artist',
          subtitle: '48-hour to 2-week jams, local to global',
          year: '2025',
          tools: ['Blender', 'Unity', 'Unreal Engine', 'Notion'],
          tags: ['Jams', 'Team lead', 'Pipeline'],
          bullets: [
            'Consistently serve as **Lead Artist**, bridging engineering, art, and sound while also doing asset creation and light scripting',
            'Ran a week-long remote Christmas-break jam with an **8-person team across time zones**',
            'Solved the time-zone problem with group work calls, a **four-step production cycle**, and "result / action" check-ins',
            'Set up file share systems, design docs, and playtest feedback tracking for semester-long projects',
          ],
        },
        {
          id: 'renderman',
          lanes: ['cgi'],
          type: 'art',
          title: 'Pixar / IEEE RenderMan Challenge',
          subtitle: 'Learning light by getting it wrong first',
          year: '2024',
          tools: ['Maya', 'RenderMan'],
          tags: ['Competition', 'Shading', 'Research'],
          bullets: [
            'First time using **RenderMan**, coming from Blender, Maya, and Arnold',
            'The glass caustics looked wrong, so I studied the **physics of light refraction and scale** rather than eyeballing a fix',
            'Rebuilt the shading setup from that understanding instead of from a tutorial',
          ],
        },
        {
          id: 'timelapse',
          lanes: ['cgi'],
          type: 'art',
          title: 'TimeLapse in Judgement',
          subtitle: 'Short film',
          year: '2025',
          tools: ['Blender', 'Substance Painter'],
          tags: ['Environment', 'Lighting'],
          bullets: [
            'Environment modeling and set design carrying the story beat',
            'Lighting and composition built around a single moment of judgement',
            'Material development in Substance Painter, then final render and post',
          ],
        },
        {
          id: 'kinetic-rush',
          lanes: ['cgi'],
          type: 'art',
          title: 'Kinetic Rush',
          subtitle: 'Pwnisher community challenge',
          year: '2025',
          tools: ['Blender', 'After Effects'],
          tags: ['Competition', 'Motion'],
          bullets: [
            'Dynamic environment designed around the fixed camera move every entrant is given',
            'Camera animation and motion emphasis to sell speed',
            'Compositing and grade in After Effects',
          ],
        },
        {
          id: 'unstable-jam',
          lanes: ['cgi'],
          type: 'art',
          title: 'Unstable Animation Jam',
          subtitle: 'Collaborative short',
          year: '2024',
          tools: ['Blender', 'Cloth sim'],
          tags: ['Jam', 'Collaboration'],
          bullets: [
            'Collaborative animation project on a jam schedule',
            'Cloth simulation setup and integration',
            'Environment based on memories of Taiwan',
          ],
        },
        {
          id: 'xr-teaching',
          lanes: ['cgi'],
          type: 'techart',
          title: 'XR Device Development Teaching',
          subtitle: 'Immersive Media Lab',
          year: '2023',
          tools: ['Unreal Engine', 'Vive trackers', '360 cameras'],
          tags: ['XR', 'Teaching'],
          bullets: [
            'Taught students XR device development and basic project setup from zero',
            'Maintained VR, AR, 360 camera, and tracker hardware for the whole lab',
            'Built Unreal Engine setups driven by **Vive motion trackers**',
          ],
        },
      ],
    },
  ],
};

export default portfolioData;
