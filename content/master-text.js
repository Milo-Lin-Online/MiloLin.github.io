/* =============================================================================
   MASTER TEXT  -  every word on the website lives in this one file.
   =============================================================================

   Edit the text between the two lines marked START and END, save, push.
   The site reads this file every time a page opens, so there is nothing to
   build and nothing to run. Live on GitHub about a minute after you push.

   BOLD: put two stars on each side of the words: **like this**. Works in
   project text, bullets, small headings, case studies and role bullets.

   ONE RULE: never type a backtick ( ` ). It ends the text early and the page
   goes blank. Every other character is fine, including quotes and emoji.

   HOW THE FILE IS LAID OUT
   ------------------------

   [BLOCK NAME]          starts a block. Blocks are listed below.
   key: value            sets one thing. Only the keys listed for that block
                         count; any other line is ordinary text.
   == Heading            starts a group or a section inside a block.
   - something           a bullet point (roles only).
   # anything            a note to yourself. Never shows on the site.
   blank line            starts a new paragraph.

   Some keys take several parts split with  |  for example
       button: Email | mail | mailto:me@x.com | Start an email to me

   THE BLOCKS
   ----------

   [SITE]                name, links, footer, the browser-tab title.
   [HOME PAGE]           headings on the home page, the demo reels (no reel: lines
                         = no reels section), and how
                         many roles show before the jellyfish (roles shown: 4).
                         reel: Title | id | YouTube or Vimeo link
   [WHITEBOARD]          the sticky notes, photo caption, the "currently"
                         scrap and the buttons along the bottom.
                         note: Title | hover text | page address
                         current role: Role | Company | Dates
                         button: Label | icon | link | hover text
                           icons: linkedin, file, mail, play, youtube, linktree
   [SKILLS]              == Group name | colour, then the skills split by commas.
                           colours: ocean, lagoon, deep, coral, mango, sunshine
   [BUTTONS AND LABELS]  the small fixed words: "All work", "Back to the list"...
   [ROLES]               every job. == Group name starts a group.
                         Each role starts with  id:  (any short unique word).
                         Keys: role, org, short, when, location, mode, client,
                               badge, logo, pages, summary, tools, step
                         when:   Jun 2026 - Present     (blank = no dates)
                         logo:   a file in img/logos/   (blank = initials)
                         pages:  which pages list this role, by page name
                         step:   Role | note   (two or more = a progression)
                         - bullet points underneath.

   [PAGE: Name]          one of the pages in the top menu, in menu order.
                         address:       the web address, e.g. cgi -> /cgi
                         tagline:       the line under the big heading
                         case studies:  yes  -> the case studies appear here
                         jump to:       Project, Project -> square jump buttons
                         header image:  a picture behind the title (in img/)
                         Text under it is the page's introduction.

   [PROJECT: Name]       a project on the PAGE above it, in page order.
                         folder:  where its pictures live, inside img/
                         image:   one picture file from that folder
                         video:   YouTube/Vimeo link | caption
                         stat:    label | number | small note
                         view:    video title | views | then any of:
                                  109 likes | Jul 22, 2025 | mine | link
                         A link makes that point on the chart clickable.
                         Text under it is the project write-up.

   [CASE STUDY: Title]   a case study, in the order they appear.
                         address, folder, tags, client, role, year, link,
                         cover (a picture), summary,
                         subtitle (the italic line under the big title),
                         card note (the small line on its card),
                         link label (the words on the live-site button).
                         The first picture, video or cover is shown big at
                         the top. **bold** makes words bold.
                         == Section heading  starts each section. Inside one:
                           image:     one picture
                           triptych:  three pictures side by side, no gaps
                           video:     a YouTube/Vimeo link
                           and the section's text.
                         A section with only  ==  has no heading.
                         locked: yes   keeps it behind a password (see tools/lock.html).

   ADDING THINGS
   -------------

   A photo:       put it in the project's folder under img/, then add
                  image: file-name.webp   under that project or section.
   A project:     copy a whole [PROJECT: ...] block, change it, make its folder.
   A case study:  copy a [CASE STUDY: ...] block. Give it a new address. Its
                  page works straight away at /that-address.
   A page:        copy a [PAGE: ...] block. It joins the top menu.

   Order on the site is the order in this file. Move a block to move it.
   To hide something, delete it or put # in front of its lines.
   Then open tools/check.html to see that every picture was found.
============================================================================= */

