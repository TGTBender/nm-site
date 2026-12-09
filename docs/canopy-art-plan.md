# Canopy preview art — Stage 1: stills only

Revised 2026-12-04, against **"Canopy Website Preview: Image and Animation
Prompts"** and **"Canopy Plan Summary (2026-12-04)"**, both in the vault.

Stage 1 locks every still the website needs and spends nothing on video.
Stage 2 (the 16-second loop) is gated on Stage 1 being signed off, because
every shot starts from a still and a loop built on art you later change is
paid for twice.

**Scope cut: website slots only.** Nothing here is made for the app.

Nothing has been run.

## What the Dec 4 summary settles

- **The camera ships in v1.** "Plant photo ID: Pl@ntNet as the main
  identifier, Plant.id as backup" is item 1 of v1 scope, and the Nov 17
  launch scope put "Scan to identify a plant" on the Launch list.
  `V1_HAS_CAMERA` should be flipped to true — that unholds the three-step
  section and three image slots.
- **The dryad is v2, 2D first.** I said yesterday she ships at launch in
  real-time 3D, reading the Nov 17 scope. The newer summary moves her to v2
  and says "2D at first, 3D later." So the hand-painted 2D silhouette on the
  website matches the app's first dryad rather than clashing with it. That
  concern is withdrawn.
- **Seeds is an open decision**, exactly as flagged: *"are Seeds in v1? ...
  Either add them to v1 or label that image 'coming next'."* Still 8 is cut
  from Stage 1 — see below.
- **Community is "coming later"** on the page per the summary's page rules.
  `CANOPY_SHOWS_LATER_FEATURES` is false, which currently prints it nowhere.
  A copy decision, not an art one, but it is the one place the page and the
  plan still disagree.

## The eight stills, and nothing else

Seven slots exist in `src/content/canopy.ts`. One prompt has to be written.

| # | Page file | Prompt doc | Ratio | References | Images |
| --- | --- | --- | --- | --- | --- |
| 1 | *(anchor, not on the page)* | Still 1B silhouette | 3:4 | canopystyle, dryad | 4–8 |
| 2 | `plot.jpg` | Still 2 garden home screen | 9:16 | canopystyle, silhouette | 4 |
| 3 | `plot-mobile.jpg` | — crop of #2, done locally | 9:16 | — | 0 |
| 4 | `step-camera.jpg` | Still 4 snap a plant | 9:16 | canopystyle | 4 |
| 5 | `step-confirm.jpg` | Still 5 confirm the name | 9:16 | canopystyle | 4 |
| 6 | `step-profile.jpg` | Still 6 care profile card | **9:16, not 3:4** | canopystyle | 4 |
| 7 | `stages.jpg` | Still 7 three growth stages | 21:9 | canopystyle | 4 |
| 8 | `plot-grid.jpg` | **new prompt below** | 16:9 | canopystyle | 4 |
| 9 | `dryad.png` | Still 9 silhouette at dusk | 3:4 | canopystyle, silhouette | 4 |

### Cut from Stage 1

- **Still 1 (full dryad reference).** You already have the art, and the
  prompt doc says to skip it if you do. It also matters for IP: the summary
  says you draw the base and AI refines it, and *"art made only by AI is
  hard to protect."* Tag your own drawing as `dryad` and go straight to 1B.
  Saves a generation and keeps the base yours.
- **Still 3 (wide garden backdrop).** No slot. The hero is a phone frame on
  the section ground, not an image backdrop. Adding one is a layout change.
- **Still 8 (watering and Seeds).** No slot, and Seeds is undecided.
- **Still 10 (texture packs).** No slot while the coming-later flag is off.
- **The 24-sprite library** from my earlier plan. That is app work, not
  website work. Still 7 gets generated as one image. When the 25 starter
  plants are drawn for the app, Still 7 should be rebuilt from three real
  sprites — the prompt doc says the same — but that is not now.

## SUPERSEDED 2026-12-05 — read before using any prompt below

