
import { useEffect, useState, type FormEvent } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./Fabrics.css";

interface FabricType {
    id: number;
    name: string;
    description?: string;
}

interface Supplier {
    id: number;
    code: string;
    company_name: string;
    supplier_type: string;
    is_active: boolean;
}

interface Fabric {
    id: number;
    code: string;
    name: string;
    fabric_type: number;
    composition: string;
    gsm: string | null;
    width: string | null;
    color: string;
    supplier: number | null;
    supplier_code: string;
    unit: string;
    cost_per_unit: string;
    current_stock: string;
    minimum_stock: string;
    lot_number: string;
    notes: string;
    is_active: boolean;
}

interface FabricForm {
    code: string;
    name: string;
    fabric_type: string;
    composition: string;
    gsm: string;
    width: string;
    color: string;
    supplier: string;
    supplier_code: string;
    unit: string;
    cost_per_unit: string;
    opening_stock: string;
    minimum_stock: string;
    lot_number: string;
    notes: string;
    is_active: boolean;
}
interface FabricStockTransaction {
    id: number;
    fabric: number;
    fabric_name: string;
    fabric_code: string;
    transaction_type: string;
    transaction_type_display: string;
    quantity: string;
    production_material_plan: number | null;
    production_number: string | null;
    reference: string;
    notes: string;
    created_at: string;
}

const initialForm: FabricForm = {
    code: "",
    name: "",
    fabric_type: "",
    composition: "",
    gsm: "",
    width: "",
    color: "",
    supplier: "",
    supplier_code: "",
    unit: "meter",
    cost_per_unit: "0",
    opening_stock: "0",
    minimum_stock: "0",
    lot_number: "",
    notes: "",
    is_active: true,
};

function getList<T>(data: any): T[] {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
}

