# Asset briefs and integration

Start with the camera and the playfield. Note what moves, what can be hit, what scrolls and which areas are covered by controls. Give each asset only the parts it owns. Keep interactive gates, pickups, shadows cast by moving actors and scores out of a static background.

## Example of a matched set

Use these briefs as a pattern. Replace the art direction, camera and geometry to fit the game.

**Shared direction.** A toy salvage expedition at blue hour. High three-quarter view looking down at a workbench. Screen-printed paper cutouts with navy contours, faded turquoise shadows, warm ivory edges and small vermilion accents. Light from the upper left. Large simple shapes hold up at phone size.

**Scenery.** Square view of a flooded clockmaker's workbench. Crop a brass winding key and torn blueprint along the left edge. Frame the upper right with the corner of a watch case. Keep the central two thirds calm blue water with faint ripples. Leave the lower corners quiet for controls. No hero, targets, lettering, buttons or baked-in score.

**Actor.** One wind-up rescue duck in the same view, facing screen right. An oversized vermilion bill, brass key rising from its back and a chipped enamel breast. Separate the bill from the body silhouette. Full figure with clear space around every extremity on a transparent background. Keep the wake and cast shadow separate. The key and bill must read when the duck is 48 pixels tall.

**Pose variation.** When a second pose is needed, use the approved actor as a reference where supported. Keep the camera, body size, palette and key mounting point fixed. Show the head lowered and the wings swept back for a dash. For rigid pieces like the key, rotating one cutout in the renderer can keep the design more consistent.

## Bring the result into play

1. Inspect alpha over dark and light backgrounds. Check for opaque checkerboards, pale edges and cut-off extremities. Confirm the actual bounds of each pose before slicing a sheet. Allow space for filtering between atlas regions.
2. Record the contact or rotation pivot relative to the cropped frame. If the original pivot was (70, 112) and trimming removed 10 pixels on the left and 8 at the top, the new pivot is (60, 104). At half scale it belongs 30 pixels right and 52 pixels down from the drawn corner. Apply the same trim to attachment coordinates.
3. Load and decode assets before drawing. Use the project's supported asset paths. For an offline build, package the approved files locally. Check for a blank first frame and missing textures on a fresh load.
4. Compare a still with the actor at both limits of travel. Confirm that decorative scenery stays clear of the playable route and that pieces meant to scroll wrap cleanly. Check memory use and timing on the intended device before increasing texture resolution.