**The art direction changed.** The founder replaced the kit's Additional
Rules with *surreal photorealism*: dreamlike scenes rendered as real as
possible, true-to-life clay, glass, brass and foliage, real light
refraction, shallow depth of field, golden hour, drifting fireflies and
pollen. Interface elements are physical objects in the scene — a glowing
teal halo, a brushed brass shutter, a frosted-glass bar. Colors and
Typography are unchanged.

So **every prompt below still ending in "hand-painted 2D game art, soft
cel shading, clean readable shapes, warm storybook richness" is wrong
now.** They are left in place rather than rewritten because the style is
still being tuned, and rewriting six prompts against a moving target
means writing them twice. Rewrite once the kit settles.

The `@canopystyle` / `@canopyui` tag architecture is also moot. The
images are coming from the Runway *agent* with the Brand Kit applied,
not from raw Gen-4 Image with reference tags, so the kit carries style
and prompts shrink to subject, composition and negatives.

**The dryad is exempt, by decision.** `dryad-skirt.png` and the hero
loop stay hand-painted and are not regenerated. She is a teaser, and
features and styles land in layers over time, so the page is expected to
carry more than one style at once. A future reader finding a flat
silhouette above photoreal screens is looking at an intended state, not
a missed asset. This also spares the ~240 credits a hero video pass
costs.

## The reference kit

Settled 2026-12-04. **Three tags, and none of them is a Runway Brand Kit.**

A Brand Kit and a Reference are different mechanisms and only one of them
answers to `@name`. A Brand Kit is a workspace container of curated
assets; its image URLs can be handed to a generation tool as references,
but it does not create the `@canopystyle` token the prompts resolve
against. That token comes from Runway's **Reference tagging** — upload,
hover, tag, name — which is a web-app action. There is no
create-brand-kit tool on the MCP connection either, so the kit is built
by tagging, in the browser, by hand.

**Built 2026-12-05.** The workspace Brand Kit now exists, id
`286618b2-1e4e-4f7a-be8f-ae3d636f6448`, named `@canopystyle`. Read back
through the MCP connection, all nine hexes survived verbatim with their
groupings, and the Voice and Additional Rules paragraphs transferred
word for word. Its one asset is `canopy-palette.png` under Colors;
Logos is empty, which is correct until the logo exists. **The kit being
named `@canopystyle` does not make `@canopystyle` resolve in a prompt** —
that is still the Reference tag, and still a separate step. Confirm the
token resolves before spending anything on the five stills.

**Typography — superseded again 2026-12-05 (same day).** Briefly locked
as Fraunces + Nunito; UI Kit v0.3 replaced Nunito with **Inter**, on the
grounds that its rounded letters read childish against photoreal art.
Headings Fraunces SemiBold/Medium, body and UI Inter, Latin plant names
Fraunces Italic. nm-site already loads Inter, so only Fraunces is a new
face. NOTE: the live Runway kit's Typography category still said Nunito
when last read — stale until the founder updates it.

| Tag | Carries | Status |
| --- | --- | --- |
| `@canopystyle` | the painting hand: palette proportion, cel shading, outline weight | generate |
| `@canopyui` | the chrome: corner radius, card border, button and icon weight | generate, *from* `@canopystyle` |
| `@silhouette` | the dryad | **exists** — tag `public/canopy/dryad-skirt.png` |

As of 2026-12-05 the kit holds only the palette sheet. `dryad-skirt.png`
has **not** been uploaded or tagged yet, so the 64 credits `@silhouette`
was meant to save are not saved until it is.

**Why two tags and not one.** Three of the five stills are app screens.
Repeating "majestic palm" across them keeps the *plant* consistent and
nothing keeps the *interface* consistent — left alone, each generation
invents its own corner radius and icon weight. The page shows the three
in sequence as the visitor scrolls, so that drift is visible in a way it
would not be on separate pages. Gen-4 Image takes three references, so
Still 8 can carry `@canopystyle`, `@canopyui` and `@silhouette` at once;
the kit fits the budget exactly.

**The contamination rule, which is the whole reason the style plate is
so negative.** Everything in the anchor propagates into all five stills.
A stray button in the style plate puts a button on the growth-stage
strip; a stray dryad puts her on screens she has no business being on.
Hence *"no text, no user interface, no people or characters"* in one and
*"no text, no letters, no numbers, no plants, no people"* in the other.
Models fill blank UI with convincing gibberish unless told twice.

