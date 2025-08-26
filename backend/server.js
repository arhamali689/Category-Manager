const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

mongoose
  .connect("mongodb://127.0.0.1:27017/codepactt", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ Mongo error:", err));

/* ------------------ SCHEMAS ------------------ */
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
});

const subCategorySchema = new mongoose.Schema({
  name: String,
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
});

const categorySchema = new mongoose.Schema({
  name: String,
  subCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: "SubCategory" }],
});

const Product = mongoose.model("Product", productSchema);
const SubCategory = mongoose.model("SubCategory", subCategorySchema);
const Category = mongoose.model("Category", categorySchema);

/* ------------------ CATEGORY APIs ------------------ */
app.get("/categories", async (req, res) => {
  const categories = await Category.find()
    .populate({
      path: "subCategories",
      populate: { path: "products" },
    });
  res.json(categories);
});

app.post("/categories", async (req, res) => {
  const category = new Category({ name: req.body.name });
  await category.save();
  res.json(category);
});

app.put("/categories/:id", async (req, res) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { name: req.body.name },
    { new: true }
  );
  res.json(category);
});

app.delete("/categories/:id", async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: "Category deleted" });
});

/* ------------------ SUBCATEGORY APIs ------------------ */
app.post("/subcategories", async (req, res) => {
  const subCategory = new SubCategory({ name: req.body.name });
  await subCategory.save();
  await Category.findByIdAndUpdate(req.body.categoryId, {
    $push: { subCategories: subCategory._id },
  });
  res.json(subCategory);
});

app.put("/subcategories/:id", async (req, res) => {
  const subCategory = await SubCategory.findByIdAndUpdate(
    req.params.id,
    { name: req.body.name },
    { new: true }
  );
  res.json(subCategory);
});

app.delete("/subcategories/:id", async (req, res) => {
  await SubCategory.findByIdAndDelete(req.params.id);
  res.json({ message: "SubCategory deleted" });
});

/* ------------------ PRODUCT APIs ------------------ */
app.post("/products", async (req, res) => {
  const product = new Product({
    name: req.body.name,
    price: req.body.price,
  });
  await product.save();
  await SubCategory.findByIdAndUpdate(req.body.subCategoryId, {
    $push: { products: product._id },
  });
  res.json(product);
});

app.put("/products/:id", async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { name: req.body.name, price: req.body.price },
    { new: true }
  );
  res.json(product);
});

app.delete("/products/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: "Product deleted" });
});

/* ------------------ START SERVER ------------------ */
app.listen(5000, () => console.log("🚀🔥❤️‍🔥 Server running on port 5000"));
