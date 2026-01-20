const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const filePath = path.join(__dirname, "../data/inventory.json");

// helper functions
const readData = () => {
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const writeData = (data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// GET all items
router.get("/", (req, res) => {
  const items = readData();
  res.json(items);
});

// ADD item
router.post("/", (req, res) => {
  const { name, quantity, category } = req.body;

  if (!name || quantity == null || quantity < 0)
    return res.status(400).json({ error: "Invalid data" });

  const items = readData();
  const newItem = {
    id: Date.now(),
    name,
    quantity: Number(quantity),
    category: category || "Uncategorized",
  };

  items.push(newItem);
  writeData(items);
  res.status(201).json(newItem);
});

// UPDATE quantity
router.put("/:id", (req, res) => {
  const { quantity } = req.body;
  const id = Number(req.params.id);

  if (quantity == null || quantity < 0)
    return res.status(400).json({ error: "Invalid quantity" });

  const items = readData();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return res.status(404).json({ error: "Item not found" });

  items[index].quantity = Number(quantity);
  writeData(items);
  res.json(items[index]);
});

// DELETE item
router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const items = readData();
  const filtered = items.filter((item) => item.id !== id);

  if (filtered.length === items.length)
    return res.status(404).json({ error: "Item not found" });

  writeData(filtered);
  res.json({ message: "Item deleted" });
});
// CLEAR ALL INVENTORY
router.delete("/", (req, res) => {
  writeData([]); // reset inventory.json
  res.json({ message: "Inventory cleared" });
});


module.exports = router;