window.MASTER_TEXT = String.raw`
#####################################  START  #####################################

[SITE]
name: Milo Lin
hero name: MiLO LiN
hero line: Product · Marketing · CGI
hello note: Hi! Thank you for checking out milolinonline.com!
location: Boston, MA
email: m.jiexi.lin@gmail.com
linkedin: https://www.linkedin.com/in/milo-lin-99b5b526a/
youtube: https://www.youtube.com/@MiloLin
linktree: https://linktr.ee/MiloLin
footer: © 2026 Milo Lin — Boston, MA
page title: Milo Lin — Product · Marketing · CGI
page description: Portfolio of Milo Lin — product management, marketing media, CGI and game art.

[HOME PAGE]
experience label: Experience
experience heading: In resume order
skills label: My toolkit!
skills heading: SKILLS
case studies label: Case Studies
case studies heading: Selected work, start to finish
reels label: Demo Reels
# Demo reels are hidden for now. Remove the # from these two lines to bring them back.
# reel: CGI + Games reel | reel-cgi | 
# reel: Motion graphics reel | reel-motion | 
empty reel: Reel coming soon.
connect label: M.jiexi.lin@gmail.com
connect heading: Say hello
connect line: Lets connect and chat! Or, Tell me about a project I can help you with!
back to top: Back to top
# How many roles show before the jellyfish. {n} is replaced with how many are hidden.
roles shown: 5
more roles: Click the jellyfish for {n} more roles
fewer roles: Show fewer roles

# The gallery under Experience. Each line: name | picture | where it goes.
# Clicking the picture or its name goes to that project.
# Pictures are in img/ (or a web address). "page#project-name" goes to that project.
work: Way of Boats | https://i.ytimg.com/vi/9dj5PFNpn-c/hqdefault.jpg | way-of-boats
work: Monetization/Live Ops Tool | https://i.ytimg.com/vi/FpMxSc4Rrus/hqdefault.jpg | packs-studio-tool
work: Bathroom perspective | other-projects/3-2d-animation-and-assets/01-bathroom-perspective.webp | other-projects#project-2d-section
work: Hop or Croak | case-studies/4-hop-or-croak/cover.webp | hop-or-croak
work: HuM0n Lab: FreeMoCap | other-projects/2-hum0n-lab-freemocap/01-freemocap-lab-data.webp | other-projects#project-hum0n-lab-freemocap
work: Golden sun god | other-projects/3-2d-animation-and-assets/04-saturated-flame.webp | other-projects#project-2d-section
work: REC: Ride Engineering Competition - Volante | cgi/8-ride-engineering-club-work/01-volante-night-render.webp | other-projects#project-rec-ride-engineering-competition-volante
work: Schell Games: Hot Unity tips | https://i.ytimg.com/vi/sEdBuNVxxNc/hqdefault.jpg | motiongraphics#project-schell-games-work-among-us-3-d-marketing
work: Wuthering Heights EPK | case-studies/1-wuthering-heights-epk/01-triptych-2.webp | wuthering-heights-epk
work: DIA club poster | other-projects/3-2d-animation-and-assets/06-postcard-dia-comp.webp | other-projects#project-2d-section

[WHITEBOARD]
click me: Click me if you're curious!
note: Product Case Studies | View Product Case Studies | product
note: Marketing Media | Filming -> Edits -> Social Campaign Strategy | motiongraphics
note: CGI and Game Art | Environments, foliage systems, look dev, animation. | cgi
photo caption: By Milo Lin
photo tip: I made this!!! 
currently: currently
current role: Product Management Co-op | WB Games Boston — Warner Bros. Discovery | Jun 2026 — Present
current role: Motion Graphics Co-op | DraftKings | Jan 2026 — May 2026
credits: Credited on: Among Us 3D, Game of Thrones Conquest, and more!
current tip: My experience! Scroll for more :)
button: LinkedIn | linkedin | https://www.linkedin.com/in/milo-lin-99b5b526a/ | Open my LinkedIn profile in a new tab
button: Resume | file | #experience | Jump down to my work experience
button: Email | mail | mailto:m.jiexi.lin@gmail.com | Start an email to me
# These two buttons jump to the demo reels. Hidden with the reels; remove the # to bring them back.
# button: CGI reel | play | #reel-cgi | Jump down to my CGI and games reel
# button: Motion reel | play | #reel-motion | Jump down to my motion graphics reel
fish tip: hover to flip through them, click to make it swim, drag to move it

[SKILLS]
== Product + Data | ocean
Looker, Airtable, Confluence, Jira, Google Sheets, Cursor, Brightcove, Hootsuite, A/B testing

== Video, Animation, + Games | mango
Blender, Maya, Houdini, ZBrush, Substance Painter, After Effects, Premiere Pro, Unreal Engine, Unity, RenderMan, Arnold, FreeMoCap

== Production + Workflows | deep
Agile Methodologies, Waterfall, Scrum, Notion, Trello, Monday, Workfront, Miro, Figma

[BUTTONS AND LABELS]
all work: All work
related experience: Related Experience
reel: Reel
all case studies: All case studies
visit live site: Visit the live site
back to list: Back to the list
related work: Related work
tools: Tools & methods
progression: Progression
case studies band: Case Studies:
locked heading:
locked note: Confidential work from my work at Warner Brothers Games! Please feel free to email me at m.jiexi.lin@gmail.com for the password :)
unlock: Unlock
wrong password: That password didn’t work. Try again.
unlocking: Unlocking…
locked missing: This case study didn’t load. Check your connection and try again.

[ROLES]
== Professional Experience
note: Co-ops, contract work and research roles

id: wb-games
role: Product Management Co-op
org: Warner Bros. Games / Discovery
short: WB Games
when: Jun 2026 - Present
location: Boston, MA
mode: Co-op
badge: Co-op
logo: wbgames-logo.webp
pages: Product/System Design
summary: Live-service product work on Game of Thrones: Conquest — the events players see, and the data that says how they landed.
tools: Looker, Airtable, Confluence, A/B testing, Live ops
- **Owning feature development** based on my research into negative survey feedback + quantitative dips in **Looker**, Spec write-up, building bundles, working with des & eng teams to implement, submitting to QA, and A/B testing for new feature success
- Building **multifaceted tools** with Cursor AI and validation API keys to accurately automate slow workflows and **search through data efficiently without extra credit use**, increasing efficiency and lowering complete AI dependency cost
- Designing in-game events for **30k DAC and 90k+ DAU** and bundle offers, making ~300k in one day from my offer bundles
- Building **dashboards** and running **A/B tests** with retention, conversion, LTV, % contribution and more for changes to our early user experience in Looker, creating readouts to present KPI results to dev + PM teams and tagging new changes in our data classifiers
- Creating a 3-tier priority system for offers and rescheduling 35 monthly events towards better synergy and player enjoyment

id: reinvent-news
role: Animation & Marketing
org: Reinvent the News, Northeastern University
short: Reinvent the News
when: 
location: Boston, MA
mode: Research group
badge: Internship
pages: Product/System Design
summary: Making news media land with an audience that stopped watching news.
tools: Figma, WordPress, After Effects, Content strategy
- Researches new trends in the news industry, especially trending with younger audiences, and creating animations that match stylistically
- Plans content strategy for our external socials - YouTube, LinkedIn, and Website, making our site unique & easy to navigate
- Website redesign and mock ups in Figma using Word Press as the base, redesign to increase our traffic with younger audiences
- Talking with journalists at WCVB, CBS New York, and more to understand their needs in promoting news media today

id: draftkings
role: Motion Design / Art Co-op
org: DraftKings
when: Jan 2026 - May 2026
location: Boston, MA
mode: Hybrid
badge: Co-op
logo: draftkings-logo.webp
pages: Product/System Design
summary: Motion design at real volume — billboards, rinks and airport screens — and the scripting that makes that volume survivable.
tools: After Effects, JavaScript, Figma, Premiere Pro
- Wrote in JavaScript to batch-render 380 animations for social media graphics, making our **delivery time 64% more efficient**
- Works with clients and takes designs from copywriters to create moving graphics in Figma and After Effects for billboards, socials, and communicating with Legal to ensure all graphics follow responsible gaming policies
- Tagging video, managing old mograph templates, organizing plugins for faster onboarding for new teammates
- Picked up tickets and projects from recent layoffs immediately to support remaining team members, communicating with PA's

id: freelance
role: Project Management + Art Direction
org: Freelance / Contract
short: Freelance
when: 
location: Remote
mode: Freelance
client: Multiple
badge: Client project
pages: Product/System Design
summary: Running several client projects at once, and hiring the teams that deliver them.
tools: Art direction, Hiring, Roadmapping, Spec writing
- Managing 5 client projects: informational CGI for a documentary, Motion Graphics, game assets, band branding, and card art
- Reviewing resumes + hiring/building an art team based on skills, building a project roadmap, and delivering weekly shots
- Finding contractors, part times, student interns for client projects, developing team further into a cohesive unit
- Structuring the player journey template to understand player motivations and what events pair well to increase engagement

id: schell
role: Marketing / Media / Product Intern
org: Schell Games
when: Jun 2025 - Aug 2025
location: Pittsburgh, PA
mode: Internship
badge: Internship
logo: schellgames-logo.webp
pages: Product/System Design
summary: Campaign work on Among Us 3D/VR, plus the template system that let the team keep making 3D content without me.
tools: After Effects, JavaScript, Hootsuite, Jira, Blender
- Tracked and collaborated on **6 campaigns/creative projects**, increasing average social media interactions by **3k**
- Designs and codes with JavaScript to create **mograph templates** with full customizability and documented tutorial docs for my team
- Performed A/B testing with different YouTube thumbnails, using that data to make decisions to promote future content
- Aided in QA testing: Asset/UI and MTX review + ticketing for interactive and game experiences to be shipped worldwide

id: goodwin
role: Digital Multimedia & Marketing Co-op
org: Goodwin Law
short: Goodwin
when: Jan 2025 - May 2025
location: Boston, MA
mode: Co-op
badge: Co-op
logo: goodwin-logo.webp
pages: Product/System Design
summary: Booked it, shot it, cut it, published it, analysed it — then pitched a series of my own and made that too.
tools: Premiere Pro, After Effects, Sony FX6, NewTek, Blender
- **Won the Goodwin innovation challenge** with strategies for better **new-hire retention** workflows: merch packages, loyalty programs
- Self-led a video campaign and scheduled up to 58 interviews and film sessions while keeping track of other stakeholder deadlines
- Researched and analyzed competitors' high-performing video marketing and presented data to 30 stakeholders
- Managed our internal streaming platform with video posting, tagging, company announcements page, and new content banners

id: sentry
role: Motion Graphics & Marketing
org: SENTRY, Northeastern University
short: SENTRY
when: May 2024 - Present
location: Boston, MA
mode: Part-time · May 2024 – Dec 2024, Sep 2025 – present
badge: Internship
pages: Product/System Design
summary: Turning federally funded security research into something a stakeholder will actually watch.
tools: After Effects, Premiere Pro, Blender, Hootsuite
- Worked fast to and adapted to 4 ongoing technical security research projects in order to translate into social content and funding pitches
- Digesting research on digital twins, sensing technology, and security into video content for financial and general stakeholders
- Assisting with writing video scripts, MoGraph templates, 3D logos/icons, and sourcing music for consistent branding
- Researching and analyzing market research on competition, their video demographic, and social media reputation

id: stout
role: 3D Generalist Researcher
org: William Stout, Northeastern University
short: Northeastern
when: Apr 2024 - May 2025
location: Boston, MA
mode: Research assistant
badge: Research
summary: Non-humanoid character work, researched back to its historical source.
tools: Maya, ZBrush, Substance Painter, Clip Studio, Trello
- Character modeling and texturing for 2 non-humanoids in Maya, ZBrush, and Substance Painter
- Constantly researching historical usage, reference, or storyline for better models and textures, helped concept the base themes
- File Sharing and management using OneDrive, character vis dev with Clip Studio Ex, ticketing in Trello for smoother teamwork

id: mocap-lab
role: Lab Research Assistant
org: HuM0N Lab — FreeMoCap
short: HuM0N Lab
when: Apr 2023 - Present
location: Boston, MA
mode: Apr 2023 – Dec 2024, Sep 2025 – present
badge: Research
summary: Markerless motion capture: run the session, clean the data, make it usable.
tools: FreeMoCap, Qualisys, Python, Blender
- Running setup and take-down of video-based and Qualiysis data collection, using Python to run FreeMoCap
- Retargetting and editing Qualysis data from assisting clients or NU sports teams with data collection
- Creating game cinematics through editing on Blender using self-recorded or processed data

id: immersive-media-lab
role: Lab Associate, VR
org: Immersive Media Lab, Northeastern University
short: Northeastern
when: Sep 2023 - Dec 2023
location: Boston, MA
mode: Part-time
badge: Research
summary: Keeping an XR lab running, and teaching the people who walked into it.
tools: Unreal Engine, Quest 3, HoloLens, 360 cameras
- Helped students with VR and design projects ranging from using the Quest 3 to HoloLens to even 360 cameras for film projects
- Managed over 300 headsets for professors and students, helped work with other clubs on campus to build a community
- Worked on a semester-long overarching project in VR with tracking devices and Unreal Engine

id: robotics-lab
role: Robotics Lab Tech, Institute of Experiential Robotics
org: Northeastern University
short: Northeastern
when: Jan 2024 - Apr 2024
location: Boston, MA
mode: Part-time
badge: Research
summary: Hands on the hardware, and the documentation that lets other people put their hands on it too.
tools: Robotics, WordPress, Documentation
- Reassembled and disassembled lab robots
- Experimented with and wrote a safety protocol for lab machinery and shared spaces
- Created and augmented the lab’s WordPress website

== Independent Experience and Clubs
note: Studio projects, freelance work and the clubs I help run

id: generate-board
role: Art Director
org: Generate Product Development Studio
short: Generate
when: Jan 2026 - Apr 2026
location: Boston, MA
mode: On-site
client: Board (board.fun)
badge: Client project
logo: generate-logo.webp
pages: Product/System Design
summary: Art directing a digital board game for Board — a 24-inch face-to-face console where physical pieces drive an interactive display.
tools: Figma, Jira, Blender, Art direction
step: Art Designer | joined as the sole 3D artist
step: Art Director | promoted, leading art on a 23-person team
- Team building, interviewing, and hiring for 23 members over three clients, Board, Deeplight Games, and Sandbox for synergies
- Using Figma to create 90% of our final mockups of UI/UX, new features, animations to solve pain points in user clarity of the product
- Working directly with art, design, & engineering teams, following lifecycle of our game, bi-weekly playtesting, and documentation to unify our artistic output, create efficiencies in our pipeline, work on cinematics, new frog skins, and more
- Tracking our branch's budget of 3k, spending, and resource allocation to 2 project teams within the organization

id: sandbox
role: Project Lead
org: Sandbox — software consultancy
short: Sandbox
when: 
location: Boston, MA
mode: Client project
client: Sandbox
badge: Client project
pages: Product/System Design
tools: Jira, Notion, Scheduling
- Leads and schedules work sessions, eboard, and general meetings, encouraging & mentoring a 23-person team or group

id: scout
role: Animator / Videographer
org: Scout, Northeastern University
short: Scout
when: 
location: Boston, MA
mode: Student-led studio
client: Good Karma (band)
badge: Client project
summary: A music video for an unreleased track, from creative brief through look dev.
tools: Blender, Shader nodes, Look dev
- Worked on the brand team to curate an aesthetic and authentic look that also captured attention and increased spotify click rate by 12%
- Meets twice weekly with client and core media team, creates animated content for unreleased songs from the band Good Karma
- Works in Blender with node-based workflows to create shaders and procedural textures for 2D-looking animation in 3D

id: deeplight
role: Contract Artist
org: Deeplight Games
short: Deeplight
when: Apr 2026 - Present
location: Remote
mode: Contract
badge: Shipped title
summary: Props and weapons built to be rigged and handed on.
tools: Maya, ZBrush, Substance Painter, Blender
- Creating weapons and props to later be mechanically rigged, animating tests to pass off to animators

id: lyko
role: Environment Art & Unity Implementor
org: Lyko Studios — I Wanna Be a Game Dev
short: Lyko Studios
when: Aug 2025 - Present
location: Remote
mode: Shipped on Steam
badge: Shipped title
summary: Environment art on a title that actually shipped, plus the file structure that keeps the team out of each other’s way.
tools: Unity, Blender, Geometry Nodes, Substance Painter
- Concepts, models, textures, and implements models and urban environments. Pushes changes and light scenes in Unity
- Creates GeoNode setups for organic terrain generation, creates basic scenes and simulations for potential cut scenes
- Collaborates across departments and creates or produces renders for future socials, community events, and marketing material
- Helps set up file structure in Unity and Google Drive for project 2 from scratch, saving time when onboarding new members

id: knack
role: 3D Modeling & Animation Tutor
org: Knack
when: Feb 2024 - Dec 2024
location: Remote
mode: Part-time
badge: Research
summary: One-on-one teaching across Maya, Blender and Substance — and whatever the student actually got stuck on.
tools: Maya, Blender, Substance Painter, Unity
- Taught Maya, Blender, and Substance Painter workflows for ~8 consistent students 1 on 1
- Problem-solving to figure out issues with different student projects, rigs, texture issues, Unity transfers, and more
- Researched alternative methods of achieving specific textured looks, node geo, and simulations
- Scheduled and advertised for tutoring sessions through fliers, social media, and outreach, obtaining a total of 25 students

id: nuvr
role: President
org: NUVR / NUXR Club, Northeastern University
short: NUVR Club
when: Sep 2023 - Present
location: Boston, MA
mode: Student organization
badge: Leadership
pages: Product/System Design
summary: Wrote the club’s mission statement, then spent two years building the community it describes.
tools: Jira, Notion, Canva, Event production, Budgeting
step: Vice President / Project Manager | ran semester-long club projects
step: President | current
- Experiments and brings new technologies from VR, mocap, and the games industry to the NUVR community through research and fundraising
- Hosts, publicizes, communicates, and organizes large events and panels with speakers from Meta, JP Morgan VR, ICXR, and Petricore
- Helps create a budget for new or emerging technologies to make available for the VR/AR community, keeps track of spending
- Creates weekly presentations, acts as project manager, set up Jira, Notion, and Sheets to narrow and guide the scope of projects

id: animation-club
role: Vice President & SIGGRAPH Coordinator
org: Animation Club, Northeastern University
short: Animation Club
when: Sep 2023 - Present
location: Boston, MA
mode: Student organization
badge: Leadership
summary: Came in as an Ambassador, moved up to Vice President.
tools: Notion, Canva, Workshops, Recruitment
step: Ambassador | recruitment and outreach
step: Vice President | current
- Helps run workshops for Unreal Engine, Unity, Blender, VR systems, and ideation tutorials
- Drafts communications, meeting notes in Notion, and creates Canva designs for newsletters, outreach, promotion, and club connections
- Brainstorms event or general meeting ideas weekly, helps plan, execute, and work on creating marketing posters and fliers
- Outreach and communications for speakers and panelists, increasing club attendance by 23 members.

id: conference-volunteering
role: Conference Ambassador & Volunteer
org: SIGGRAPH · GDC · Lightbox · PAX · BAAFF · APIQTWC · RECM
short: Conferences
when: 2018 - Present
location: Los Angeles · San Francisco · Boston · NY
mode: Volunteer
badge: Volunteer
pages: Product/System Design
summary: The industry from the other side of the badge.
tools: Crowd flow, Queue design, Live AV, Booth ops
- Helped organize the line and set up panel spaces for 400+ people, adhering to fire and safety regulations
- Answered a diverse range of questions from attendees and gave empathetic and direct advice or encouragement
- Made quick and informed decisions to stick to the schedule while dealing with technical issues or complicated situations
- Promoted organizations at GDC and Pax, attended and supported networking events and worked set up and take down

[PAGE: Product/System Design]
address: product
tagline: Live-service events, analytics and production systems
case studies: yes
# The painted background behind the title and cards (pictures in img/site/).
# The phone one is the top strip only, since the cards sit below it there.
header image: site/product-header-bg.webp
header image phone: site/product-header-bg-phone.webp
# The red-and-gold wave across it: your own graphic, laid on top as itself.
header wave: shapes/river-red.webp

Work that gets measured. Live-service events and the dashboards behind them, campaign systems that scale past one person, and the documentation that keeps a team from building three versions of the same thing.

[PAGE: Motion + Video]
address: motiongraphics
tagline: Motion graphics, video production and campaign work
# The square buttons at the top. Each name matches the start of a [PROJECT: ...] name below.
jump to: DraftKings, Schell Games, Goodwin Law, MIT Reality Hack, SENTRY

# Text on this page is word for word from milolinonline.com/videography.
# Marketing Reel 2025: paste its link on the next line (remove the #) to bring it back.
# [PROJECT: Marketing Reel 2025]
# video: PASTE-LINK-HERE | Marketing Reel 2025

CLICK or SCROLL to see my portfolio of work for each company!

[PROJECT: DraftKings - Motion Graphics Artist Co-op]
folder: motion-video/1-draftkings

Job Role - Motion Graphics Co-op - department went from 6 to 2 people

- Worked with Graphic designers to bring pieces to life with motion design
- Airtable,, After Effects, Photoshop, Illustrator, and Figma use

### Socials Content Creation for Instagram, X, Tik Tok, YouTube
image: 01-holiday-graphic-snowy-penguin.gif

[PROJECT: Schell Games Work - Among Us 3 D Marketing]
folder: motion-video/2-schell-games
# Hidden from the chart. Remove the # below to bring this point back.
# view: tell us you like our office decor or else | 3.9K | https://www.youtube.com/@SchellGames/search?query=tell%20us%20you%20like%20our%20office%20decor%20or%20else
view: Your favorite game wouldn't exist without | 3K | https://www.youtube.com/@SchellGames/search?query=Your%20favorite%20game%20wouldn%27t%20exist%20without
view: Happy National Inventor's Day | 6.7K | https://www.youtube.com/@SchellGames/search?query=Happy%20National%20Inventor%27s%20Day
view: An Impostor sabotaged the Among Us 3D | 1.6K | https://www.youtube.com/@SchellGames/search?query=An%20Impostor%20sabotaged%20the%20Among%20Us%203D
view: Developing Among Us 3D has been an honor | 2.2K | https://www.youtube.com/@SchellGames/search?query=Developing%20Among%20Us%203D%20has%20been%20an%20honor
view: Bean-lieve #amongus3d | 1.3K | https://www.youtube.com/@SchellGames/search?query=Bean-lieve%20%23amongus3d
view: Not many game studios have a shark hanging | 5.5K | mine | https://www.youtube.com/@SchellGames/search?query=Not%20many%20game%20studios%20have%20a%20shark%20hanging
view: Making video games is the most wild group | 2.4K | https://www.youtube.com/@SchellGames/search?query=Making%20video%20games%20is%20the%20most%20wild%20group
view: NAME A BETTER VIBE SPECIALIST — Day in the Life | 3.8K | mine | https://youtube.com/shorts/ECPOHssfAhY
view: This is what IEYTD fans have been TRAINING for | 5.7K | 109 likes | Jul 22, 2025 | https://youtube.com/shorts/z4pwLRrHiBg
view: Hot Unity tips near you | 6.4K | mine | https://youtube.com/shorts/sEdBuNVxxNc
view: Did you know the entire Among Us 3D team | 6K | mine | https://www.youtube.com/@SchellGames/search?query=Did%20you%20know%20the%20entire%20Among%20Us%203D%20team
view: Pittsburgh loves Among Us 3D | 3.7K | https://youtube.com/shorts/2uHr52gaDsM
view: Go play Party Versus on Quest 3 | 5.4K | https://www.youtube.com/@SchellGames/search?query=Go%20play%20Party%20Versus%20on%20Quest%203

Job Role - Marketing Intern at Schell Games - Team of 8 people - Please ask about NDA or Unposted Projects

- Films and crafts Among Us 3D short-form, game trailers, and corporate branding content for B2B or younger communities
- Requests assets and teaching my 8-person team how to create 3D animations and video content using Blender and 3D skills
- Collaborates with game devs + operations across the company to create a campaign explaining client & company projects
- Contributes in brainstorm & critique, writes design docs for campaigns, and studies Hootsuite data for effective social listening

### Socials Content Creation for Instagram, X, Tik Tok, YouTube
video: https://youtube.com/shorts/z4pwLRrHiBg | This is what IEYTD fans have been TRAINING for
video: https://youtube.com/shorts/sEdBuNVxxNc | Hot Unity tips
video: https://youtube.com/shorts/ECPOHssfAhY | Day in the life of an administrative assistant: Harold
video: https://youtube.com/shorts/2uHr52gaDsM | Pittsburgh loves Among Us 3D
video: https://youtu.be/1Rxs6MN8tN4 | Helped grab in-game footage for this
image: 01-social-the-mean.webp
image: 02-social.webp
image: 03-social-the-vigilante.webp
image: 04-social-the-infected.webp

### Template Vigilante Newspaper + Design Doc for Dev at a Desk
image: 05-vigilante-newspaper.webp
image: 06-vigilante-newspaper-wide.webp
image: 07-mean-bean-menace.webp
image: 08-steam-page-vigilante.webp
image: 09-ceo-office-above.webp
image: 10-close-up-of-the-guy.webp
image: 11-elevator-open-scene.webp
image: 12-interview-up-close.webp
image: 13-text-box-film-noir.webp
image: 14-top-view-text-box.webp
image: 15-guy.webp
image: 16-guy-clipboard.webp
image: 17-objects-guy-folder.webp
image: 18-lock-screen.webp
image: 19-menu-up-close.webp

[PROJECT: Goodwin Law - LinkedIn Video Campaign]
folder: motion-video/3-goodwin-law
image: 01-gtv-cribs.webp
image: 02-whats-in-the-bag-thumbnail.webp
video: https://youtu.be/l-aXzLAmcsI | RECM conference video
# Goodwin videos from the old site (What's in Our Bag?, Farewell Goodwin Co-ops!, GTV Cribs,
# Goodwin Way Video, Lunch at Goodwin LLP!): add a "video: link | title" line for each.

Job Role - Multimedia Marketing co-op

- Manages teleprompter, Sony cameras, live broadcasts, and internal streaming platform for shoots and video pages
- Applies CG skills & motion graphics to create branded 3D and reusable 2D templates for advertising, corporate video, and shorts
- Collaborates with global departments, performing requests for shooting, editing, captions, and thumbnails through Workfront
- Initiating and organizing my own social media campaign, including multiple Goodwin co-ops to attract potential new hires

Videographer for RECM Conference in NYC - went in at 4 am for crew call and did audio visual testing. B Roll filming during the conference itself

Project and Corporate video

I helped create the intro and outro for the full video, as well as all graphics. I edited the video together using premiere and after effects.

[PROJECT: MIT Reality Hack Founders Lab Presentation - 2026]
folder: motion-video/4-mit-reality-hack

Job Role - Project Lead and Art Director - Team of 5 - Virtual Reality Multiplayer Product using the quest 3

- Worked on creating a pitch deck for a start up with our productivity app/product
- Created assets for the experience, including a procedural rock structure tool in Blender
- Worked within 60 hours for the hackathon, cut short by the Blizzard

### Reality Hack Presentation and Marketing analysis
image: 01-reality-hack.webp
image: 02-advertisement.webp

[PROJECT: SENTRY - Thumbnails, Motion Graphics, Video Editing, Color Grading]
folder: motion-video/5-sentry
image: 01-webinar-v2.webp
image: 02-webinar-v3.webp
image: 03-adsa-conference.webp
image: 04-adsa-conference.webp
image: 05-adsa-conference.webp
image: 06-adsa-conference.webp

Job Role - Motion Graphics and Marketing Part Time - 2024

- Researching and analyzing market research on competition and their video demographic and social media reputation
- a/b testing with supervisors and audience to get critique for improving my contributions and adhering to company standard
- Assisting with writing video scripts, MoGraph templates, 3D logos/icons, and sourced music for consistent branding
- Brainstorming and presenting engagement and impression results during weekly meetings with supervisors to improve brand

Videographer and photographer for ADSA Conference

[PAGE: CGI]
address: cgi
tagline: Environments, capture pipelines and shipped games

# Text on this page is word for word from milolinonline.com/3dmode and its project pages.
Keystone projects and competition work

# Board.fun is archived: every line of it starts with #, so it doesn't show.
# To bring it back, delete the "# " from the start of each line below.
# [PROJECT: Board.fun]
# folder: cgi/1-board-fun
# image: 01-blockout-in-blender.webp
# image: 02-prop-form-study.webp
#
# Art direction for Board, a 24-inch face-to-face game console where physical pieces sit directly on an interactive display. I joined as the only 3D artist on a roughly 20-person team and was promoted to Art Director.
#
# The format rewrites the art brief completely: everything has to read from every seat around the table, at a glance, upside down included. These are process shots with the Blender viewport left visible, so you can see the toolset and the stage the work was at.

[PROJECT: Blizzard Student Art Challenge]
folder: cgi/4-blizzard-student-art-challenge

### Blizzard Student Art Challenge - 2025
image: 01-world-of-warcraft-2025.webp

Team Size: 1

Responsible for:

Procedural Northern Lights

2D paintings of leaves, grass, etc

All 3D modeling

All Texturing (Blender shader nodes or Substance Painter, depending on asset)

Lighting

Composition

Particle Snow

Geonode vine set-ups

Blender - Grass instances - Plants - Foliage - Painted Textures

### Blizzard Student Art Challenge - 2024
image: 03-blizzard-2024.webp
image: 02-more-flora.webp

Team Size: 1

Responsible for:

2D paintings of leaves, grass, etc

All 3D modeling

All Texturing (Blender shader nodes or Substance Painter, depending on asset)

Ground distortion

Lighting

Composition

Leaves falling simulation

Geonode vine set-ups

Blender - Grass instances - Plants - Foliage - Painted Textures

[PROJECT: RenderMan "Not That Mouse!!!"]
folder: cgi/5-renderman-not-that-mouse
image: 01-final-submission.webp

Blender - RenderMan - Particles - PBR Texturing

Team Size: 1

My contribution:

All parts EXCEPT for the Computer Modeling which was provided for the RenderMan challenge as part of the prompt

A couple silly mice start a robotics lab under the bed of an unknowing electrical engineering college student... Except! A couple of them seem prone to accidents and disasters...

A couple of inspirations for this piece were drawn from Toy Story 4 and the concept of Ratatouille

Walking Teapot by Dylan Sisson. Computer model by Joshua Mills and Eugene Riecansky © Disney/Pixar - RenderMan "SciTech" Art Challenge

[PROJECT: Time Lapse in Judgement]
folder: cgi/3-time-lapse-in-judgement
image: 02-character-at-desk.webp
image: 01-lighting-breakdown.webp
image: 03-clock-and-dust.webp
image: 04-faraway-view.webp
image: 05-chess.webp
image: 06-chess-close.webp
video: https://youtu.be/Ar5LG685BAo | Final film, June 2024

Time Lapse (in judgement) - A Short Film Blender - Toon Shaders - Wind - Alpha texturing - GeoNode Vines - Modeling - Procedural Texturing

Geonode set up for the string lights, upper portion being the main string, and the bottom portion controls the size and intensity of the star-shaped lights.

This node system can be controlled in the Modifiers section of Blender easily through a slider! To apply string lights to a scene, just use the Draw Curve tool when editing a Curve.

This asset is published and downloadable on my YouTube.

INTERACTIVE TEXTURING

All the lighting is done in Blender using Shader Nodes to create these patterned and interactive lights and shadows. Shadows are created based on light.

Final Film June 2024:

[PROJECT: 24 Hour Animation Challenge]
folder: cgi/2-24-hour-animation-challenge
image: 01-final-frame.webp
image: 02-telescope-eye.webp
image: 03-eye-shader-breakdown.webp
image: 04-model-turnaround.webp
image: 05-concept-painting.webp
image: 06-production-schedule.webp
image: 07-eye-close-up.webp
video: https://www.youtube.com/watch?v=3tf2dacOhos | The film
video: https://www.youtube.com/watch?v=_ExsVAmEnUQ | Behind the scenes

24-Hour Animation Challenge 2025 - Flip your Perspective Blender - Substance Painter - Shader Nodes - After Effects Team Size: 5 People

Top 50 out of over 700 teams.

2 weeks ago, a team of 5 hungry, sleep-deprived, Celsius-fueled, and probably crazy creative students completed the 24 Hour Animation Challenge 2025.

Stats and sleep aside, this was such a fulfilling experience. Alongside a bit of breakdown on my work, I wanted to share a moment of pride I had for our team.

I am most proud of our ability to get started and focus on the task ahead. We created a simple production timeline, which streamlined our process. Being able to prepare for potential disagreements or other time takers allowed us to make conscious, creative decisions and develop our look and story.

On the flip side, my personal biggest challenge was definitely saying "that's enough". Being overambitious, there were a million things I wanted to model and add to the project, but my team guided me back towards perfecting and scoping effectively. So final thanks to Jason Donati, our faculty leader, Catherine Azelby, Ilan El ghormli, Joshua Goldman, and Thomas Yi.

We journeyed far, sailors! Cheers to team 301 Boats!

My Contributions: Texturing (Girl + Girl Props + Space Environment) Environment Design/Layout Lighting for ALL, Composition All "Earth shots" Modeling (Girl's telescope + props) UV layout and unwrapping Background Painting All visual post-production, compositing effects, and audio editing All editing for the behind-the-scenes reel

[PROJECT: Kinetic Rush Challenge: The Touch of Adam and Athena]
folder: cgi/6-kinetic-rush-challenge
image: 01-kinetic-rush.webp
# The Touch of Adam and Athena video: add "video: link | The Touch of Adam and Athena" here.

Blender - Substance Painter and Sampler - After Effects

Applied Blenders Cell Fractures simulation to create debris and rocks quickly in natural areas

Applied particles to create render efficient debris

Retargetted the Mo Cap into cleaner animation

Worked independently to create this piece, getting feedback from peers

August 2024 - all work Milo Lin

[PROJECT: Unstable - Animation Jam Theme]
folder: cgi/7-unstable-animation-jam
image: 01-dining-table.webp
image: 02-family-and-friends.webp
image: 03-shrimp-up-close.webp
image: 04-frame-0057.webp
image: 05-frame-0031.webp
image: 06-boxes-in-scene.webp

Blender - Cloth Sim - Wind - Alpha texturing

While in Taiwan I went to this fish mart restaurant and I really liked the chaos and familiarity of everyone talking over each other in Mandarin, the rattle of chopsticks. After prototyping and working up an environment based on the nostalgia of the restaurant, I participated in the 2025 spring animation jam and together with the help of Thomas Yi who did the main cat animation, we created this short film about a cat and his first taste of alcohol

[PROJECT: Ride Engineering Club Work]
folder: cgi/8-ride-engineering-club-work
image: 01-volante-night-render.webp
image: 02-volante.webp
image: 03-volante-spec-sheet.webp

For the 2026 Spring REC working with Theme Park Engineering Club

Worked on the theming aspects, creating concept designs, 3D modeling sets for the theming booklet, worked in Onshape to transfer CAD files to Blender

[PROJECT: CFX and VFX Projects]
folder: cgi/9-cfx-and-vfx-projects
video: 01-glass-blast.mp4
video: 02-skelly-on-a-boat.mp4

Maya Xgen Legacy

Team Size: 1

My Contributions:

All hair sim + groom

Composition

Lighting

Character animation

[PROJECT: LOH Studio and Other Assets]
folder: cgi/10-loh-studio-and-other-assets
image: 01-asset-sheet.webp
image: 02-blender-scene.webp
image: 03-lineup-of-props.webp

Substance Painter - Maya - Blender

[PAGE: Other Projects]
address: other-projects
tagline: Rides, jams, competitions and everything else

A physical theme park ride, built with mechanical engineers and a safety team. The work that does not sit under product, motion or CGI, but taught me the most about building something people walk into.

[PROJECT: REC: Ride Engineering Competition - Volante]
video: https://youtu.be/orhGZZ3Sc60 | Theme park engineering competition video

Candy Rider - Ride Engineering Competition Northeastern Theme Park Engineering Club - theming and safety

Designed, concepted and built a "candy rider" take on a Da Vinci-inspired ride.

Worked alongside mechanical engineers and the safety team, using game design technique to make safety legible: walkway routing and signage that reads without instructions.

Created the safety signage and marketing packets, painted the physical ride, and modelled a cinematic for the video explainer.

Moved the SolidWorks files to USDz so the proposal could be shown to anyone, on anything.

# Text below is word for word from milolinonline.com/projects-n-pieces and /2dmode.
[PROJECT: HuM0n Lab:  FreeMoCap]
folder: other-projects/2-hum0n-lab-freemocap
link: https://freemocap.org/ | Visit FreeMoCap
image: 01-freemocap-lab-data.webp
image: 02-capture-session.webp

I also work with markerless motion capture and infrared mocap, collecting data for the FreeMoCap nonprofit research group. I help with set up and take down, as well as retargeting Qualysis data  Blender, Python, and human movement.

SIDE PROJECT:  Won the 2025 Fall PEAK Summit Grant to pursue a project in motion capture and Unreal Engine to create a theme park experience

https://freemocap.org/

[PROJECT: 2D Section]
folder: other-projects/3-2d-animation-and-assets
layout: wall
image: 01-bathroom-perspective.webp
image: 02-2d-dress-sim.webp
image: 03-character-concept-art.webp
image: 04-saturated-flame.webp
image: 05-free-sketch.webp
image: 06-postcard-dia-comp.webp

I have loved 2D digital art since I was a freshman in high school! And although I love creating in 3D more, my preference for my 2D passion projects is not lost.

[PROJECT: Dimension Travel Assets!]
folder: other-projects/4-dimension-travel-assets
image: 01-signs-and-buttons.webp
image: 02-start-exit-buttons.webp
itch: 2406579 | https://neroberovero.itch.io/game2500-dimension-travel
link: https://neroberovero.itch.io/game2500-dimension-travel | Play Dimension Travel

For the game Dimension Travel, I acted as game designer and lead artist. I created background environments, signs, props, and UI aspects. I created the starting screen for the game, as well as planned levels for the underwater and tutorial.

Playable Link: https://neroberovero.itch.io/game2500-dimension-travel

[PROJECT: Claustrophobia - First Game Jam]
folder: other-projects/5-claustrophobia-game-jam
image: 01-claustrophobia-box.webp
image: 02-pizza.webp
image: 03-text-box.webp

For the claustrophobia game jam, I drew 2D assets for the game, as well as designed the system for UX/UI. I made home screens, buttons, thought of game mechanics for win and lose conditions, and came up with a list of items for the game. Each artist would check in with me to keep palette and style consistent.

# Case studies appear in this order. Ones with the same "card group:" share
# one card at the top of the Product page (title | small line under it).
# NPE Tournament Grounds and Crafting Flashbacks are password protected:
# only these lines are public; their text and slides are in locked-study.js.

[PROJECT: Snail Game]
folder: other-projects/6-snail-game
image: 01-research-lab.webp
itch: 2343498 | https://daezel.itch.io/snail-game
link: https://daezel.itch.io/snail-game | Download Snail Game (Windows)

You and a super-intelligent snail both get 1 million dollars, and you both become immortal, however, you die if the snail touches you. It always knows where you are and slowly crawls toward you.

Enter the research lab that's offering you one million dollars... Can you find the exit and avoid the snail?

Programmer:

Alex Malakov

Ray Kong

Sutton Spindler

Artist:

Milo Lin

Colin Mitchell

Sound:

Kennedy and Paul

GAME MECHANISMS:

Quantum objects - after looking at it and looking away, the object will disappear

WASD/arrow keys

E to interact

[CASE STUDY: Monetization/Live Ops Tool]
card group: WB Games Boston | Live-ops, monetization and data at Warner Bros. Games
subtitle: Created for Game of Thrones Conquest, allowing PMs to iterate faster and make informed decisions
card note: Product tooling · WB Games
address: packs-studio-tool
folder: case-studies/2-packs-studio-tool
tags: Product tooling, Airtable, Monetization, Live ops
client: WB Games Boston — Warner Bros. Discovery
role: Product Management Co-op
year: 2026
summary: An internal hub that pulls live game data so the monetization team can build bundles from evidence instead of rough maths.

== Purpose
video: https://youtu.be/FpMxSc4Rrus

Efficiency and supporting strategic thinking with an informational hub tailored to our product.

== Assumptions

The product monetization team workflow for bundle offers involves both manual data entry and strategic planning. This task often gets put towards co-ops or put aside as it becomes tedious, and is a blocker from creating complex or new opportunities to monetize.

The monetization team also needs to find correct values to inflate purchases so sales can improve with time. This includes manually finding each old sale in 17 possible sheets, and comparing values based on "vibe" or rough math. This tends to be tedious and has allowed for errors in the past to inflate our bundle values to over the top levels.

This tool aims to make the processes 60% more efficient by giving PMs the power to easily sort through data and input data with a single click. The tool also catches any unusual data, and acts as a checker before making rash or incorrect decisions.

== Solution

The Packs Studio Tool draws straight from our game data, allowing us to work faster and with data-backed decisions, drawing from our Airtable and real game historical data to make monetization decisions.

Onboarding features include a tutorial for new hires or co-ops to use the tool. An analytics section helps PMs who specialize with monetization to clearly see our revenue results from pack data.

== Result

Packs and bundles were shipped faster and on time, fewer mistakes were made, and a large amount of tickets were created to inflate or regulate our values based on the analytics analysis the tool provided.

This helped us get on a better playing field for future monetization opportunities.

[CASE STUDY: NPE Tournament Grounds]
card group: WB Games Boston | Live-ops, monetization and data at Warner Bros. Games
subtitle: testing a competitive event in a new player experience
card note: Password protected
address: tournament-grounds
folder: case-studies/6-tournament-grounds
locked: yes
tags: Product, Live ops, Data
client: WB Games Boston — Warner Bros. Discovery
role: Product Management Co-op
year: 2026
summary: An A/B test of adding a competitive event to a mobile game's new player experience, and what it did to spend, conversion and retention.

[CASE STUDY: Crafting Flashbacks]
card group: WB Games Boston | Live-ops, monetization and data at Warner Bros. Games
subtitle: what regrouping crafting packs did to revenue per player
card note: Password protected
address: crafting-flashbacks
folder: case-studies/7-crafting-flashbacks
locked: yes
tags: Product, Monetization, Data
client: WB Games Boston — Warner Bros. Discovery
role: Product Management Co-op
year: 2026
summary: A readout comparing two Flashback months for a game's crafting packs, and what regrouping the packs did to revenue per player.

[CASE STUDY: Way of Boats]
subtitle: a community oriented productivity site
card note: Atomic Habits Principles
address: way-of-boats
folder: case-studies/3-way-of-boats
tags: Supabase, Web build, Game design, Habit tracking
client: Personal project
role: Design, build and game economy
year: 2025
link: https://milo-lin-online.github.io/Productivity_WayOfBoats/
summary: A productivity site built for four friends trying to get their lives together, with streaks, shared goals and a fish economy.

== Audience & Assumptions
video: https://youtu.be/9dj5PFNpn-c

Users and groups collaborating on productive good habit building, task tracking, and long-term projects.

Study groups may work for one 2-hour session, but long-term goal planning takes precise task tracking and consistent encouragement, rather than impending deadlines as motivation. People work better in groups, where productivity and progress become competitive or have an individual reward or prize.

== What and why

One summer, I decided I wanted to get my life together, and I forced 3 of my good friends to join a weekly call to list out our tasks for the week and our progress on summer goals. After realizing that Notion, Jira, Trello, shared-emails-to-one-Notion-page, Sheets, Docs, would work for us, I decided to custom-make something fun.

Then this site was born, a site that linked task tracking, calendar planning, streak goals and habits, and my own personal 3-2-1 style of individual updates: 3 things that went well or are looking forward to, 2 high-priority tasks, and 1 easy task to get started.

== Pain Points and Features

**Pain point:** needing to use multiple sites, sheets and documents to do goal planning, tracking and resource management.

**Feature:** the site is a collaboration for all three, which links data in multiple visual styles customizable by user groups.

**Pain point:** productivity stopping from lack of motivation.

**Feature:** collaborative sites where you can see and interact with your friends, knowing when they are getting things done, and having a buddy to check in with or share resources for likeminded goals.

== Monetization

Opportunities for monetization: cosmetics, boat icons, background photos, fish art, profile stickers, and limited edition items.

Free-to-play aspect: items can be earned, and packs are limited on a cycle to encourage hard work to earn them.

Streak resets give players the ability to patch up missed streak days, one day per reset, which can be used ahead of time like sick days. Fish food allows the ability to steal fish from others, bought in groups for retaliation. Data can be transferred to another group or room.

[CASE STUDY: Wuthering Heights EPK]
subtitle: a travelling tea party to bring a film back into the conversation
card note: Marketing pitch · Electronic press kit
address: wuthering-heights-epk
folder: case-studies/1-wuthering-heights-epk
tags: Marketing, Campaign, Press kit
client: Warner Bros. Discovery
role: Marketing pitch and electronic press kit
year: 2026
summary: An electronic press kit and experiential campaign pitch built to bring a film back into the conversation - a travelling tea party across three cities.

==
triptych: 01-triptych-1.webp, 01-triptych-2.webp, 01-triptych-3.webp

== The problem

The initial problem/challenge presented by WB was to create a new sense of popularity for the film. In doing so, build hype for people who want to rewatch and people who haven't watched yet.

Assumptions about the audience: - the drama and intrigue, or having read the book, was what motivated people to watch - having an item from the film or photos as if you were part of the film makes people feel involved with the process, causing them to have a strong relationship with the media/medium

== The press kit

The kit runs as a triptych: the film summary, cast and crew and the director's intent on the left; the campaign itself - the "Wuthering Heights" tea party, phased across five stages from fragmented social stills through to the carriage experience popping up in Melborn Gardens, Central Park and Hyde Park - in the middle; and the audience, partnerships and run of show on the right.

The partners were chosen off the audience rather than off the budget: Sephora, Victoria's Secret, Cartier and London Fog, each matched to something the campaign could actually hand someone.

== Audience and insight

Though I had very little time for this quick turn around challenge, the target was built from a sample of seven interviews, split between people who had and had not read the book, and the insight that came back was about the surreal pairing of the setting with modern costume and sound rather than about the story.

Locations were chosen where the audience already is - Melborn Gardens, Hyde Park, Central Park - and the run of show was built to 1.5 weeks.

[CASE STUDY: Hop or Croak]
subtitle: a kids and family board game for Board
card note: A Generate Product Studio project for the hardware games device Board
address: hop-or-croak
folder: case-studies/4-hop-or-croak
tags: Product, Game design, Client work
client: Board - board.fun
role: Lead, Generate Product Development Studio
year: 2026
link: https://board.fun/
link label: Client product available here!
cover: cover.webp
summary: A kids and family board game built for Board, a 24-inch face-to-face console where the pieces sit on the screen. Led a team of 11 through three months and a public showcase.

== The problem
image: 01-pitch-deck.webp
image: 01-why-buy-board.webp

Board came to Generate as a client with a commercial question, not a brief: why buy Board? What's the point?

Board is a 24-inch face-to-face game console. Physical pieces sit directly on an interactive display, so the screen and the tabletop are the same surface. It ships with a library of games and adds more monthly.

The answer we landed on, and pitched back, was three things. It is fun for a family without buying twenty different fifty-dollar board games. It costs less if you buy one giant Board with many games on it than a shelf of boxes. And the "iPad kid" comes back to spending time with their parents, because the screen is the thing everyone is sitting around instead of the thing one child disappears into.

That third one is the real product argument, and it set the brief for what we built next.

== Player assumptions
image: 02-use-it-to-the-fullest.webp

Kids and families, which fixes the constraints before any art happens.

A family table has a wide age range at it at once, so the rules have to be learnable by the youngest player and still hold the oldest. Nobody reads a manual. The game teaches itself in the first minute or it does not get played a second time.

A family session is short and interruptible. Someone leaves the table, someone joins halfway. The game survives that without a reset.

And the pieces are physical, on a screen, in the hands of children, so every interaction assumes hands that are not careful.

The question I kept putting back to the team while we played: how can we use Board to its fullest? Not what game could we port onto it - what game could only exist on it.

== Pain points and limitations
image: 03-limits-to-exploit.webp
image: 03-top-down-and-piece-lag.webp
image: 03-what-the-console-allows.webp

I went through the console looking for limits to exploit rather than limits to work around. Four came out of it.

Collaborative fun, which points at multiplayer. Physical pieces, which allow a tactical playstyle a touchscreen alone cannot. A top-down view, which rules in a whole genre of top-down games and rules out anything needing a camera. And piece lag - the console takes a moment to register a piece - which is a defect until you treat it as anticipation, and then it is a drumroll before an action resolves.

The harder constraint is orientation. Everything has to read from every seat at once, upside down included. There is no front of the board and no player who gets the right way up, so anything with a fixed orientation either gets solved or gets cut.

Scope was the other limit: three months, eleven people, and a client whose priorities moved. Weekly sprints and a user flow doc kept the client's vision and the team's build as the same thing, and I defended art scope against development pressure when the two pulled apart.

== The solution
image: 04-froggy-farce.webp
image: 04-hide-and-seek-tag.webp
image: 04-inspirations.webp
image: 04-the-flies-goal.webp
image: 04-the-goal.webp
image: 04-top-down-view.webp
image: 04-vision-cards.webp

It started as Froggy Farce, a hide-and-seek tag game, and it came from two board games we already knew worked: Codenames and Mysterium.

One player is the frog seeker, counting. Three or more are flies. The flies win by meeting on the same safe lilypad; the frog wins by getting a fly to step on a false one. Flies cannot talk. They buzz, and they pass each other vision cards - the Mysterium move - to say which lilypad to go to without saying anything. The frog can see those cards too, and works out where a fly is headed next. That is the whole tension, and it only works because everyone is looking down at the same surface.

The lilypads were going to be distinct by design rather than by label - a candyland lilypad, a cyberpunk lilypad - so a child could point at one without reading a word. The top-down view and the timer came straight off the constraint list.

It shipped as Hop or Croak: race to the finish, escape the evil fish, live your best life eating flies. A race answers most of the constraints at once. The goal is a position on a track rather than a number to read, so it is legible from every seat. A child understands "get to the end first" without being told. A player who joins late can see where everyone stands. And a frog on a lilypad reads as a silhouette, which is what survives being looked at upside down from across a table.

== The showcase
image: 05-project-leads.webp
image: 05-showcase-table.webp
image: 06-the-team.webp
image: 07-three-laptops-deep.webp

We showed Hop or Croak at the Generate end-of-semester showcase, on the real console, with people playing it rather than watching a slide about it.

That is the part a pitch deck cannot do for you. You find out in about ten seconds whether a stranger can sit down at a table they have never seen, pick up a piece, and know what to do with it. Watching a family work the race out without anyone explaining it was the test the whole three months had been building toward.

The three of us in the second photo were the project leads.

[CASE STUDY: Garden Society]
subtitle: a VR productivity app that grows a garden with your friends
card note: MIT Reality Hack 2026
address: garden-society
folder: case-studies/5-garden-society
tags: VR, Product design, Hackathon
client: MIT Reality Hack 2026
role: Product, research and pitch
year: 2026
cover: cover.webp
summary: A VR productivity app where your to-do list grows a garden your friends can see. Built with Team MTV Cribs at MIT Reality Hack.

== Who we are

We are human and customer centered.

We want our users to achieve their goals by building habits and friendships with an accountability group, and feeling good about themselves.

Team MTV Cribs: Milo Lin, Thomas Yi, Valentina Uribe Salcedo and Danny Chavez.

== Why it matters
image: 02-why-it-matters.webp
image: 02-accountability-research.webp
image: 02-loneliness-data.webp
image: 02-sustainability-education.webp

Accountability groups are one of the most reliable ways to build a habit. Atomic Habits, Good to Great and The Defining Decade all land in the same place: social promise and pack mentality are what make people follow through.

Maslow's hierarchy and the National Library of Evidence point the same way. Belonging and strong bonds lead to better self-fulfillment and higher productivity, which means the social part is not decoration on top of a productivity app. It is the mechanism.

The research on accountability partners is blunt about it. Peer-based accountability, specifically through sponsorship and meeting attendance, correlates with long-term behavioral change. Social pressure works because making a decision based on the fact that your actions affect a larger collective is harder to walk away from than a decision that affects only you.

So Garden Society adds friction to quitting. You are not dropping a task, you are dropping it in front of your group.

== The problems
image: 03-the-three-problems.webp

Three problems, and the app has to answer all three or it answers none of them.

Loneliness. Busy schedules for 21 to 30 year olds and college students mean sacrificing social interaction and strong bonds. Garden Society creates a shared space where you work on projects, homework and chores together.

Task paralysis. Online distractions, perfectionism, lack of organization and difficulty starting have all risen coming out of Covid and work from home. Garden Society answers it with an accountability friend group and a habit stacking system.

Environmental apathy. Lack of public education on our environment has led to disinterest in the world we live in. Garden Society ties personal improvement and the gamification of tasks to a shared virtual garden, so caring about the habitat comes along with caring about your own progress.

== Market and competition
image: 04-market-analysis.webp

We looked across the productivity apps people already use, and found the gap we were aiming at: there is no VR, social, productivity app out there.

Focus Friend uses a fabricated character who is sad when you stop working. Effective social pressure, but non-VR and not actually social.

Finch has you care for a creature by doing tasks for yourself. Caretaking as the pressure, which is close to an accountability group but still a solo loop.

Google Tasks is a web and phone plugin with no social feature and no positive Pavlov effect. It works well for people who are already productive.

Every one of them is single player. That is the opening.

== Who it is for
image: 05-who-it-is-for.webp

Ages 18 to 25.

This group is the hardest to schedule quality time with. Ranging schedules, classes, part time jobs and a to-do list that never ends.

We give them a space to form study groups, practice good habits, and get things done in rewarding ways, together.

== The solution
image: 06-two-modes.webp

Garden Society has two modes, and the split is the whole design.

Community Garden is where you socialize with friends, play games, and plan out your tasks together at the garden shop. It is the low-pressure room.

Pass Through is where you get things done. Here you can see your friends also working on their own tasks, which is what keeps you going. Nobody is watching you. Everybody is working next to you.

== Product walkthrough
image: 07-early-sketches.webp
image: 07-task-flow.webp

You pick a task from the menu on your wrist.

Once a task is in progress your plant begins to sprout, and your friends can see you are working hard toward your goals.

When the task is finished a new endangered flower species appears in the community garden for everyone to see. Your progress becomes something that lives in a shared space, and the reward teaches you a species you did not know about before.

== What it would cost
image: 08-five-year-model.webp

We modelled a full year of operation five years after release, so the pitch had a number behind it rather than a feeling.

Roughly $882,000 to run for a year. The bulk is people: four product developers, three web and marketing, and an organizational lead. Then long-term app updates for every new headset, hosting at about 0.79 cents per user per month, a playtesting budget for gift cards and advertising, and a company-wide VPN for remote work and cyber safety.

Remote work itself costs nothing, which is the point of building the team that way.

==
video: https://youtu.be/jPPpALCOZT4

#####################################   END   #####################################
`;
