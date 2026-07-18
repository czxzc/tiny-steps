---
name: Nurture Keepsake
colors:
  surface: '#faf9f6'
  surface-dim: '#dbdad7'
  surface-bright: '#faf9f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f3f1'
  surface-container: '#efeeeb'
  surface-container-high: '#e9e8e5'
  surface-container-highest: '#e3e2e0'
  on-surface: '#1a1c1a'
  on-surface-variant: '#424844'
  inverse-surface: '#2f312f'
  inverse-on-surface: '#f2f1ee'
  outline: '#727974'
  outline-variant: '#c2c8c3'
  surface-tint: '#4a6458'
  primary: '#4a6458'
  on-primary: '#ffffff'
  primary-container: '#98b4a6'
  on-primary-container: '#2d463c'
  inverse-primary: '#b0cdbe'
  secondary: '#8b4d43'
  on-secondary: '#ffffff'
  secondary-container: '#ffb0a2'
  on-secondary-container: '#7a4036'
  tertiary: '#6b5d3d'
  on-tertiary: '#ffffff'
  tertiary-container: '#beac86'
  on-tertiary-container: '#4c4022'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cce9da'
  primary-fixed-dim: '#b0cdbe'
  on-primary-fixed: '#062017'
  on-primary-fixed-variant: '#334c41'
  secondary-fixed: '#ffdad4'
  secondary-fixed-dim: '#ffb4a7'
  on-secondary-fixed: '#380d06'
  on-secondary-fixed-variant: '#6e372d'
  tertiary-fixed: '#f4e0b8'
  tertiary-fixed-dim: '#d7c59d'
  on-tertiary-fixed: '#241a02'
  on-tertiary-fixed-variant: '#524527'
  background: '#faf9f6'
  on-background: '#1a1c1a'
  surface-variant: '#e3e2e0'
  sage-deep: '#6B8E7E'
  coral-warm: '#E88D7D'
  butter-glow: '#FFF1D6'
  text-main: '#4A4A4A'
  text-soft: '#8C8C8C'
typography:
  age-display:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  age-display-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-padding: 20px
  stack-gap: 16px
  card-gap: 12px
  section-margin: 32px
---

## Brand & Style

The design system is built on the concept of a **"Digital Memory Box"**—moving away from clinical utility toward a warm, sentimental, and lightweight experience. It evokes the feeling of a cherished physical baby journal through soft textures and airy layouts.

The chosen style is a blend of **Minimalism** and **Tactile Softness**. It prioritizes heavy white space and clean typography to reduce the cognitive load on tired parents, while using large rounded corners and soft ambient shadows to create a friendly, approachable atmosphere. The interface should feel "squishy" and safe, reflecting the nature of infant care.

**Key Brand Pillars:**
- **Warmth:** Using soft, cream-based backgrounds instead of stark hospital white.
- **Gentleness:** Every corner is rounded; every transition is smooth.
- **Lightweight:** Minimal borders, relying on tonal shifts and subtle shadows for hierarchy.
- **Preciousness:** Treating photos and growth milestones as editorial content rather than data points.

## Colors

The palette is inspired by natural, muted nursery tones. 

- **Primary (Soft Sage):** Used for main actions, active navigation states, and growth-related indicators. It represents vitality and calm.
- **Secondary (Coral Pink):** Reserved for "First Times" and emotional milestones. It adds a pop of warmth and celebration.
- **Tertiary (Warm Buttery Yellow):** Used for highlights, accent chips, and secondary buttons. It mimics soft sunlight.
- **Background (Cream/White):** The base of the app uses a warm off-white (`#FAF9F6`) to prevent eye strain and create a "paper-like" feel.

Color application should be sparse. Use the primary sage for the "Write Journal" button and the coral for special milestone tags. Neutral grays are tinted slightly warm to maintain the non-clinical atmosphere.

## Typography

The typography system uses **Plus Jakarta Sans** for headlines to provide a modern, friendly, and slightly geometric look that feels welcoming. For body text and labels, **Be Vietnam Pro** is used for its exceptional legibility and contemporary warmth.

**Hierarchy Guidance:**
- **Age Display:** The baby's age on the home screen and timeline is the hero element. It should be bold and prominent.
- **Dates:** Use `label-caps` for dates in the timeline to create a structured, organized feel.
- **Journal Entries:** Use `body-lg` with a generous line height (1.5x) to ensure parents can read back memories comfortably.
- **Clinical Data:** Height and weight numbers should use the headline styles but paired with soft labels to avoid looking like a medical chart.

## Layout & Spacing

The layout follows a **Fluid Grid** model with a soft 4px base unit. The philosophy is to allow content to breathe, avoiding crowded screens.

- **Margins:** A consistent 20px side margin is used across all mobile screens to ensure content doesn't feel cramped.
- **Card-Based Timeline:** The timeline uses a single-column layout where each event (journal, growth, vaccine) is contained within a card.
- **Vertical Rhythm:** Use 32px of spacing between major sections (e.g., between the Baby Profile header and the Quick Actions).
- **Responsive Behavior:** On larger screens (tablets), the layout transitions to a multi-column grid for the timeline, while keeping the "Home" dashboard centered with maximum widths to maintain intimacy.

## Elevation & Depth

This design system avoids harsh shadows and deep black offsets. Instead, it uses **Ambient Tonal Depth** to create hierarchy.

- **Surface Layers:** The background is the lowest layer (`#FAF9F6`). Cards sit on top of this layer using a pure white (`#FFFFFF`) background.
- **Shadows:** Use extremely soft, diffused shadows with a slight tint of the Primary color (Sage) or Neutral color. For example: `box-shadow: 0 8px 24px rgba(152, 180, 166, 0.12)`.
- **Active States:** When a user presses a button or card, it should slightly scale down (0.98) rather than just changing color, reinforcing the tactile, "squishy" feel.
- **Overlays:** Modals and bottom sheets use a heavy backdrop blur (20px) with a semi-transparent cream overlay to maintain the soft atmosphere.

## Shapes

The shape language is defined by "Organic Geometry." There are no sharp corners in this design system.

- **Base Components:** Buttons and Input fields use a `rounded-lg` (16px) radius.
- **Cards:** Timeline and dashboard cards use a `rounded-xl` (24px) radius to emphasize the friendly, non-clinical nature.
- **Image Containers:** Baby photos should always have the same corner radius as the cards they sit in, or even be circular for avatars.
- **Selection Indicators:** Use pill-shaped (32px+) roundedness for tags and chips (e.g., "Daily," "First Time").

## Components

- **Buttons:**
  - **Primary:** Filled with Soft Sage, white text, large rounded corners.
  - **Secondary:** Buttery Yellow background with Sage-Deep text.
  - **Ghost:** No background, Coral Pink border and text for "Delete" or "Cancel" actions.
- **Cards (Timeline):** 
  - White background, soft sage-tinted shadow.
  - Include a left-aligned vertical line or node for the timeline connector, using a light sage dotted line.
- **Chips & Tags:**
  - Standard tags: Light Sage background with Sage-Deep text.
  - "First Time" tag: Coral Pink background, white text, with a small star linear icon.
- **Inputs:** 
  - Soft cream background, no border except on focus (1px Sage).
  - Floating labels using `label-caps`.
- **Icons:** 
  - Use 2px stroke-width linear icons. 
  - Icons should have rounded caps and joins to match the UI's softness.
- **Growth Charts:**
  - Use a Soft Sage line for height and a Coral Pink line for weight. 
  - Points on the chart should be large, soft circles. No harsh grid lines; use light horizontal dashed lines only.