function Fabrics() {
    const [fabrics, setFabrics] = useState<Fabric[]>([]);
    const [fabricTypes, setFabricTypes] = useState<FabricType[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);

    const [form, setForm] = useState<FabricForm>(initialForm);
    const [editingFabric, setEditingFabric] = useState<number | null>(null);

    const [showModal, setShowModal] = useState(false);
    const [showTypeModal, setShowTypeModal] = useState(false);

    const [newTypeName, setNewTypeName] = useState("");
    const [newTypeDescription, setNewTypeDescription] = useState("");

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [selectedFabric, setSelectedFabric] = useState<Fabric | null>(null);
    const [stockHistory, setStockHistory] = useState<FabricStockTransaction[]>([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const [fabricResponse, typeResponse, supplierResponse] =
                await Promise.all([
                    api.get("/fabrics/fabrics/"),
                    api.get("/fabrics/fabric-types/"),
                    api.get("/suppliers/suppliers/"),
                ]);

            setFabrics(getList<Fabric>(fabricResponse.data));
            setFabricTypes(getList<FabricType>(typeResponse.data));
            setSuppliers(getList<Supplier>(supplierResponse.data));
        } catch (err) {
            console.error("Error fetching fabric data:", err);
            setError("Unable to load fabric data. Please refresh the page.");
        } finally {
            setLoading(false);
        }
    };
    const openStockHistory = async (fabric: Fabric) => {
        setSelectedFabric(fabric);
        setShowHistoryModal(true);
        setHistoryLoading(true);
        setHistoryError("");
        setStockHistory([]);

        try {
            const response = await api.get(
                "/fabrics/fabric-stock-history/",
                {
                    params: {
                        fabric: fabric.id,
                    },
                }
            );

            setStockHistory(
                getList<FabricStockTransaction>(response.data)
            );
        } catch (err) {
            console.error("Error fetching fabric stock history:", err);
            setHistoryError("Unable to load stock history. Please try again.");
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value, type } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]:
                type === "checkbox"
                    ? (e.target as HTMLInputElement).checked
                    : value,
        }));
    };

    const openAddModal = () => {
        setEditingFabric(null);
        setForm(initialForm);
        setShowModal(true);
    };

    const openEditModal = (fabric: Fabric) => {
        setEditingFabric(fabric.id);

        setForm({
            code: fabric.code,
            name: fabric.name,
            fabric_type: String(fabric.fabric_type),
            composition: fabric.composition || "",
            gsm: fabric.gsm || "",
            width: fabric.width || "",
            color: fabric.color || "",
            supplier: fabric.supplier ? String(fabric.supplier) : "",
            supplier_code: fabric.supplier_code || "",
            unit: fabric.unit || "meter",
            cost_per_unit: fabric.cost_per_unit || "0",
            opening_stock: "0",
            minimum_stock: fabric.minimum_stock || "0",
            lot_number: fabric.lot_number || "",
            notes: fabric.notes || "",
            is_active: fabric.is_active,
        });

        setShowModal(true);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        const payload: Record<string, any> = {
            ...form,
            fabric_type: Number(form.fabric_type),
            supplier: form.supplier ? Number(form.supplier) : null,
            gsm: form.gsm || null,
            width: form.width || null,
        };

        if (editingFabric) {
            delete payload.opening_stock;
        }

        try {
            if (editingFabric) {
                await api.patch(
                    `/fabrics/fabrics/${editingFabric}/`,
                    payload
                );
            } else {
                await api.post("/fabrics/fabrics/", payload);
            }

            setShowModal(false);
            setForm(initialForm);
            setEditingFabric(null);
            await fetchData();
        } catch (err: any) {
            console.error("Error saving fabric:", err);

            const responseData = err.response?.data;
            if (responseData && typeof responseData === "object") {
                setError(
                    Object.entries(responseData)
                        .map(([key, value]) =>
                            `${key}: ${
                                Array.isArray(value)
                                    ? value.join(", ")
                                    : String(value)
                            }`
                        )
                        .join(" | ")
                );
            } else {
                setError("Unable to save fabric. Please try again.");
            }
        } finally {
            setSaving(false);
        }
    };

    const handleAddType = async (e: FormEvent) => {
        e.preventDefault();

        if (!newTypeName.trim()) return;

        try {
            const response = await api.post("/fabrics/fabric-types/", {
                name: newTypeName.trim(),
                description: newTypeDescription,
            });

            setFabricTypes((previous) => [...previous, response.data]);
            setForm((previous) => ({
                ...previous,
                fabric_type: String(response.data.id),
            }));

            setNewTypeName("");
            setNewTypeDescription("");
            setShowTypeModal(false);
        } catch (err) {
            console.error("Error adding fabric type:", err);
            setError("Unable to add fabric type.");
        }
    };

    const getStockStatus = (fabric: Fabric) => {
        const stock = Number(fabric.current_stock);
        const minimum = Number(fabric.minimum_stock);

        if (stock <= 0) return "Out of Stock";
        if (stock <= minimum) return "Low Stock";
        return "In Stock";
    };

    const filteredFabrics = fabrics.filter((fabric) => {
        const searchText = search.toLowerCase();

        return (
            fabric.name.toLowerCase().includes(searchText) ||
            fabric.code.toLowerCase().includes(searchText) ||
            fabric.composition?.toLowerCase().includes(searchText) ||
            fabric.color?.toLowerCase().includes(searchText)
        );
    });

    const activeCount = fabrics.filter((fabric) => fabric.is_active).length;

    const lowStockCount = fabrics.filter((fabric) => {
        const status = getStockStatus(fabric);
        return status === "Low Stock" || status === "Out of Stock";
    }).length;

    return (
        <div className="fabrics-layout">
            <Sidebar />

            <main className="fabrics-main">
                <div className="fabrics-header">
                    <div>
                        <h1>Fabric Management</h1>
                        <p>Manage your fabrics, suppliers and stock.</p>
                    </div>

                    <button
                        className="fabric-add-button"
                        onClick={openAddModal}
                    >
                        + Add Fabric
                    </button>
                </div>

                <div className="fabric-summary-grid">
                    <div className="fabric-summary-card">
                        <span>Total Fabrics</span>
                        <h2>{fabrics.length}</h2>
                    </div>

                    <div className="fabric-summary-card">
                        <span>Active Fabrics</span>
                        <h2>{activeCount}</h2>
                    </div>

                    <div className="fabric-summary-card">
                        <span>Low / Out of Stock</span>
                        <h2>{lowStockCount}</h2>
                    </div>
                </div>

                {error && !showModal && !showTypeModal && (
                    <div className="fabric-error">{error}</div>
                )}

                <div className="fabric-table-card">
                    <div className="fabric-toolbar">
                        <div>
                            <h2>All Fabrics</h2>
                            <p>View and manage your fabric inventory.</p>
                        </div>

                        <input
                            type="text"
                            placeholder="Search fabrics..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="fabric-table-wrapper">
                        {loading ? (
                            <p className="fabric-message">Loading fabrics...</p>
                        ) : (
                            <table className="fabric-table">
                                <thead>
                                    <tr>
                                        <th>Code</th>
                                        <th>Fabric Name</th>
                                        <th>Composition</th>
                                        <th>GSM</th>
                                        <th>Color</th>
                                        <th>Unit</th>
                                        <th>Cost / Unit</th>
                                        <th>Available Stock</th>
                                        <th>Minimum Stock</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredFabrics.map((fabric) => {
                                        const status = getStockStatus(fabric);

                                        return (
                                            <tr key={fabric.id}>
                                                <td>{fabric.code}</td>
                                                <td>{fabric.name}</td>
                                                <td>{fabric.composition || "-"}</td>
                                                <td>{fabric.gsm || "-"}</td>
                                                <td>{fabric.color || "-"}</td>
                                                <td>{fabric.unit}</td>
                                                <td>Rs. {fabric.cost_per_unit}</td>
                                                <td>{fabric.current_stock}</td>
                                                <td>{fabric.minimum_stock}</td>
                                                <td>
                                                    <span
                                                        className={`fabric-status ${
                                                            status === "In Stock"
                                                                ? "in-stock"
                                                                : status === "Low Stock"
                                                                ? "low-stock"
                                                                : "out-of-stock"
                                                        }`}
                                                    >
                                                        {status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        className="fabric-edit-button"
                                                        onClick={() => openEditModal(fabric)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="fabric-history-button"
                                                        onClick={() => openStockHistory(fabric)}
                                                    >
                                                        View History
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {filteredFabrics.length === 0 && (
                                        <tr>
                                            <td colSpan={11} className="fabric-empty">
                                                No fabrics found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>

            {showModal && (
                <div className="fabric-modal-overlay">
                    <div className="fabric-modal">
                        <div className="fabric-modal-header">
                            <div>
                                <h2>
                                    {editingFabric ? "Edit Fabric" : "Add Fabric"}
                                </h2>
                                <p>Enter fabric information below.</p>
                            </div>

                            <button
                                type="button"
                                className="fabric-close-button"
                                onClick={() => setShowModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        {error && <div className="fabric-error">{error}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className="fabric-form-grid">
                                <label>
                                    Fabric Code *
                                    <input
                                        name="code"
                                        value={form.code}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label>
                                    Fabric Name *
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label>
                                    Fabric Type *
                                    <div className="fabric-type-field">
                                        <select
                                            name="fabric_type"
                                            value={form.fabric_type}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select type</option>
                                            {fabricTypes.map((type) => (
                                                <option key={type.id} value={type.id}>
                                                    {type.name}
                                                </option>
                                            ))}
                                        </select>

                                        <button
                                            type="button"
                                            onClick={() => setShowTypeModal(true)}
                                        >
                                            +
                                        </button>
                                    </div>
                                </label>

                                <label>
                                    Supplier
                                    <select
                                        name="supplier"
                                        value={form.supplier}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select supplier</option>
                                        {suppliers
                                            .filter((supplier) =>
                                                supplier.is_active
                                            )
                                            .map((supplier) => (
                                                <option
                                                    key={supplier.id}
                                                    value={supplier.id}
                                                >
                                                    {supplier.code} - {supplier.company_name}
                                                </option>
                                            ))}
                                    </select>
                                </label>

                                <label>
                                    Supplier Fabric Code
                                    <input
                                        name="supplier_code"
                                        value={form.supplier_code}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label>
                                    Composition
                                    <input
                                        name="composition"
                                        value={form.composition}
                                        onChange={handleChange}
                                        placeholder="e.g. 100% Cotton"
                                    />
                                </label>

                                <label>
                                    GSM
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        name="gsm"
                                        value={form.gsm}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label>
                                    Width
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        name="width"
                                        value={form.width}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label>
                                    Color
                                    <input
                                        name="color"
                                        value={form.color}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label>
                                    Unit *
                                    <select
                                        name="unit"
                                        value={form.unit}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="meter">Meter</option>
                                        <option value="yard">Yard</option>
                                        <option value="kg">Kilogram</option>
                                        <option value="piece">Piece</option>
                                    </select>
                                </label>

                                <label>
                                    Cost per Unit *
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        name="cost_per_unit"
                                        value={form.cost_per_unit}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                {!editingFabric && (
                                    <label>
                                        Opening Stock
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.001"
                                            name="opening_stock"
                                            value={form.opening_stock}
                                            onChange={handleChange}
                                        />
                                    </label>
                                )}

                                <label>
                                    Minimum Stock
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.001"
                                        name="minimum_stock"
                                        value={form.minimum_stock}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label>
                                    Lot Number
                                    <input
                                        name="lot_number"
                                        value={form.lot_number}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label className="fabric-checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={form.is_active}
                                        onChange={handleChange}
                                    />
                                    Active Fabric
                                </label>

                                <label className="fabric-full-width">
                                    Notes
                                    <textarea
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        rows={3}
                                    />
                                </label>
                            </div>

                            <div className="fabric-modal-actions">
                                <button
                                    type="button"
                                    className="fabric-cancel-button"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="fabric-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingFabric
                                        ? "Update Fabric"
                                        : "Save Fabric"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showTypeModal && (
                <div className="fabric-modal-overlay">
                    <div className="fabric-type-modal">
                        <div className="fabric-modal-header">
                            <h2>Add Fabric Type</h2>

                            <button
                                type="button"
                                className="fabric-close-button"
                                onClick={() => setShowTypeModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleAddType}>
                            <label>
                                Type Name *
                                <input
                                    value={newTypeName}
                                    onChange={(e) =>
                                        setNewTypeName(e.target.value)
                                    }
                                    placeholder="e.g. Denim"
                                    required
                                />
                            </label>

                            <label>
                                Description
                                <textarea
                                    value={newTypeDescription}
                                    onChange={(e) =>
                                        setNewTypeDescription(e.target.value)
                                    }
                                    rows={3}
                                />
                            </label>

                            <div className="fabric-modal-actions">
                                <button
                                    type="button"
                                    className="fabric-cancel-button"
                                    onClick={() => setShowTypeModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="fabric-save-button"
                                >
                                    Add Type
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {showHistoryModal && selectedFabric && (
                <div className="fabric-modal-overlay">
                    <div className="fabric-history-modal">
                        <div className="fabric-modal-header">
                            <div>
                                <h2>Fabric Stock History</h2>
                                <p>
                                    {selectedFabric.name} ({selectedFabric.code})
                                </p>
                            </div>

                            <button
                                type="button"
                                className="fabric-close-button"
                                onClick={() => setShowHistoryModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="fabric-history-summary">
                            <div>
                                <span>Current Available Stock</span>
                                <h3>
                                    {selectedFabric.current_stock}{" "}
                                    {selectedFabric.unit}
                                </h3>
                            </div>
                        </div>

                        {historyLoading ? (
                            <p className="fabric-message">
                                Loading stock history...
                            </p>
                        ) : historyError ? (
                            <div className="fabric-error">
                                {historyError}
                            </div>
                        ) : stockHistory.length === 0 ? (
                            <p className="fabric-message">
                                No stock transactions found for this fabric.
                            </p>
                        ) : (
                            <div className="fabric-table-wrapper">
                                <table className="fabric-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Transaction</th>
                                            <th>Quantity</th>
                                            <th>Production No.</th>
                                            <th>Reference</th>
                                            <th>Notes</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {stockHistory.map((transaction) => (
                                            <tr key={transaction.id}>
                                                <td>
                                                    {new Date(
                                                        transaction.created_at
                                                    ).toLocaleString()}
                                                </td>

                                                <td>
                                                    {transaction.transaction_type_display ||
                                                        transaction.transaction_type}
                                                </td>

                                                <td>
                                                    {transaction.quantity}
                                                    {selectedFabric.unit}
                                                </td>

                                                <td>
                                                    {transaction.production_number || "-"}
                                                </td>

                                                <td>
                                                    {transaction.reference || "-"}
                                                </td>

                                                <td>
                                                    {transaction.notes || "-"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="fabric-modal-actions">
                            <button
                                type="button"
                                className="fabric-cancel-button"
                                onClick={() => setShowHistoryModal(false)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Fabrics;
