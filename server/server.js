
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const ingredientRoutes = require("./routes/ingredientRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Ingredient API routes
app.use("/api/ingredients", ingredientRoutes);

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully!"))
  .catch((error) => console.error("MongoDB connection error:", error));

// Test route
app.get("/", (req, res) => {
  res.send("Bakery Inventory API is running!");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
