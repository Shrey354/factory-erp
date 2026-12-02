import {useEffect, useState } from "react";
import {useNavigate, useParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./ProductDetails.css";

interface ProductVariant {
    id: number;
    sku: string;
    size: string;
    color: string;
    quantity: number;
    additional_price: string;
    is_active: boolean;
}

interface Product {
    id: number;
    sku: string;
    name: string;
    brand: number;
    brand_name: string;
    category: number;
    category_name: string;
    gender: string;
    description: string;
    cost_price: string;
    selling_price: string;
    wholesale_price: string;
    minimum_stock: number;
    is_active: boolean;
    variants: ProductVariant[];
    total_stock: number;
    available_sizes: string[];
    available_colors: string[];
    stock_status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
}
function formatPrice(value: string | number){
    return `Rs. ${Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export default function ProductDetails() {
    const {id} = useParams<{id: string}>();
    const navigate = useNavigate();
    const [product,setProduct] = useState<Product | null>(null);
    const [loading,setLoading] = useState(true);
    const [error, setError] = useState("");
    useEffect(() => {
        async function loadProduct() {
            try {
                setLoading(true);
                setError("");

                const response = await api.get<Product>(
                    `/products/products/${id}/`
                );

                setProduct(response.data);
            } catch (err) {
                console.error("Failed to load product:", err);
                setError("Could not load product details. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        if (id) {
            void loadProduct();
        } else {
            setError("Product ID is missing.");
            setLoading(false);
        }
    }, [id]);

    if (loading) {
        return (
            <div className="product-deatils-layout">
                <Sidebar />
                <main className="product-deatils-main">
                    <p>Loading product deatils...</p>
                </main>
            </div>
        );
    }
    if (error || !product) {
        return(
            <div className= "product-details-layout">
                <Sidebar />
                <main className="product-details-main">
                    <button className="details-back-button" onClick={() => navigate("/products")}>
                        ← Back to Products
                    </button>
                    <div className = "details-error">
                        {error || "Product not found."}
                    </div>
                </main>
            </div>
        );
    }
    const stockStatus = 
        product.total_stock === 0
            ? "OUT_OF_STOCK"
            : product.total_stock <= product.minimum_stock
                ? "LOW_STOCK"
                : "IN_STOCK";
    const activeVariants = (product.variants || []).filter(
        (variant) => variant.is_active
    );
    const sizeColorStock = activeVariants.reduce<
        Record<string, Record<string, number>>
    >((result, variant) => {
        if (!result[variant.size]) {
            result[variant.size] = {};
        }

        result[variant.size][variant.color] =
            (result[variant.size][variant.color] || 0) +
            variant.quantity;

        return result;
    }, {});
    const colors = Array.from(
        new Set(activeVariants.map((variant) => variant.color))
    ).sort();
    const sizes = Array.from(
        new Set(activeVariants.map((variant) => variant.size))
    ).sort();
    return (
        <div className = "product-details-layout">
            <Sidebar/>
            <main className = "product-details-main">
                <div className = "details-topbar">
                    <button className = "details-back-button" onClick={() => navigate("/products")}>
                        ← Back to Products   
                    </button>
                    <button className="details-edit-button" onClick={() => navigate(`/products/${product.id}/add-size-color`)}>
                        + Add Size & Color
                    </button>
                </div>
                <header className = "details-page-header">
                    <div>
                        <p className = "details-eyebrow">
                            PRODUCT CATALOGUE
                        </p>
                        <h1>{product.name}</h1>
                        <p className="details-subtitle">
                            {product.sku} . {product.brand_name} . {" "}
                            {product.category_name}
                        </p>
                    </div>
                        <span className={`details-stock-badge ${stockStatus.toLowerCase()}`}>
                            {stockStatus === "OUT_OF_STOCK"
                                ? "Out of stock"
                                : stockStatus === "LOW_STOCK"
                                    ? "Low stock"
                                    : "In Stock"}

                        </span>
                    

                </header>
                {stockStatus !== "IN_STOCK" && (
                    <div className = {'details-stock-alert ${stockStatus.toLowerCase()}'} role="alert">
                        <strong>
                            {stockStatus === "OUT_OF_STOCK"
                                ? "Out of stock!"
                                : "Low stock warning"}
                        </strong>
                        <p>
                            Current stock is {product.total_stock} pieces.
                            Minimum stock level is {product.minimum_stock} pieces.
                        </p>
                    </div>
                )

                }

                <section className = "details-metrics">
                    <article className = "details-metric-card">
                        <span>Total Stock</span>
                        <strong>{product.total_stock}</strong>
                        <small>Pieces across active Size & Color Combinations</small>
                    </article>

                    <article className = "details-metric-card">
                        <span>Minimum Stock</span>
                        <strong>{product.minimum_stock}</strong>
                        <small>Reorder warning threshold</small>
                    </article>
                    <article className = "details-metric-card">
                        <span>Available Sizes</span>
                        <strong>{product.available_sizes.length}</strong>
                        <small>{product.available_sizes.join(",") || "No variants"}</small>
                    </article>
                    <article className ="details-metric-card">
                        <span>Available Colors</span>
                        <strong>{product.available_colors.length}</strong>
                        <small>
                            {product.available_colors.join(",") || "No variants"}
                        </small>
                    </article>

                </section>
                <section className = "details-card">
                    <div className = "details-section-heading">
                        <div>
                            <h2>Product Information</h2>
                            <p>Basic details and pricing</p>
                        </div>
                    </div>
                    <div className="details-info-grid">
                        <div>
                            <span>Product Name</span>
                            <strong>{product.name}</strong>
                        </div>
                        <div>
                            <span>Product SKU</span>
                            <strong>{product.sku}</strong>
                        </div>
                        <div>
                            <span>Brand</span>
                            <strong>{product.brand_name}</strong>
                        </div>
                        <div>
                            <span>Category</span>
                            <strong>{product.category_name}</strong>
                        </div>
                        <div>
                            <span>Gender</span>
                            <strong>{product.gender}</strong>
                        </div>
                        <div>
                            <span>Cost Price</span>
                            <strong>{formatPrice(product.cost_price)}</strong>
                        </div>
                        <div>
                            <span>Selling Price</span>
                            <strong>{formatPrice(product.selling_price)}</strong>
                        </div>
                        <div>
                            <span>Wholesale Price</span>
                            <strong>{formatPrice(product.wholesale_price)}</strong>
                        </div>
                    </div>
                    {product.description && (
                        <div className="details-description">
                            <span>Description</span>
                            <p>{product.description}</p>
                        </div>
                    )

                    }
                </section>
                <section className = "details-card stock-table-card">
                    <div className = "details-section-heading">
                        <div>
                            <h2>Stock by Size and Color</h2>
                            <p>Quantities for each active size & color combinations</p>
                        </div>
                        <span className = "details-variant-count">
                            {activeVariants.length} variants
                        </span>
                    </div>
                    {activeVariants.length === 0 ?(
                        <div className="details-empty">
                            <h3>No variants added yet</h3>
                            <p>Add sizes, colors, and quantities to start tracking this product's inventory.</p>
                        </div>
                    ) : (
                        <div className = "details-table-wrapper">
                            <table className = "details-stock-table">
                                <thead>
                                    <tr>
                                        <th>Size</th>
                                        {colors.map((color) => (
                                            <th key={color}>{color}</th>
                                        ))}
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sizes.map((size) => {
                                        const rowTotal = colors.reduce(
                                            (sum, color) =>
                                                sum +
                                                (sizeColorStock[size]?.[color] || 0),
                                            0
                                        );

                                        return (
                                            <tr key={size}>
                                                <td>
                                                    <strong>{size}</strong>
                                                </td>

                                                {colors.map((color) => (
                                                    <td key={color}>
                                                        {sizeColorStock[size]?.[color] ?? 0}
                                                    </td>
                                                ))}

                                                <td>
                                                    <strong>{rowTotal}</strong>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td>
                                            <strong>Total</strong>
                                        </td>
                                        {colors.map((color) => {
                                            const colorTotal = activeVariants
                                                .filter(
                                                    (variant) =>
                                                        variant.color === color
                                                )
                                                .reduce(
                                                    (sum, variant) =>
                                                        sum + variant.quantity,
                                                    0
                                                );

                                            return (
                                                <td key={color}>
                                                    <strong>{colorTotal}</strong>
                                                </td>
                                            );
                                        })}
                                        <td>
                                            <strong>
                                                {activeVariants.reduce(
                                                    (sum, variant) => sum + Number(variant.quantity || 0),
                                                    0
                                                )}
                                            </strong>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    )}
                </section>
                <section className="details-card stock-table-card1">
                    <div className="details-section-heading">
                        <div>
                            <h2>Size & Color Stock</h2>
                            <p>Individual SKUs and size & color stock</p>
                        </div>
                    </div>

                    {activeVariants.length > 0 && (
                        <div className="details-table-wrapper">
                            <table className="details-stock-table">
                                <thead>
                                    <tr>
                                        <th>Variant SKU</th>
                                        <th>Size</th>
                                        <th>Color</th>
                                        <th>Quantity</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {activeVariants.map((variant) => (
                                        <tr key={variant.id}>
                                            <td>{variant.sku}</td>
                                            <td>{variant.size}</td>
                                            <td>{variant.color}</td>
                                            <td>{variant.quantity} pcs</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>

        </div>
    )
}