
import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/ingredients";

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Could not load ${key}:`, error);
    return fallback;
  }
}

function getQuantity(value) {
  return parseFloat(value) || 0;
}

function getUnit(value) {
  return String(value).replace(/^[\d.]+\s*/, "");
}

function formatQuantity(number, unit) {
  return `${Number(number.toFixed(3))} ${unit}`.trim();
}

function isLowStock(item) {
  return getQuantity(item[3]) <= getQuantity(item[4]);
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toISOString().slice(0, 10);
}

function toDatabaseProduct(product) {
  return {
    name: product[0],
    code: product[1],
    category: product[2],
    quantity: product[3],
    minimumStock: product[4],
    expiryDate: product[5],
  };
}

function fromDatabaseProduct(item) {
  return [
    item.name,
    item.code,
    item.category,
    item.quantity,
    item.minimumStock,
    formatDate(item.expiryDate),
    item._id,
  ];
}

function Sidebar({ page, setPage }) {
  return (
    <aside className="sidebar">
      <div className="menu-title">MAIN MENU</div>

      <nav>
        {["Dashboard", "Stock Management", "History"].map((name) => (
          <button
            key={name}
            className={page === name ? "active" : ""}
            onClick={() => setPage(name)}
          >
            <span>
              {name === "Dashboard"
                ? "▦"
                : name === "Stock Management"
                ? "⇄"
                : "▤"}
            </span>{" "}
            {name}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button onClick={() => setPage("Settings")}>⚙ Settings</button>
        <button onClick={() => alert("Logout feature will be added later.")}>
          ⇥ Logout
        </button>
      </div>
    </aside>
  );
}

function Summary({ title, value, note }) {
  return (
    <div className="summary-card">
      <span>{title}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </div>
  );
}

function InventoryTable({
  ingredients,
  onDelete,
  onEdit,
  onView,
  onStockIn,
  onStockOut,
  compact = false,
}) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>ITEM / SUPPLIES</th>
            <th>CATEGORY</th>
            <th>ON HAND</th>
            <th>REORDER AT</th>
            <th>NEXT EXPIRY</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {ingredients.map((item) => (
            <tr key={item[6] || item[1]}>
              <td>
                <b>{item[0]}</b>
                {!compact && <small>{item[1]}</small>}
              </td>
              <td>{item[2]}</td>
              <td>{item[3]}</td>
              <td>{item[4]}</td>
              <td>{item[5]}</td>
              <td>
                <span className={`status ${isLowStock(item) ? "" : "stock-good"}`}>
                  {isLowStock(item) ? "Low Stock" : "In Stock"}
                </span>
              </td>
              <td className="actions">
                <button onClick={() => onView(item)}>View</button>
                <button onClick={() => onEdit(item)}>Edit</button>
                <button onClick={() => onStockIn(item)}>Stock In</button>
                <button onClick={() => onStockOut(item)}>Stock Out</button>
                <button onClick={() => onDelete(item[1])}>Delete</button>
              </td>
            </tr>
          ))}

          {ingredients.length === 0 && (
            <tr>
              <td colSpan="7">No products found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Dashboard({
  ingredients,
  onDelete,
  onEdit,
  onView,
  onViewAll,
  onStockIn,
  onStockOut,
}) {
  const sales = [2500, 1700, 1200];
  const purchases = [3900, 3200, 2200];

  const products = [
    ["Pandesal", 80, "#477cf0"],
    ["Butter Croissant", 70, "#a984ec"],
    ["Chocolate Muffin", 65, "#f2b568"],
    ["Banana loaf", 50, "#f9d74c"],
  ];

  const lowStock = ingredients.filter(isLowStock).length;

  return (
    <>
      <h1 className="page-title">DASHBOARD</h1>

      <section className="summary-grid">
        <Summary title="♧ Inventory items" value={ingredients.length} note="Across Categories" />
        <Summary title="🟥 Low stock" value={lowStock} note="At or below reorder point" />
        <Summary title="↓ Expiring soon" value="2" note="Within the next 7-days" />
        <Summary title="▥ Total Sales" value="₱24,150" note="On-hand stock at unit cost" />
      </section>

      <section className="charts-grid">
        <div className="panel sales-panel">
          <div className="panel-heading">
            <div>
              <h2>Sales vs. Purchase Statistics</h2>
              <small>Daily Sales, and purchases per month</small>
            </div>
            <span className="legend">🟠 Sales　 🟡 Purchase</span>
          </div>

          <div className="chart">
            <div className="y-labels">
              <span>4,000</span>
              <span>3,000</span>
              <span>2,000</span>
              <span>1,000</span>
              <span>0</span>
            </div>

            <div className="bar-area">
              {[0, 1, 2].map((month, i) => (
                <div className="month-bars" key={month}>
                  <div className="bar-pair">
                    <div className="bar purchase" style={{ height: `${purchases[i] / 40}%` }} />
                    <div className="bar sale" style={{ height: `${sales[i] / 40}%` }} />
                  </div>
                  <span>{["Jan", "Feb", "Mar"][i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel products-panel">
          <h2>High Sale Products</h2>
          <small>Finished product by units sold this week.</small>

          <div className="product-bars">
            {products.map(([name, value, color]) => (
              <div className="product-bar-row" key={name}>
                <span>{name}</span>
                <div className="product-track">
                  <div style={{ width: `${value}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-table">
        <div className="table-title">
          <h2>Ingredients &amp; Supplies</h2>
          <button onClick={onViewAll}>View all product →</button>
        </div>

        <InventoryTable
          ingredients={ingredients}
          onDelete={onDelete}
          onEdit={onEdit}
          onView={onView}
          onStockIn={onStockIn}
          onStockOut={onStockOut}
          compact
        />
      </section>
    </>
  );
}

