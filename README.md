# ODA — Objects for living

Interior decor shopping app (Expo SDK 58 · Expo Router · Reanimated 4). Runs on iOS, Android and the mobile web.

Design: Figma file "ODA — Interior Decor App" (Screens + Motion Storyboards pages).

## What's inside

| Moment | Where | How it moves |
| --- | --- | --- |
| **Runway** | `app/(tabs)/index.tsx`, `src/components/Procession.tsx` | Every look's hero piece stands on a plinth in a receding diagonal. Swipe or tap ‹ › and the whole line walks forward one slot (with a step-bob); the front piece exits bottom-right. Counter rolls, card copy cross-fades. |
| **Shop the look** | `src/components/LookSheet.tsx` | Spring sheet, drag to dismiss, piece carousel, live finish swatches, "Add whole look". |
| **Edits → product** | `app/(tabs)/edits.tsx`, `app/product/[id].tsx` | Parallax editorial hero; tapping a grid card expands that card into the product hero (shared-element style). |
| **Frame rack** | `app/frames.tsx` | A real 3D rack (18 frames on 3 tiers). Drag to spin with inertia + snap, idles slowly. Tap pulls a frame out; Flip rotates it to show the back. Frame finish and size update live. |
| **AR placement** | `app/ar/[id].tsx` | Live camera → "find the floor" coach → reticle → tap to drop the piece at true scale. Drag to move, pinch to resize, finish swatches, measure, mirror, snapshot (downloads a PNG). Chair and sofas also open **true 3D AR** (Quick Look on iPhone, Scene Viewer on Android) via `<model-viewer>`. |
| **Bag** | `src/components/BagSheet.tsx` | A real hand wearing a steel wristwatch comes down, pinches the grabber and pulls the bag up, then lets go. One timeline drives hand + sheet. |
| **Packing checkout** | `app/checkout.tsx`, `src/components/PackBox.tsx` | Reverse unboxing: pieces drop into a code-drawn kraft box, flaps fold in 3D, you drag the tape down to seal (auto-seals after 3 s), the box lands in the Checkout card. |
| **Receipt** | `app/receipt.tsx` | Prints line by line out of the slot. "Save to device" saves a PNG while a cutter sweeps across and the slip drops away. Israel Ajala Design Studio branding, portfolio QR, contact. |
| **Delivery** | `app/track.tsx` | Winding road with red progress pins; the truck drives the road's centre-line at a steady pace, turning and shrinking with depth; ETA counts down. |

## Run it

```bash
npm install
npx expo start          # press w for web, or scan with Expo Go
```

Web build (for Vercel): `npx expo export -p web` → `dist/` (`vercel.json` is copied in for SPA routing).

On Vercel: Framework **Other**, Build command `npx expo export -p web && cp vercel.json dist/`, Output directory `dist`.

## Credits

3D models in `public/models`: Sheen Chair and Glam Velvet Sofa from the Khronos glTF Sample Assets (CC0).
Product, room and prop imagery generated for this project.
