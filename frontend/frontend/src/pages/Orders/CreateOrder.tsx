
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar/Sidebar";
import "./CreateOrder.css";

interface Customer {
    id: number;
    name: string;
}

interface Product {
    id: number;
    name: string;
}

interface OrderItem {
    product: string;
    quantity: number;
    unit_price: string;
}

function CreateOrder() {
    const navigate = useNavigate();

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    const [orderNumber, setOrderNumber] = useState("");
    const [customer, setCustomer] = useState("");
    const [deliveryDate, setDeliveryDate] = useState("");
    const [notes, setNotes] = useState("");
    const [status, setStatus] = useState("PENDING");

    const [items, setItems] = useState<OrderItem[]>([
        { product: "", quantity: 1, unit_price: "" },
    ]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchCustomers();
        fetchProducts();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await api.get("/customers/customers/");
            const data = response.data;

            setCustomers(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            console.error("Failed to fetch customers:", err);
        }
    };

    const fetchProducts = async () => {
        try {
            const response = await api.get("/products/products/");
            const data = response.data;

            setProducts(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (err) {
            console.error("Failed to fetch products:", err);
        }
    };

    const handleItemChange = (
        index: number,
        field: keyof OrderItem,
        value: string | number
    ) => {
        const updatedItems = [...items];

        updatedItems[index] = {
            ...updatedItems[index],
            [field]: value,
        };

        setItems(updatedItems);
    };

    const addItem = () => {
        setItems([
            ...items,
            { product: "", quantity: 1, unit_price: "" },
        ]);
    };

    const removeItem = (index: number) => {
        if (items.length === 1) return;

        setItems(items.filter((_, i) => i !== index));
    };

    const calculateSubtotal = (item: OrderItem) => {
        return (
            Number(item.quantity || 0) *
            Number(item.unit_price || 0)
        );
    };

    const totalAmount = items.reduce(
        (total, item) => total + calculateSubtotal(item),
        0
    );

    const formatCurrency = (amount: number) => {
        return `Rs. ${amount.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!orderNumber.trim()) {
            setError("Please enter an order number.");
            return;
        }

        if (!customer) {
            setError("Please select a customer.");
            return;
        }

        if (items.some(item => !item.product)) {
            setError("Please select a product for every order item.");
            return;
        }

        if (items.some(item =>
            Number(item.quantity) <= 0 ||
            Number(item.unit_price) < 0 ||
            item.unit_price === ""
        )) {
            setError("Please enter valid quantities and unit prices.");
            return;
        }

        try {
            setLoading(true);

            const payload = {
                order_number: orderNumber.trim(),
                customer: Number(customer),
                expected_delivery_date: deliveryDate || null,
                notes,
                status,
                items: items.map(item => ({
                    product: Number(item.product),
                    quantity: Number(item.quantity),
                    unit_price: Number(item.unit_price).toFixed(2),
                })),
            };

            await api.post("/orders/orders/", payload);

            navigate("/orders");

        } catch (err: any) {
            console.error("Failed to create order:", err);
            console.error("Response:", err?.response?.data);

            const data = err?.response?.data;

            if (data && typeof data === "object") {
                const messages = Object.values(data)
                    .flatMap(value =>
                        Array.isArray(value) ? value : [value]
                    )
                    .filter(value => typeof value === "string");

                setError(
                    messages.join(" ") ||
                    "Unable to create order. Please check your information."
                );
            } else {
                setError("Unable to create order. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-order-layout">

            <Sidebar />

            <main className="create-order-main">

                <div className="create-order-header">
                    <div>
                        <h1>Create Order</h1>
                        <p>Create and manage a new customer order.</p>
                    </div>

                    <button
                        type="button"
                        className="back-orders-button"
                        onClick={() => navigate("/orders")}
                    >
                        Back to Orders
                    </button>
                </div>

                <form onSubmit={handleSubmit}>

                    <section className="order-form-section">

                        <h2>Order Information</h2>

                        <div className="order-form-grid">

                            <div className="order-form-field">
                                <label>Order Number *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. ORD-2026-001"
                                    value={orderNumber}
                                    onChange={e => setOrderNumber(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="order-form-field">
                                <label>Customer *</label>
                                <select
                                    value={customer}
                                    onChange={e => setCustomer(e.target.value)}
                                    required
                                >
                                    <option value="">Select Customer</option>
                                    {customers.map(item => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="order-form-field">
                                <label>Expected Delivery Date</label>
                                <input
                                    type="date"
                                    value={deliveryDate}
                                    onChange={e => setDeliveryDate(e.target.value)}
                                />
                            </div>

                            <div className="order-form-field">
                                <label>Status</label>
                                <select
                                    value={status}
                                    onChange={e => setStatus(e.target.value)}
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="PROCESSING">Processing</option>
                                </select>
                            </div>

                            <div className="order-form-field full-width">
                                <label>Notes</label>
                                <textarea
                                    placeholder="Enter order requirements..."
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                    rows={3}
                                />
                            </div>

                        </div>
                    </section>

                    <section className="order-form-section">

                        <div className="order-items-header">
                            <div>
                                <h2>Order Items</h2>
                                <p>Add products and specify quantities.</p>
                            </div>

                            <button
                                type="button"
                                className="add-order-item-button"
                                onClick={addItem}
                            >
                                + Add Product
                            </button>
                        </div>

                        <div className="order-items-table-container">

                            <table className="order-items-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Quantity</th>
                                        <th>Unit Price (Rs.)</th>
                                        <th>Subtotal</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {items.map((item, index) => (
                                        <tr key={index}>

                                            <td>
                                                <select
                                                    value={item.product}
                                                    onChange={e =>
                                                        handleItemChange(
                                                            index,
                                                            "product",
                                                            e.target.value
                                                        )
                                                    }
                                                    required
                                                >
                                                    <option value="">
                                                        Select Product
                                                    </option>

                                                    {products.map(product => (
                                                        <option
                                                            key={product.id}
                                                            value={product.id}
                                                        >
                                                            {product.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={e =>
                                                        handleItemChange(
                                                            index,
                                                            "quantity",
                                                            Number(e.target.value)
                                                        )
                                                    }
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    placeholder="0.00"
                                                    value={item.unit_price}
                                                    onChange={e =>
                                                        handleItemChange(
                                                            index,
                                                            "unit_price",
                                                            e.target.value
                                                        )
                                                    }
                                                    required
                                                />
                                            </td>

                                            <td className="item-subtotal">
                                                {formatCurrency(
                                                    calculateSubtotal(item)
                                                )}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="remove-order-item-button"
                                                    onClick={() => removeItem(index)}
                                                    disabled={items.length === 1}
                                                >
                                                    Remove
                                                </button>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                        </div>

                        <div className="order-total">
                            <span>Total Amount</span>
                            <strong>{formatCurrency(totalAmount)}</strong>
                        </div>

                    </section>

                    {error && (
                        <div className="create-order-error">
                            {error}
                        </div>
                    )}

                    <div className="create-order-actions">

                        <button
                            type="button"
                            className="cancel-order-button"
                            onClick={() => navigate("/orders")}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-order-button"
                            disabled={loading}
                        >
                            {loading ? "Creating..." : "Create Order"}
                        </button>

                    </div>

                </form>

            </main>
        </div>
    );
}

export default CreateOrder;
