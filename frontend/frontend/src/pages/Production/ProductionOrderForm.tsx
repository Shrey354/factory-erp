
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./Production.css";

interface Product {
    id: number;
    name: string;
    sku: string;
    is_active: boolean;
}

interface Customer {
    id: number;
    name: string;
    is_active: boolean;
}

interface Fabric {
    id: number;
    name: string;
    code: string;
    unit: string;
    current_stock: string | number;
    is_active: boolean;
}

interface FabricRequirement {
    id: number;
    product: number;
    fabric: number;
    fabric_name: string;
    fabric_code: string;
    fabric_unit: string;
    quantity_per_unit: string | number;
    wastage_percentage: string | number;
    is_active: boolean;
}

interface MaterialPreview extends FabricRequirement {
    current_stock: number;
    base_quantity: number;
    planned_quantity: number;
    shortage: number;
}

function getList<T>(data: T[] | { results: T[] }): T[] {
    return Array.isArray(data) ? data : data.results;
}

function getErrorMessage(error: any): string {
    const data = error?.response?.data;

    if (!data) {
        return "Something went wrong. Please try again.";
    }

    if (typeof data === "string") {
        return data;
    }

    if (data.detail) {
        return data.detail;
    }

    return Object.entries(data)
        .map(([field, messages]) => {
            const message = Array.isArray(messages)
                ? messages.join(", ")
                : String(messages);

            return `${field}: ${message}`;
        })
        .join(" | ");
}

function formatQuantity(value: number): string {
    return value.toLocaleString("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 3,
    });
}

