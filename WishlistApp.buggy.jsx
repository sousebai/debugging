import { useState } from "react";

// ---------------------------------------------------------------
// SAMPLE APP: "Wrapped" Outfit Wishlist
// This is the BUGGY starting version used for the debugging exercise.
// Do not ship this file — see WishlistApp.jsx for the fixed version.
// ---------------------------------------------------------------

const STARTER_ITEMS = [
  { id: 1, name: "Beige Trench Coat", cost: 189, seller: "Amira Boutique", favorite: false },
  { id: 2, name: "Silk Wrap Dress", cost: 145, seller: "La Marsa Studio", favorite: true },
  { id: 3, name: "Leather Ankle Boots", cost: 220, seller: "Sousse Cuir", favorite: false },
];

function WishlistItem({ item, onRemove, onToggleFavorite }) {
  return (
    <div className="flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm border border-stone-100">
      <div>
        <p className="font-medium text-stone-800">{item.name}</p>
        <p className="text-sm text-stone-500">{item.seller} — {item.price} TND</p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onToggleFavorite(item.id)}
          className={`text-sm px-3 py-1 rounded-full ${item.favorite ? "bg-rose-100 text-rose-600" : "bg-stone-100 text-stone-500"}`}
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

function WishlistList({ items, onRemove }) {
  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        // BUG #2: using array index as key instead of item.id
        <WishlistItem key={index} item={item} onRemove={onRemove} />
        // BUG #3: onToggleFavorite is never passed down here
      ))}
    </div>
  );
}

export default function WishlistApp() {
  const [items, setItems] = useState(STARTER_ITEMS);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");

  function addItem() {
    if (!name.trim()) return;
    const newItem = { id: Date.now(), name, cost: 99, seller: "New Seller", favorite: false };

    // BUG #1: mutating state directly instead of creating a new array
    items.push(newItem);
    setItems(items);

    setName("");

    // BUG #4: stale closure — reads `items.length` captured at call time,
    // not the updated length, so the count is always one behind.
    setTimeout(() => {
      setNotice(`You now have ${items.length} items in your wishlist`);
    }, 800);
  }

  function removeItem(id) {
    setItems(items.filter((i) => i.id !== id));
  }

  function toggleFavorite(id) {
    setItems(items.map((i) => (i.id === id ? { ...i, favorite: !i.favorite } : i)));
  }

  return (
    <div className="min-h-screen bg-stone-50 p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-xl font-semibold text-stone-800 mb-4">My Wrapped Wishlist</h1>
        <div className="flex gap-2 mb-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Add an item..."
            className="flex-1 px-3 py-2 rounded-lg border border-stone-200 text-sm"
          />
          <button onClick={addItem} className="px-4 py-2 rounded-lg bg-stone-800 text-white text-sm">
            Add
          </button>
        </div>
        {notice && <p className="text-xs text-stone-400 mb-3">{notice}</p>}
        <WishlistList items={items} onRemove={removeItem} />
      </div>
    </div>
  );
}
