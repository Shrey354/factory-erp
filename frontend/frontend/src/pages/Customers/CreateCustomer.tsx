
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios"; // Use the same API import path as Customers.tsx
import Sidebar from "../../components/Sidebar/Sidebar";
import "./CreateCustomer.css";

export default function CreateCustomer() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        code: "",
        name: "",
        company: "",
        phone: "",
        email: "",
        address: "",
        pan_vat: "",
        customer_type: "RETAIL",
        payment_terms: "",
        notes: "",
        is_active: true,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!formData.code.trim() || !formData.name.trim()) {
            setError("Customer code and customer name are required.");
            return;
        }

        try {
            setLoading(true);

            await api.post("/customers/customers/", {
                ...formData,
                code: formData.code.trim(),
                name: formData.name.trim(),
            });

            navigate("/customers");
        } catch (err: any) {
            console.error("Error creating customer:", err);

            const responseData = err.response?.data;

            if (responseData) {
                const messages = Object.entries(responseData)
                    .map(([field, value]) => {
                        const message = Array.isArray(value)
                            ? value.join(", ")
                            : String(value);

                        return `${field}: ${message}`;
                    });

                setError(messages.join(" | "));
            } else {
                setError("Unable to create customer. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-customer-layout">
            <Sidebar />

            <main className="create-customer-main">
                <div className="create-customer-header">
                    <div>
                        <button
                            type="button"
                            className="customer-back-button"
                            onClick={() => navigate("/customers")}
                        >
                            ← Back to Customers
                        </button>

                        <h1>Add Customer</h1>
                        <p>Add a new customer to your customer database.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <section className="customer-form-card">
                        <h2>Basic Information</h2>

                        <div className="customer-form-grid">
                            <div className="customer-form-group">
                                <label>Customer Code *</label>
                                <input
                                    name="code"
                                    value={formData.code}
                                    onChange={handleChange}
                                    placeholder="e.g. CUST-001"
                                    required
                                />
                            </div>

                            <div className="customer-form-group">
                                <label>Customer Name *</label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter customer name"
                                    required
                                />
                            </div>

                            <div className="customer-form-group">
                                <label>Company Name</label>
                                <input
                                    name="company"
                                    value={formData.company}
                                    onChange={handleChange}
                                    placeholder="Enter company name"
                                />
                            </div>

                            <div className="customer-form-group">
                                <label>Customer Type</label>
                                <select
                                    name="customer_type"
                                    value={formData.customer_type}
                                    onChange={handleChange}
                                >
                                    <option value="RETAIL">Retail</option>
                                    <option value="WHOLESALE">Wholesale</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <section className="customer-form-card">
                        <h2>Contact Information</h2>

                        <div className="customer-form-grid">
                            <div className="customer-form-group">
                                <label>Phone Number</label>
                                <input
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div className="customer-form-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter email address"
                                />
                            </div>

                            <div className="customer-form-group full-width">
                                <label>Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter customer address"
                                    rows={3}
                                />
                            </div>

                            <div className="customer-form-group">
                                <label>PAN / VAT Number</label>
                                <input
                                    name="pan_vat"
                                    value={formData.pan_vat}
                                    onChange={handleChange}
                                    placeholder="Enter PAN/VAT number"
                                />
                            </div>
                        </div>
                    </section>

                    <section className="customer-form-card">
                        <h2>Payment & Additional Details</h2>

                        <div className="customer-form-grid">
                            <div className="customer-form-group full-width">
                                <label>Payment Terms</label>
                                <input
                                    name="payment_terms"
                                    value={formData.payment_terms}
                                    onChange={handleChange}
                                    placeholder="e.g. Cash, 15 days, 30 days"
                                />
                            </div>

                            <div className="customer-form-group full-width">
                                <label>Notes</label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    placeholder="Additional customer information..."
                                    rows={4}
                                />
                            </div>

                            <div className="customer-active-checkbox">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={formData.is_active}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            is_active: e.target.checked,
                                        }))
                                    }
                                />
                                <label htmlFor="is_active">
                                    Active Customer
                                </label>
                            </div>
                        </div>
                    </section>

                    {error && (
                        <div className="customer-form-error">
                            {error}
                        </div>
                    )}

                    <div className="customer-form-actions">
                        <button
                            type="button"
                            className="customer-cancel-button"
                            onClick={() => navigate("/customers")}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="customer-save-button"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save Customer"}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
