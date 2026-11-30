# LocoMan design language

Read this before building or changing a screen.

**Genre: Quiet.** People open LocoMan to get something done: ask, plan, pay, find the next stop.

**Signature moment: the Trip Pass.** A trip looks like a travel pass: a colour wash chosen by the
place, a very large countdown, and the next stop on a frosted tear-off strip. It is the only
colourful, glassy surface. Everything around it stays calm.

## Colour
- Background `slate-50` (light), `slate-950` (dark). Surfaces white or `slate-900`, hairline border.
- One accent: violet `brand-600` (#7c3aed). It marks what you can act on or what matters now.
- Red means destructive or error, amber means a warning. No colour is decoration.
- Gradients only on the Trip Pass and the app icon.

## Type, space, shape
- The device typeface. Hierarchy comes from size and weight, not boxes or colour.
- Big numbers, small labels (countdown, total spent).
- Spacing steps: 8, 12, 16, 24, 32. Cards `rounded-2xl`, the pass `rounded-3xl`, buttons full pills.

## Icons and motion
- One line-icon set (`components/Icon.tsx`). No emoji.
- Content rises 8px as it appears; presses scale to 0.98. Respect reduced motion.
- Blur only on the header, tab bar, composer and the pass.

## Voice
Plain, short, friendly. For example: "Where to next?", "No trips yet. Where to first?",
"Everyone is even.", "Offline: showing the copy saved on this device.",
"AI can be wrong. Check visa rules, prices and timings before you travel."

## Every screen
One job, one main element. The empty, error and finished states are designed too.