### `@canopystyle` — Gen-4 Image, 1:1, 1080p, no references

No style tail, because this image *is* the style tail.

```text
A style reference sheet for a cozy gardening game, painted as one calm arrangement on a plain parchment cream background. A majestic palm in a terracotta pot, a corner of a wooden raised bed with basil and young pepper plants, a small mound of dark crumbly soil with two seedlings, and a few loose leaves laid out beside them. Even soft daylight from the upper left, gentle shadows, no strong highlights. Consistent outline weight on every object, soft cel shading with two or three flat tones per surface, clean readable silhouettes, warm storybook richness. No text, no user interface, no people or characters. Palette: deep forest green, soil brown and dark moss as the base; terracotta, harvest gold and parchment cream through the middle; only tiny accents of bloom magenta, kingfisher teal and sunflower yellow.
```

1:1 on purpose: a square anchor does not bias anything downstream toward
landscape or portrait. "Two or three flat tones per surface" pins the cel
shading to something checkable, and fixing the light to the upper left is
what stops five images disagreeing about where the sun is.

### `@canopyui` — Gen-4 Image, 1:1, 1080p, Reference `@canopystyle`

```text
A user interface kit for a cozy gardening game, laid out flat on a plain parchment cream background like a design sheet. A rounded parchment card with a soft terracotta border and slightly worn old-almanac corners; below it a wide blank rounded name bar and a narrower blank bar; below those two rounded buttons side by side, one filled deep forest green and one parchment with a thin terracotta outline; then a large round harvest-gold shutter button; and a row of six simple painted icons with matching line weight: a water drop, a sun, a mound of earth, two linked leaves, a camera, and a pencil. Even soft daylight, gentle shadows. Every element shares the same corner radius, the same outline weight and the same painted texture. No text, no letters, no numbers, no plants, no people. Hand-painted 2D game art in the style of @canopystyle, soft cel shading, clean readable shapes, warm storybook richness. Palette: deep forest green, soil brown and dark moss; terracotta, harvest gold and parchment cream; tiny accents of bloom magenta, kingfisher teal and sunflower yellow.
```

Every element it names is one the five stills actually ask for: the card
and worn corners are Still 6, the name bar and the two buttons are Still
5, the shutter is Still 4, the four icons are Still 6's rows, the banner
shape is Still 8.

## Order

**The kit locks first and nothing else runs until it does.** Every one of
the five prompts ends in "in the style of `@canopystyle`", so whatever
that image is propagates to all of them — and locking it *after*
generating means generating twice. Tag `@silhouette` at the same time;
it costs nothing. If a face, eyes or inner detail ever show in a
silhouette, regenerate rather than accept, because later images copy
whatever that one has.

Then: `@canopyui` (which needs `@canopystyle` first), then the three app
screens — camera, confirm, care — then the growth-stage strip, then the
watering screen last, since it is the only one of the five that also
needs `@silhouette` and the only one behind a "coming next" chip, so it
can slip without holding the page.

## Edit these before pasting

### Ratios

Runway offers neither of the page's frame ratios. **Change the frames, not
the art** — `src/components/CanopyUI.tsx`:

**Done** — `CanopyUI.tsx` now keys its shapes off an `ASPECT` record:

| Frame | Was | Now | Why |
| --- | --- | --- | --- |
| `phone` | `9 / 19.5` | `9 / 16` | a 9:16 still lost 18% of its width to `object-cover`, 9% a side, taking the outer menu icons |
| `stages` | `16 / 10` | `21 / 9` | a 21:9 row lost 31% of its width — the edges off the outer two plants |
| `wide` | `16 / 10` | `16 / 9` | plot-grid; a small crop, free to match |
| `portrait` | *(did not exist)* | `3 / 4` | **the dryad teaser was rendering `wide`** — see below |

### Two mismatches this turned up, which the plan above had missed

