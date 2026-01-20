import { useEffect, useState } from "react";

const API = "http://localhost:5000/api/inventory";

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");

  // Fetch items from backend
  const fetchItems = async () => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      let filtered = data;

      // Search filter
      if (search) {
        filtered = filtered.filter(item =>
          item.name.toLowerCase().includes(search.toLowerCase())
        );
      }

      // Sort
      filtered.sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        else return a.quantity - b.quantity;
      });

      setItems(filtered);
    } catch (error) {
      console.error("Error fetching items:", error);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [search, sortBy]);

  // Add item
  const addItem = async () => {
    if (!name || quantity <= 0) return;

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          quantity: Number(quantity),
          category: category || "Uncategorized"
        })
      });

      if (!res.ok) {
        alert("Failed to add item");
        return;
      }

      setName("");
      setQuantity("");
      setCategory("");
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  // Update quantity
  const updateQty = async (id, qty) => {
    if (qty < 0) return;

    try {
      await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: qty })
      });
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete item
  const deleteItem = async (id) => {
    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  // Clear inventory
  const clearInventory = async () => {
    if (!window.confirm("Are you sure?")) return;

    try {
      await fetch(API, { method: "DELETE" });
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  const totalItems = items.length;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="container">
      <h1>📦 Inventory Management System</h1>

      {/* Stats */}
      <div className="stats">
        <span>Total Items: {totalItems}</span>
        <span>Total Quantity: {totalQuantity}</span>
      </div>

      {/* Search & Sort */}
      <div className="search-sort">
        <input
          placeholder="Search item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="name">Sort by Name</option>
          <option value="quantity">Sort by Quantity</option>
        </select>
      </div>

      {/* Form */}
      <div className="form">
        <input
          placeholder="Item Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="number"
          placeholder="Quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
        <input
          placeholder="Category (optional)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <button onClick={addItem}>Add Item</button>
        <button className="clear" onClick={clearInventory}>Clear All</button>
      </div>

      {/* Inventory List */}
      {items.length === 0 ? (
        <p className="empty">No items in inventory</p>
      ) : (
        <ul className="list">
          {items.map(item => (
            <li key={item.id} className={`card ${item.quantity <= 5 ? "low-stock" : ""}`}>
              <div>
                <strong>{item.name}</strong> ({item.category})
              </div>

              <div className="actions">
                <button onClick={() => updateQty(item.id, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                <button className="delete" onClick={() => deleteItem(item.id)}>✖</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Inventory;
