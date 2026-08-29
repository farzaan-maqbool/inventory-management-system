let products = [];

let selectedProductId = null;


/* =========================
   MESSAGE
========================= */

function showMessage(message, error = false) {

    const box = document.getElementById("message");

    box.textContent = message;

    box.className = "message";

    if (error) {
        box.classList.add("error");
    }

    box.style.display = "block";

    setTimeout(() => {
        box.style.display = "none";
    }, 3000);
}


/* =========================
   ADD PRODUCT
========================= */

async function addProduct() {

    const name = document.getElementById("name").value.trim();

    const quantity = document.getElementById("qty").value;

    const price = document.getElementById("price").value;


    if (!name || quantity === "" || price === "") {

        showMessage("Please fill all product fields", true);

        return;
    }


    try {

        const response = await fetch("/add", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                quantity: quantity,
                price: price
            })

        });


        const data = await response.json();


        if (!response.ok) {

            showMessage(data.message, true);

            return;
        }


        showMessage(data.message);


        document.getElementById("name").value = "";

        document.getElementById("qty").value = "";

        document.getElementById("price").value = "";


        loadProducts();

    } catch (error) {

        showMessage("Server error", true);

    }
}


/* =========================
   LOAD PRODUCTS
========================= */

async function loadProducts() {

    try {

        const response = await fetch("/products");

        products = await response.json();

        displayProducts(products);

        updateStatistics();

    } catch (error) {

        showMessage("Failed to load products", true);

    }
}


/* =========================
   DISPLAY PRODUCTS
========================= */

function displayProducts(data) {

    const table = document.getElementById("productTable");

    table.innerHTML = "";


    if (data.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6">
                    No products found
                </td>
            </tr>
        `;

        return;
    }


    data.forEach(product => {

        let status = "";

        if (product.quantity === 0) {

            status = `
                <span class="status out-stock">
                    Out of Stock
                </span>
            `;

        } else if (product.quantity < 10) {

            status = `
                <span class="status low-stock">
                    Low Stock
                </span>
            `;

        } else {

            status = `
                <span class="status in-stock">
                    In Stock
                </span>
            `;
        }


        table.innerHTML += `

            <tr>

                <td>${product.id}</td>

                <td>
                    <strong>${product.name}</strong>
                </td>

                <td>${product.quantity}</td>

                <td>₹${Number(product.price).toFixed(2)}</td>

                <td>${status}</td>

                <td>

                    <button
                        class="sell-button"
                        onclick="openSellModal(${product.id})"
                    >
                        Sell
                    </button>

                    <button
                        class="edit-button"
                        onclick="openEditModal(${product.id})"
                    >
                        Edit
                    </button>

                    <button
                        class="delete-button"
                        onclick="deleteProduct(${product.id})"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `;
    });
}


/* =========================
   SEARCH PRODUCTS
========================= */

function searchProducts() {

    const search = document
        .getElementById("search")
        .value
        .toLowerCase();


    const filtered = products.filter(product =>

        product.name.toLowerCase().includes(search)

    );


    displayProducts(filtered);
}


/* =========================
   OPEN SELL MODAL
========================= */

function openSellModal(productId) {

    const product = products.find(
        p => p.id === productId
    );


    if (!product) {
        return;
    }


    if (product.quantity <= 0) {

        showMessage("This product is out of stock", true);

        return;
    }


    selectedProductId = productId;


    document.getElementById("sellProductName").textContent =
        `${product.name} — Available stock: ${product.quantity}`;


    document.getElementById("sellQuantity").value = "";


    document.getElementById("sellQuantity").max =
        product.quantity;


    document.getElementById("sellModal").style.display =
        "flex";
}


/* =========================
   CLOSE SELL MODAL
========================= */

function closeSellModal() {

    document.getElementById("sellModal").style.display =
        "none";

    selectedProductId = null;
}


/* =========================
   RECORD SALE
========================= */

async function recordSale() {

    const quantity =
        Number(
            document.getElementById("sellQuantity").value
        );


    if (!quantity || quantity <= 0) {

        showMessage(
            "Enter a valid quantity",
            true
        );

        return;
    }


    const product = products.find(
        p => p.id === selectedProductId
    );


    if (!product) {
        return;
    }


    if (quantity > product.quantity) {

        showMessage(
            `Only ${product.quantity} units available`,
            true
        );

        return;
    }


    try {

        const response = await fetch("/sale", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                product_id: selectedProductId,

                quantity: quantity

            })

        });


        const data = await response.json();


        if (!response.ok) {

            showMessage(
                data.message,
                true
            );

            return;
        }


        closeSellModal();


        showMessage(
            data.message
        );


        /* Refresh everything */

        loadProducts();

        loadLowStock();

        loadTopProducts();

    } catch (error) {

        showMessage(
            "Failed to record sale",
            true
        );

    }
}


/* =========================
   EDIT PRODUCT
========================= */

function openEditModal(productId) {

    const product = products.find(
        p => p.id === productId
    );


    if (!product) {
        return;
    }


    document.getElementById("editId").value =
        product.id;

    document.getElementById("editName").value =
        product.name;

    document.getElementById("editQuantity").value =
        product.quantity;

    document.getElementById("editPrice").value =
        product.price;


    document.getElementById("editModal").style.display =
        "flex";
}


/* =========================
   CLOSE EDIT MODAL
========================= */

function closeEditModal() {

    document.getElementById("editModal").style.display =
        "none";
}


/* =========================
   UPDATE PRODUCT
========================= */

async function updateProduct() {

    const id =
        document.getElementById("editId").value;

    const name =
        document.getElementById("editName").value.trim();

    const quantity =
        document.getElementById("editQuantity").value;

    const price =
        document.getElementById("editPrice").value;


    if (!name || quantity === "" || price === "") {

        showMessage(
            "Please fill all fields",
            true
        );

        return;
    }


    try {

        const response = await fetch(
            `/update/${id}`,
            {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: name,

                    quantity: quantity,

                    price: price

                })

            }
        );


        const data = await response.json();


        if (!response.ok) {

            showMessage(
                data.message,
                true
            );

            return;
        }


        closeEditModal();

        showMessage(
            data.message
        );


        loadProducts();

        loadLowStock();

    } catch (error) {

        showMessage(
            "Failed to update product",
            true
        );

    }
}


/* =========================
   DELETE PRODUCT
========================= */

async function deleteProduct(id) {

    const product = products.find(
        p => p.id === id
    );


    if (!product) {
        return;
    }


    const confirmed = confirm(
        `Delete ${product.name}?`
    );


    if (!confirmed) {
        return;
    }


    try {

        const response = await fetch(
            `/delete/${id}`,
            {
                method: "DELETE"
            }
        );


        const data = await response.json();


        if (!response.ok) {

            showMessage(
                data.message,
                true
            );

            return;
        }


        showMessage(
            data.message
        );


        loadProducts();

        loadLowStock();

        loadTopProducts();

    } catch (error) {

        showMessage(
            "Failed to delete product",
            true
        );

    }
}


/* =========================
   LOW STOCK
========================= */

async function loadLowStock() {

    try {

        const response =
            await fetch("/low-stock");


        const data =
            await response.json();


        const table =
            document.getElementById(
                "lowStockTable"
            );


        table.innerHTML = "";


        document.getElementById(
            "lowStockCount"
        ).textContent = data.length;


        if (data.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="4">
                        No low stock products
                    </td>
                </tr>
            `;

            return;
        }


        data.forEach(product => {

            table.innerHTML += `

                <tr>

                    <td>${product.id}</td>

                    <td>
                        <strong>${product.name}</strong>
                    </td>

                    <td>
                        <span class="status low-stock">
                            ${product.quantity}
                        </span>
                    </td>

                    <td>
                        ₹${Number(product.price).toFixed(2)}
                    </td>

                </tr>

            `;

        });

    } catch (error) {

        showMessage(
            "Failed to load low stock products",
            true
        );

    }
}


