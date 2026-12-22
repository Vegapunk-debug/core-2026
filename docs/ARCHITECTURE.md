# How it is built

## One idea

The home page is one mesh of tiles. On a strong computer there are 52,650, one for each number in the small network that reads your drawing. Every scene is a different arrangement of the same tiles.

## Parts

| Folder | What it does |
| --- | --- |
| `src/brain` | Calculations with no drawing: the digit network, rules, descent, attention, diffusion, maze and scenarios |
| `src/world` | The tiles: grid, shapes, camera positions, shader and quality control |
| `src/app` | The home page: Story, 2026, Atlas and Horizon |
| `src/lab` | Eight experiments. Each has a logic file and an interface file |
| `src/study`, `src/founder`, `src/journey` | The personal pages |
| `src/store.ts` | Personal data, kept in the browser only |
| `data` | Every event, forecast, skill, paper and idea, with sources |
| `scripts` | Checks for data, design rules and links |

## Decisions

- **One clock.** GSAP's ticker drives scrolling, type and the scene, so they never drift apart.
- **Shapes are lists of numbers.** The graphics card moves tiles between two lists, so a scene change costs almost nothing.
- **A flying tile makes a whole turn or none.** Part of a turn would leave it tilted.
- **Breaking the AI is real.** `src/brain/damage.ts` sets the chosen numbers to zero and runs the same network again. On a strong computer each floor tile that drops is one number switched off.
- **Plain, sharp 3D.** There is no blur, glow, grain or vignette. A block is one large tile, the floor is flat and quiet, and thin lines cast no shadow. Only the ten answers have digits printed on them.
- **Every shape has its own space.** Camera positions are calculated so that a shape sits between the header and the headline on a wide screen.
- **Quality adapts.** The tile count is chosen at the start, and the resolution drops if frames are slow.
- **Content pages do not load Three.js.** They draw their opening shape on an ordinary canvas.
- **No 3D is a real version.** It uses pictures of the scenes and the same controls. Add `?flat` to see it.
- **Saving merges.** Each part of a page saves only its own fields, so two tabs cannot erase each other's work.

## Useful addresses

`?flat` turns 3D off. `?tiles=low`, `medium` or `high` sets the tile count.