export default function ProductionOrderForm() {
    const navigate = useNavigate();

    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [fabrics, setFabrics] = useState<Fabric[]>([]);

    const [product, setProduct] = useState("");
    const [customer, setCustomer] = useState("");
    const [quantity, setQuantity] = useState("1");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");

    const [requirements, setRequirements] =
        useState<FabricRequirement[]>([]);

    const [loading, setLoading] = useState(true);
    const [loadingMaterials, setLoadingMaterials] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [materialError, setMaterialError] = useState("");

    // Load products, customers and fabrics.
    useEffect(() => {
        async function loadInitialData() {
            setLoading(true);
            setError("");

            try {
                const [productResponse, customerResponse, fabricResponse] =
                    await Promise.all([
                        api.get("/products/products/"),
                        api.get("/customers/customers/"),
                        api.get("/fabrics/fabrics/", {
                            params: { is_active: true },
                        }),
                    ]);

                setProducts(
                    getList<Product>(productResponse.data).filter(
                        (item) => item.is_active
                    )
                );

                setCustomers(
                    getList<Customer>(customerResponse.data).filter(
                        (item) => item.is_active
                    )
                );

                setFabrics(
                    getList<Fabric>(fabricResponse.data)
                );
            } catch (err: any) {
                console.error("Failed to load form data:", err);
                setError(getErrorMessage(err));
            } finally {
                setLoading(false);
            }
        }

        void loadInitialData();
    }, []);

    // Load fabric requirements when the product changes.
    useEffect(() => {
        if (!product) {
            setRequirements([]);
            setMaterialError("");
            return;
        }

        let cancelled = false;

        async function loadRequirements() {
            setLoadingMaterials(true);
            setRequirements([]);
            setMaterialError("");

            try {
                const response = await api.get(
                    "/fabrics/product-fabric-requirements/",
                    {
                        params: {
                            product,
                            is_active: true,
                        },
                    }
                );

                if (!cancelled) {
                    setRequirements(
                        getList<FabricRequirement>(response.data).filter(
                            (item) => item.is_active
                        )
                    );
                }
            } catch (err: any) {
                if (!cancelled) {
                    console.error(
                        "Failed to load fabric requirements:",
                        err
                    );

                    setMaterialError(getErrorMessage(err));
                }
            } finally {
                if (!cancelled) {
                    setLoadingMaterials(false);
                }
            }
        }

        void loadRequirements();

        return () => {
            cancelled = true;
        };
    }, [product]);

    // Calculate planned quantities and stock shortages.
    const materialPreview = useMemo<MaterialPreview[]>(() => {
        const productionQuantity = Number(quantity) || 0;

        return requirements.map((requirement) => {
            const fabric = fabrics.find(
                (item) => item.id === requirement.fabric
            );

            const perUnit = Number(
                requirement.quantity_per_unit
            );

            const wastage = Number(
                requirement.wastage_percentage
            );

            const baseQuantity = perUnit * productionQuantity;

            const plannedQuantity =
                baseQuantity * (1 + wastage / 100);

            const currentStock = Number(
                fabric?.current_stock ?? 0
            );

            return {
                ...requirement,
                current_stock: currentStock,
                base_quantity: baseQuantity,
                planned_quantity: Number(
                    plannedQuantity.toFixed(3)
                ),
                shortage: Number(
                    Math.max(
                        plannedQuantity - currentStock,
                        0
                    ).toFixed(3)
                ),
            };
        });
    }, [requirements, fabrics, quantity]);

    const totalShortages = materialPreview.filter(
        (item) => item.shortage > 0
    ).length;

    const hasInsufficientStock = totalShortages > 0;

    const validQuantity =
        Number.isInteger(Number(quantity)) &&
        Number(quantity) > 0;

    const canSubmit =
        !loading &&
        !loadingMaterials &&
        !saving &&
        !error &&
        !materialError &&
        !!product &&
        !!customer &&
        description.trim().length > 0 &&
        validQuantity &&
        materialPreview.length > 0;

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");

        if (!canSubmit) {
            setError(
                "Please complete all required fields and ensure the product has active fabric requirements."
            );
            return;
        }

        setSaving(true);

        try {
            const payload = {
                product: Number(product),
                customer: Number(customer),
                quantity: Number(quantity),
                description: description.trim(),
                due_date: dueDate
                    ? new Date(dueDate).toISOString()
                    : null,
            };

            const response = await api.post(
                "/production/production-orders/",
                payload
            );

            navigate("/production", {
                state: {
                    success: `Production order ${response.data.production_number} created successfully.`,
                },
            });
        } catch (err: any) {
            console.error(
                "Failed to create production order:",
                err
            );

            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="production-layout">
            <Sidebar />

            <main className="production-main">
                <header className="production-header">
                    <div>
                        <h1>Create Production Order</h1>
                        <p>
                            Create a production order and review
                            its material requirements.
                        </p>
                    </div>
                </header>

                {loading ? (
                    <p className="production-message">
                        Loading form data...
                    </p>
                ) : (
                    <form
                        className="production-form"
                        onSubmit={handleSubmit}
                    >
                        {error && (
                            <div className="production-error">
                                {error}
                            </div>
                        )}

                        {/* PRODUCTION INFORMATION */}

                        <section className="production-form-section">
                            <div className="production-form-heading">
                                <h2>Production Information</h2>
                                <p>
                                    Enter the details of the
                                    production order.
                                </p>
                            </div>

                            <div className="production-form-grid">
                                <div className="production-field">
                                    <label>Production Number</label>
                                    <input
                                        value="Generated automatically"
                                        disabled
                                    />
                                </div>

                                <div className="production-field">
                                    <label htmlFor="quantity">
                                        Production Quantity *
                                    </label>
                                    <input
                                        id="quantity"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={quantity}
                                        onChange={(event) =>
                                            setQuantity(event.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="production-field">
                                    <label htmlFor="product">
                                        Product *
                                    </label>
                                    <select
                                        id="product"
                                        value={product}
                                        onChange={(event) =>
                                            setProduct(event.target.value)
                                        }
                                        required
                                    >
                                        <option value="">
                                            Select product
                                        </option>

                                        {products.map((item) => (
                                            <option
                                                key={item.id}
                                                value={item.id}
                                            >
                                                {item.name} ({item.sku})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="production-field">
                                    <label htmlFor="customer">
                                        Customer *
                                    </label>
                                    <select
                                        id="customer"
                                        value={customer}
                                        onChange={(event) =>
                                            setCustomer(event.target.value)
                                        }
                                        required
                                    >
                                        <option value="">
                                            Select customer
                                        </option>

                                        {customers.map((item) => (
                                            <option
                                                key={item.id}
                                                value={item.id}
                                            >
                                                {item.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="production-field">
                                    <label htmlFor="dueDate">
                                        Expected Due Date
                                    </label>
                                    <input
                                        id="dueDate"
                                        type="datetime-local"
                                        value={dueDate}
                                        onChange={(event) =>
                                            setDueDate(event.target.value)
                                        }
                                    />
                                </div>

                                <div className="production-field production-field-full">
                                    <label htmlFor="description">
                                        Description *
                                    </label>
                                    <textarea
                                        id="description"
                                        rows={3}
                                        maxLength={50}
                                        value={description}
                                        onChange={(event) =>
                                            setDescription(event.target.value)
                                        }
                                        placeholder="Enter production description"
                                        required
                                    />
                                    <small>
                                        {description.length}/50 characters
                                    </small>
                                </div>
                            </div>
                        </section>

                        {/* MATERIAL REQUIREMENTS */}

                        <section className="production-form-section">
                            <div className="production-form-heading">
                                <h2>Material Requirements</h2>
                                <p>
                                    Fabric requirements are calculated
                                    automatically from the selected product.
                                </p>
                            </div>

                            {!product ? (
                                <div className="production-empty">
                                    Select a product to view its
                                    fabric requirements.
                                </div>
                            ) : loadingMaterials ? (
                                <p className="production-message">
                                    Loading fabric requirements...
                                </p>
                            ) : materialError ? (
                                <div className="production-error">
                                    {materialError}
                                </div>
                            ) : requirements.length === 0 ? (
                                <div className="production-error">
                                    This product has no active fabric
                                    requirements. Add its fabric
                                    requirements before creating
                                    a production order.
                                </div>
                            ) : (
                                <>
                                    <div className="production-material-summary">
                                        <div>
                                            <span>Total Fabrics</span>
                                            <strong>
                                                {materialPreview.length}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Stock Shortages</span>
                                            <strong>
                                                {totalShortages}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="production-table-wrapper">
                                        <table className="production-table">
                                            <thead>
                                                <tr>
                                                    <th>Fabric</th>
                                                    <th>Per Unit</th>
                                                    <th>Wastage</th>
                                                    <th>Base Required</th>
                                                    <th>Planned Quantity</th>
                                                    <th>Current Stock</th>
                                                    <th>Shortage</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {materialPreview.map(
                                                    (item) => (
                                                        <tr key={item.id}>
                                                            <td>
                                                                <strong>
                                                                    {item.fabric_name}
                                                                </strong>
                                                                <div className="production-pending">
                                                                    {item.fabric_code}
                                                                </div>
                                                            </td>

                                                            <td>
                                                                {formatQuantity(
                                                                    Number(item.quantity_per_unit)
                                                                )}{" "}
                                                                {item.fabric_unit}
                                                            </td>

                                                            <td>
                                                                {Number(
                                                                    item.wastage_percentage
                                                                )}%
                                                            </td>

                                                            <td>
                                                                {formatQuantity(
                                                                    item.base_quantity
                                                                )}{" "}
                                                                {item.fabric_unit}
                                                            </td>

                                                            <td>
                                                                <strong>
                                                                    {formatQuantity(
                                                                        item.planned_quantity
                                                                    )}
                                                                </strong>{" "}
                                                                {item.fabric_unit}
                                                            </td>

                                                            <td>
                                                                {formatQuantity(
                                                                    item.current_stock
                                                                )}{" "}
                                                                {item.fabric_unit}
                                                            </td>

                                                            <td>
                                                                {item.shortage > 0 ? (
                                                                    <span className="production-status late">
                                                                        Short by{" "}
                                                                        {formatQuantity(
                                                                            item.shortage
                                                                        )}{" "}
                                                                        {item.fabric_unit}
                                                                    </span>
                                                                ) : (
                                                                    <span className="production-status completed">
                                                                        Available
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    )
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {hasInsufficientStock && (
                                        <div className="production-stock-warning">
                                            <strong>
                                                Insufficient fabric stock
                                            </strong>
                                            <p>
                                                Some materials have less
                                                stock than the planned
                                                requirement. You can still
                                                create this order, but you
                                                cannot issue more fabric
                                                than the available stock.
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </section>

                        {/* ACTIONS */}

                        <div className="production-form-actions">
                            <button
                                type="button"
                                className="production-cancel-button"
                                onClick={() => navigate("/production")}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="production-create-button"
                                disabled={!canSubmit}
                            >
                                {saving
                                    ? "Creating..."
                                    : "Create Production Order"}
                            </button>
                        </div>
                    </form>
                )}
            </main>
        </div>
    );
}
