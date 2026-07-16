import { useState } from "react";

// ---------------------------------------------------------------
// "Wrapped" Outfit Wishlist — FIXED version
// All 4 bugs found via React DevTools inspection are resolved here.
// See DEBUGGING_NOTES.md for the full before/after walkthrough.
// ---------------------------------------------------------------

const STARTER_ITEMS = [
  { id: 1, name: "Beige Trench Coat", price: 189, seller: "Amira Boutique", favorite: false },
  { id: 2, name: "Silk Wrap Dress", price: 145, seller: "La Marsa Studio", favorite: true },
  { id: 3, name: "Leather Ankle Boots", price: 220, seller: "Sousse Cuir", favorite: false },
];

function WishlistItem({ item, onRemove, onToggleFavorite }) {
  return (
    <div className="flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm border border-stone-100">
      <div>
        <p className="font-medium text-stone-800">{item.name}</p>
        <p className="text-sm text-stone-500">
          {item.seller} — {item.price} TND
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onToggleFavorite(item.id)}
          className={`text-sm px-3 py-1 rounded-full transition-colors ${
            item.favorite ? "bg-rose-100 text-rose-600" : "bg-stone-100 text-stone-500"
          }`}
        >
          {item.favorite ? "♥ Favorited" : "♡ Favorite"}
        </button>
        <button
          onClick={() => onRemove(item.id)}
          className="text-sm px-3 py-1 rounded-full bg-stone-100 text-stone-500"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

function WishlistList({ items, onRemove, onToggleFavorite }) {
  return (
    <div className="space-y-2">
      {items.length === 0 && (
        <p className="text-sm text-stone-400 text-center py-6">Your wishlist is empty.</p>
      )}
      {items.map((item) => (
        <WishlistItem
          key={item.id}
          item={item}
          onRemove={onRemove}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}

function Summary({ items }) {
  const total = items.reduce((sum, i) => sum + i.price, 0);
  const favoriteCount = items.filter((i) => i.favorite).length;
  return (
    <div className="flex justify-between text-xs text-stone-500 mb-3 px-1">
      <span>{items.length} items</span>
      <span>{favoriteCount} favorited</span>
      <span>{total} TND total</span>
    </div>
  );
}

export default function WishlistApp() {
  const [items, setItems] = useState(STARTER_ITEMS);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");

  function addItem() {
    if (!name.trim()) return;
    const newItem = {
      id: Date.now(),
      name,
      price: 99,
      seller: "New Seller",
      favorite: false,
    };

    // FIX #1: create a new array instead of mutating state in place
    setItems((prev) => [...prev, newItem]);
    setName("");

    // FIX #4: use the functional state updater so the count read
    // inside the timeout is always the latest value, not a stale
    // value captured when addItem() was called
    setTimeout(() => {
      setItems((prev) => {
        setNotice(`You now have ${prev.length} items in your wishlist`);
        return prev;
      });
    }, 800);
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function toggleFavorite(id) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, favorite: !i.favorite } : i))
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-xl font-semibold text-stone-800 mb-4">My Wrapped Wishlist</h1>
        <div className="flex gap-2 mb-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addItem()}
            placeholder="Add an item..."
            className="flex-1 px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-stone-300"
          />
          <button
            onClick={addItem}
            className="px-4 py-2 rounded-lg bg-stone-800 text-white text-sm hover:bg-stone-700"
          >
            Add
          </button>
        </div>
        <Summary items={items} />
        {notice && <p className="text-xs text-stone-400 mb-3">{notice}</p>}
        {/* FIX #3: onToggleFavorite is now passed all the way down */}
        <WishlistList items={items} onRemove={removeItem} onToggleFavorite={toggleFavorite} />
      </div>
    </div>
  );
}
