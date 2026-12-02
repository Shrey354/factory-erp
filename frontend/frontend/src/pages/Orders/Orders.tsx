
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import "./Orders.css";
import Sidebar from "../../components/Sidebar/Sidebar";

interface Order {
    id: number;
    order_number: string;
    customer: number;
    customer_name: string;
    order_date: string;
    expected_delivery_date: string | null;
    total_amount: string | number;
    status: string;
    status_display: string;
    items: {
        id: number;
        product: number;
        product_name: string;
        quantity: number;
        unit_price: string | number;
        subtotal: string | number;
    }[];
}

const statusOptions = [
    "ALL",
    "PENDING",
    "PROCESSING",
    "COMPLETED",
    "DISPATCHED",
    "CANCELLED",
];

function Orders() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("ALL");

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/orders/orders/");

            // Supports both paginated and non-paginated DRF responses
            const data = response.data;

            setOrders(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data.results)
                    ? data.results
                    : []
            );
        } catch (err: any) {
            console.error("Failed to fetch orders:", err);
            console.error("Response:", err?.response?.data);

            setError(
                err?.response?.data?.detail ||
                "Unable to load orders. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const matchesSearch =
                order.order_number
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                (order.customer_name || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesStatus =
                selectedStatus === "ALL" ||
                order.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, selectedStatus]);

    const formatCurrency = (amount: string | number) => {
        return `Rs. ${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    const formatDate = (date: string) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-GB");
    };

    const getStatusClass = (status: string) => {
        return `order-status order-status-${status.toLowerCase()}`;
    };

    return (
        <div className="orders-layout">

            <Sidebar />

            <main className="orders-main">

                <div className="orders-header">
                    <div>
                        <h1>Orders</h1>
                        <p>Manage customer orders and track their progress.</p>
                    </div>

                    <button
                        className="create-order-button"
                        onClick={() => navigate("/orders/create")}
                    >
                        + Create Order
                    </button>
                </div>

                <div className="orders-toolbar">

                    <input
                        type="text"
                        placeholder="Search order number or customer..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="orders-search"
                    />

                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="orders-status-filter"
                    >
                        {statusOptions.map((status) => (
                            <option key={status} value={status}>
                                {status === "ALL"
                                    ? "All Statuses"
                                    : status.charAt(0) +
                                    status.slice(1).toLowerCase()}
                            </option>
                        ))}
                    </select>

                    <button
                        className="orders-refresh-button"
                        onClick={fetchOrders}
                    >
                        Refresh
                    </button>

                </div>

                <div className="orders-table-container">

                    {loading ? (
                        <div className="orders-message">
                            Loading orders...
                        </div>
                    ) : error ? (
                        <div className="orders-error">
                            {error}
                            <button onClick={fetchOrders}>Retry</button>
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        <div className="orders-message">
                            No orders found.
                        </div>
                    ) : (
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Order Number</th>
                                    <th>Customer</th>
                                    <th>Order Date</th>
                                    <th>Delivery Date</th>
                                    <th>Items</th>
                                    <th>Total Amount</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="order-number">
                                            {order.order_number}
                                        </td>
                                        <td>{order.customer_name}</td>
                                        <td>{formatDate(order.order_date)}</td>
                                        <td>
                                            {order.expected_delivery_date
                                                ? formatDate(order.expected_delivery_date)
                                                : "-"}
                                        </td>
                                        <td>{order.items?.length || 0}</td>
                                        <td className="order-amount">
                                            {formatCurrency(order.total_amount)}
                                        </td>
                                        <td>
                                            <span className={getStatusClass(order.status)}>
                                                {order.status_display || order.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="view-order-button"
                                                onClick={() =>
                                                    navigate(`/orders/${order.id}`)
                                                }
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                </div>

                <div className="orders-footer">
                    Showing {filteredOrders.length} of {orders.length} orders
                </div>

            </main>
        </div>
    );
}

export default Orders;
