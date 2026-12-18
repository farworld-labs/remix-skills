---
name: game-art
description: Design and implement distinctive in-game art for playable games. Use when building a game's visual style, replacing placeholder graphics, drawing characters or environments, integrating generated sprites, or making gameplay look better on a phone.
---

# Game art

Work on the playable frame. Preserve the creator's subject, style, camera and mechanics. For an existing game, capture a representative frame and identify the player, the next decision and the visual distraction competing with it. Keep physics, hitboxes, input, scoring and gameplay randomness stable during a visual pass.

## Start with a playable silhouette

Draw a tiny two-value proof first. A player should see the pose, facing direction and next safe surface with every decorative layer hidden. Give the hero a consistent local coordinate system tied to its gameplay pivot. For a runner, put the planted sole at local zero, build upward and keep every limb inside the intended scale. Use a fixed-length shin and thigh with a bent knee, one foot pushing back as the other lifts forward. Offset the arms in opposition. Anchor accessories to the torso. Check the two extremes and the passing pose where both feet overlap. A tail or scarf can frame the character, but must leave the face and feet legible.

For a side-view jump, draw the negative space of the drop before the roofs. Reserve its full width below the collision plane with a quiet, distinctly different value. Break the entire surface treatment at both edges, including shadows and decorative trim. Put the bright bevel on the true landing plane, with a visible fascia below it. Keep hanging signs, lights and crossing rails away from the gap. Sample several vertical strips down both walls in grayscale. If only the top outline separates, change the wall or void value.

Reuse one drawing routine for each actor in the game and in pose inspection. Render it on transparent pixels to check bounds, then composite into the actual scene. Keep poses deterministic at the same time. Reuse seeded decorative positions. For a limited drawing budget, complete the figure, surface breaks and one asymmetrical, place-specific landmark before adding any atmospheric detail.

## Direct one memorable shot

Choose a specific place, moment, light source and material language. Turn those choices into visible decisions. For example, a fishing village just after a storm might have chipped enamel boats, ropes sagging between leaning posts, wet slate roofs and broken ribbons of reflected window light. Carry one local motif into the character, scenery and controls. Respect an established art direction.

Compose at play size. Block in a large quiet shape behind the player's path. Frame it with cropped foreground shapes and an asymmetric landmark in the distance. Group distant values together, give the playable plane harder edges and save the strongest local contrast for the character and next action. Check that a bright sky, reflection or particle burst won't swallow either one. Use shape as well as color for hazards and rewards.

## Set the scale before drawing

Choose dimensions in the final viewport. For a single-hero phone arcade game, try a chunky silhouette about 16–22% of the short side tall when the play space allows. On an 840-pixel canvas, sketch the actor in a local box about 150 pixels tall, the head or cockpit around 60 pixels across, with a dark colored contour around 5 pixels thick. Check the actual painted bounds after transforms. Keep enough room to see the next move. Fit tight collision games to their true bounds, and keep the wider view in strategy or crowd scenes.

Plan the whole composition around the hero at that scale. Look at the strip it travels through. Break up any continuous band of scenery that merges with playable surfaces. A landing edge needs visible thickness, an illuminated lip and a distinctly different value in the gap all the way down. Keep hot spots and landmarks away from the character's face.

## Spend detail where players look

- **Hero.** Start with a recognizable silhouette in a strong pose. Give it a distinctive contour break, a clear facing direction and a signature accessory that reacts to motion. Separate overlapping limbs or parts with negative space. For a small character, exaggerate the head, hands or gear that tell its story. Test at actual size before adding seams and small highlights.
- **World.** Build depth with overlapping planes, a consistent horizon and scale changes. Give each plane its own recognizable objects. Cluster detail near landmarks and along the edges of the playfield. Vary spacing and size in groups so repeated scenery looks inhabited. Keep the middle of a fast route quiet.
- **Light.** Pick a direction and carry it across the scene. Paint a connected shadow shape and a smaller lit plane on each important volume. Let the surface change the highlight. Try short crisp glints on glass, broad cool shadows on cloth and broken reflected shapes on moving water. Ground actors with a contact shadow, spray or displaced snow tied to the actual surface.
- **Motion.** Pose for the action. Separate planted, stretched and airborne shapes. Bank a vehicle into its turn, trail its wake from the stern, and let fabric follow a change of direction a little late. Keep impact effects short enough to expose the next decision.
- **HUD.** Borrow the world's motif and materials for icons and controls. Keep text short, legible and away from faces, targets and thumb coverage. Make a pressed state visible around the finger.

## Choose how to make it

Reuse suitable project art first. Where image tools are available and authorized, use them for illustration-heavy subjects. See [asset briefs and integration](references/asset-briefs.md) for separate scenery, transparent actors and consistent poses. Confirm permission before spending credits or sending private assets to a service.

For code-drawn games, budget real drawing code for the main subject and the place. Sketch custom curved silhouettes with overlapping tapered forms, cutouts, jointed parts and an outer contour. Clip shadow planes, rim light and a few surface markings to those silhouettes. Build scenery from designed profiles and grouped details at several scales. A few large hand-shaped cloud banks with lit edges read better than evenly scattered circles. Cache static layers when useful. Seed decorative variation separately and keep it stable between frames. Match the requested medium, including deliberate low-resolution pixel grids or flat graphic styles.

## Make procedural art look intentional

When the visual style is open, aim for an illustrated travel poster in motion. Draw the largest shapes with the care of a logo. Use a bright, specific palette with reflected color in the shadows. Build an irregular contour first, then clip a second shape to it for the shaded side. In Canvas, reuse the same Path2D for the fill, the clipping mask and the final outside stroke. Give the actor a coordinated dark outline, lighter interior edges, broad areas of local color, highlights and a readable expression or windshield. In a side view, keep the face in profile and extend the leading foot or nose past the body.

Design a place that survives the removal of every glow and particle. Replace a repeated triangular skyline with an asymmetrical ridge, branching snowfields on its lit face and soft, lighter layers behind it. Give a building a visible side, overhanging eaves, recessed panes and a local sign of life. On water, break the reflections of actual objects into widening, wavering fragments. Pick details that belong in this setting. Vary the silhouette and texture across near, middle and far distances. Keep decorative clusters out of the way of the next move.

When drawing on a budget, finish the hero, one landmark and the surfaces players interact with before spending time on the HUD, gradients and atmosphere. A detailed background cannot rescue a tiny player.

## Fit the art to the game

Specify the pivot in source pixels for each pose. A centered sprite drawn at a runner's ground coordinate sinks halfway through the floor. For an upright sprite of drawn height H with feet at its bottom edge, place the center at groundY − H/2. For padded or rotated frames, translate to the world contact, rotate, scale and draw at the negative source pivot. Keep vehicle exhaust, feet and weapon sockets attached through turns and frame swaps. Match visible landing edges to collision surfaces.

## Inspect and revise

Compare the same action before and after at phone width. Check the opening, the busiest instant and a transition such as a landing or turn. Shrink one frame to a thumbnail and briefly view it in grayscale. Can you locate the actor, say what it is doing and pick the next safe move? Fix scale, value separation or occlusion before adding effects. Watch a short loop for skating feet, flicker, seams and frame stalls. Show real gameplay captures when available and state what you could not verify.
