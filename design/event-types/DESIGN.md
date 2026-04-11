```markdown
# Design System Document: The Neon-Glass Directive

## 1. Overview & Creative North Star: "The Synthetic Horizon"
This design system is not a static interface; it is a luminous, multi-dimensional environment. Our Creative North Star, **"The Synthetic Horizon,"** envisions a digital space where the rigid boundaries of traditional software dissolve into a fluid, high-tech editorial experience. 

To break the "template" look, we move away from symmetrical grids in favor of **intentional kinetic tension**. Use overlapping glass containers, staggered typography, and vibrant "light leaks" to create depth. We aren't just building layouts; we are sculpting light and data within a dark-matter void.

---

## 2. Colors: Chromatic Energy & The Void
The palette is built on a foundation of deep obsidian (`#0a0e14`) contrasted with high-frequency neon accents. 

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid, opaque borders for sectioning. Structural definition must be achieved through:
1.  **Background Shifts:** Placing a `surface-container-low` module against the `background`.
2.  **Tonal Transitions:** Using subtle gradients to suggest an edge rather than drawing one.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical, translucent layers. Depth is dictated by the `surface-container` tokens:
*   **Deepest:** `surface-container-lowest` (#000000) for immersive background voids.
*   **Base:** `surface` (#0a0e14) for the general canvas.
*   **Elevated:** `surface-container-high` (#1b2028) for floating modules.
*   **Highest:** `surface-container-highest` (#20262f) for interactive flyouts and active states.

### The "Glass & Gradient" Rule
To achieve a signature high-end feel, utilize **Glassmorphism**. For floating panels, use `surface-variant` with a 40%–60% opacity and a `backdrop-filter: blur(20px)`. 
**Signature Textures:** Apply linear gradients (e.g., `primary` to `primary-container`) for CTAs. This creates a "glowing filament" effect that flat color cannot replicate.

---

## 3. Typography: Precision Engineering
Our typography pairs the technical authority of **Space Grotesk** with the humanistic readability of **Manrope**.

*   **Display & Headlines (Space Grotesk):** These are your "Structural Beams." Use `display-lg` and `headline-md` to anchor the page. The geometric construction of Space Grotesk mirrors the high-tech aesthetic.
*   **Body & Titles (Manrope):** These are your "Data Streams." Manrope provides the necessary warmth and legibility against high-contrast neon accents.
*   **Labeling:** Use `label-md` in `primary` (Cyan) or `tertiary` (Lime) for metadata to mimic a HUD (Heads-Up Display) readout.

---

## 4. Elevation & Depth: Tonal Layering
We do not use drop shadows to mimic paper; we use luminescence and blur to mimic light.

*   **The Layering Principle:** Stack containers to create "soft lift." A `surface-container-highest` card sitting on a `surface` background creates a natural, sophisticated elevation without a single shadow pixel.
*   **Ambient Glow:** When a "floating" effect is mandatory, use an extra-diffused shadow (Blur: 40px+) at 8% opacity, tinted with the `primary` (Cyan) or `secondary` (Magenta) value. This simulates the light of the component hitting the dark surface beneath it.
*   **The "Ghost Border" Fallback:** If a container requires a boundary for accessibility, use the `outline-variant` at 15% opacity. It should feel like a faint reflection on the edge of a glass pane, never a "box."

---

## 5. Components: Modular Light Units

### Buttons
*   **Primary:** A vibrant gradient of `primary` to `primary-dim`. Radius: `md` (0.75rem). Text should be `on-primary` (Deep Teal).
*   **Secondary:** Ghost-style with a `primary` "Ghost Border" and a subtle `0.05` opacity fill.
*   **Tertiary:** No border, strictly `label-md` typography in `secondary` (Magenta) with a hover-state glow.

### Input Fields
*   **Stateful Design:** Avoid boxes. Use a `surface-container-high` background with a `full` rounded corner (9999px) or `xl` (1.5rem). 
*   **Focus State:** Instead of a thick border, use a 2px outer glow (Box Shadow) in `tertiary` (Lime) to indicate "System Active."

### Cards & Lists
*   **Prohibited:** Divider lines. 
*   **Required:** Use vertical white space from the spacing scale (e.g., 2rem) or a subtle shift from `surface-container` to `surface-variant` to separate content blocks.

### HUD Chips (Selection/Filter)
*   Small, `full` rounded elements using `tertiary` (Lime) for positive/active states. These should look like hardware status lights.

---

## 6. Do’s and Don'ts

### Do:
*   **Do** use intentional asymmetry. Offset a headline to the left while keeping the body text centered to create an editorial, bespoke feel.
*   **Do** lean into the "Glow." Use the `secondary` (Magenta) for error states (`error` token) to maintain the neon aesthetic even in failure modes.
*   **Do** use `primary` (Cyan) as your primary "Action" light.

### Don't:
*   **Don't** use 100% opaque borders. They flatten the design and break the glass illusion.
*   **Don't** use standard "Web Grids." Overlap elements (e.g., an image slightly bleeding out of its glass container) to create depth.
*   **Don't** use pure white. All "light" should be tinted with `on-background` (#f1f3fc) to maintain the cinematic, low-light atmosphere.

---

## 7. Signature Interaction: The "Pulse"
All interactive elements should utilize a subtle "Pulse" on hover—a momentary increase in the `backdrop-blur` and a 5% increase in color saturation. This provides the user with tactile feedback that they are interacting with a living, high-tech system rather than a static webpage.```