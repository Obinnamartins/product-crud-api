const express = require("express");

const app = express();

const PORT = 3000;

app.use(express.json());

let products = [];

const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(date);
  return (
    Number.isFinite(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
};

// CREATE A  PRODUCT (POST)
app.post("/products", (req, res) => {
  const {
    id,
    name,
    price,
    quantity,
    category,
    brand,
    description,
    manufacturingDate,
    expiryDate,
    supplier,
  } = req.body ?? {};

  //validate product ID
  if (
    !Number.isInteger(id) ||
    id < 1 ||
    products.some((product) => product.id === id)
  ) {
    return res.status(400).json({ message: "Invalid or duplicate product ID" });
  }

  //Validate product information//
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > 1000 ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof brand !== "string" ||
    !brand.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    typeof supplier !== "string" ||
    !supplier.trim()
  ) {
    return res.status(400).json({ message: "Invalid product information" });
  }

  //Validate date//
  if (
    !isValidDate(manufacturingDate) ||
    !isValidDate(expiryDate) ||
    new Date(manufacturingDate) >= new Date(expiryDate)
  ) {
    return res
      .status(400)
      .json({ message: "Invalid manufacturing or expiry date" });
  }

  const newProduct = {
    id,
    name: name.trim(),
    price,
    quantity,
    category: category.trim(),
    brand: brand.trim(),
    description: description.trim(),
    manufacturingDate,
    expiryDate,
    supplier: supplier.trim(),
  };

  products.push(newProduct);

  res
    .status(201)
    .json({ message: "Product created successfully", product: newProduct });
});

// GET ALL PRODUCTS (GET)
app.get("/products", (req, res) => {
  res.status(200).json({ count: products.length, data: products });
});

// GET ONE PRODUCT BY ID (GET)
app.get("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  const product = products.find((item) => item.id === id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json({ product });
});

//UPDATE A PRODUCT (PUT)
app.put("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  const product = products.find((item) => item.id === id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const {
    name,
    price,
    quantity,
    category,
    brand,
    description,
    manufacturingDate,
    expiryDate,
    supplier,
  } = req.body ?? {};

  // Validate product information
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > 1000 ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof brand !== "string" ||
    !brand.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    typeof supplier !== "string" ||
    !supplier.trim()
  ) {
    return res.status(400).json({ message: "Invalid product information" });
  }

  // Validate date
  if (
    !isValidDate(manufacturingDate) ||
    !isValidDate(expiryDate) ||
    new Date(manufacturingDate) >= new Date(expiryDate)
  ) {
    return res
      .status(400)
      .json({ message: "Invalid manufacturing or expiry date" });
  }

  Object.assign(product, {
    name: name.trim(),
    price,
    quantity,
    category: category.trim(),
    brand: brand.trim(),
    description: description.trim(),
    manufacturingDate,
    expiryDate,
    supplier: supplier.trim(),
  });

  res.status(200).json({
    message: "Product updated successfully",
    data: product,
  });
});

// DELETE A PRODUCT (DELETE)
app.delete("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  const productIndex = products.findIndex((item) => item.id === id);

  if (productIndex === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  products.splice(productIndex, 1);

  res.status(200).json({ message: "Product deleted successfully" });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ADD ERROR-HANDLING MIDDLEWARE//
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({ message: "Internal Server Error" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port:${PORT}`);
});