function ProductForm({ editingProduct, onAddProduct, onSaveEdit, onClose }) {
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const form = e.currentTarget;

    const product = [
      form.elements.itemName.value.trim(),
      editingProduct ? editingProduct[1] : `ING-${Date.now()}`,
      form.elements.category.value,
      form.elements.onHand.value.trim(),
      form.elements.reorderAt.value.trim(),
      form.elements.expiry.value,
      editingProduct?.[6] || null,
    ];

    if (!product[0] || !product[2] || !product[3] || !product[4] || !product[5]) {
      alert("Please complete all fields.");
      return;
    }

    setSaving(true);

    try {
      if (editingProduct) {
        await onSaveEdit(product);
      } else {
        await onAddProduct(product);
      }

      onClose();
    } catch (error) {
      console.error("Form submission failed:", error);
    } finally {
      setSaving(false);
    }
  }

  const expiryValue = toDateInput(editingProduct?.[5]);

  return (
    <div className="product-modal" onClick={onClose}>
      <form
        className="product-form"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="details-header">
          <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
          <button type="button" onClick={onClose}>✕</button>
        </div>

        <label>Item Name</label>
        <input name="itemName" defaultValue={editingProduct?.[0] || ""} required />

        <label>Category</label>
        <select name="category" defaultValue={editingProduct?.[2] || ""} required>
          <option value="">Select category</option>
          <option>Flour &amp; Grains</option>
          <option>Dairy &amp; eggs</option>
          <option>Leavening</option>
          <option>Flavorings</option>
          <option>Packaging</option>
        </select>

        <label>On Hand (include unit)</label>
        <input name="onHand" defaultValue={editingProduct?.[3] || ""} placeholder="Example: 10 kg" required />

        <label>Reorder At (include unit)</label>
        <input name="reorderAt" defaultValue={editingProduct?.[4] || ""} placeholder="Example: 5 kg" required />

        <label>Next Expiry</label>
        <input name="expiry" type="date" defaultValue={expiryValue} required />

        <div className="form-buttons">
          <button type="submit" className="add-button" disabled={saving}>
            {saving ? "Saving..." : editingProduct ? "Update Product" : "Save Product"}
          </button>
          <button type="button" onClick={onClose} disabled={saving}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

function StockTransactionForm({ product, type, onSubmit, onClose }) {
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState(
    type === "IN" ? "New supplier delivery" : "Bakery production"
  );
  const [saving, setSaving] = useState(false);

  if (!product) return null;

  const unit = getUnit(product[3]);

  async function handleSubmit(e) {
    e.preventDefault();

    const amount = Number(quantity);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid quantity greater than zero.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        productId: product[1],
        productName: product[0],
        type,
        quantity: amount,
        unit,
        reason: reason.trim(),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="product-modal" onClick={onClose}>
      <form className="product-form transaction-form" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
        <div className="details-header">
          <h2>{type === "IN" ? "Stock In" : "Stock Out"}</h2>
          <button type="button" onClick={onClose}>✕</button>
        </div>

        <p className="subtitle">{product[0]}</p>
        <div className="transaction-current">
          <small>AVAILABLE STOCK</small>
          <strong>{product[3]}</strong>
        </div>

        <label>Quantity ({unit || "units"})</label>
        <input type="number" min="0.001" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Enter quantity" required />

        <label>Reason</label>
        <select value={reason} onChange={(e) => setReason(e.target.value)} required>
          {type === "IN" ? (
            <>
              <option>New supplier delivery</option>
              <option>Purchase received</option>
              <option>Stock adjustment</option>
              <option>Returned inventory</option>
              <option>Other</option>
            </>
          ) : (
            <>
              <option>Bakery production</option>
              <option>Damaged ingredients</option>
              <option>Expired ingredients</option>
              <option>Stock adjustment</option>
              <option>Other</option>
            </>
          )}
        </select>

        <div className="form-buttons">
          <button type="submit" className="add-button" disabled={saving || !quantity || Number(quantity) <= 0}>
            {saving ? "Saving..." : `Confirm Stock ${type === "IN" ? "In" : "Out"}`}
          </button>
          <button type="button" onClick={onClose} disabled={saving}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

function StockManagement({
  ingredients,
  onAddProduct,
  onDelete,
  onEdit,
  onView,
  onStockIn,
  onStockOut,
  editingProduct,
  setEditingProduct,
  onSaveEdit,
}) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState("All status");

  useEffect(() => {
    if (editingProduct) setShowForm(true);
  }, [editingProduct]);

  function closeForm() {
    setShowForm(false);
    setEditingProduct(null);
  }

  const filteredIngredients = ingredients.filter((item) => {
    const matchesSearch =
      item[0].toLowerCase().includes(search.toLowerCase()) ||
      item[1].toLowerCase().includes(search.toLowerCase());

    const matchesCategory = category === "All categories" || item[2] === category;

    const matchesStatus =
      status === "All status" ||
      (status === "Low stock" && isLowStock(item)) ||
      (status === "In stock" && !isLowStock(item));

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <>
      <h1 className="page-title">Ingredients &amp; Supplies</h1>
      <p className="subtitle">{ingredients.length} items ({ingredients.filter(isLowStock).length} low stock)</p>

      <section className="stock-panel">
        <div className="stock-badges">
          <span>{ingredients.length} Inventory items</span>
          <span className="red-badge">{ingredients.filter(isLowStock).length} low stock</span>
        </div>

        <div className="stock-controls">
          <input placeholder="⌕ Search Item" value={search} onChange={(e) => setSearch(e.target.value)} />

          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>All categories</option>
            <option>Flour &amp; Grains</option>
            <option>Dairy &amp; eggs</option>
            <option>Leavening</option>
            <option>Flavorings</option>
            <option>Packaging</option>
          </select>

          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All status</option>
            <option>Low stock</option>
            <option>In stock</option>
          </select>

          <button className="add-button" onClick={() => { setEditingProduct(null); setShowForm(true); }}>
            Add Product ＋
          </button>
        </div>

        <div className="inventory-box">
          <InventoryTable
            ingredients={filteredIngredients}
            onDelete={onDelete}
            onEdit={onEdit}
            onView={onView}
            onStockIn={onStockIn}
            onStockOut={onStockOut}
          />
        </div>

        <p className="showing">Showing {filteredIngredients.length} of {ingredients.length} items</p>
      </section>

      {showForm && (
        <ProductForm
          editingProduct={editingProduct}
          onAddProduct={onAddProduct}
          onSaveEdit={onSaveEdit}
          onClose={closeForm}
        />
      )}
    </>
  );
}

function ProductDetails({ product, onClose, onEdit, onStockIn, onStockOut }) {
  if (!product) return null;

  return (
    <div className="product-modal" onClick={onClose}>
      <div className="product-form details-modal" onClick={(e) => e.stopPropagation()}>
        <div className="details-header">
          <h2>Product Details</h2>
          <button type="button" onClick={onClose}>✕</button>
        </div>

        <p className="subtitle">Inventory item information</p>

        <div className="details-content">
          <div><small>ITEM NAME</small><strong>{product[0]}</strong></div>
          <div><small>PRODUCT ID</small><strong>{product[1]}</strong></div>
          <div><small>CATEGORY</small><strong>{product[2]}</strong></div>
          <div><small>ON HAND</small><strong>{product[3]}</strong></div>
          <div><small>REORDER AT</small><strong>{product[4]}</strong></div>
          <div><small>NEXT EXPIRY</small><strong>{product[5]}</strong></div>
          <div>
            <small>STOCK STATUS</small>
            <strong className={isLowStock(product) ? "low-stock-text" : "in-stock-text"}>
              {isLowStock(product) ? "Low Stock" : "In Stock"}
            </strong>
          </div>
        </div>

        <div className="form-buttons">
          <button className="add-button" onClick={() => onStockIn(product)}>Stock In</button>
          <button className="add-button" onClick={() => onStockOut(product)}>Stock Out</button>
          <button onClick={() => onEdit(product)}>Edit Product</button>
          <button type="button" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

function History({ logs, transactions }) {
  return (
    <>
      <div className="history-heading">
        <h1 className="page-title">HISTORY</h1>
        <span className="live-badge">● Live Activity Log</span>
      </div>

      <section className="history-panel">
        <div className="summary-grid history-cards">
          <Summary title="Total Activities" value={logs.length} />
          <Summary title="Product Added" value={logs.filter((l) => l.type === "CREATE").length} />
          <Summary title="Product Updated" value={logs.filter((l) => l.type === "UPDATE").length} />
          <Summary title="Product Deleted" value={logs.filter((l) => l.type === "DELETE").length} />
        </div>

        <div className="history-subheading"><h2>Inventory Activity Logs</h2></div>

        <div className="inventory-box">
          <table>
            <thead><tr><th>Activity</th><th>Product</th><th>Details</th><th>Time / Date</th></tr></thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}><td>{log.type}</td><td>{log.product}</td><td>{log.details}</td><td>{log.time}</td></tr>
              ))}
              {logs.length === 0 && <tr><td colSpan="4">No activity recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="history-subheading transaction-heading">
          <h2>Stock Transaction History</h2>
          <span>{transactions.length} transactions</span>
        </div>

        <div className="inventory-box">
          <table>
            <thead><tr><th>TYPE</th><th>PRODUCT</th><th>QUANTITY</th><th>REASON</th><th>DATE / TIME</th></tr></thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td><span className={`activity ${transaction.type === "IN" ? "green" : "red"}`}>{transaction.type === "IN" ? "STOCK IN" : "STOCK OUT"}</span></td>
                  <td>{transaction.productName}</td>
                  <td>{transaction.type === "IN" ? "+" : "-"}{transaction.quantity} {transaction.unit}</td>
                  <td>{transaction.reason}</td>
                  <td>{transaction.time}</td>
                </tr>
              ))}
              {transactions.length === 0 && <tr><td colSpan="5">No stock transactions recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Settings() {
  return (
    <>
      <h1 className="page-title">SETTINGS</h1>
      <p className="subtitle">Application settings</p>
    </>
  );
}

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState(() => loadStorage("bakeryLogs", []));
  const [transactions, setTransactions] = useState(() => loadStorage("bakeryTransactions", []));
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [transactionProduct, setTransactionProduct] = useState(null);
  const [transactionType, setTransactionType] = useState(null);

  async function fetchIngredients() {
    try {
      const response = await axios.get(API_URL);
      setInventory(response.data.map(fromDatabaseProduct));
    } catch (error) {
      console.error("Could not load ingredients:", error);
      alert(error.response?.data?.message || "Could not connect to the backend. Check that your server is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchIngredients();
  }, []);

  useEffect(() => {
    localStorage.setItem("bakeryLogs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("bakeryTransactions", JSON.stringify(transactions));
  }, [transactions]);

  function addLog(type, product, details) {
    setLogs((previous) => [
      { id: Date.now() + Math.random(), type, product, details, time: new Date().toLocaleString() },
      ...previous,
    ]);
  }

  async function addProduct(product) {
    try {
      const response = await axios.post(API_URL, toDatabaseProduct(product));
      const savedProduct = fromDatabaseProduct(response.data);

      setInventory((previous) => [...previous, savedProduct]);
      addLog("CREATE", savedProduct[0], "New product added");

      alert(`${savedProduct[0]} was successfully saved to MongoDB!`);
    } catch (error) {
      console.error("Error adding product:", error.response?.data || error);
      alert(error.response?.data?.message || error.message || "Could not save product to MongoDB.");
      throw error;
    }
  }

  async function deleteProduct(code) {
    const product = inventory.find((item) => item[1] === code);
    if (!product || !window.confirm(`Delete ${product[0]}?`)) return;

    try {
      await axios.delete(`${API_URL}/${product[6]}`);
      setInventory((previous) => previous.filter((item) => item[1] !== code));
      addLog("DELETE", product[0], "Product deleted");

      if (selectedProduct?.[1] === code) setSelectedProduct(null);
    } catch (error) {
      console.error("Error deleting product:", error);
      alert(error.response?.data?.message || "Could not delete product.");
    }
  }

  async function saveEdit(updatedProduct) {
    try {
      const response = await axios.put(
        `${API_URL}/${updatedProduct[6]}`,
        toDatabaseProduct(updatedProduct)
      );

      const savedProduct = fromDatabaseProduct(response.data);

      setInventory((previous) =>
        previous.map((item) => item[6] === savedProduct[6] ? savedProduct : item)
      );

      addLog("UPDATE", savedProduct[0], "Product updated");
      setEditingProduct(null);
    } catch (error) {
      console.error("Error updating product:", error.response?.data || error);
      alert(error.response?.data?.message || "Could not update product.");
      throw error;
    }
  }

  function viewProduct(product) {
    setSelectedProduct(product);
  }

  function editFromDetails(product) {
    setSelectedProduct(null);
    setEditingProduct(product);
    setPage("Stock Management");
  }

  function openStockIn(product) {
    setSelectedProduct(null);
    setTransactionProduct(product);
    setTransactionType("IN");
  }

  function openStockOut(product) {
    setSelectedProduct(null);
    setTransactionProduct(product);
    setTransactionType("OUT");
  }

  function closeTransaction() {
    setTransactionProduct(null);
    setTransactionType(null);
  }

  async function processTransaction(transaction) {
    const currentProduct = inventory.find((item) => item[1] === transaction.productId);
    if (!currentProduct) {
      alert("Product could not be found.");
      return;
    }

    const currentQuantity = getQuantity(currentProduct[3]);
    const unit = getUnit(currentProduct[3]);
    const amount = Number(transaction.quantity);

    if (amount <= 0 || !Number.isFinite(amount)) {
      alert("Please enter a valid quantity.");
      return;
    }

    if (transaction.type === "OUT" && amount > currentQuantity) {
      alert(`Insufficient stock! Available stock is ${currentProduct[3]}.`);
      return;
    }

    const newQuantity = transaction.type === "IN"
      ? currentQuantity + amount
      : currentQuantity - amount;

    const updatedProduct = [
      ...currentProduct.slice(0, 3),
      formatQuantity(newQuantity, unit),
      ...currentProduct.slice(4),
    ];

    try {
      const response = await axios.put(
        `${API_URL}/${currentProduct[6]}`,
        toDatabaseProduct(updatedProduct)
      );

      const savedProduct = fromDatabaseProduct(response.data);

      setInventory((previous) =>
        previous.map((item) => item[6] === savedProduct[6] ? savedProduct : item)
      );

      const newTransaction = {
        ...transaction,
        id: Date.now() + Math.random(),
        time: new Date().toLocaleString(),
        unit,
        quantity: amount,
        newBalance: savedProduct[3],
      };

      setTransactions((previous) => [newTransaction, ...previous]);

      addLog(
        transaction.type === "IN" ? "STOCK IN" : "STOCK OUT",
        transaction.productName,
        `${transaction.type === "IN" ? "Added" : "Used"} ${amount} ${unit}. New balance: ${savedProduct[3]}. Reason: ${transaction.reason}`
      );

      closeTransaction();
    } catch (error) {
      console.error("Error updating stock:", error);
      alert(error.response?.data?.message || "Could not update stock.");
      throw error;
    }
  }

  const currentSelectedProduct = selectedProduct
    ? inventory.find((item) => item[6] === selectedProduct[6]) || selectedProduct
    : null;

  const currentTransactionProduct = transactionProduct
    ? inventory.find((item) => item[6] === transactionProduct[6]) || transactionProduct
    : null;

  if (loading) {
    return <div className="main-content">Loading bakery inventory...</div>;
  }

  return (
    <div className="app-layout">
      <Sidebar page={page} setPage={setPage} />

      <main className="main-content">
        {page === "Dashboard" && (
          <Dashboard
            ingredients={inventory}
            onDelete={deleteProduct}
            onEdit={(product) => { setEditingProduct(product); setPage("Stock Management"); }}
            onView={viewProduct}
            onViewAll={() => setPage("Stock Management")}
            onStockIn={openStockIn}
            onStockOut={openStockOut}
          />
        )}

        {page === "Stock Management" && (
          <StockManagement
            ingredients={inventory}
            onAddProduct={addProduct}
            onDelete={deleteProduct}
            onEdit={setEditingProduct}
            onView={viewProduct}
            onStockIn={openStockIn}
            onStockOut={openStockOut}
            editingProduct={editingProduct}
            setEditingProduct={setEditingProduct}
            onSaveEdit={saveEdit}
          />
        )}

        {page === "History" && <History logs={logs} transactions={transactions} />}
        {page === "Settings" && <Settings />}

        {currentSelectedProduct && (
          <ProductDetails
            product={currentSelectedProduct}
            onClose={() => setSelectedProduct(null)}
            onEdit={editFromDetails}
            onStockIn={openStockIn}
            onStockOut={openStockOut}
          />
        )}

        {currentTransactionProduct && transactionType && (
          <StockTransactionForm
            product={currentTransactionProduct}
            type={transactionType}
            onSubmit={processTransaction}
            onClose={closeTransaction}
          />
        )}
      </main>
    </div>
  );
}
