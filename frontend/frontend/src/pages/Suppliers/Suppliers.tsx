
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios"; // Use the same API import path as Customers.tsx
import Sidebar from "../../components/Sidebar/Sidebar";
import "./Suppliers.css";

interface Supplier {
    id: number;
    code: string;
    company_name: string;
    contact_person: string;
    phone: string;
    email: string;
    address: string;
    pan_vat: string;
    supplier_type: string;
    payment_terms: string;
    notes: string;
    is_active: boolean;
    created_at: string;
}

export default function Suppliers() {
    const navigate = useNavigate();

    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSuppliers = async () => {
            try {
                setLoading(true);

                const response = await api.get("/suppliers/suppliers/");
                const data = response.data;

                setSuppliers(
                    Array.isArray(data) ? data : data.results || []
                );
            } catch (err) {
                console.error("Error fetching suppliers:", err);
                setError("Unable to load suppliers.");
            } finally {
                setLoading(false);
            }
        };

        fetchSuppliers();
    }, []);

    const filteredSuppliers = useMemo(() => {
        return suppliers.filter((supplier) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                supplier.code?.toLowerCase().includes(searchText) ||
                supplier.company_name?.toLowerCase().includes(searchText) ||
                supplier.contact_person?.toLowerCase().includes(searchText) ||
                supplier.phone?.toLowerCase().includes(searchText) ||
                supplier.email?.toLowerCase().includes(searchText) ||
                supplier.pan_vat?.toLowerCase().includes(searchText);

            const matchesType =
                typeFilter === "ALL" ||
                supplier.supplier_type === typeFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && supplier.is_active) ||
                (statusFilter === "INACTIVE" && !supplier.is_active);

            return matchesSearch && matchesType && matchesStatus;
        });
    }, [suppliers, search, typeFilter, statusFilter]);

    return (
        <div className="suppliers-layout">
            <Sidebar />

            <main className="suppliers-main">
                <div className="suppliers-header">
                    <div>
                        <h1>Suppliers</h1>
                        <p>Manage your fabric, button, zipper and other suppliers.</p>
                    </div>

                    <button
                        className="add-supplier-button"
                        onClick={() => navigate("/suppliers/create")}
                    >
                        + Add Supplier
                    </button>
                </div>

                <section className="suppliers-card">
                    <div className="suppliers-toolbar">
                        <input
                            type="text"
                            placeholder="Search by code, company, contact person..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="supplier-search"
                        />

                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="supplier-filter"
                        >
                            <option value="ALL">All Types</option>
                            <option value="FABRIC">Fabric</option>
                            <option value="BUTTON">Button</option>
                            <option value="ZIPPER">Zipper</option>
                            <option value="OTHER">Other</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="supplier-filter"
                        >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>
                    </div>

                    {loading ? (
                        <p className="suppliers-message">Loading suppliers...</p>
                    ) : error ? (
                        <p className="suppliers-error">{error}</p>
                    ) : (
                        <div className="suppliers-table-wrapper">
                            <table className="suppliers-table">
                                <thead>
                                    <tr>
                                        <th>Supplier Code</th>
                                        <th>Company Name</th>
                                        <th>Contact Person</th>
                                        <th>Phone</th>
                                        <th>Email</th>
                                        <th>Supplier Type</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredSuppliers.length > 0 ? (
                                        filteredSuppliers.map((supplier) => (
                                            <tr key={supplier.id}>
                                                <td>{supplier.code}</td>
                                                <td className="supplier-company">
                                                    {supplier.company_name}
                                                </td>
                                                <td>{supplier.contact_person || "—"}</td>
                                                <td>{supplier.phone || "—"}</td>
                                                <td>{supplier.email || "—"}</td>
                                                <td>{supplier.supplier_type}</td>
                                                <td>
                                                    <span
                                                        className={`supplier-status ${
                                                            supplier.is_active
                                                                ? "active"
                                                                : "inactive"
                                                        }`}
                                                    >
                                                        {supplier.is_active
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="empty-suppliers">
                                                No suppliers found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="suppliers-footer">
                        Showing {filteredSuppliers.length} of {suppliers.length} suppliers
                    </div>
                </section>
            </main>
        </div>
    );
}
