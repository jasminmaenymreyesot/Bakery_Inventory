
const express = require("express");
const router = express.Router();
const Ingredient = require("../models/ingredient");

// GET all ingredients
router.get("/", async (req, res) => {
  try {
    const ingredients = await Ingredient.find().sort({ createdAt: -1 });
    res.json(ingredients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD ingredient
router.post("/", async (req, res) => {
  try {
    const ingredient = new Ingredient(req.body);
    const savedIngredient = await ingredient.save();
    res.status(201).json(savedIngredient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE ingredient
router.put("/:id", async (req, res) => {
  try {
    const updatedIngredient = await Ingredient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedIngredient) {
      return res.status(404).json({ message: "Ingredient not found" });
    }

    res.json(updatedIngredient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE ingredient
router.delete("/:id", async (req, res) => {
  try {
    const deletedIngredient = await Ingredient.findByIdAndDelete(
      req.params.id
    );

    if (!deletedIngredient) {
      return res.status(404).json({ message: "Ingredient not found" });
    }

    res.json({ message: "Ingredient deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
