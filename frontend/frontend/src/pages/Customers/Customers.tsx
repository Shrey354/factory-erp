
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios"; // Keep the same import path used in Orders.tsx
import Sidebar from "../../components/Sidebar/Sidebar";
import "./Customers.css";

interface Customer {
    id: number;
    code: string;
    name: string;
    company: string;
    phone: string;
    email: string;
    address: string;
    pan_vat: string;
    customer_type: string;
    payment_terms: string;
    notes: string;
    is_active: boolean;
    created_at: string;
}

export default function Customers() {
    const navigate = useNavigate();

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                setLoading(true);
                const response = await api.get("/customers/customers/");

                const data = response.data;
                setCustomers(Array.isArray(data) ? data : data.results || []);
            } catch (err) {
                console.error("Error fetching customers:", err);
                setError("Unable to load customers.");
            } finally {
                setLoading(false);
            }
        };

        fetchCustomers();
    }, []);

    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                customer.code?.toLowerCase().includes(searchText) ||
                customer.name?.toLowerCase().includes(searchText) ||
                customer.company?.toLowerCase().includes(searchText) ||
                customer.phone?.toLowerCase().includes(searchText) ||
                customer.email?.toLowerCase().includes(searchText) ||
                customer.pan_vat?.toLowerCase().includes(searchText);

            const matchesType =
                typeFilter === "ALL" ||
                customer.customer_type === typeFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && customer.is_active) ||
                (statusFilter === "INACTIVE" && !customer.is_active);

            return matchesSearch && matchesType && matchesStatus;
        });
    }, [customers, search, typeFilter, statusFilter]);

    return (
        <div className="customers-layout">
            <Sidebar />

            <main className="customers-main">
                <div className="customers-header">
                    <div>
                        <h1>Customers</h1>
                        <p>Manage your retail and wholesale customers.</p>
                    </div>

                    <button
                        className="add-customer-button"
                        onClick={() => navigate("/customers/create")}
                    >
                        + Add Customer
                    </button>
                </div>

                <section className="customers-card">
                    <div className="customers-toolbar">
                        <input
                            type="text"
                            placeholder="Search by name, code, phone, company..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="customer-search"
                        />

                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="customer-filter"
                        >
                            <option value="ALL">All Types</option>
                            <option value="RETAIL">Retail</option>
                            <option value="WHOLESALE">Wholesale</option>
                            <option value="OTHER">Other</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="customer-filter"
                        >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>
                    </div>

                    {loading ? (
                        <p className="customers-message">Loading customers...</p>
                    ) : error ? (
                        <p className="customers-error">{error}</p>
                    ) : (
                        <div className="customers-table-wrapper">
                            <table className="customers-table">
                                <thead>
                                    <tr>
                                        <th>Customer Code</th>
                                        <th>Customer Name</th>
                                        <th>Company</th>
                                        <th>Phone</th>
                                        <th>Email</th>
                                        <th>Customer Type</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredCustomers.length > 0 ? (
                                        filteredCustomers.map((customer) => (
                                            <tr key={customer.id}>
                                                <td>{customer.code}</td>
                                                <td className="customer-name">
                                                    {customer.name}
                                                </td>
                                                <td>{customer.company || "—"}</td>
                                                <td>{customer.phone || "—"}</td>
                                                <td>{customer.email || "—"}</td>
                                                <td>
                                                    {customer.customer_type}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`customer-status ${
                                                            customer.is_active
                                                                ? "active"
                                                                : "inactive"
                                                        }`}
                                                    >
                                                        {customer.is_active
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="empty-customers">
                                                No customers found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="customers-footer">
                        Showing {filteredCustomers.length} of {customers.length} customers
                    </div>
                </section>
            </main>
        </div>
    );
}