**The dryad teaser was in the wide frame.** Still 9 is 3:4, a standing
figure; the teaser card rendered it at 16:10, which would have cropped away
roughly half her height. That is the one crop a full-length silhouette
cannot survive — the whole point of her is her outline. Fixed with a new
`portrait` ratio.

**Still 6 has to be generated at 9:16, not 3:4.** The three how-it-works
steps are one `md:grid-cols-3` row sharing a frame. Stills 4 and 5 are
9:16; a 3:4 card beside them would sit at a different height and break the
row. The prompt doc gives Still 6 two jobs — "step 3, **and the close-up**"
— and 3:4 is the close-up's shape. The page has no close-up slot, so run it
at 9:16 and leave everything else in that prompt alone.

### The dryad's body colour

The teaser card sits on the page's `green` band, `#0B5C45` — a saturated
emerald. The prompt doc fills her with "deep forest green" `#1F3D2B`, an
olive. A dark olive figure on an emerald ground reads muddy rather than
deliberate.

She is carried by her rim light and her outline, so her body colour is
nearly free to change. **In Stills 1B, 2 and 9, replace "deep forest green"
with "deep emerald green `#0B5C45`" for her body only.** Leave the rest of
the palette alone — the summary calls these "starting picks", and cream
(`#F3E9D2` against the page's `#EFE6D2`), harvest gold and dark moss all
already sit within a few points of the page's own tokens.

### One plant for Still 7

Still 7 names tomato. The 25 starter plants are a Phase 0 decision due
Dec 7. If tomato is on the final list, run it; if not, swap the plant name
and the three stage descriptions and leave everything else untouched.

## New prompt — `plot-grid.jpg`

The page has this slot and the prompt doc has nothing for it. Gen-4 Image,
16:9, 1080p, Reference `@canopystyle`. Same style tail as every other
prompt, so it belongs to the set.

```text
Overhead layout view of a cozy virtual garden, flat and diagrammatic like a planning screen in a gentle garden game. Three kinds of growing space are clearly separated on soft parchment cream ground: a row of terracotta pots holding a majestic palm, rosemary and a small citrus; two wooden raised beds holding basil, peppers and tomatoes in neat rows; and a larger in-ground plot with a young peach tree and a pecan sapling. Each plant sits in its own softly outlined space with calm margins between them, so the arrangement reads at a glance. A few empty plots wait with bare dark soil. Even daylight, no strong shadows, a tidy and inviting arrangement. Hand-painted 2D game art in the style of @canopystyle, soft cel shading, clean readable shapes, warm storybook richness. Palette: deep forest green, soil brown and dark moss; terracotta, harvest gold and parchment cream; tiny accents of bloom magenta, kingfisher teal and sunflower yellow.
```

The empty plots are deliberate: the v1 scope sells plot limits and
purchasable extras, and a full grid cannot show that.

## `dryad.png` comes out

The file in `public/canopy/` shows her nose, mouth, chin, jaw and cheek,
her skin, the bark on her arms and the lit bloom in her chest. The summary
is explicit: *"Website shows the dryad only as an animated silhouette ...
The full design stays private until the reveal."*

It is not published — the page is committed but unpushed and
`CANOPY_SHOWS_DRYAD` is false, so nothing has leaked. Delete it when
Still 9 lands.

## Cost

Gen-4 Image at 1080p is 8 credits an image.

**THE BALANCE IS NOT 3,000.** Measured against the live workspace
(ESDesigns) on 2026-12-04: **1,501 credits**, all purchased, none from a
plan. The Plan Summary in the vault still says 3,000 and should be read
as out of date, not as a second source. The 158 spent on the rejected
transition came out of this same pool, and the pool is shared with every
other build.

The rebuilt page needs five stills, not seven — the scrolling preview
dropped the plot-grid and texture-pack slots, and the dryad teaser is
already filled by `dryad-skirt.png`.

| | Images | Credits |
| --- | --- | --- |
| `@canopystyle` anchor, 4 candidates | 4 | 32 |
| `@canopyui` chrome anchor, 4 candidates (optional) | 4 | 32 |
| Five page stills, 4 candidates each | 20 | 160 |
| **Stage 1 total** | **28** | **~224** |

`@silhouette` costs nothing: `dryad-skirt.png` is the approved phase-1
figure and only needs tagging, which saves the eight images Stills 1 and
1B would have taken.

That leaves roughly 1,280. The loop is about 240 credits a pass and wants
two or three passes, so the order — stills cheap and first, video once
and late — is still the right way round, but there is now room for one
video pass, not three.

`plot-mobile.jpg` costs nothing: it is a tighter crop of `plot.jpg`, cut
locally with sharp, the same way the current dryad file was made.

## Flags this changes

| Flag | Now | Should be | Why |
| --- | --- | --- | --- |
| `V1_HAS_CAMERA` | ~~false~~ **true** | **done** | Plant photo ID is v1 scope item 1; Nov 17 put the scan on the Launch list |
| `PREVIEW_ART_READY` | false | true *when the stills land* | flip with the files, in one commit |
| `CANOPY_SHOWS_DRYAD` | false | founder's call | the reveal is yours to time |
| `CANOPY_SHOWS_LATER_FEATURES` | false | **open** | the summary says community is marked "coming later" on the page; the flag prints it nowhere |

## Stage 2 gate

Do not start video until every still above is accepted and in
`public/canopy/`. Shots 1 and 4 both start from a wide garden frame, Shot 2
from the basil bed, Shot 3 from the pot — all of which inherit the
silhouette and the palette decided here.

---

## The dryad's two phases, and the rule that makes them work

Decided 2026-12-04, in conversation. It exists nowhere else, and it has a
revenue consequence, so it is written down here.

**Phase 1 — grounded.** No legs. Her waist flows into a long skirt of woven
roots and bark that falls to a narrow hem. She does not walk; she sinks into
the soil and rises at the next plant. This is what the website shows and
what ships first.

**Phase 2 — grown.** She develops legs beneath a floor-length plant dress.
Locomotion becomes possible.

### The rule: her lower half is always floor-length. Never bare legs.

That single constraint is the compatibility layer between the phases. A root
skirt and a floor-length plant dress occupy the same silhouette footprint —
a column that flares slightly at the hem — so a cosmetic authored for the
lower half survives the growth without being redrawn.

Break it and phase 2 invalidates everything bought or earned in phase 1.
Two phases means two rigs; this rule stops it meaning two wardrobes.

### Why the split is cheap

Most cosmetic value is above the waist, and the waist up is identical in
both phases. "Outfits, styles and hairstyles based on different plants"
reads in the crown, the hair and the shoulders — a ginkgo crown against a
wisteria crown is legible at thumbnail size; a skirt variant is not. The
phase split therefore costs far less than half the art.

It also defers the walk cycle until there is revenue to pay for it.

### The growth is earned, never sold

The founder's own rule: *earnable packs are never purchasable, and
purchasable packs are never earnable.* Phase-2 growth is the strongest
progression beat in the design and it mirrors the app's one mechanic —
things grow through stages when they are cared for. Selling it would
cheapen every other unlock. **Sell the wardrobe; never sell the legs.**

### What this fixed in the art

The first silhouette gave her a spreading root system on a soil mound. Her
widest point was her hem, so the eye read *tree* before it read *woman*.
Pulling the roots into a skirt moved the widest point back to her arms and
shoulders, which is where a figure's widest point belongs.

**Gate for every future dryad image: her widest point is her shoulders,
arms or crown — never her hem.**

---

## The hero video — what shipped, and how to handle the next one

Written 2026-12-04, after three passes. **The first two are recorded here
because each was wrong for a reason worth not repeating.**

### Pass 1 — generate a transition. Rejected.

A Gen-4.5 image-to-video run was asked to turn her root skirt into a
floor-length dress. It lit her as a fully rendered character — interior
leaf shading, individual strands of hair — and flared her hem wider than
her shoulders. Two of the three gates failed. 158 credits.

The lesson is general: **image-to-video will not perform a change of
kind.** It makes *more* of what it is given. A root skirt becoming a
dress needs both ends pinned, which Gen-4.5 cannot do.

### Pass 2 — remove the clip's background. Abandoned.

The founder supplied their own render, "Short Preview of Dryad". It
arrived on a warm light ground, and the obvious move was to key that out
so she sat directly on the page.

It keys cleanly — `colorkey=0xF0DCC0:0.22:0.08` handled the lightest,
darkest and warmest frames with her gold crown intact. **But keying is
not the same as keeping the effects.** Her glow, the butterflies and the
lit blooms are soft, warm, light-valued things, and so is the ground
behind them. Any key wide enough to take the ground takes the falloff of
the glow with it, and the glow is most of what makes the clip good.

Recorded in case a future clip needs it, but it is not what ships.

### Pass 3 — frame it. Shipped.

Founder: *"let's use the one I sent you and build a picture frame around
it."* Right call. It stops trying to hide the rectangle and makes it
deliberate — a lit painting on a dark wall.

#### Pass 3a — a rectangular CSS frame. Rejected.

A gilded moulding from one 145° gradient, a dark fillet, and four corner
sprigs. Founder: *"too one dimensional... we want it to look far more
professional and elegant as if it belongs in a story book or on the wall
of old money estates."* Correct, and the reason generalises: **a real
frame is one stick of wood mitred four times.** The carved section is
identical on all four sides and only the *light* differs between them.
One gradient spanning the whole rectangle gets that exactly backwards —
it varies the section and holds the light constant — so it can never
read as carved, at any level of polish.

#### Pass 3b — a gilt oval. Rejected.

Founder: *"maybe oval the frame so that the bottom of the soil is the
bottom of the image and there isn't a gap between the bottom of the soil
and the edge of the frame."* Two things, both real.

**The oval** sidesteps the mitre problem entirely: an ellipse has no
sides to light differently. It lives in
`public/canopy/frame-oval-03.svg`, generated rather than hand-written,
and drawn as **concentric ellipse strokes** — one per unit of depth —
carrying a real moulding section: back edge, outer torus, reveal, scotia,
bead course, ogee, burnished flat, fillet, sight bevel. Over that goes a
single top-left light wash masked to the band.

The obvious shortcut is a squashed radial gradient, and it is wrong. A
radial gradient can only make *similar* ellipses, so the band would come
out 70 units wide at the sides and 45 at the top and bottom — a frame
whose stick changes width, which is the same mistake that got 3a
rejected, in a new costume.

**There is no crest.** Two passes put a carved leaf crest at the top and
a pendant at the bottom; both flattened into pale clip-art blobs. At the
size this renders, the crest gets about 45px of height, and nothing with
internal modelling survives 45px. A **bead course** replaced them: a bead
needs no internal detail to read as a sphere, and 146 of them running the
ellipse is a detail the eye takes for a real frame. Beads are placed at
equal *arc length* — equal-`t` spacing bunches them at the ends of the
major axis on an ellipse this eccentric.

**The gap was real and measured.** The clip is 1280×720; the soil mound's
bottom edge is at y=690, so the bottom 4.2% of every frame is empty
cream. The crop is x 100–1180, y 0–690.

**Why 1080 wide and not tighter.** This is not a taste call — measure the
clip band by band. With the ellipse's bottom tangent pinned to the soil
line (b = 345), clearing her outstretched hands at y 585–630 needs
a ≥ 516. A 4:3 aperture gives a = 460 and cuts both hands off, which is
what the first oval did. a = 540 clears them with margin.

**What is still cut, on purpose.** The mound is 830px wide at the bottom
row, where an ellipse has no width at all — no oval contains it, and
ground running out past a frame reads as ground. Her crown grazes the top
tangent for the same reason. Do not "fix" either by zooming out: that
reopens the gap under the soil this was built to close.

Founder: *"it still clashes with the website design."* It did.

#### Pass 3c — a portrait oval drawn in line. Shipped.

**The clash was never the quality of the gilding.** Every other page of
this site is *drawn with line*: flat colour, no gloss, no bevels, no
material, and a field of 1.2px `#c9a227` contour hairlines at 0.34
opacity. Passes 3a and 3b were *rendered with light* — specular crests, a
scotia, a bead course, a cast shadow. Each was a better frame than the
last and both were foreign objects, because **nothing else on the site is
gilded.** When an element keeps looking wrong after it has been made
better twice, the thing to change is its vocabulary, not its quality.

The frame is now four concentric elliptical hairlines in the same gold at
the same weight, spaced like contour intervals so the oval reads as the
innermost contour of the terrain the world engine is already drawing. No
fill, no gradient, no shadow, no ornament. It is inline in
`CanopyUI.tsx` so it can use `vector-effect="non-scaling-stroke"` and
hold a true hairline at any size — the one thing a background-image SVG
could not promise.

**Portrait, and what it costs.** The aperture is 4:5, video x 364-916,
y 0-690. Pinning the bottom tangent to the soil line and the top to her
crown fixes b = 345, so 4:5 gives a = 276. **That cuts her arms**, and no
amount of tuning fixes it: clearing her outstretched hands needs a ≥ 442,
which is landscape. There is no portrait ellipse that holds a figure
whose widest axis is horizontal. Her forearms run out behind the sight
edge; her hands, the root spread and most of the soil mound are outside
the oval.

**The honest fix is a portrait render, not a crop.** Phase two of the
current clip is already a vertical column and sits in this oval almost
perfectly; phase one is a wide mound and fights it. The two halves of
one clip want different frames. If a portrait clip is ever generated,
widen `a` back out and the arms come home.

See `globals.css` · `.cv-oval`. The four percentages there have to agree
with the inline SVG's geometry or the picture shows past the sight edge.

The hero section is dark and the rest of the page is cream, per the
founder: *"the whole page doesn't need to be the dark background, just
the section she's in."* That is one ground change, and `lib/world.ts`
charges 560px of blend for a dark-to-cream edge — hence 340px of padding
on the hero's foot and the rows' head, and again at the closing band
where it meets the black footer. Clearance is always the padding minus
280, and it does not vary with the copy.

### The one thing that was never optional

| | Source | Shipped |
| --- | --- | --- |
| Codec | **HEVC Main 10** (`hvc1`) | H.264 High |
| Size | 19.31 MB | **1.2 MB** |
| Frame | 1920×1080 | 1280×720 |

**HEVC does not play in Chrome or Firefox.** Served as it arrived, most
visitors would have seen nothing at all. And 19.3 MB autoplays on every
visit.

```bash
ffmpeg -i "SOURCE.mp4" -vf "scale=1280:720,format=yuv420p" -an   -c:v libx264 -preset slow -crf 24 -profile:v high -level 4.0   -movflags +faststart dryad-loop-01.mp4

# poster = frame 0, so the video replaces it pixel for pixel
ffmpeg -i "SOURCE.mp4" -frames:v 1 -vf "scale=1280:720" -q:v 4   dryad-poster-01.jpg
```

Flat illustrated art compresses extremely well — 19.3 MB to 1.2 MB with
no visible loss.

### Bump the number. Never overwrite.

`-01` is load-bearing. Both files are served from `public/` with long
cache lifetimes, and this page has already been bitten twice in one day
by overwriting an asset in place: once with the dryad silhouette through
the Next image optimiser, and once with this clip, where the browser
kept serving a superseded 1,192,281-byte cut after the file on disk had
changed. A new filename is the only reliable cache bust.

### What the next clip has to be

- **Not HEVC**, or expect to transcode. Transcoding is cheap; serving
  HEVC is not.
- **Under 4 MB.** It autoplays, so every visitor pays its weight.
- **Composed for landscape.** This clip is 16:9, and her arms and roots
  spread from 15% to 83% of the frame width in the opening phase, so the
  frame matches the art rather than cropping her arms off. The framed
  hero runs about 65% of screen height on a desktop and 31% on a phone.
  The rebuild brief asked for 70–80%; that needs a portrait render, not
  a CSS change. Worth doing if the clip is ever remade.
- **A seamless loop matters more than length.** Six seconds that loop
  invisibly beat ten that cut.

### Still true, and not negotiable

- No face.
- **Widest point is her shoulders, arms or crown — never her hem.**
- She stays a silhouette on the site until the founder times the reveal.
