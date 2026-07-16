# Debugging Log — "Wrapped" Wishlist App (React DevTools)

## 1. Setup

- App: a small React app (`WishlistApp.jsx`) with a component tree of
  `WishlistApp → Summary`, `WishlistApp → WishlistList → WishlistItem` (x3),
  using `useState` for the item list, the input field, and a notice message,
  with props flowing down (`item`, `onRemove`, `onToggleFavorite`).
- Ran it locally with `npm create vite@latest wishlist-app -- --template react`
  then dropped the component in as `App.jsx`, `npm install`, `npm run dev`.
- Installed **React Developer Tools** (Chrome/Edge extension), confirmed the
  ⚛️ **Components** and **Profiler** tabs appeared in DevTools once the dev
  server was running.

## 2. Inspecting the tree

Opened the Components tab and expanded:

```
WishlistApp
 ├─ Summary
 ├─ input (uncontrolled? no — controlled, value=name) ✓
 └─ WishlistList
     ├─ WishlistItem
     ├─ WishlistItem
     └─ WishlistItem
```

Selected `WishlistApp` first to check its state panel — `items` (array of 3),
`name` (""), `notice` ("") — all looked correct at rest.

## 3. Bugs found and fixed

### Bug 1 — Adding an item didn't reliably re-render the list
**Symptom:** clicking "Add" sometimes updated the list, sometimes didn't,
and the DevTools **state** panel on `WishlistApp` briefly showed `items`
with the new item already in it even *before* the row appeared on screen —
a sign the array was being mutated rather than replaced.
**Cause:** `items.push(newItem); setItems(items)` mutates the existing array
and passes the *same reference* back into `setItems`. React compares
references, sees nothing changed, and can skip the re-render.
**Fix:** `setItems(prev => [...prev, newItem])` — a new array reference each
time.

### Bug 2 — Removing an item sometimes removed the wrong row
**Symptom:** console showed React's `Warning: Each child in a list should
have a unique "key" prop`. Removing the second item in the list visually
removed a different item than expected.
**Cause:** `WishlistList` used `key={index}` instead of a stable id, so
React reused DOM nodes for the wrong items after the array shrank.
**Fix:** `key={item.id}`.

### Bug 3 — Clicking "Favorite" threw `onToggleFavorite is not a function`
**Symptom:** clicking the heart button crashed that item's row. Selected the
crashing `WishlistItem` in the Components tab and checked its **props**
panel: `onToggleFavorite: undefined`.
**Cause:** traced one level up — `WishlistList` accepted `onToggleFavorite`
as a prop from `WishlistApp` but never forwarded it to `<WishlistItem>`.
**Fix:** added `onToggleFavorite` to `WishlistList`'s prop list and passed it
down to `WishlistItem`.

### Bug 4 — Item price showed "undefined TND"
**Symptom:** every row read "undefined TND" instead of a number, even though
the props panel on `WishlistItem` clearly showed a numeric value on the
item object.
**Cause:** starter data and the "add item" handler stored the field as
`cost`, but `WishlistItem` destructured/read `item.price` — a naming
mismatch between what was passed and what was read.
**Fix:** standardized on `price` everywhere (data, add handler, and render).

### Bug 5 — Notification always showed the count from *before* the new item
**Symptom:** after adding an item, the toast said "You now have 3 items"
when there were actually 4.
**Cause:** the `setTimeout` closure captured `items` at the moment `addItem`
was called, before the state update had applied — a classic stale-closure
bug.
**Fix:** read the up-to-date value through the functional updater form of
`setItems` instead of the captured variable.

## 4. Verification

After the fixes:
- Re-opened Components tab, added an item — `WishlistApp`'s `items` state
  updated immediately and the new row rendered with a unique key (no more
  console warning).
- Removed items from the middle of the list — correct row removed every
  time.
- Clicked "Favorite" on each row — no crash, `item.favorite` toggled in the
  props panel and the heart icon updated instantly.
- Prices rendered correctly for both starter items and newly added ones.
- Notice text matched the actual item count after adding.

No console warnings or errors remained, and the component tree's state/props
values matched what was rendered on screen at every step.
