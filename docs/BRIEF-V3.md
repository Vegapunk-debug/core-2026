STOP all design work. The 3D column, the current header and the "machine" concept are rejected. This replaces every earlier design instruction. Save it as `docs/BRIEF-V3.md` and check that the last line is "END V3".

# 1. REMOVE
- The column, strata, markers, grey-green background, core-sample wording and the whole header bar, including the "Explore freely" box.
- `crop-disease-identifier` from the site, data and recommendations. Do not touch the actual GitHub repo.
- All public criticism of my repos. Send those notes to me in chat only.
Keep verified events, sources, tests and STUDY logic. Do not rewrite git history.

# 2. STUDY REAL REFERENCES FIRST
Open these in Chrome on desktop and mobile, scroll them fully, and record what you see:
- why.zero.university
- emotion-agency.com
- oryzo.ai
- hubtown.co.in
- sleep-well-creatives.com
- explore.ownprimland.com
- launch.joinautopilot.com
- the latest 3D winners on awwwards.com/websites/3d/
Read the Codrops case studies for ZERO and Emotion Agency.

For each, note the opening five seconds, composition, navigation, camera, transitions, type scale, lighting, interaction and mobile version. Use their techniques and quality level. Do not copy their code, assets, text, branding or exact layouts. Use a tutorial's code only if its licence allows it.

# 3. CONCEPT: 60,000 NUMBERS
AI is numbers arranged in useful ways. The whole site is one continuous 3D world made of up to 60,000 small physical enamel tiles. Each tile represents one number. They flip, tilt, rise, flow and assemble into every AI idea.

OPENING: a dark, full-screen sea of tiles reacts to the cursor. Headline: "Draw a number." The user draws a digit, a real in-browser neural network recognises it, and its calculation travels through the tiles. Next line: "You just used AI. Here is how we got here."

Scroll then flies through:
1. RULES: tiles become switches following fixed instructions.
2. LEARNING: tiles adjust until they separate two groups.
3. DEEP LEARNING: the user's own digit passes through giant layers.
4. ATTENTION: tiles become words, and hovering one pulls related words closer.
5. GENERATION: noise resolves into a picture as the user drags.
6. AGENTS: tiles plan a route, use tools, fail, check and retry.
7. 2026: a vast landscape of real events, one region per month.
8. 2027: the landscape divides into three walkable futures, labelled as forecasts.

Scenes must fill the screen and transform into each other without cuts. Each has one large headline, at most two short sentences and one meaningful interaction. The numbers shown in demos must be real, not decoration.

# 4. ART DIRECTION
- The world moves from night to full daylight as AI history progresses.
- Warm black #0E0D0B, enamel #F2EEE6, vermilion #FF4B1F. Add colours only where they carry meaning.
- Display type: Anybody, using its variable width in motion. Reading type: Instrument Sans. Self-host both.
- Tiles need bevels, enamel reflections, scale variation, contact shading and studio lighting. Include a reflective ground, fog, depth and deliberate camera lenses.
- No purple gradients, glass cards, glowing orbs, small floating objects, empty side space, default component styling or UI shadows.

# 5. NAVIGATION: NO HEADER BAR
- Only a small wordmark at top left and a "Menu" control at top right, directly over the scene, with no bar, border or background.
- Menu opens full screen with very large view names. Hovering or focusing a name makes the tiles form a preview of that view.
- Selecting a view flies the camera there instead of doing a plain page load.
- During the story, show a slim chapter control at the bottom.
- STUDY, FOUNDER and EVIDENCE share the type, colours and transitions, but use calm, readable, fast layouts.
- Support keyboard, screen readers, visible focus, Escape and mobile.

# 6. BUILD
- React Three Fiber 9 stable, Three.js WebGL, GPU-driven instancing, custom GLSL, postprocessing, GSAP (ScrollTrigger, SplitText, Flip), Lenis. One renderer and one animation clock.
- Start with fewer tiles on mobile and adjust quality using measured frame time.
- Precompile shaders, pause unseen work, compress assets, and keep the first load under 10 MB.
- Provide reduced-motion and non-3D versions. Never trap scrolling.

# 7. APPROVAL GATE
1. Build only the OPENING, its transition into DEEP LEARNING, and the full-screen MENU, at final quality.
2. Record desktop and mobile. Put your frames beside the references and score composition, lighting, type, motion, originality and clarity from 1 to 10. Fix and repeat until every score is at least 8, with a reason for each.
3. Send me the preview link, recordings and scores. WAIT for my approval before building more visuals or deploying the new design.
4. Meanwhile continue events, LAB logic, HORIZON data, FOUNDER logic and tests.

# 8. REMAINING WORK AND COMMITS
- Views: STORY, 2026, ATLAS, LAB, HORIZON, STUDY, FOUNDER, JOURNEY, EVIDENCE.
- At least 35 older milestones and 60 balanced 2026 events, all sourced.
- Eight working labs: tokenizer, embeddings, attention, training, sampling, mixture-of-experts, RAG, agent loop.
- At least 400 real commits, including existing ones. Each is one complete change that passes build, typecheck, lint and related tests.
- No empty, padded, artificially split, reverted or backdated commits. No squash or force-push. Push about every 10 commits.
- Update BACKLOG.md and PROGRESS.md to match.

Start with sections 1 and 2 now.

END V3
