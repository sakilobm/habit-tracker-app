# Habit Tracker — Engineering Learning Guide

> **A Beginner-to-Intermediate Reference Handbook** for understanding the architecture, algorithms, rendering performance tricks, and React Native / Reanimated engineering patterns used inside this codebase.
>
> *This is a living document — each major feature we build gets added here as a new Module so you can revisit and master the concepts anytime.*

---

## Table of Contents

- [Module 1: UI-Thread Drag-and-Drop Engine (`Habit Order`)](#module-1-ui-thread-drag-and-drop-engine-habit-order)
  - [1.1 Quick Logic Answers (Mental Model First)](#11-quick-logic-answers-mental-model-first)
  - [1.2 Beginner-to-Intermediate Terminology Glossary](#12-beginner-to-intermediate-terminology-glossary)
  - [1.3 Custom Engine vs. Ready-Made Library](#13-custom-engine-vs-ready-made-library)
  - [1.4 Coordinate System & Slot-Based Layout Math](#14-coordinate-system--slot-based-layout-math)
  - [1.5 Complete Step-by-Step Drag Lifecycle](#15-complete-step-by-step-drag-lifecycle)
  - [1.6 Why We Snapshot Order in `useHabitOrderScreen`](#16-why-we-snapshot-order-in-usehabitorderscreen)
  - [1.7 Source File Map](#17-source-file-map)
- [Module 2: Vector Chrome Folder Tabs (`Your data`)](#module-2-vector-chrome-folder-tabs-your-data)
  - [2.1 Why Normal Border-Radius Isn't Enough (Convex vs. Concave)](#21-why-normal-border-radius-isnt-enough-convex-vs-concave)
  - [2.2 SVG Path Commands Used (`M`, `L`, `Q`, `C`, `Z`)](#22-svg-path-commands-used-m-l-q-c-z)
  - [2.3 Geometry & Seamless Card Merge Tricks](#23-geometry--seamless-card-merge-tricks)
  - [2.4 Beginner-to-Intermediate Glossary (Module 2)](#24-beginner-to-intermediate-glossary-module-2)

---

## Module 1: UI-Thread Drag-and-Drop Engine (`Habit Order`)

### 1.1 Quick Logic Answers (Mental Model First)

#### Q1: When you press/hold a card, does it *actually* move above other cards, or is it just a visual illusion?
**It is BOTH a real native layer promotion AND a visual depth illusion.**

1. **Real Layer Promotion (`zIndex` + Android `elevation`):**
   - Normally, all cards sit on the same depth layer (`zIndex: 1`, `elevation: 1.5`).
   - When you grab a card, `activeItemSv.value` switches from `-1` to that card's `index`.
   - In `cardAnimStyle`, the active card gets **`zIndex: 999`** (cross-platform paint priority) and **`elevation: 14`** (Android native hardware Z-axis elevation).
   - Because of this, the native compositor physically draws the dragged card **in front of** all sibling cards whenever their rectangles overlap.
2. **Visual Depth Illusion (`scale` + Dynamic Drop Shadow):**
   - Simultaneously, `scale` springs from `1` → **`1.028`** (2.8% zoom), `shadowOpacity` animates from `0.035` → **`0.2`**, `shadowOffset.height` increases from `2` → **`10`**, and `shadowRadius` widens from `8` → **`16`**.
   - In UI physics, larger size + softer, lower shadow tricks the human brain into feeling the card has physically lifted off the screen toward your thumb.

#### Q2: When dragging a card down/up, does it create *real* empty space, or are we hiding something?
**Nothing is hidden, and Flexbox isn't reflowing.** Instead, we use **Slot-Based Absolute Positioning + Neighbor Sliding**:

- All cards inside `HabitOrderDraggableList` use `position: 'absolute', top: 0, left: 0, right: 0`. They do **not** push each other around using standard Flexbox flow.
- Each card moves purely via GPU **`transform: [{ translateY }]`** calculated from its **Slot Number** (`0, 1, 2...`) stored inside `slotsSv`.
- While you drag Card 0 downward:
  - Card 0 stays completely visible and tracks your finger (`dragTopSv`).
  - Once Card 0's **vertical center (`centerY`)** crosses `45%` into Card 1's vertical bounds, the array swaps their slot numbers (`[0, 1, 2]` → `[1, 0, 2]`).
  - Because Card 1 is *not* being dragged (`isDragging === false`), its animated style immediately sees its new slot is `0` (`targetTop = 0`) and springs smoothly upward into Card 0's old spot.
  - Meanwhile, Slot 1 opens up naturally underneath your dragged card — ready for Card 0 to snap into when you let go.

#### Q3: Did we build this custom, or did we use a drag-and-drop library?
**We built a 100% custom reorder engine** using two low-level native primitive libraries already in `package.json`:

- **Foundation Primitives Used:**
  - `react-native-gesture-handler` (`~3.3.0`) — Native touch recognizer (`Gesture.Pan()`).
  - `react-native-reanimated` (`4.7.1`) — Shared UI-thread memory (`useSharedValue`) and physics animations (`withSpring`, `withTiming`).
- **Custom Code Written by Us:**
  - Dual hit-zone gesture logic (`2px` instant grip vs `110ms` card hold)
  - Dynamic row height caching (`heightsSv`) & slot Y-coordinate solver (`getTopForSlot`)
  - Asymmetric hysteresis swap thresholds (`45%` moving down / `55%` moving up)
  - Spring-driven shadow elevation & snapshot persistence

---

### 1.2 Beginner-to-Intermediate Terminology Glossary

| Term | Plain Meaning | Why It Matters Here |
| :--- | :--- | :--- |
| **JS Thread** | Where React components, Zustand state, hooks, and business logic execute. | If busy (fetching SQLite, rendering lists), animations freeze if tied to JS. |
| **UI Thread (Main Thread)** | Native Android/iOS thread responsible for 60/120 FPS drawing and touch handling. | Our drag loop stays here so movement never stutters even if JS is busy. |
| **Worklet (`'worklet'`)** | A Reanimated JS function compiled to run directly inside the **UI Thread** VM. | `getTopForSlot`, `onStart`, `onUpdate`, `onFinalize`, and `useAnimatedStyle` all run as worklets. |
| **SharedValue (`useSharedValue`)** | A reactive variable shared between JS and UI threads without triggering React re-renders. | `slotsSv`, `dragTopSv`, and `activeItemSv` mutate silently at 120 Hz. |
| **`runOnJS(fn)`** | Bridge helper allowing a UI-thread worklet to safely schedule a call back on the JS thread. | Used strictly for light moments: `onPickupHaptic`, `onSwapHaptic`, and `onCommitOrder` on drop. |
| **Zero Re-render Drag** | Moving views using GPU transforms (`translateY`, `scale`) instead of React `useState`. | React renders the list **once** on mount; dragging creates **0** React re-renders. |
| **Hit Zone / Activation Threshold** | Rules defining how long or how far a touch must move before a gesture activates. | 6-dot handle activates in `2px`; card body waits `110ms` so scrolling isn't hijacked. |
| **Spring Physics (`withSpring`)** | Motion modeled as a physical spring (`damping`, `stiffness`, `mass`) instead of fixed duration. | Makes card swaps feel snappy and interruptible if you change drag direction mid-flight. |
| **Hysteresis (45% / 55%)** | Using slightly different thresholds for forward vs backward transitions. | Prevents rapid flickering swaps when your finger hovers near the exact midpoint of two cards. |

---

### 1.3 Custom Engine vs. Ready-Made Library

| Comparison Point | Ready-Made Library (e.g., `react-native-draggable-flatlist`) | Our Custom Engine (`HabitOrderWidgets.tsx`) |
| :--- | :--- | :--- |
| **React Native 0.88 / Reanimated 4 Compatibility** | Often lags behind major RN/Reanimated upgrades or relies on deprecated `LayoutAnimation` APIs. | Uses modern RNGH `Gesture.Pan()` + Reanimated 4 worklets directly. |
| **Dual Touch Zones** | Usually forces either long-press anywhere or handle-only dragging. | Supports **both** instant 2px 6-dot handle drag AND fast 110ms card body hold. |
| **Shadow & Scale Polish** | Shadows frequently get clipped inside flatlist cell wrappers on Android. | Explicit `cardWrapper` (shadow/elevation layer) separated from `cardSurface` (`overflow: 'hidden'`) prevents clipped shadows! |
| **Limitation / Trade-off** | Ready-made libs include auto-scrolling for huge 100+ item lists out of the box. | Our current engine uses a `ScrollView` wrapper sized by `totalHeightSv`; ideal for typical habit lists (2–25 items). |

> **Engineering Design Trick to Notice:** Look at `DraggableOrderCard` (`HabitOrderWidgets.tsx`):
> - Outer `Animated.View` (`styles.cardWrapper`) holds `shadow*` and `elevation` **without** `overflow: 'hidden'`.
> - Inner `View` (`styles.cardSurface`) holds `borderRadius: 22` and **`overflow: 'hidden'`** to clip `CardPatternBackdrop`.
> If `overflow: 'hidden'` were on the outer view, Android/iOS would slice off the floating drop shadow!

---

### 1.4 Coordinate System & Slot-Based Layout Math

Every card has two distinct identities that **never get confused**:

1. **Array `index` (Fixed Identity):** The card's React render index (`0, 1, 2...`). Never changes while the screen is open.
2. **Slot (`slotsSv.value[index]`):** The current visual row position (`0 = top`, `1 = second`, `2 = third`...).

```text
Initial State:   slotsSv = [0, 1, 2]
  index 0 ("Put thoughts...") -> Slot 0  (y = 0)
  index 1 ("Reset your desk") -> Slot 1  (y = height[0] + 14)
  index 2 ("Notice one good") -> Slot 2  (y = height[0] + 14 + height[1] + 14)

After dragging index 0 below index 1:
                 slotsSv = [1, 0, 2]
  index 1 ("Reset your desk") -> Slot 0  (slides UP to y = 0 via withSpring!)
  index 0 ("Put thoughts...") -> Slot 1  (follows finger -> snaps here on drop)
  index 2 ("Notice one good") -> Slot 2  (stays at bottom)
```

Because habit cards can have optional multi-line descriptions, not every card has the same height:
- Each card reports its measured height via `onLayout` → stored in `heightsSv`.
- `getTopForSlot(targetSlot, slots, heights)` sums `(heights[itemAtSlot] + ITEM_GAP)` for every slot before `targetSlot`.
- This guarantees **exact vertical spacing** (`14px`) even if one card is 110px tall and another is 150px tall.

---

### 1.5 Complete Step-by-Step Drag Lifecycle

```text
  [1. Touch Down]
     ├─ 6-dot handle: Gesture.Pan().minDistance(2)          --> Instant pickup
     └─ Card body:    Gesture.Pan().activateAfterLongPress(110) --> 110ms quick hold
           │
           ▼
  [2. onStart (UI Thread)]
     ├─ activeItemSv.value = index
     ├─ dragStartTopSv = dragTopSv = getTopForSlot(slots[index])
     ├─ cardAnimStyle elevates: zIndex=999, scale=1.028, elevation=14, shadowOpacity=0.2
     └─ runOnJS(onPickupHaptic)()  --> Light impact feedback
           │
           ▼
  [3. onUpdate (UI Thread, runs every frame during drag)]
     ├─ dragTopSv.value = dragStartTopSv.value + e.translationY
     ├─ centerY = dragTopSv + myHeight * 0.5
     ├─ Moving UP?   Check centerY < prevTop + prevHeight * 0.55
     ├─ Moving DOWN? Check centerY > nextTop + nextHeight * 0.45
     └─ If crossed: swap slots in slotsSv.value + runOnJS(onSwapHaptic)()
           └─ Displaced neighbor sees new targetTop -> springs smoothly (`damping: 24, stiffness: 360`)
           │
           ▼
  [4. onFinalize (Finger Released)]
     ├─ Copy finalSlots = [...slotsSv.value]
     ├─ activeItemSv.value = -1  (card transitions to non-dragging -> springs cleanly into slot, shadow resets)
     └─ runOnJS(onCommitOrder)(finalSlots)
           └─ useHabitOrderScreen sorts habit IDs by slot -> saves `habitOrder` in settingsStore (SQLite)
```

---

### 1.6 Why We Snapshot Order in `useHabitOrderScreen`

Look closely at [useHabitOrderScreen.ts](file:///c:/Users/sowbh/Desktop/habit-tracker/src/features/settings/hooks/useHabitOrderScreen.ts#L17-L22):

```ts
const initialOrderedRef = useRef<typeof habits | null>(null);
if (!initialOrderedRef.current || initialOrderedRef.current.length !== habits.length) {
  initialOrderedRef.current = sortHabitsByOrder(habits, habitOrder);
}
```

**Why not pass live `sortHabitsByOrder(habits, habitOrder)` directly into the draggable list?**
- When you drop a card (`onFinalize`), two things happen at once:
  1. Reanimated starts a ~200ms spring animation settling the card into its new slot and lowering its shadow.
  2. `commitSlotOrder` writes the new `habitOrder` array into Zustand (`useSettingsStore`).
- If the Habit Order screen subscribed directly to `habitOrder` and re-sorted the `habits` prop array immediately on drop, React's `habits.map((habit, idx) => ...)` would give every card a brand new `index` prop mid-animation, causing `slotsSv` (`[1, 0, 2]`) and React's `idx` to clash (producing a harsh double-jump!).
- By freezing the initial `orderedHabits` snapshot in `initialOrderedRef`, `HabitOrderWidgets` keeps smooth, uninterrupted slot state while **Home** ([useHomeHabits.ts](file:///c:/Users/sowbh/Desktop/habit-tracker/src/features/habits/hooks/useHomeHabits.ts)) reacts immediately to the updated `habitOrder` in `useSettingsStore`.

---

### 1.7 Source File Map

| Layer | File | Responsibility |
| :--- | :--- | :--- |
| Root Wrapper | [src/app/_layout.tsx](file:///c:/Users/sowbh/Desktop/habit-tracker/src/app/_layout.tsx) | Wraps navigation stack in `GestureHandlerRootView` and registers `settings/habit-order`. |
| View Shell | [src/app/settings/habit-order.tsx](file:///c:/Users/sowbh/Desktop/habit-tracker/src/app/settings/habit-order.tsx) | Declarative screen (< 150 lines) mounting `SettingsHeader` and `HabitOrderDraggableList`. |
| Headless Hook | [src/features/settings/hooks/useHabitOrderScreen.ts](file:///c:/Users/sowbh/Desktop/habit-tracker/src/features/settings/hooks/useHabitOrderScreen.ts) | Snapshots active habits, triggers Expo Haptics, converts `slotOfIndex` to ordered IDs, persists via `settingsStore`. |
| UI-Thread Engine | [src/components/settings/HabitOrderWidgets.tsx](file:///c:/Users/sowbh/Desktop/habit-tracker/src/components/settings/HabitOrderWidgets.tsx) | `HabitOrderDraggableList` + `DraggableOrderCard` worklets, gestures, slot math, floating shadow styles. |
| Store & Home Sync | [src/features/settings/stores/settingsStore.ts](file:///c:/Users/sowbh/Desktop/habit-tracker/src/features/settings/stores/settingsStore.ts) & [src/features/habits/hooks/useHomeHabits.ts](file:///c:/Users/sowbh/Desktop/habit-tracker/src/features/habits/hooks/useHomeHabits.ts) | Persists `habitOrder: string[]` in SQLite and applies `sortHabitsByOrder()` live on Home. |

---

## Module 2: Vector Chrome Folder Tabs (`Your data`)

### 2.1 Why Normal Border-Radius Isn't Enough (Convex vs. Concave)

Standard React Native `<View>` styles (`borderTopLeftRadius`, `borderTopRightRadius`) can only draw **convex** (outward-bulging) corners on a rectangle. Look at browser tabs (`Habits` / `Logs` / `Notes` / `History` in `Your data`):
1. The **top corners** curve inward softly (**convex**).
2. The **side walls** slant slightly outward like a trapezoid.
3. The **bottom feet** flare outward horizontally with a smooth **concave fillet** (an inverted S-curve melting into the white card underneath).
4. The **active tab** blends into the card below with **no separating border line**, while **inactive tabs** keep a hairline seam.

To render crisp concave curves at any screen width without pixelation, `FolderTabBackdrop` in [YourDataWidgets.tsx](file:///c:/Users/sowbh/Desktop/habit-tracker/src/components/settings/YourDataWidgets.tsx#L120-L165) draws each tab using a single `react-native-svg` `<Path>`.

---

### 2.2 SVG Path Commands Used (`M`, `L`, `Q`, `C`, `Z`)

| Command | Name | Role in `FolderTabBackdrop` |
| :--- | :--- | :--- |
| `M x y` | **Move To** | Places the virtual pen at `(0, H)` on the bottom-left foot without drawing. |
| `C c1x c1y c2x c2y x y` | **Cubic Bézier Curve** | Draws the smooth **concave S-curve bottom fillet** from the horizontal baseline into the slanted sidewall. |
| `L x y` | **Line To** | Draws straight segments for the slanted trapezoid walls and flat top bar. |
| `Q cx cy x y` | **Quadratic Bézier Curve** | Rounds the top-left and top-right shoulders (`r = 10`). |
| `Z` | **Close Path** | Connects back to the start coordinate so `fill` fills the whole interior shape cleanly. |

---

### 2.3 Geometry & Seamless Card Merge Tricks

```text
  Active Tab (H = 42, zIndex = 20)
         slant=5   topR=10
            ________
           /  Logs  \        <-- Convex top corners (Q)
          /          \
   ______/            \______  <-- Concave bottom fillets (C), flare = 10px
   |<-- No bottom stroke line; fills +3px down over tableCard top border! -->|
```

Four coordinated layout tricks create the real browser-tab effect:
1. **Oversized SVG Overlay (`left: -fL`):** Each `<Pressable>` hit slot is `tabWidth` wide, while its `<Svg>` backdrop is `tabWidth + fL + fR` wide (`fL = 0` on `Habits`, `fL = 10` on other tabs; `fR = 10`). Positioning the SVG with `left: -fL` lets the curved concave feet extend past the button box and overlap adjacent tabs.
2. **Flush First-Tab Left Wall (`isFirst`):** When `idx === 0` (`Habits`), `fL` is `0` so its left edge drops straight down to `x = 0`, staying aligned with the left border of `tableCard`.
3. **Separate `strokePath` vs `fillPath`:**
   - `strokePath` only traces the **left flare -> top -> right flare** perimeter (leaving the bottom open).
   - Inactive tabs add a crisp `#ECEFF6` baseline `<Path>` along `y = H - 0.5`.
   - The **active** tab omits that bottom line, sets `fillBottom = H + 3` (`bottom: -3`), and fills `#FFFFFF` right down across `tableCard`'s `1px` top border (`marginBottom: -1`).
4. **Z-Index Priority (`active ? 20 : 10 - idx`):** Putting `zIndex: 20` on the active tab ensures it paints **above** both neighbor tabs (`10 - idx`) and the `tableCard` border (`zIndex: 1`), creating a single continuous white surface.

---

### 2.4 Beginner-to-Intermediate Glossary (Module 2)

| Term | Plain Meaning |
| :--- | :--- |
| **Convex vs. Concave Fillet** | Convex curves bulge outward (normal `borderRadius`); concave curves scoop inward smoothly like the base of a Chrome tab. |
| **Bézier Curve (`Q` / `C`)** | Mathematical curve defined by endpoints plus 1 (`Q`) or 2 (`C`) invisible handle coordinates that pull the line into a smooth bend. |
| **Stacking Context (`zIndex`)** | Paint priority rules deciding which overlapping view sits on top when margins/positions overlap. |
| **`pointerEvents="none"`** | Prevents decorative background `<Svg>` layers from intercepting or blocking finger taps intended for the `<Pressable>`. |