/* =========================
   CUSTOMERS
========================= */

async function loadCustomers() {

    try {

        const response =
            await fetch("/customers");


        const data =
            await response.json();


        const table =
            document.getElementById(
                "customerTable"
            );


        table.innerHTML = "";


        document.getElementById(
            "customerCount"
        ).textContent = data.length;


        if (data.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="3">
                        No customers found
                    </td>
                </tr>
            `;

            return;
        }


        data.forEach(customer => {

            table.innerHTML += `

                <tr>

                    <td>${customer.id}</td>

                    <td>
                        <strong>
                            ${customer.name}
                        </strong>
                    </td>

                    <td>${customer.email}</td>

                </tr>

            `;

        });

    } catch (error) {

        showMessage(
            "Failed to load customers",
            true
        );

    }
}


/* =========================
   TOP PRODUCTS
========================= */

async function loadTopProducts() {

    try {

        const response =
            await fetch("/top-products");


        const data =
            await response.json();


        const table =
            document.getElementById(
                "topProductsTable"
            );


        table.innerHTML = "";


        if (data.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="2">
                        No sales recorded yet
                    </td>
                </tr>
            `;

            return;
        }


        data.forEach(product => {

            table.innerHTML += `

                <tr>

                    <td>
                        <strong>
                            ${product.name}
                        </strong>
                    </td>

                    <td>
                        ${product.total}
                    </td>

                </tr>

            `;

        });

    } catch (error) {

        showMessage(
            "Failed to load top products",
            true
        );

    }
}


/* =========================
   STATISTICS
========================= */

function updateStatistics() {

    const totalProducts =
        products.length;


    const totalStock =
        products.reduce(
            (sum, product) =>
                sum + Number(product.quantity),
            0
        );


    const lowStock =
        products.filter(
            product =>
                Number(product.quantity) < 10
        ).length;


    document.getElementById(
        "totalProducts"
    ).textContent = totalProducts;


    document.getElementById(
        "totalStock"
    ).textContent = totalStock;


    document.getElementById(
        "lowStockCount"
    ).textContent = lowStock;
}


/* =========================
   LOAD EVERYTHING
========================= */

async function loadDashboard() {

    await loadProducts();

    await loadLowStock();

    await loadCustomers();

    await loadTopProducts();
}


/* =========================
   START
========================= */

loadDashboard();