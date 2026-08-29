require("dotenv").config();

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   MYSQL CONNECTION
========================= */

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.log("Database connection error:", err);
    } else {
        console.log("MySQL Connected ✅");
    }
});

/* =========================
   SERVE FRONTEND
========================= */

app.use(express.static(path.join(__dirname)));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

/* =========================
   ADD PRODUCT
========================= */

app.post("/add", (req, res) => {
    const { name, quantity, price } = req.body;

    if (!name || quantity === "" || price === "") {
        return res.status(400).json({
            message: "Please fill all product fields"
        });
    }

    if (Number(quantity) < 0 || Number(price) < 0) {
        return res.status(400).json({
            message: "Quantity and price cannot be negative"
        });
    }

    db.query(
        "INSERT INTO products (name, quantity, price) VALUES (?, ?, ?)",
        [name, quantity, price],
        (err) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to add product"
                });
            }

            res.json({
                message: "Product added successfully"
            });
        }
    );
});

/* =========================
   GET ALL PRODUCTS
========================= */

app.get("/products", (req, res) => {
    db.query(
        "SELECT * FROM products ORDER BY id DESC",
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to load products"
                });
            }

            res.json(result);
        }
    );
});

/* =========================
   UPDATE PRODUCT
========================= */

app.put("/update/:id", (req, res) => {
    const { name, quantity, price } = req.body;

    if (!name || quantity === "" || price === "") {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    db.query(
        "UPDATE products SET name=?, quantity=?, price=? WHERE id=?",
        [name, quantity, price, req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to update product"
                });
            }

            res.json({
                message: "Product updated successfully"
            });
        }
    );
});

/* =========================
   DELETE PRODUCT
========================= */

app.delete("/delete/:id", (req, res) => {
    db.query(
        "DELETE FROM products WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to delete product"
                });
            }

            res.json({
                message: "Product deleted successfully"
            });
        }
    );
});

/* =========================
   LOW STOCK
========================= */

app.get("/low-stock", (req, res) => {
    db.query(
        "SELECT * FROM products WHERE quantity < 10 ORDER BY quantity ASC",
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to load low stock products"
                });
            }

            res.json(result);
        }
    );
});

/* =========================
   ADD CUSTOMER
========================= */

app.post("/add-customer", (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            message: "Please enter customer name and email"
        });
    }

    db.query(
        "INSERT INTO customers (name, email) VALUES (?, ?)",
        [name, email],
        (err) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to add customer"
                });
            }

            res.json({
                message: "Customer added successfully"
            });
        }
    );
});

/* =========================
   GET CUSTOMERS
========================= */

app.get("/customers", (req, res) => {
    db.query(
        "SELECT * FROM customers ORDER BY id DESC",
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to load customers"
                });
            }

            res.json(result);
        }
    );
});

/* =========================
   RECORD SALE
========================= */

app.post("/sale", (req, res) => {
    const { product_id, quantity } = req.body;

    const saleQuantity = Number(quantity);

    if (!product_id || !saleQuantity || saleQuantity <= 0) {
        return res.status(400).json({
            message: "Enter a valid sale quantity"
        });
    }

    /* First check current stock */
    db.query(
        "SELECT * FROM products WHERE id = ?",
        [product_id],
        (err, products) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (products.length === 0) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            const product = products[0];

            /* Prevent selling more than available stock */
            if (saleQuantity > product.quantity) {
                return res.status(400).json({
                    message: `Only ${product.quantity} units available`
                });
            }

            /* Add sale */
            db.query(
                "INSERT INTO sales (product_id, quantity, date) VALUES (?, ?, CURDATE())",
                [product_id, saleQuantity],
                (err) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Failed to record sale"
                        });
                    }

                    /* Reduce product stock */
                    db.query(
                        "UPDATE products SET quantity = quantity - ? WHERE id = ?",
                        [saleQuantity, product_id],
                        (err) => {

                            if (err) {
                                return res.status(500).json({
                                    message: "Sale recorded but stock update failed"
                                });
                            }

                            res.json({
                                message: "Sale recorded successfully"
                            });
                        }
                    );
                }
            );
        }
    );
});

/* =========================
   TOP SELLING PRODUCTS
========================= */

app.get("/top-products", (req, res) => {

    const sql = `
        SELECT
            products.id,
            products.name,
            SUM(sales.quantity) AS total
        FROM sales
        JOIN products
            ON sales.product_id = products.id
        GROUP BY products.id, products.name
        ORDER BY total DESC
    `;

    db.query(sql, (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Failed to load top products"
            });
        }

        res.json(result);
    });
});

/* =========================
   START SERVER
========================= */

app.listen(5000, () => {
    console.log("Server running on port 5000 🚀");
});