
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios"; // Use the same API import path as Orders.tsx
import Sidebar from "../../components/Sidebar/Sidebar";
import "./OrderDetails.css";

interface OrderItem {
    id: number;
    product: number;
    product_name: string;
    quantity: number;
    unit_price: string | number;
    subtotal: string | number;
}

interface Order {
    id: number;
    order_number: string;
    customer: number;
    customer_name: string;
    order_date: string;
    expected_delivery_date: string | null;
    notes: string;
    total_amount: string | number;
    status: string;
    status_display: string;
    items: OrderItem[];
}

export default function OrderDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/orders/orders/${id}/`);
                setOrder(response.data);
            } catch (err) {
                console.error("Error fetching order:", err);
                setError("Unable to load order details.");
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchOrder();
    }, [id]);

    const formatDate = (date: string | null) => {
        if (!date) return "—";
        return new Date(date).toLocaleDateString();
    };

    const formatAmount = (amount: string | number) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    if (loading) {
        return (
            <div className="order-details-layout">
                <Sidebar />
                <main className="order-details-main">
                    <p>Loading order details...</p>
                </main>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="order-details-layout">
                <Sidebar />
                <main className="order-details-main">
                    <p className="order-error">{error || "Order not found."}</p>
                    <button onClick={() => navigate("/orders")}>
                        Back to Orders
                    </button>
                </main>
            </div>
        );
    }

    return (
        <div className="order-details-layout">
            <Sidebar />

            <main className="order-details-main">
                <div className="order-details-header">
                    <div>
                        <button
                            className="back-button"
                            onClick={() => navigate("/orders")}
                        >
                            ← Back to Orders
                        </button>

                        <h1>Order Details</h1>
                        <p>Order #{order.order_number}</p>
                    </div>

                    <span className={`order-status ${order.status.toLowerCase()}`}>
                        {order.status_display || order.status}
                    </span>
                </div>

                <section className="order-info-card">
                    <h2>Order Information</h2>

                    <div className="order-info-grid">
                        <div>
                            <label>Order Number</label>
                            <p>{order.order_number}</p>
                        </div>

                        <div>
                            <label>Customer</label>
                            <p>{order.customer_name}</p>
                        </div>

                        <div>
                            <label>Order Date</label>
                            <p>{formatDate(order.order_date)}</p>
                        </div>

                        <div>
                            <label>Expected Delivery</label>
                            <p>{formatDate(order.expected_delivery_date)}</p>
                        </div>

                        <div>
                            <label>Order Status</label>
                            <p>{order.status_display || order.status}</p>
                        </div>
                    </div>

                    {order.notes && (
                        <div className="order-notes">
                            <label>Notes</label>
                            <p>{order.notes}</p>
                        </div>
                    )}
                </section>

                <section className="order-items-card">
                    <h2>Order Items</h2>

                    <div className="order-table-wrapper">
                        <table className="order-details-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Unit Price</th>
                                    <th>Subtotal</th>
                                </tr>
                            </thead>

                            <tbody>
                                {order.items?.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.product_name}</td>
                                        <td>{item.quantity}</td>
                                        <td>Rs. {formatAmount(item.unit_price)}</td>
                                        <td>Rs. {formatAmount(item.subtotal)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="order-total">
                        <span>Total Amount</span>
                        <strong>Rs. {formatAmount(order.total_amount)}</strong>
                    </div>
                </section>
            </main>
        </div>
    );
}
