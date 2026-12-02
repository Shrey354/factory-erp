
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./Production.css";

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
}

type StatusFilter =
    | "ALL"
    | "PENDING"
    | "IN_PROGRESS"
    | "LATE"
    | "COMPLETED"
    | "CANCELLED";

function getList<T>(data: T[] | { results: T[] }): T[] {
    return Array.isArray(data) ? data : data.results;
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

export default function ProductionOrders() {
    const [orders, setOrders] = useState<ProductionOrder[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<StatusFilter>("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    async function loadOrders() {
        setLoading(true);
        setError("");

        try {
            const response = await api.get<
                ProductionOrder[] | { results: ProductionOrder[] }
            >("/production/production-orders/");

            setOrders(getList(response.data));
        } catch (err: any) {
            console.error("Failed to load production orders:", err);

            setError(
                err?.response?.data?.detail ||
                    "Could not load production orders. Check that Django is running and you are logged in."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadOrders();
    }, []);

    const filteredOrders = useMemo(() => {
        const term = search.trim().toLowerCase();

        return orders.filter((order) => {
            const matchesSearch =
                !term ||
                [
                    order.production_number,
                    order.customer_name,
                    order.product_name,
                ].some((value) =>
                    String(value ?? "").toLowerCase().includes(term)
                );

            const matchesStatus =
                statusFilter === "ALL" ||
                order.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    const totalOrders = orders.length;
    const inProgressOrders = orders.filter(
        (order) => order.status === "IN_PROGRESS"
    ).length;
    const completedOrders = orders.filter(
        (order) => order.status === "COMPLETED"
    ).length;
    const lateOrders = orders.filter(
        (order) =>
            order.status === "LATE" ||
            (order.days_late > 0 && order.status !== "COMPLETED")
    ).length;

    function getStatusClass(status: string) {
        return status.toLowerCase().replace("_", "-");
    }

    return (
        <div className="production-layout">
            <Sidebar />

            <main className="production-main">
                <header className="production-header">
                    <div>
                        <h1>Production</h1>
                        
                        <p>
                            Monitor and manage your factory production orders.
                        </p>
                    </div>
                </header>

                {/* SUMMARY CARDS */}

                <section className="production-summary">
                    <div className="production-summary-card">
                        <span>Total Orders</span>
                        <strong>{totalOrders}</strong>
                    </div>

                    <div className="production-summary-card">
                        <span>In Progress</span>
                        <strong>{inProgressOrders}</strong>
                    </div>

                    <div className="production-summary-card">
                        <span>Completed</span>
                        <strong>{completedOrders}</strong>
                    </div>

                    <div className="production-summary-card">
                        <span>Late Orders</span>
                        <strong>{lateOrders}</strong>
                    </div>
                </section>

                {/* PRODUCTION TABLE */}

                <section className="production-table-card">
                    <div className="production-toolbar">
                        <div>
                            <button
                                type="button"
                                className="production-create-button"
                                onClick={() => navigate("/production/create")}
                            >
                                + Create Production Order
                            </button>
                            <h2>Production Orders</h2>
                            <p>
                                View and track all your production orders.
                            </p>
                        </div>

                        <div className="production-filters">
                            <input
                                className="production-search"
                                type="search"
                                placeholder="Search order, product, customer..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />

                            <select
                                className="production-status-filter"
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(
                                        event.target.value as StatusFilter
                                    )
                                }
                            >
                                <option value="ALL">All Statuses</option>
                                <option value="PENDING">Pending</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="LATE">Late</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    {error && (
                        <div className="production-error">
                            {error}
                            <button
                                type="button"
                                onClick={() => void loadOrders()}
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {loading ? (
                        <p className="production-message">
                            Loading production orders...
                        </p>
                    ) : filteredOrders.length === 0 ? (
                        <div className="production-empty">
                            <h3>No production orders found</h3>
                            <p>
                                {search || statusFilter !== "ALL"
                                    ? "Try changing your search or status filter."
                                    : "Production orders will appear here once you create them."}
                            </p>
                        </div>
                    ) : (
                        <div className="production-table-wrapper">
                            <table className="production-table">
                                <thead>
                                    <tr>
                                        <th>Order Number</th>
                                        <th>Product</th>
                                        <th>Customer</th>
                                        <th>Quantity</th>
                                        <th>Progress</th>
                                        <th>Current Stage</th>
                                        <th>Due Date</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredOrders.map((order) => (
                                        <tr key={order.id}>
                                            <td className="production-number">
                                                {order.production_number}
                                            </td>

                                            <td className="production-product">
                                                {order.product_name}
                                            </td>

                                            <td>{order.customer_name}</td>

                                            <td>
                                                <strong>
                                                    {order.completed_quantity}
                                                </strong>
                                                {" / "}
                                                {order.quantity}
                                                <div className="production-pending">
                                                    {order.pending_quantity} pending
                                                </div>
                                            </td>

                                            <td>
                                                <div className="production-progress">
                                                    <div className="production-progress-track">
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
                                                    <span>
                                                        {order.progress_percentage}%
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                {order.current_stage_display}
                                            </td>

                                            <td>
                                                <span
                                                    className={
                                                        order.days_late > 0 &&
                                                        order.status !== "COMPLETED"
                                                            ? "production-due-date late"
                                                            : "production-due-date"
                                                    }
                                                >
                                                    {formatDate(order.due_date)}
                                                </span>

                                                {order.days_late > 0 &&
                                                    order.status !== "COMPLETED" && (
                                                        <div className="production-late-note">
                                                            {order.days_late} days late
                                                        </div>
                                                    )}
                                            </td>

                                            <td>
                                                <span
                                                    className={`production-status ${getStatusClass(
                                                        order.status
                                                    )}`}
                                                >
                                                    {order.status_display}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="production-view-button"
                                                    onClick={() =>
                                                        navigate(
                                                            `/production/${order.id}`
                                                        )
                                                    }
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && (
                        <div className="production-table-footer">
                            Showing {filteredOrders.length} of {orders.length} orders
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
