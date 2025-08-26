import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProductCategory, setSelectedProductCategory] = useState("");
  const [selectedSubCategory, setSelectedSubCategory] = useState("");
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const res = await axios.get("http://localhost:5000/categories");
    setCategories(res.data);
  };

  /* ------------ Category CRUD ------------ */
  const addCategory = async () => {
    if (!categoryName) return;
    await axios.post("http://localhost:5000/categories", { name: categoryName });
    setCategoryName("");
    fetchCategories();
  };

  const editCategory = async (id, name) => {
    const newName = prompt("Enter new category name:", name);
    if (!newName) return;
    await axios.put(`http://localhost:5000/categories/${id}`, { name: newName });
    fetchCategories();
  };

  const deleteCategory = async (id) => {
    await axios.delete(`http://localhost:5000/categories/${id}`);
    fetchCategories();
  };

  /* ------------ SubCategory CRUD ------------ */
  const addSubCategory = async () => {
    if (!selectedCategory || !subCategoryName) return;
    await axios.post("http://localhost:5000/subcategories", {
      name: subCategoryName,
      categoryId: selectedCategory,
    });
    setSubCategoryName("");
    fetchCategories();
  };

  const editSubCategory = async (id, name) => {
    const newName = prompt("Enter new subcategory name:", name);
    if (!newName) return;
    await axios.put(`http://localhost:5000/subcategories/${id}`, { name: newName });
    fetchCategories();
  };

  const deleteSubCategory = async (id) => {
    await axios.delete(`http://localhost:5000/subcategories/${id}`);
    fetchCategories();
  };

  /* ------------ Product CRUD ------------ */
  const addProduct = async () => {
    if (!selectedSubCategory || !productName || !productPrice) return;
    await axios.post("http://localhost:5000/products", {
      name: productName,
      price: productPrice,
      subCategoryId: selectedSubCategory,
    });
    setProductName("");
    setProductPrice("");
    fetchCategories();
  };

  const editProduct = async (id, name, price) => {
    const newName = prompt("Enter new product name:", name);
    const newPrice = prompt("Enter new price:", price);
    if (!newName || !newPrice) return;
    await axios.put(`http://localhost:5000/products/${id}`, {
      name: newName,
      price: newPrice,
    });
    fetchCategories();
  };

  const deleteProduct = async (id) => {
    await axios.delete(`http://localhost:5000/products/${id}`);
    fetchCategories();
  };

  return (
    <div className="container">
      <h1>Category Manager</h1>

      {/* Category Section */}
      <div className="form-box">
        <h2>Add Category</h2>
        <input
          type="text"
          placeholder="Category Name"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
        />
        <button onClick={addCategory}>Add</button>
      </div>

      {/* SubCategory Section */}
      <div className="form-box">
        <h2>Add SubCategory</h2>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">-- Select Category --</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="SubCategory Name"
          value={subCategoryName}
          onChange={(e) => setSubCategoryName(e.target.value)}
        />
        <button onClick={addSubCategory}>Add</button>
      </div>

      {/* Product Section */}
      <div className="form-box">
        <h2>Add Product</h2>
        <input
          type="text"
          placeholder="Product Name"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
        />
        <input
          type="number"
          placeholder="Price"
          value={productPrice}
          onChange={(e) => setProductPrice(e.target.value)}
        />

        {/* Select Category for Product */}
        <select
          value={selectedProductCategory}
          onChange={(e) => setSelectedProductCategory(e.target.value)}
        >
          <option value="">-- Select Category --</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* SubCategory Dropdown (filtered) */}
        <select
          value={selectedSubCategory}
          onChange={(e) => setSelectedSubCategory(e.target.value)}
        >
          <option value="">-- Select SubCategory --</option>
          {categories
            .filter(
              (cat) =>
                !selectedProductCategory || cat._id === selectedProductCategory
            )
            .flatMap((cat) =>
              cat.subCategories.map((sub) => (
                <option key={sub._id} value={sub._id}>
                  {sub.name}
                </option>
              ))
            )}
        </select>

        <button onClick={addProduct}>Add Product</button>
      </div>

      {/* Display Section */}
      <h2>All Categories</h2>
      <div className="cards">
        {categories
          .filter((cat) => {
            // Agar category select ki gayi hai toh sirf wahi dikhao
            if (selectedProductCategory && cat._id !== selectedProductCategory) {
              return false;
            }
            return true;
          })
          .map((cat) => (
            <div key={cat._id} className="card">
              <h3>
                {cat.name}{" "}
                <button onClick={() => editCategory(cat._id, cat.name)}>✏️</button>
                <button onClick={() => deleteCategory(cat._id)}>🗑️</button>
              </h3>
              <ul>
                {cat.subCategories
                  .filter((sub) => {
                    // Agar subcategory select ki gayi hai toh sirf wahi dikhao
                    if (selectedSubCategory && sub._id !== selectedSubCategory) {
                      return false;
                    }
                    return true;
                  })
                  .map((sub) => (
                    <li key={sub._id}>
                      <b>{sub.name}</b>{" "}
                      <button onClick={() => editSubCategory(sub._id, sub.name)}>✏️</button>
                      <button onClick={() => deleteSubCategory(sub._id)}>🗑️</button>
                      <ul>
                        {sub.products.map((p) => (
                          <li key={p._id}>
                            {p.name} - 💲{p.price}{" "}
                            <button onClick={() => editProduct(p._id, p.name, p.price)}>✏️</button>
                            <button onClick={() => deleteProduct(p._id)}>🗑️</button>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
      </div>
    </div>
  );
}

export default App;
