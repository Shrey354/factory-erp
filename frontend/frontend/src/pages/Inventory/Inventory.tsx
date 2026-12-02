
import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./Inventory.css";

interface InventoryItem {
    id: number;
    item_type: "FABRIC" | "PRODUCT";
    item_name: string;
    item_code: string;
    current_stock: number;
    minimum_stock: number;
    unit: string;
    stock_status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
    is_active: boolean;
}

interface InventorySummary {
    total_items: number;
    total_fabrics: number;
    total_products: number;
    low_stock_items: number;
    out_of_stock_items: number;
}

interface InventoryResponse {
    summary: InventorySummary;
    inventory: InventoryItem[];
}

export default function Inventory() {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [summary, setSummary] = useState<InventorySummary | null>(null);
    const [search, setSearch] = useState("");
    const [itemType, setItemType] = useState("ALL");
    const [stockStatus, setStockStatus] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchInventory();
    }, []);

    async function fetchInventory() {
        try {
            setLoading(true);
            setError("");

            const response = await api.get<InventoryResponse>(
                "/inventory/"
            );

            setInventory(response.data.inventory);
            setSummary(response.data.summary);
        } catch (err) {
            console.error("Inventory fetch error:", err);
            setError("Unable to load inventory. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    const filteredInventory = useMemo(() => {
        return inventory.filter((item) => {
            const matchesSearch =
                item.item_name.toLowerCase().includes(search.toLowerCase()) ||
                item.item_code.toLowerCase().includes(search.toLowerCase());

            const matchesType =
                itemType === "ALL" || item.item_type === itemType;

            const matchesStatus =
                stockStatus === "ALL" ||
                item.stock_status === stockStatus;

            return matchesSearch && matchesType && matchesStatus;
        });
    }, [inventory, search, itemType, stockStatus]);

    function getStatusLabel(status: string) {
        switch (status) {
            case "IN_STOCK":
                return "In Stock";
            case "LOW_STOCK":
                return "Low Stock";
            case "OUT_OF_STOCK":
                return "Out of Stock";
            default:
                return status;
        }
    }

    return (
        <div className="inventory-layout">
            <Sidebar />

            <main className="inventory-main">
                <div className="inventory-header">
                    <div>
                        <h1>Inventory</h1>
                        <p>Monitor your raw materials and finished goods.</p>
                    </div>

                    <button
                        className="inventory-refresh"
                        onClick={fetchInventory}
                    >
                        Refresh
                    </button>
                </div>

                {error && <div className="inventory-error">{error}</div>}

                <div className="inventory-summary">
                    <div className="inventory-card">
                        <span>Total Items</span>
                        <h2>{summary?.total_items ?? 0}</h2>
                    </div>

                    <div className="inventory-card">
                        <span>Fabrics</span>
                        <h2>{summary?.total_fabrics ?? 0}</h2>
                    </div>

                    <div className="inventory-card">
                        <span>Finished Products</span>
                        <h2>{summary?.total_products ?? 0}</h2>
                    </div>

                    <div className="inventory-card low-stock-card">
                        <span>Low Stock</span>
                        <h2>{summary?.low_stock_items ?? 0}</h2>
                    </div>

                    <div className="inventory-card out-stock-card">
                        <span>Out of Stock</span>
                        <h2>{summary?.out_of_stock_items ?? 0}</h2>
                    </div>
                </div>

                <section className="inventory-section">
                    <div className="inventory-section-header">
                        <h2>Stock Overview</h2>
                        <span>{filteredInventory.length} items</span>
                    </div>

                    <div className="inventory-filters">
                        <input
                            type="text"
                            placeholder="Search by name or code..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={itemType}
                            onChange={(e) => setItemType(e.target.value)}
                        >
                            <option value="ALL">All Items</option>
                            <option value="FABRIC">Fabrics</option>
                            <option value="PRODUCT">Finished Products</option>
                        </select>

                        <select
                            value={stockStatus}
                            onChange={(e) => setStockStatus(e.target.value)}
                        >
                            <option value="ALL">All Stock Status</option>
                            <option value="IN_STOCK">In Stock</option>
                            <option value="LOW_STOCK">Low Stock</option>
                            <option value="OUT_OF_STOCK">Out of Stock</option>
                        </select>
                    </div>

                    {loading ? (
                        <p className="inventory-message">Loading inventory...</p>
                    ) : (
                        <div className="inventory-table-wrapper">
                            <table className="inventory-table">
                                <thead>
                                    <tr>
                                        <th>Item Code</th>
                                        <th>Item Name</th>
                                        <th>Type</th>
                                        <th>Current Stock</th>
                                        <th>Minimum Stock</th>
                                        <th>Unit</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredInventory.length > 0 ? (
                                        filteredInventory.map((item) => (
                                            <tr key={`${item.item_type}-${item.id}`}>
                                                <td>{item.item_code}</td>
                                                <td>{item.item_name}</td>
                                                <td>
                                                    {item.item_type === "FABRIC"
                                                        ? "Fabric"
                                                        : "Finished Product"}
                                                </td>
                                                <td>{item.current_stock}</td>
                                                <td>{item.minimum_stock}</td>
                                                <td>{item.unit}</td>
                                                <td>
                                                    <span
                                                        className={`inventory-status ${item.stock_status.toLowerCase().replaceAll("_", "-")}`}
                                                    >
                                                        {getStatusLabel(item.stock_status)}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="inventory-empty">
                                                No inventory items found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
