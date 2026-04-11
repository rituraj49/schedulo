# Design System Specification: Luminous Technicality

## 1. Overview & Creative North Star: "The Ethereal Laboratory"
The Creative North Star for this design system is **The Ethereal Laboratory**. This system moves away from the aggressive, dark-mode tropes of "cyberpunk" and instead embraces a high-fidelity, optimistic future. It is a world of pristine white surfaces, precision instrumentation, and vibrant data-light.

To break the "template" look, we leverage **Technical Asymmetry**. This means using rigid, geometric alignments—inspired by blueprints and tactical HUDs—but offsetting them with vast amounts of negative space and overlapping "glass" panes. The goal is to make the interface feel like a high-end holographic projection onto a physical glass surface: professional, luminous, and undeniably premium.

---

## 2. Color & Surface Architecture
We do not use color to decorate; we use it to signal energy and importance. The palette is anchored in a neutral, sterile base, punctuated by high-frequency neon accents.

### The "No-Line" Rule
**Explicit Instruction:** Traditional 1px solid borders are strictly prohibited for sectioning or containment. Boundaries must be defined through background shifts.
*   Use `surface` (#f8f9fa) for the global canvas.
*   Use `surface_container_low` (#f3f4f5) for secondary sidebars or secondary content zones.
*   Use `surface_container_lowest` (#ffffff) for primary content cards to create a subtle "pop" against the canvas.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of semi-translucent materials.
1.  **Canvas:** `surface`
2.  **Sectioning:** `surface_container` or `surface_variant`
3.  **Interactive Elements:** `surface_container_highest` for depth or `primary_container` for high-energy focus.

### The "Glass & Gradient" Rule
For elevated components (Modals, Hover states, Floating Navigation), use Glassmorphism:
*   **Fill:** `surface_container_lowest` at 60-80% opacity.
*   **Effect:** `Backdrop-blur: 20px`.
*   **Signature Texture:** Use a linear gradient for primary CTAs transitioning from `primary` (#006970) to `primary_container` (#00f0ff) at a 135-degree angle. This provides a "glow" that flat colors cannot replicate.

---

## 3. Typography: Technical Precision
We use **Space Grotesk** exclusively. Its geometric construction and wide apertures provide a "machine-perfect" feel while remaining highly legible in light environments.

*   **Display (lg/md/sm):** Reserved for data visualization headers or hero moments. Use `on_surface` with `-0.02em` tracking to keep it tight and technical.
*   **Headline (lg/md/sm):** Used for primary section titles. Always paired with `secondary` (#a900a9) or `primary` (#006970) accent marks (like a 2px vertical lead-in line).
*   **Body (lg/md):** Use `on_surface_variant` (#3b494b) for long-form text to reduce eye strain against the white background.
*   **Label (md/sm):** These are our "technical metadata" styles. Use `label-md` in all-caps with `+0.1em` letter spacing for a HUD-inspired look.

---

## 4. Elevation & Depth: Tonal Layering
Avoid the "drop shadow" cliché. We simulate depth through light refraction and atmospheric perspective.

*   **The Layering Principle:** Instead of shadows, stack `surface_container_lowest` on top of `surface_container_low`. The contrast in brightness creates a natural edge.
*   **Ambient Shadows:** If a floating state is required, use a shadow tinted with the `on_surface` color: `box-shadow: 0 12px 40px rgba(25, 28, 29, 0.06)`.
*   **The "Ghost Border" Fallback:** If a container requires a boundary (e.g., in a complex data table), use `outline_variant` (#b9cacb) at 15% opacity. It should be barely visible—a "suggestion" of a line.
*   **Neon Edge Light:** For active states, apply a 1px inner-glow using `primary_fixed` (#7df4ff) to simulate light bleeding through the edges of a glass pane.

---

## 5. Component Strategy

### Buttons
*   **Primary:** Gradient fill (`primary` to `primary_container`), `on_primary` text, `DEFAULT` (0.25rem) roundedness.
*   **Secondary:** Glass-fill (`surface_container_highest` at 40%), `outline_variant` ghost border, `on_surface` text.
*   **Tertiary:** No background. `label-md` text with a `primary` underline that expands on hover.

### Cards & Lists
*   **Rule:** No dividers. Separate items using `8px` of vertical margin and a subtle `surface_container_low` background on every second item (zebra striping) or on hover.
*   **Technical Detail:** Add a small geometric glyph (e.g., a 4x4px square of `tertiary` color) in the top-right corner of cards to reinforce the "protocol" aesthetic.

### Input Fields
*   **Style:** Minimalist. Only a bottom border using `outline_variant` at 40%.
*   **Focus State:** The bottom border transforms into a `primary` (#006970) 2px line with a soft `primary_fixed` glow underneath.

### Data Chips
*   **Action Chips:** Use `secondary_fixed` (#ffd7f5) backgrounds with `on_secondary_fixed_variant` text.
*   **Geometry:** Use `none` (0px) roundedness for technical tags and `full` (9999px) for status indicators.

---

## 6. Do's and Don'ts

### Do:
*   **Do** use asymmetrical margins (e.g., a wide left margin for titles, tight right margins for data).
*   **Do** use `tertiary` (#7212ff) for deep-level interactive elements like sliders or toggle tracks to add "electric" energy.
*   **Do** embrace white space. If a layout feels crowded, remove a container before you move an element.

### Don't:
*   **Don't** use black (#000000). Always use `on_surface` (#191c1d) to maintain the luminous, high-end feel.
*   **Don't** use "Standard" Material shadows. If it looks like a default Android app, increase the blur and decrease the opacity.
*   **Don't** use 100% opaque borders. They "trap" the light and break the ethereal laboratory aesthetic.