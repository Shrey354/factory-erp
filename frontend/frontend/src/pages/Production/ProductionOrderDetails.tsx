

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { FormEvent } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./Production.css";

interface MaterialPlan {
    id: number;
    fabric: number;
    fabric_name: string;
    fabric_code: string;
    fabric_unit: string;
    current_stock: string | number;
    quantity_per_unit: string | number;
    wastage_percentage: string | number;
    planned_quantity: string | number;
    issued_quantity: string | number;
    returned_quantity: string | number;
    consumed_quantity: string | number;
    wasted_quantity: string | number;
}

interface ProductionOrder {
    id: number;
    production_number: string;
    customer: number;
    customer_name: string;
    product: number;
    product_name: string;
    quantity: number;
    completed_quantity: number;
    pending_quantity: number;
    progress_percentage: number;
    status: string;
    status_display: string;
    current_stage: string;
    current_stage_display: string;
    production_date: string;
    due_date: string | null;
    days_late: number;
    material_plans: MaterialPlan[];
}
interface FabricOption {
    id: number;
    name: string;
    code: string;
    unit: string;
    is_active: boolean;
}

function formatDate(value: string | null): string {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatQuantity(value: string | number | undefined): string {
    const number = Number(value ?? 0);

    return Number.isFinite(number)
        ? number.toLocaleString("en-US", {
              maximumFractionDigits: 3,
          })
        : "0";
}

export default function ProductionOrderDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [order, setOrder] = useState<ProductionOrder | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [completedQuantity, setCompletedQuantity] = useState("");
    const [currentStage, setCurrentStage] = useState("PRODUCTION");
    const [saving, setSaving] = useState(false);
    const [updateError, setUpdateError] = useState("");
    const [updateSuccess, setUpdateSuccess] = useState("");

    // Fabric issue states
    const [selectedPlan, setSelectedPlan] = useState<MaterialPlan | null>(null);
    const [issueQuantity, setIssueQuantity] = useState("");
    const [issueReference, setIssueReference] = useState("");
    const [issueNotes, setIssueNotes] = useState("");
    const [issuing, setIssuing] = useState(false);
    const [issueError, setIssueError] = useState("");
    const [issueSuccess, setIssueSuccess] = useState("");

    const [selectedReturnPlan, setSelectedReturnPlan] =
        useState<MaterialPlan | null>(null);
    const [returnQuantity, setReturnQuantity] = useState("");
    const [returnReference, setReturnReference] = useState("");
    const [returnNotes, setReturnNotes] = useState("");
    const [returning, setReturning] = useState(false);
    const [returnError, setReturnError] = useState("");
    const [returnSuccess, setReturnSuccess] = useState("");

    // Add Material Plan states
    const [showMaterialForm, setShowMaterialForm] = useState(false);
    const [fabrics, setFabrics] = useState<FabricOption[]>([]);
    const [selectedFabric, setSelectedFabric] = useState("");
    const [quantityPerUnit, setQuantityPerUnit] = useState("");
    const [wastagePercentage, setWastagePercentage] = useState("0");
    const [materialSaving, setMaterialSaving] = useState(false);
    const [materialError, setMaterialError] = useState("");
    const [materialSuccess, setMaterialSuccess] = useState("");

        async function loadOrder() {
        if (!id) {
            setError("Production order ID is missing.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await api.get<ProductionOrder>(
                `/production/production-orders/${id}/`
            );

            setOrder(response.data);
            setCompletedQuantity(String(response.data.completed_quantity));
            setCurrentStage(response.data.current_stage);
        } catch (err: any) {
            console.error("Failed to load production order:", err);

            setError(
                err?.response?.data?.detail ||
                    "Could not load this production order."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadOrder();
    }, [id]);
    useEffect(() => {
        async function loadFabrics() {
            try {
                const response = await api.get(
                    "/fabrics/fabrics/?is_active=true"
                );

                const data = response.data.results ?? response.data;

                setFabrics(data.filter(
                    (fabric: FabricOption) => fabric.is_active
                ));
            } catch (err) {
                console.error("Failed to load fabrics:", err);
            }
        }

        void loadFabrics();
    }, []);

    async function handleAddMaterialPlan(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!order || !selectedFabric) return;

        setMaterialSaving(true);
        setMaterialError("");
        setMaterialSuccess("");

        try {
            await api.post("/production/material-plans/", {
                production_order: order.id,
                fabric: Number(selectedFabric),
                quantity_per_unit: quantityPerUnit,
                wastage_percentage: wastagePercentage,
            });

            setMaterialSuccess("Material requirement added successfully.");

            setSelectedFabric("");
            setQuantityPerUnit("");
            setWastagePercentage("0");
            setShowMaterialForm(false);

            await loadOrder();
        } catch (err: any) {
            console.error("Failed to add material plan:", err);

            const data = err?.response?.data;

            setMaterialError(
                data?.fabric?.[0] ||
                data?.production_order?.[0] ||
                data?.non_field_errors?.[0] ||
                data?.detail ||
                "Could not add material requirement."
            );
        } finally {
            setMaterialSaving(false);
        }
    }

    async function handleProgressUpdate(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!order) return;

        setSaving(true);
        setUpdateError("");
        setUpdateSuccess("");

        try {
            const response = await api.patch<ProductionOrder>(
                `/production/production-orders/${id}/`,
                {
                    completed_quantity: Number(completedQuantity),
                    current_stage: currentStage,
                }
            );

            setOrder(response.data);
            setCompletedQuantity(String(response.data.completed_quantity));
            setCurrentStage(response.data.current_stage);

            setUpdateSuccess("Production progress updated successfully.");
        } catch (err: any) {
            console.error("Failed to update production progress:", err);

            setUpdateError(
                err?.response?.data?.completed_quantity?.[0] ||
                    err?.response?.data?.detail ||
                    "Could not update production progress."
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleFabricIssue(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!selectedPlan) return;

        setIssuing(true);
        setIssueError("");
        setIssueSuccess("");

        try {
            await api.post("/fabrics/fabric-issues/", {
                production_material_plan: selectedPlan.id,
                quantity: issueQuantity,
                reference: issueReference,
                notes: issueNotes,
            });

            setIssueSuccess(
                `${selectedPlan.fabric_name} issued successfully.`
            );

            setSelectedPlan(null);
            setIssueQuantity("");
            setIssueReference("");
            setIssueNotes("");

            await loadOrder();
        } catch (err: any) {
            console.error("Failed to issue fabric:", err);

            const data = err?.response?.data;

            let errorMessage =
                "Could not issue fabric. Please check the quantity and available stock.";

            if (data) {
                if (typeof data === "string") {
                    errorMessage = data;
                } else {
                    const messages = Object.values(data)
                        .flatMap((value) =>
                            Array.isArray(value) ? value : [value]
                        )
                        .filter(
                            (value) =>
                                typeof value === "string" &&
                                value.trim().length > 0
                        );

                    if (messages.length > 0) {
                        errorMessage = messages.join(" ");
                    }
                }
            }

            setIssueError(errorMessage);
        }
    }
    async function handleFabricReturn(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!selectedReturnPlan) return;

        setReturning(true);
        setReturnError("");
        setReturnSuccess("");

        try {
            await api.post("/fabrics/fabric-returns/", {
                production_material_plan: selectedReturnPlan.id,
                quantity: returnQuantity,
                reference: returnReference,
                notes: returnNotes,
            });

            setReturnSuccess(
                `${selectedReturnPlan.fabric_name} returned successfully.`
            );

            setSelectedReturnPlan(null);
            setReturnQuantity("");
            setReturnReference("");
            setReturnNotes("");

            await loadOrder();
        } catch (err: any) {
            console.error("Failed to return fabric:", err);

            const data = err?.response?.data;

            setReturnError(
                data?.quantity?.[0] ||
                data?.production_material_plan?.[0] ||
                data?.detail ||
                data?.non_field_errors?.[0] ||
                "Could not return fabric. Please check the quantity."
            );
        } finally {
            setReturning(false);
        }
    }

    function getStatusClass(status: string) {
        return status.toLowerCase().replace("_", "-");
    }

    return (
        <div className="production-layout">
            <Sidebar />

            <main className="production-main">
                <button
                    type="button"
                    className="production-back-button"
                    onClick={() => navigate("/production")}
                >
                    ← Back to Production
                </button>

                {loading ? (
                    <p className="production-message">
                        Loading production order...
                    </p>
                ) : error ? (
                    <div className="production-error">
                        {error}
                        <button
                            type="button"
                            onClick={() => void loadOrder()}
                        >
                            Retry
                        </button>
                    </div>
                ) : order ? (
                    <>
                        <header className="production-header production-detail-header">
                            <div className="production-number">
                                <h1>{order.production_number}</h1>
                                
                            </div>

                            <span
                                className={`production-status ${getStatusClass(
                                    order.status
                                )}`}
                            >
                                {order.status_display}
                            </span>
                        </header>

                        <section className="production-detail-grid">
                            <div className="production-detail-card">
                                <span>Product</span>
                                <strong>{order.product_name}</strong>
                            </div>

                            <div className="production-detail-card">
                                <span>Customer</span>
                                <strong>{order.customer_name}</strong>
                            </div>

                            <div className="production-detail-card">
                                <span>Order Quantity</span>
                                <strong>
                                    {formatQuantity(order.quantity)}
                                </strong>
                            </div>

                            <div className="production-detail-card">
                                <span>Current Stage</span>
                                <strong>{order.current_stage_display}</strong>
                            </div>

                            <div className="production-detail-card">
                                <span>Production Date</span>
                                <strong>
                                    {formatDate(order.production_date)}
                                </strong>
                            </div>

                            <div className="production-detail-card">
                                <span>Due Date</span>
                                <strong>{formatDate(order.due_date)}</strong>
                            </div>
                        </section>

                        {/* Production Progress */}
                        <section className="production-detail-section">
                            <div className="production-section-heading">
                                <div>
                                    <h2>Production Progress</h2>
                                    <p>
                                        Quantity completed against the order
                                        quantity.
                                    </p>
                                </div>

                                <div className="production-progress-label">
                                    {order.status === "COMPLETED" ? (
                                        <span className="production-status completed">
                                            Completed
                                        </span>
                                    ) : (
                                        <strong>
                                            {order.progress_percentage}%
                                        </strong>
                                    )}
                                </div>
                            </div>

                            <div className="production-progress-track production-detail-progress">
                                <div
                                    className="production-progress-fill"
                                    style={{
                                        width: `${Math.min(
                                            Math.max(
                                                order.progress_percentage,
                                                0
                                            ),
                                            100
                                        )}%`,
                                    }}
                                />
                            </div>

                            <div className="production-quantity-summary">
                                <div>
                                    <span>Completed</span>
                                    <strong>
                                        {formatQuantity(
                                            order.completed_quantity
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>Pending</span>
                                    <strong>
                                        {formatQuantity(order.pending_quantity)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Total</span>
                                    <strong>
                                        {formatQuantity(order.quantity)}
                                    </strong>
                                </div>
                            </div>

                            {order.days_late > 0 &&
                                order.status !== "COMPLETED" && (
                                    <p className="production-late-note">
                                        This order is {order.days_late} days
                                        late.
                                    </p>
                                )}

                            <form
                                className="production-update-form"
                                onSubmit={handleProgressUpdate}
                            >
                                <h3>Update Production Progress</h3>

                                <div className="production-update-fields">
                                    <div className="production-form-group">
                                        <label htmlFor="completed-quantity">
                                            Completed Quantity
                                        </label>

                                        <input
                                            id="completed-quantity"
                                            type="number"
                                            min="0"
                                            max={order.quantity}
                                            value={completedQuantity}
                                            onChange={(event) =>
                                                setCompletedQuantity(
                                                    event.target.value
                                                )
                                            }
                                            required
                                        />

                                        <small>
                                            Maximum quantity: {order.quantity}
                                        </small>
                                    </div>

                                    <div className="production-form-group">
                                        <label htmlFor="current-stage">
                                            Current Production Stage
                                        </label>

                                        <select
                                            id="current-stage"
                                            value={currentStage}
                                            onChange={(event) =>
                                                setCurrentStage(
                                                    event.target.value
                                                )
                                            }
                                        >
                                            <option value="PRODUCTION">
                                                Production
                                            </option>
                                            <option value="CUTTING">
                                                Cutting
                                            </option>
                                            <option value="STITCHING">
                                                Stitching
                                            </option>
                                            <option value="WASHING">
                                                Washing
                                            </option>
                                            <option value="QC">
                                                Quality Control
                                            </option>
                                            <option value="PACKING">
                                                Packing
                                            </option>
                                            <option value="DISPATCH">
                                                Dispatch
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                {updateError && (
                                    <p className="production-update-error">
                                        {updateError}
                                    </p>
                                )}

                                {updateSuccess && (
                                    <p className="production-update-success">
                                        {updateSuccess}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    className="production-update-button"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save Progress"}
                                </button>
                            </form>
                        </section>

                        {/* Fabric Material Plans */}
                        <section className="production-detail-section">
                           <div className="production-section-heading">
                                <div>
                                    <h2>Fabric Material Plans</h2>
                                    <p>
                                        Fabric requirements and material usage
                                        for this order.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="production-update-button"
                                    onClick={() => {
                                        setShowMaterialForm(!showMaterialForm);
                                        setMaterialError("");
                                        setMaterialSuccess("");
                                    }}
                                >
                                    {showMaterialForm
                                        ? "Cancel"
                                        : "+ Add Material Requirement"}
                                </button>
                            </div>

                            {materialSuccess && (
                                <p className="production-update-success">
                                    {materialSuccess}
                                </p>
                            )}

                            {materialError && (
                                <p className="production-update-error">
                                    {materialError}
                                </p>
                            )}

                            {showMaterialForm && (
                                <form
                                    className="production-update-form"
                                    onSubmit={handleAddMaterialPlan}
                                >
                                    <h3>Add Production Material Plan</h3>

                                    <div className="production-update-fields">

                                        <div className="production-form-group">
                                            <label htmlFor="material-fabric">
                                                Select Fabric
                                            </label>

                                            <select
                                                id="material-fabric"
                                                value={selectedFabric}
                                                onChange={(event) =>
                                                    setSelectedFabric(event.target.value)
                                                }
                                                required
                                            >
                                                <option value="">Select fabric</option>

                                                {fabrics.map((fabric) => (
                                                    <option
                                                        key={fabric.id}
                                                        value={fabric.id}
                                                    >
                                                        {fabric.name} ({fabric.code})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="production-form-group">
                                            <label htmlFor="quantity-per-unit">
                                                Quantity Per Unit
                                            </label>

                                            <input
                                                id="quantity-per-unit"
                                                type="number"
                                                min="0.001"
                                                step="0.001"
                                                value={quantityPerUnit}
                                                onChange={(event) =>
                                                    setQuantityPerUnit(event.target.value)
                                                }
                                                placeholder="Enter quantity per product"
                                                required
                                            />
                                        </div>

                                        <div className="production-form-group">
                                            <label htmlFor="material-wastage">
                                                Wastage Percentage (%)
                                            </label>

                                            <input
                                                id="material-wastage"
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={wastagePercentage}
                                                onChange={(event) =>
                                                    setWastagePercentage(event.target.value)
                                                }
                                                required
                                            />
                                        </div>
                                    </div>

                                    {selectedFabric && quantityPerUnit && (
                                        <div className="production-detail-card">
                                            <span>Calculated Planned Quantity</span>

                                            <strong>
                                                {formatQuantity(
                                                    Number(order.quantity) *
                                                    Number(quantityPerUnit) *
                                                    (1 + Number(wastagePercentage || 0) / 100)
                                                )}{" "}
                                                {fabrics.find(
                                                    (fabric) =>
                                                        fabric.id === Number(selectedFabric)
                                                )?.unit}
                                            </strong>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        className="production-update-button"
                                        disabled={materialSaving}
                                    >
                                        {materialSaving
                                            ? "Saving..."
                                            : "Save Material Requirement"}
                                    </button>
                                </form>
                            )}

                            {!order.material_plans ||
                            order.material_plans.length === 0 ? (
                                <div className="production-empty">
                                    <h3>No material plans found</h3>
                                    <p>
                                        Material plans will appear here when
                                        they are created for this production
                                        order.
                                    </p>
                                </div>
                            ) : (
                                <div className="production-table-wrapper">
                                    <table className="production-table">
                                        <thead>
                                            <tr>
                                                <th>Fabric</th>
                                                <th>Per Unit</th>
                                                <th>Wastage %</th>
                                                <th>Planned</th>
                                                
                                                <th>Issued</th>
                                                <th>Consumed</th>
                                                <th>Returned</th>
                                                <th>Wasted</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {order.material_plans.map((plan) => {
                                                    const shortage = Math.max(
                                                        Number(plan.planned_quantity) - Number(plan.current_stock),
                                                        0
                                                    );

                                                    const hasShortage = shortage > 0;
                                                    const returnableQuantity =
                                                        Number(plan.issued_quantity || 0) -
                                                        Number(plan.returned_quantity || 0) -
                                                        Number(plan.consumed_quantity || 0) -
                                                        Number(plan.wasted_quantity || 0);

                                                    return (
                                                    <tr key={plan.id}>
                                                        <td>
                                                            <strong>
                                                                {plan.fabric_name}
                                                            </strong>
                                                            <div className="production-pending">
                                                                {plan.fabric_code}
                                                            </div>
                                                        </td>

                                                        <td>
                                                            {formatQuantity(
                                                                plan.quantity_per_unit
                                                            )} {plan.fabric_unit}
                                                        </td>

                                                        <td>
                                                            {formatQuantity(
                                                                plan.wastage_percentage
                                                            )}
                                                            %
                                                        </td>

                                                        <td>
                                                            {formatQuantity(
                                                                plan.planned_quantity
                                                            )} {plan.fabric_unit}
                                                        </td>
                                                        

                                                        <td>
                                                            {formatQuantity(
                                                                plan.issued_quantity
                                                            )}
                                                        </td>

                                                        <td>
                                                            {formatQuantity(
                                                                plan.consumed_quantity
                                                            )}
                                                        </td>

                                                        <td>
                                                            {formatQuantity(
                                                                plan.returned_quantity
                                                            )}
                                                        </td>

                                                        <td>
                                                            {formatQuantity(
                                                                plan.wasted_quantity
                                                            )}
                                                        </td>

                                                        <td>
                                                            <div className="production-material-actions">
                                                                <button
                                                                    type="button"
                                                                    className="production-material-action-button issue"
                                                                    disabled={
                                                                        Number(
                                                                            plan.planned_quantity
                                                                        ) -
                                                                            Number(
                                                                                plan.issued_quantity
                                                                            ) <=
                                                                        0
                                                                    }
                                                                    onClick={() => {
                                                                        setSelectedPlan(
                                                                            plan
                                                                        );
                                                                        setIssueQuantity(
                                                                            ""
                                                                        );
                                                                        setIssueReference(
                                                                            ""
                                                                        );
                                                                        setIssueNotes(
                                                                            ""
                                                                        );
                                                                        setIssueError(
                                                                            ""
                                                                        );
                                                                        setIssueSuccess(
                                                                            ""
                                                                        );
                                                                    }}
                                                                >
                                                                    Issue Fabric
                                                                </button>
                                                                                                                                <button
                                                                    type="button"
                                                                    className="production-material-action-button return"
                                                                    onClick={() => {
                                                                        setSelectedReturnPlan(plan);
                                                                        setReturnQuantity("");
                                                                        setReturnReference("");
                                                                        setReturnNotes("");
                                                                        setReturnError("");
                                                                        setReturnSuccess("");
                                                                    }}
                                                                >
                                                                    Return Fabric
                                                                </button>
                            
                                                                                                                            </div>
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {issueSuccess && (
                                <p className="production-update-success">
                                    {issueSuccess}
                                </p>
                            )}

                            {issueError && (
                                <p className="production-update-error">
                                    {issueError}
                                </p>
                            )}

                            {selectedPlan && (
                                <form
                                    className="production-update-form"
                                    onSubmit={handleFabricIssue}
                                >
                                    <h3>
                                        Issue Fabric: {selectedPlan.fabric_name}
                                    </h3>

                                    <p>
                                        Remaining planned quantity:{" "}
                                        <strong>
                                            {formatQuantity(
                                                Number(
                                                    selectedPlan.planned_quantity
                                                ) -
                                                    Number(
                                                        selectedPlan.issued_quantity
                                                    )
                                            )}{" "}
                                            {selectedPlan.fabric_unit}
                                        </strong>
                                    </p>

                                    <div className="production-update-fields">
                                        <div className="production-form-group">
                                            <label htmlFor="issue-quantity">
                                                Issue Quantity
                                            </label>

                                            <input
                                                id="issue-quantity"
                                                type="number"
                                                min="0.001"
                                                step="0.001"
                                                max={Math.max(
                                                    Number(
                                                        selectedPlan.planned_quantity
                                                    ) -
                                                        Number(
                                                            selectedPlan.issued_quantity
                                                        ),
                                                    0
                                                )}
                                                value={issueQuantity}
                                                onChange={(event) =>
                                                    setIssueQuantity(
                                                        event.target.value
                                                    )
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="production-form-group">
                                            <label htmlFor="issue-reference">
                                                Reference
                                            </label>

                                            <input
                                                id="issue-reference"
                                                type="text"
                                                value={issueReference}
                                                onChange={(event) =>
                                                    setIssueReference(
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="e.g. ISS-001"
                                            />
                                        </div>

                                        <div className="production-form-group">
                                            <label htmlFor="issue-notes">
                                                Notes
                                            </label>

                                            <input
                                                id="issue-notes"
                                                type="text"
                                                value={issueNotes}
                                                onChange={(event) =>
                                                    setIssueNotes(
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Optional notes"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="production-update-button"
                                        disabled={issuing}
                                    >
                                        {issuing
                                            ? "Issuing..."
                                            : "Confirm Issue"}
                                    </button>

                                    <button
                                        type="button"
                                        className="production-back-button"
                                        onClick={() => {
                                            setSelectedPlan(null);
                                            setIssueError("");
                                        }}
                                        disabled={issuing}
                                    >
                                        Cancel
                                    </button>
                                </form>
                            )}
                            {selectedReturnPlan && (
                                <p style={{ color: "green", fontWeight: "bold" }}>
                                    Return form state active: {selectedReturnPlan.fabric_name}
                                </p>
                            )}
                            {returnSuccess && (
                                <p className="production-update-success">
                                    {returnSuccess}
                                </p>
                            )}

                        {returnError && (
                            <p className="production-update-error">
                                {returnError}
                            </p>
                        )}

                        {selectedReturnPlan && (
                            <form
                                className="production-update-form"
                                onSubmit={handleFabricReturn}
                            >
                                <h3>Return Fabric: {selectedReturnPlan.fabric_name}</h3>

                                <p>
                                    Returnable quantity:{" "}
                                    <strong>
                                        {formatQuantity(
                                            Number(selectedReturnPlan.issued_quantity) -
                                            Number(selectedReturnPlan.returned_quantity) -
                                            Number(selectedReturnPlan.consumed_quantity) -
                                            Number(selectedReturnPlan.wasted_quantity)
                                        )}{" "}
                                        {selectedReturnPlan.fabric_unit}
                                    </strong>
                                </p>

                                <div className="production-update-fields">
                                    <div className="production-form-group">
                                        <label htmlFor="return-quantity">Return Quantity</label>
                                        <input
                                            id="return-quantity"
                                            type="number"
                                            min="0.001"
                                            step="0.001"
                                            max={Math.max(
                                                Number(selectedReturnPlan.issued_quantity) -
                                                Number(selectedReturnPlan.returned_quantity) -
                                                Number(selectedReturnPlan.consumed_quantity) -
                                                Number(selectedReturnPlan.wasted_quantity),
                                                0
                                            )}
                                            value={returnQuantity}
                                            onChange={(event) =>
                                                setReturnQuantity(event.target.value)
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="production-form-group">
                                        <label htmlFor="return-reference">Reference</label>
                                        <input
                                            id="return-reference"
                                            type="text"
                                            value={returnReference}
                                            onChange={(event) =>
                                                setReturnReference(event.target.value)
                                            }
                                            placeholder="e.g. RET-001"
                                        />
                                    </div>

                                    <div className="production-form-group">
                                        <label htmlFor="return-notes">Notes</label>
                                        <input
                                            id="return-notes"
                                            type="text"
                                            value={returnNotes}
                                            onChange={(event) =>
                                                setReturnNotes(event.target.value)
                                            }
                                            placeholder="Optional notes"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="production-update-button"
                                    disabled={returning}
                                >
                                    {returning ? "Returning..." : "Confirm Return"}
                                </button>

                                <button
                                    type="button"
                                    className="production-back-button"
                                    onClick={() => {
                                        setSelectedReturnPlan(null);
                                        setReturnError("");
                                    }}
                                    disabled={returning}
                                >
                                    Cancel
                                </button>
                            </form>
                        )}


                        </section>
                    </>
                ) : null}
            </main>
        </div>
    );
}
