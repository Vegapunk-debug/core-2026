# Reference study

Viewed on 2026-12-22 in Chrome at 1280 × 800 and 390 × 844. These notes describe techniques. No code, assets, text or layouts are taken from these sites.

## What was and was not seen

| Site | Desktop | Mobile |
| --- | --- | --- |
| ZERO | Opening gesture and first scene. Later scenes wait for a press-and-hold and were not reached | Opening and first scene |
| Emotion Agency | Hero, dive, services, projects, awards heading | First screen only |
| Oryzo | About a quarter of the page | Whole page |
| Hubtown | Whole story | First screen only |
| Sleep Well Creatives | Whole page | Whole page |
| Primland | Opening and map, without zooming in | Opening and map |
| Autopilot | First half | First half |
| Adyen BFCM (Awwwards 3D list) | Main scene | Not viewed |
| Silencio Supermarket, amitch.design (Awwwards 3D list) | First screen only | Not viewed |

The three Awwwards sites were near the top of its 3D page that day. Their award status was not checked.

## Notes

### ZERO
- **First five seconds:** a very large loading number, then a prompt to draw a zero with a hand and an animated guide ring.
- **Composition:** one image fills the frame. Text sits in the centre and controls hug the edges.
- **Navigation:** a floating bar at the bottom. No header.
- **Camera and transitions:** one continuous scene driven by a single progress value. Frost grows out of the visitor's own stroke.
- **Type:** few words, one very large word at a time.
- **Light:** painted and hazy, with petals blurred by distance for depth.
- **Mobile:** same story, reframed for a tall screen.
- **From the case study:** under 10 MB, textures uploaded during idle time, quality lowered above 22 ms a frame and raised below 12 ms, high-precision shaders needed on phones.

### Emotion Agency
- **First five seconds:** a quiet loader, a choice of sound or no sound, then a ring opens onto a landscape.
- **Composition:** a mass of particles is the subject, the horizon sits low, and headlines take one side.
- **Navigation:** pages are places, and the camera flies between them.
- **Transitions:** the camera dives through the particles and a ring opens the next world.
- **Type:** a light display serif at about 96 px, bent and dissolved in the scene, with real text kept in the page.
- **Light:** haze, still water and a low horizon.
- **Mobile:** the letter shape fills the upper half and the menu moves to the bottom.
- **From the case study:** 78,400 particles on High, physics at a fixed 60 steps a second, one renderer, one clock, paused worlds cost nothing, and shaders compiled against the buffer they will be drawn into.

### Oryzo
- **First five seconds:** a drawing of the object becomes the real object.
- **Composition:** one object, very large, on near-black with a warm light from one side.
- **Type:** words up to the full width of the screen pass behind and in front of the object.
- **Light:** the best studio lighting in the set. A hard warm key light shows the texture of the cork.
- **Mobile:** headlines get larger relative to the screen, not smaller.

### Hubtown
- **First five seconds:** slow. Loading took well over ten seconds here.
- **Composition:** one light source and one colour. Lines of light lead the eye from scene to scene.
- **Camera:** long low moves over dark ground and water, ending on a wide valley of small lit places.
- **Type:** headlines arrive letter by letter. Mid-animation they are unreadable, which is a fault to avoid.

### Sleep Well Creatives
- **First five seconds:** a loader that becomes the entrance, then a striped tunnel.
- **Composition:** two flat colours that swap between scenes, so each change is unmistakable.
- **Motion:** objects tumble on scroll with real weight.
- **Weakness:** some faded text is hard to read.

### Primland
- **First five seconds:** clouds part over a full-screen landscape.
- **Interaction:** two short instructions, "scroll to zoom" and "drag to move", shown only until used.
- **Weakness:** the privacy panel covers a large part of the first screen.

### Autopilot
- **First five seconds:** a dark face emerges with a very large name below it.
- **Transitions:** images break into a grid of tiles and reform as the next image. This is the closest technique to ours.
- **Type:** the headline stays in one place while the scene changes behind it.
- **Mobile:** text moves above the image, and the step control stays at the bottom.

### Adyen BFCM
- **Composition:** many flat cards at different depths. Size and fade alone give a strong sense of distance.
- **Use here:** a model for the 2026 landscape, where each item must be readable up close.

## What this means for our opening

1. **Originality risk.** ZERO opens with a drawing gesture, Emotion builds shapes from tens of thousands of particles, and Autopilot dissolves images into tiles. Our idea overlaps with all three.
2. **What must be ours.** The drawing is real input. The visitor presses physical tiles down, a real network reads those tiles, and every later movement shows a true value from that calculation. No guide ring, no frost, no loader gate.
3. **The object fills the frame.** The strongest sites have no empty side space. The tile sea must run past every edge.
4. **One hard key light.** Texture shows only with a strong side light and a dark surrounding.
5. **Words stay readable during motion.** Width can change, but letters never scramble.
6. **Bottom controls.** Used on mobile by ZERO, Emotion and Autopilot.
7. **Performance rules.** One renderer, one clock, a fixed simulation step, shaders compiled before they are needed, and quality set by measured frame time.
8. **Start modestly.** Development happens on an 8 GB Mac, so 60,000 tiles is the top setting, not the starting one.
