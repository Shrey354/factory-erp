
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";// Use the same API import path as Suppliers.tsx
import Sidebar from "../../components/Sidebar/Sidebar";
import "./CreateSupplier.css";

export default function CreateSupplier() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        code: "",
        company_name: "",
        contact_person: "",
        phone: "",
        email: "",
        address: "",
        pan_vat: "",
        supplier_type: "OTHER",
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

        if (!formData.code.trim() || !formData.company_name.trim()) {
            setError("Supplier code and company name are required.");
            return;
        }

        try {
            setLoading(true);

            await api.post("/suppliers/suppliers/", {
                ...formData,
                code: formData.code.trim(),
                company_name: formData.company_name.trim(),
            });

            navigate("/suppliers");
        } catch (err: any) {
            console.error("Error creating supplier:", err);

            const responseData = err.response?.data;

            if (responseData) {
                const messages = Object.entries(responseData).map(
                    ([field, value]) => {
                        const message = Array.isArray(value)
                            ? value.join(", ")
                            : String(value);

                        return `${field}: ${message}`;
                    }
                );

                setError(messages.join(" | "));
            } else {
                setError("Unable to create supplier. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-supplier-layout">
            <Sidebar />

            <main className="create-supplier-main">
                <div className="create-supplier-header">
                    <div>
                        <button
                            type="button"
                            className="supplier-back-button"
                            onClick={() => navigate("/suppliers")}
                        >
                            ← Back to Suppliers
                        </button>

                        <h1>Add Supplier</h1>
                        <p>Add a new supplier to your supplier database.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Basic Information */}
                    <section className="supplier-form-card">
                        <h2>Basic Information</h2>

                        <div className="supplier-form-grid">
                            <div className="supplier-form-group">
                                <label>Supplier Code *</label>
                                <input
                                    name="code"
                                    value={formData.code}
                                    onChange={handleChange}
                                    placeholder="e.g. SUP-001"
                                    required
                                />
                            </div>

                            <div className="supplier-form-group">
                                <label>Company Name *</label>
                                <input
                                    name="company_name"
                                    value={formData.company_name}
                                    onChange={handleChange}
                                    placeholder="Enter company name"
                                    required
                                />
                            </div>

                            <div className="supplier-form-group">
                                <label>Contact Person</label>
                                <input
                                    name="contact_person"
                                    value={formData.contact_person}
                                    onChange={handleChange}
                                    placeholder="Enter contact person"
                                />
                            </div>

                            <div className="supplier-form-group">
                                <label>Supplier Type</label>
                                <select
                                    name="supplier_type"
                                    value={formData.supplier_type}
                                    onChange={handleChange}
                                >
                                    <option value="FABRIC">Fabric</option>
                                    <option value="BUTTON">Button</option>
                                    <option value="ZIPPER">Zipper</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Contact Information */}
                    <section className="supplier-form-card">
                        <h2>Contact Information</h2>

                        <div className="supplier-form-grid">
                            <div className="supplier-form-group">
                                <label>Phone Number</label>
                                <input
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div className="supplier-form-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter email address"
                                />
                            </div>

                            <div className="supplier-form-group">
                                <label>PAN / VAT Number</label>
                                <input
                                    name="pan_vat"
                                    value={formData.pan_vat}
                                    onChange={handleChange}
                                    placeholder="Enter PAN/VAT number"
                                />
                            </div>

                            <div className="supplier-form-group full-width">
                                <label>Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter supplier address"
                                    rows={3}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Payment and Additional Details */}
                    <section className="supplier-form-card">
                        <h2>Payment & Additional Details</h2>

                        <div className="supplier-form-grid">
                            <div className="supplier-form-group full-width">
                                <label>Payment Terms</label>
                                <input
                                    name="payment_terms"
                                    value={formData.payment_terms}
                                    onChange={handleChange}
                                    placeholder="e.g. Cash, 15 days, 30 days"
                                />
                            </div>

                            <div className="supplier-form-group full-width">
                                <label>Notes</label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    placeholder="Additional supplier information..."
                                    rows={4}
                                />
                            </div>

                            <div className="supplier-active-checkbox">
                                <input
                                    type="checkbox"
                                    id="supplier_is_active"
                                    checked={formData.is_active}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            is_active: e.target.checked,
                                        }))
                                    }
                                />

                                <label htmlFor="supplier_is_active">
                                    Active Supplier
                                </label>
                            </div>
                        </div>
                    </section>

                    {error && (
                        <div className="supplier-form-error">
                            {error}
                        </div>
                    )}

                    <div className="supplier-form-actions">
                        <button
                            type="button"
                            className="supplier-cancel-button"
                            onClick={() => navigate("/suppliers")}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="supplier-save-button"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save Supplier"}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
