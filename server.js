const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

/* 🔹 MySQL Connection */
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "7006759740@1", // 🔴 replace with your MySQL password
    database: "inventory"
});

db.connect((err) => {
    if (err) {
        console.log("Database connection error:", err);
    } else {
        console.log("MySQL Connected ✅");
    }
});

/* 🔹 Test Route */
app.get("/", (req, res) => {
    res.send("Server is working 🚀");
});

/* 🔥 ADD PRODUCT API */
app.post("/add", (req, res) => {
    const { name, quantity, price } = req.body;

    db.query(
        "INSERT INTO products (name, quantity, price) VALUES (?, ?, ?)",
        [name, quantity, price],
        (err) => {
            if (err) return res.send(err);
            res.send("Product Added ✅");
        }
    );
});

/* 🔥 GET ALL PRODUCTS */
app.get("/products", (req, res) => {
    db.query("SELECT * FROM products", (err, result) => {
        if (err) return res.send(err);
        res.json(result);
    });
});

/* 🔥 UPDATE PRODUCT */
app.put("/update/:id", (req, res) => {
    const { name, quantity, price } = req.body;

    db.query(
        "UPDATE products SET name=?, quantity=?, price=? WHERE id=?",
        [name, quantity, price, req.params.id],
        (err) => {
            if (err) return res.send(err);
            res.send("Product Updated ✅");
        }
    );
});

/* 🔥 DELETE PRODUCT */
app.delete("/delete/:id", (req, res) => {
    db.query(
        "DELETE FROM products WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) return res.send(err);
            res.send("Product Deleted ✅");
        }
    );
});

/* 🔥 LOW STOCK (IMPORTANT FOR INTERVIEW) */
app.get("/low-stock", (req, res) => {
    db.query(
        "SELECT * FROM products WHERE quantity < 10",
        (err, result) => {
            if (err) return res.send(err);
            res.json(result);
        }
    );
});
app.post("/add-customer", (req, res) => {
    const { name, email } = req.body;

    db.query(
        "INSERT INTO customers (name, email) VALUES (?, ?)",
        [name, email],
        (err) => {
            if (err) return res.send(err);
            res.send("Customer Added ✅");
        }
    );
});

app.post("/sale", (req, res) => {
    const { product_id, quantity } = req.body;

    db.query(
        "INSERT INTO sales (product_id, quantity, date) VALUES (?, ?, CURDATE())",
        [product_id, quantity],
        (err) => {
            if (err) return res.send(err);

            db.query(
                "UPDATE products SET quantity = quantity - ? WHERE id = ?",
                [quantity, product_id]
            );

            res.send("Sale recorded ✅");
        }
    );
});

app.get("/customers", (req, res) => {
    db.query("SELECT * FROM customers", (err, result) => {
        if (err) return res.send(err);
        res.json(result);
    });
});

app.get("/top-products", (req, res) => {
    db.query(
        `SELECT product_id, SUM(quantity) as total 
         FROM sales 
         GROUP BY product_id 
         ORDER BY total DESC`,
        (err, result) => {
            if (err) return res.send(err);
            res.json(result);
        }
    );
});
/* 🔹 Start Server */
app.listen(5000, () => {
    console.log("Server running on port 5000 🚀");
});