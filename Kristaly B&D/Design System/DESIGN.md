---
name: KristalyB&D Design System
colors:
  surface: '#fcf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fcf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae7e7'
  surface-container-highest: '#e4e2e1'
  on-surface: '#1b1c1c'
  on-surface-variant: '#49454d'
  inverse-surface: '#303030'
  inverse-on-surface: '#f3f0f0'
  outline: '#7b757e'
  outline-variant: '#cbc4ce'
  surface-tint: '#685681'
  primary: '#685681'
  on-primary: '#ffffff'
  primary-container: '#b8a4d4'
  on-primary-container: '#493962'
  inverse-primary: '#d3beef'
  secondary: '#795465'
  on-secondary: '#ffffff'
  secondary-container: '#fecde1'
  on-secondary-container: '#7a5465'
  tertiary: '#844f5a'
  on-tertiary: '#ffffff'
  tertiary-container: '#dc9ba7'
  on-tertiary-container: '#62323c'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ecdcff'
  primary-fixed-dim: '#d3beef'
  on-primary-fixed: '#23133a'
  on-primary-fixed-variant: '#4f3f68'
  secondary-fixed: '#ffd8e7'
  secondary-fixed-dim: '#e9bacd'
  on-secondary-fixed: '#2e1221'
  on-secondary-fixed-variant: '#5f3c4d'
  tertiary-fixed: '#ffd9df'
  tertiary-fixed-dim: '#f8b4c0'
  on-tertiary-fixed: '#350e18'
  on-tertiary-fixed-variant: '#693842'
  background: '#fcf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e1'
typography:
  h1:
    fontFamily: Playfair Display
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  h1-mobile:
    fontFamily: Playfair Display
    fontSize: 36px
    fontWeight: '700'
    lineHeight: '1.2'
  h2:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.3'
  h3:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  gutter: 24px
  margin-mobile: 20px
  margin-desktop: 120px
---

## Brand & Style

The design system for KristalyB&D is built upon the pillars of **Natural Elegance and Professional Warmth**. It aims to evoke a sense of serenity, self-care, and meticulous attention to detail, mirroring the experience of a high-end nail salon in Guatemala. 

The aesthetic is a blend of **Minimalism** and **Tactile Softness**. By prioritizing whitespace and a creamy, off-white background, the interface feels airy and premium. The emotional response should be one of "calm confidence"—reassuring the client that they are in expert hands while inviting them into a feminine, welcoming space. The visual language avoids harsh clinical lines in favor of soft curves and delicate gradients.

**Target Audience:** Women seeking a professional, high-quality beauty experience that feels like a personal retreat.

## Colors

The palette is anchored by soft pastels and a warm, creamy neutral base to ensure the UI feels approachable rather than sterile.

- **Primary (Lila):** Used for key actions, brand moments, and primary interactive states.
- **Secondary (Rosa Pastel):** Supports the primary color in gradients and decorative elements.
- **Accent (Rosa Coral):** Used sparingly to draw attention to special offers or unique highlights.
- **Surface:** The background (`#FDFBF7`) is a "Creamy White" that reduces eye strain and feels more organic than pure white.
- **Typography:** The main text uses a soft charcoal (`#2D2D2D`) to maintain high legibility without the harshness of pure black.

## Typography

This design system utilizes a high-contrast typographic pairing to balance editorial flair with modern usability.

- **Headlines (Playfair Display):** This serif typeface brings a literary, sophisticated, and feminine quality to the brand. It should be used for all major section titles and hero statements.
- **Body & Labels (Plus Jakarta Sans):** A modern, soft geometric sans-serif that ensures clarity in appointment booking and service descriptions. Its open counters maintain readability even at small sizes on mobile devices.

**Hierarchy Rules:**
- Use **H1** only for hero sections.
- Use **Label-MD** for small eyebrow text or category headers above titles.
- Maintain generous line-height (1.6) for body text to enhance the "airy" minimalist feel.

## Layout & Spacing

The layout philosophy is centered on **Generous Breathing Room**. Elements are never cramped, allowing the beauty of the typography and photography to stand out.

- **Grid System:** A 12-column fluid grid for desktop with 24px gutters. On mobile, a single-column layout with 20px side margins is standard.
- **Spacing Rhythm:** Based on an 8px scale. Vertical section spacing should default to `lg` (48px) or `xl` (80px) to create clear visual separation between service categories.
- **Alignment:** Headlines are typically centered for landing pages to create a "boutique" feel, while functional areas (booking forms) are left-aligned for speed of completion.

## Elevation & Depth

Depth is conveyed through **Ambient Shadows** and tonal layering rather than heavy borders.

- **Shadows:** Use a "Soft Glow" style—very diffuse, low-opacity (10-15%) shadows with a slight tint of the Primary color to keep the shadows from looking "muddy" or gray.
- **Tonal Layers:** Cards should use a pure white background (`#FFFFFF`) to pop against the Creamy White (`#FDFBF7`) page background. 
- **Transitions:** All elevation changes (e.g., a card lifting slightly on hover) must use a 300ms ease-in-out transition for a smooth, premium feel.

## Shapes

The shape language is consistently rounded to reinforce the "Warm and Welcoming" brand personality.

- **Buttons:** Use a radius of 8px (Soft).
- **Cards & Containers:** Use a radius of 12px (Rounded-LG) to create a soft frame for imagery and content.
- **Inputs:** Match button roundedness (8px) for consistency in form rows.
- **Status Badges:** Use a fully "Pill-shaped" radius (100px) to distinguish them from interactive buttons.

## Components

### Buttons
- **Primary Button:** Features a linear gradient from **Lila (#B8A4D4)** to **Rosa Pastel (#F4C4D8)**. Text is white.
- **Secondary Button:** Outline style using the Primary Lila color with 1.5px border thickness.
- **Hover State:** Buttons should scale slightly (1.02x) and the shadow should deepen.

### Cards
- White background, 12px corner radius, and a "Soft Glow" shadow. 
- Padding should be generous (min 24px).

### Form Inputs
- **Labels:** Top-aligned, using `label-md` typography in the Neutral text color.
- **Fields:** Light gray border (`#9CA3AF`) that transitions to Lila on focus.

### Status Badges (Badges de Estado)
- **Pendiente:** Warning background with dark orange text.
- **Confirmada:** Secondary (Rosa Pastel) background with Lila text.
- **Completada:** Success background with dark green text.
- **Cancelada:** Error background with dark red text.

### Icons
- Use **Thin Line-Art** style. Stroke weight should be 1px or 1.5px. Avoid filled icons unless indicating an active navigation state.

### Navigation
- **Header:** Transparent background or Creamy White on scroll. Left-aligned Logo, centered Menu links, and right-aligned User/Avatar icon.
- **Footer:** Minimalist design with a focus on social media links (Instagram/WhatsApp) and the Guatemala location address. Uses a slightly darker version of the background color to anchor the page.