
import { useEffect, useState, type FormEvent } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./ProductFabricRequirements.css";

interface Product {
    id: number;
    name: string;
    sku: string;
    is_active: boolean;
}

interface Fabric {
    id: number;
    code: string;
    name: string;
    unit: string;
    is_active: boolean;
}

interface Requirement {
    id: number;
    product: number;
    product_name: string;
    product_sku: string;
    fabric: number;
    fabric_name: string;
    fabric_code: string;
    fabric_unit: string;
    quantity_per_unit: string;
    wastage_percentage: string;
    notes: string;
    is_active: boolean;
}

interface RequirementForm {
    product: string;
    fabric: string;
    quantity_per_unit: string;
    wastage_percentage: string;
    notes: string;
    is_active: boolean;
}

const initialForm: RequirementForm = {
    product: "",
    fabric: "",
    quantity_per_unit: "",
    wastage_percentage: "0",
    notes: "",
    is_active: true,
};

function getList<T>(data: any): T[] {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
}

function ProductFabricRequirements() {
    const [requirements, setRequirements] = useState<Requirement[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [fabrics, setFabrics] = useState<Fabric[]>([]);

    const [form, setForm] = useState<RequirementForm>(initialForm);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [showModal, setShowModal] = useState(false);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                requirementResponse,
                productResponse,
                fabricResponse,
            ] = await Promise.all([
                api.get("/fabrics/product-fabric-requirements/"),
                api.get("/products/products/"),
                api.get("/fabrics/fabrics/", {
                    params: { is_active: true },
                }),
            ]);

            setRequirements(
                getList<Requirement>(requirementResponse.data)
            );
            setProducts(
                getList<Product>(productResponse.data).filter(
                    (product) => product.is_active
                )
            );
            setFabrics(
                getList<Fabric>(fabricResponse.data).filter(
                    (fabric) => fabric.is_active
                )
            );
        } catch (err) {
            console.error("Error fetching requirement data:", err);
            setError("Unable to load product fabric requirements.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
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
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setShowModal(true);
    };

    const openEditModal = (requirement: Requirement) => {
        setEditingId(requirement.id);

        setForm({
            product: String(requirement.product),
            fabric: String(requirement.fabric),
            quantity_per_unit: requirement.quantity_per_unit,
            wastage_percentage: requirement.wastage_percentage,
            notes: requirement.notes || "",
            is_active: requirement.is_active,
        });

        setError("");
        setShowModal(true);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            product: Number(form.product),
            fabric: Number(form.fabric),
            quantity_per_unit: form.quantity_per_unit,
            wastage_percentage: form.wastage_percentage || "0",
            notes: form.notes,
            is_active: form.is_active,
        };

        try {
            if (editingId) {
                await api.patch(
                    `/fabrics/product-fabric-requirements/${editingId}/`,
                    payload
                );
            } else {
                await api.post(
                    "/fabrics/product-fabric-requirements/",
                    payload
                );
            }

            setShowModal(false);
            setForm(initialForm);
            setEditingId(null);
            await fetchData();
        } catch (err: any) {
            console.error("Error saving requirement:", err);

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
                setError("Unable to save requirement. Please try again.");
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (requirement: Requirement) => {
        const confirmed = window.confirm(
            `Delete the fabric requirement for ${requirement.product_name} - ${requirement.fabric_name}?`
        );

        if (!confirmed) return;

        try {
            await api.delete(
                `/fabrics/product-fabric-requirements/${requirement.id}/`
            );
            await fetchData();
        } catch (err: any) {
            console.error("Error deleting requirement:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to delete this requirement."
            );
        }
    };

    const filteredRequirements = requirements.filter((item) => {
        const searchText = search.toLowerCase();

        return (
            item.product_name?.toLowerCase().includes(searchText) ||
            item.product_sku?.toLowerCase().includes(searchText) ||
            item.fabric_name?.toLowerCase().includes(searchText) ||
            item.fabric_code?.toLowerCase().includes(searchText)
        );
    });

    return (
        <div className="requirements-layout">
            <Sidebar />

            <main className="requirements-main">
                <div className="requirements-header">
                    <div>
                        <h1>Product Fabric Requirements</h1>
                        <p>
                            Define the fabric quantities required to
                            manufacture each product.
                        </p>
                    </div>

                    <button
                        className="requirement-add-button"
                        onClick={openAddModal}
                    >
                        + Add Requirement
                    </button>
                </div>

                <div className="requirement-summary">
                    <div className="requirement-summary-card">
                        <span>Total Requirements</span>
                        <h2>{requirements.length}</h2>
                    </div>

                    <div className="requirement-summary-card">
                        <span>Active Requirements</span>
                        <h2>
                            {requirements.filter((item) => item.is_active).length}
                        </h2>
                    </div>

                    <div className="requirement-summary-card">
                        <span>Products Covered</span>
                        <h2>
                            {new Set(
                                requirements.map((item) => item.product)
                            ).size}
                        </h2>
                    </div>
                </div>

                {error && !showModal && (
                    <div className="requirement-error">{error}</div>
                )}

                <div className="requirement-table-card">
                    <div className="requirement-toolbar">
                        <div>
                            <h2>All Fabric Requirements</h2>
                            <p>
                                View and manage product material requirements.
                            </p>
                        </div>

                        <input
                            type="text"
                            placeholder="Search product or fabric..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="requirement-table-wrapper">
                        {loading ? (
                            <p className="requirement-message">
                                Loading requirements...
                            </p>
                        ) : (
                            <table className="requirement-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>SKU</th>
                                        <th>Fabric</th>
                                        <th>Fabric Code</th>
                                        <th>Quantity / Unit</th>
                                        <th>Wastage (%)</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredRequirements.map((item) => (
                                        <tr key={item.id}>
                                            <td>{item.product_name}</td>
                                            <td>{item.product_sku}</td>
                                            <td>{item.fabric_name}</td>
                                            <td>{item.fabric_code}</td>
                                            <td>
                                                {item.quantity_per_unit}{" "}
                                                {item.fabric_unit}
                                            </td>
                                            <td>{item.wastage_percentage}%</td>
                                            <td>
                                                <span
                                                    className={`requirement-status ${
                                                        item.is_active
                                                            ? "active"
                                                            : "inactive"
                                                    }`}
                                                >
                                                    {item.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    className="requirement-edit-button"
                                                    onClick={() =>
                                                        openEditModal(item)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="requirement-delete-button"
                                                    onClick={() =>
                                                        handleDelete(item)
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredRequirements.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="requirement-empty"
                                            >
                                                No fabric requirements found.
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
                <div className="requirement-modal-overlay">
                    <div className="requirement-modal">
                        <div className="requirement-modal-header">
                            <div>
                                <h2>
                                    {editingId
                                        ? "Edit Fabric Requirement"
                                        : "Add Fabric Requirement"}
                                </h2>
                                <p>
                                    Specify the fabric needed for one unit
                                    of the selected product.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="requirement-close-button"
                                onClick={() => setShowModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        {error && (
                            <div className="requirement-error">{error}</div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="requirement-form-grid">
                                <label>
                                    Product *
                                    <select
                                        name="product"
                                        value={form.product}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select product</option>
                                        {products.map((product) => (
                                            <option
                                                key={product.id}
                                                value={product.id}
                                            >
                                                {product.name} ({product.sku})
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Fabric *
                                    <select
                                        name="fabric"
                                        value={form.fabric}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select fabric</option>
                                        {fabrics.map((fabric) => (
                                            <option
                                                key={fabric.id}
                                                value={fabric.id}
                                            >
                                                {fabric.code} - {fabric.name} ({fabric.unit})
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Quantity per Product Unit *
                                    <input
                                        type="number"
                                        name="quantity_per_unit"
                                        value={form.quantity_per_unit}
                                        onChange={handleChange}
                                        min="0.001"
                                        step="0.001"
                                        required
                                        placeholder="e.g. 2.500"
                                    />
                                </label>

                                <label>
                                    Wastage Percentage (%)
                                    <input
                                        type="number"
                                        name="wastage_percentage"
                                        value={form.wastage_percentage}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                    />
                                </label>

                                <label className="requirement-full-width">
                                    Notes
                                    <textarea
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        rows={3}
                                        placeholder="Optional notes..."
                                    />
                                </label>

                                <label className="requirement-checkbox">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={form.is_active}
                                        onChange={handleChange}
                                    />
                                    Active Requirement
                                </label>
                            </div>

                            <div className="requirement-modal-actions">
                                <button
                                    type="button"
                                    className="requirement-cancel-button"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="requirement-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                        ? "Update Requirement"
                                        : "Save Requirement"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProductFabricRequirements;
