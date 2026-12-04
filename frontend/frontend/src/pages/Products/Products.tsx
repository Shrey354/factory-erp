
import { useEffect, useState, type FormEvent } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import "./Products.css";

interface Brand {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: string;
}

interface ProductVariant {
    id: number;
    sku: string;
    size: string;
    color: string;
    quantity: number;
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
    gender: "MEN" | "WOMEN" | "UNISEX" | "KIDS";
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

interface ProductForm {
    sku: string;
    name: string;
    brand: string;
    category: string;
    gender: "MEN" | "WOMEN" | "UNISEX" | "KIDS";
    description: string;
    cost_price: string;
    selling_price: string;
    wholesale_price: string;
    minimum_stock: string;
    is_active: boolean;
}

const emptyForm: ProductForm = {
    sku: "",
    name: "",
    brand: "",
    category: "",
    gender: "MEN",
    description: "",
    cost_price: "0",
    selling_price: "0",
    wholesale_price: "0",
    
    minimum_stock: "0",
    is_active: true,
};

function getList<T>(data: T[] | { results: T[] }): T[] {
    return Array.isArray(data) ? data : data.results;
}

function formatPrice(value: string | number): string {
    return `Rs. ${Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export default function Products() {
    const [products, setProducts] = useState<Product[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] =
        useState<Product | null>(null);
    const [form, setForm] = useState<ProductForm>(emptyForm);
    const [categoryModalOpen, setCategoryModalOpen] = useState(false);
    const [categoryName, setCategoryName] = useState("");
    const [categoryDescription, setCategoryDescription] = useState("");
    const [categorySaving, setCategorySaving] = useState(false);
    const [categoryError, setCategoryError] = useState("");

    async function loadData() {
        setLoading(true);
        setError("");

        try {
            const [productResponse, brandResponse, categoryResponse] =
                await Promise.all([
                    api.get<Product[] | { results: Product[] }>("/products/products/"),
                    api.get<Brand[] | { results: Brand[] }>("/products/brands/"),
                    api.get<Category[] | { results: Category[] }>("/products/categories/"),
                ]);

            setProducts(getList(productResponse.data));
            setBrands(getList(brandResponse.data));
            setCategories(getList(categoryResponse.data));
        } catch (err) {
            console.error("Failed to load products:", err);
            setError(
                "Could not load products. Check that Django is running and you are logged in."
            );
        } finally {
            setLoading(false);
        }
    }
    async function handleAddCategory(event: FormEvent<HTMLFormElement>){
        event.preventDefault();
        const name = categoryName.trim();
        if (!name){
            setCategoryError("Please enter a category name.");
            return;
        }
        setCategorySaving(true);
        setCategoryError("");
        try {
            const response = await api.post<Category>(
                "/products/categories/",
                {
                    name,
                    description: categoryDescription.trim(),
                    is_active: true,
                }
            );
            setCategories((previous) => [...previous, response.data]);
            updateField("category",String(response.data.id));
            setCategoryName("");
            setCategoryDescription("");
            setCategoryModalOpen(false);
        } catch (err: any){
            console.error("Failed to add category:", err);
            const data = err?.response?.data;
            setCategoryError(
                data?.name?.[0] ||
                data?.detail ||
                "Could not create category.Please try again."
            );
        }finally {
            setCategorySaving(false);
        }
    }

    useEffect(() => {
        void loadData();
    }, []);

    function openAddForm() {
        setEditingProduct(null);
        setForm({
            ...emptyForm,
            brand: brands.length ? String(brands[0].id) : "",
            category: categories.length
                ? String(categories[0].id)
                : "",
        });
        setError("");
        setFormOpen(true);
    }

    function openEditForm(product: Product) {
        setEditingProduct(product);
        setForm({
            sku: product.sku,
            name: product.name,
            brand: String(product.brand),
            category: String(product.category),
            gender: product.gender,
            description: product.description || "",
            cost_price: String(product.cost_price),
            selling_price: String(product.selling_price),
            wholesale_price: String(product.wholesale_price),
            minimum_stock: String(product.minimum_stock),
            is_active: product.is_active,
        });
        setError("");
        setFormOpen(true);
    }

    function closeForm() {
        setFormOpen(false);
        setEditingProduct(null);
        setForm(emptyForm);
    }

    function updateField<K extends keyof ProductForm>(
        field: K,
        value: ProductForm[K]
    ) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            sku: form.sku.trim(),
            name: form.name.trim(),
            brand: Number(form.brand),
            category: Number(form.category),
            gender: form.gender,
            description: form.description.trim(),
            cost_price: form.cost_price,
            selling_price: form.selling_price,
            wholesale_price: form.wholesale_price,
            minimum_stock: Number(form.minimum_stock),
            is_active: form.is_active,
        };

        try {
            if (editingProduct) {
                await api.put(
                    `/products/products/${editingProduct.id}/`,
                    payload
                );
            } else {
                await api.post("/products/products/", payload);
            }

            closeForm();
            await loadData();
        } catch (err: any) {
            console.error("Failed to save product:", err);

            const responseData = err?.response?.data;
            const details =
                responseData && typeof responseData === "object"
                    ? Object.entries(responseData)
                          .map(([field, messages]) => {
                              const message = Array.isArray(messages)
                                  ? messages.join(", ")
                                  : String(messages);
                              return `${field}: ${message}`;
                          })
                          .join(" | ")
                    : "";

            setError(
                details ||
                    "Could not save the product. Check the required fields and try again."
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(product: Product) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.name}" (${product.sku})?`
        );

        if (!confirmed) return;

        setError("");

        try {
            await api.delete(`/products/${product.id}/`);
            await loadData();
        } catch (err: any) {
            console.error("Failed to delete product:", err);
            setError(
                err?.response?.data?.detail ||
                    "Could not delete this product. It may be referenced by existing records."
            );
        }
    }

    
    const filteredProducts = products.filter((product) => {
        const term = search.trim().toLowerCase();

        if (!term) {
            return true;
        }

        const searchableFields = [
            product.name,
            product.sku,
            product.brand_name,
            product.category_name,
            product.gender,
            product.description,
        ];

        return searchableFields.some((value) =>
            String(value ?? "").toLowerCase().includes(term)
        );
    });

    return (
        <div className="products-layout">
            <Sidebar />

            <main className="products-main">
                <header className="products-header">
                    <h1>Products</h1>
                    <div>
                        
                        <p>Manage your garment factory products.</p>
                    </div>

                    <div className = "products-header-actions">
                        <button 
                            className="add-category-button"
                            onClick= {() => {
                                setCategoryName("");
                                setCategoryDescription("");
                                setCategoryError("");
                                setCategoryModalOpen(true);
                            }}
                            type="button"
                        >
                            + Add Category

                        </button>
                        <button
                        className="add-product-button"
                        onClick={openAddForm}
                        type="button"
                    >
                        + Add Product
                    </button>
                    </div>

                    
                </header>

                <div className="products-summary">
                    <div className="product-summary-card">
                        <span>Total Products</span>
                        <strong>{products.length}</strong>
                    </div>

                    <div className="product-summary-card">
                        <span>Active Products</span>
                        <strong>
                            {products.filter((p) => p.is_active).length}
                        </strong>
                    </div>

                    <div className="product-summary-card">
                        <span>Inactive Products</span>
                        <strong>
                            {products.filter((p) => !p.is_active).length}
                        </strong>
                    </div>
                </div>

                <section className="products-table-card">
                    <div className="products-toolbar">
                        <div>
                            <h2>All Products</h2>
                            <p>View and manage your product catalogue.</p>
                        </div>

                        <input
                            className="product-search"
                            type="search"
                            placeholder="Search name, SKU, brand..."
                            value={search}
                            onChange={(event) => {
                                const value = event.currentTarget.value;
                                console.log("Typed value:", value);
                                setSearch(value);
                            }}
                        />
                    
                    </div>

                    {error && (
                        <div className="products-error">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <p className="products-message">
                            Loading products...
                        </p>
                    ) : filteredProducts.length === 0 ? (
                        <div className="products-empty">
                            <h3>No products found</h3>
                            <p>
                                {search
                                    ? "Try another search term."
                                    : "Add your first product to get started."}
                            </p>
                        </div>
                    ) : (
                        <div className="products-table-wrapper">
                            <table className="products-table">
                                <thead>
                                    <tr>
                                        <th>SKU</th>
                                        <th>Product</th>
                                        <th>Brand</th>
                                        <th>Category</th>
                                        <th>Gender</th>
                                        <th>Selling Price</th>
                                        <th>Total Stock</th>
                                        <th>Minimum Stock</th>
                                        <th>Actions</th>
                                        <th>Stock Alert</th>
                                        <th>Status</th>
                                        
                                        
            
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredProducts.map((product) => (
                                        <tr key={product.id}>
                                            <td className="product-sku">
                                                {product.sku}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="product-name-link"
                                                    onClick={() => navigate(`/products/${product.id}`)}
                                                >
                                                    {product.name}
                                                </button>
                                                <div className="product-description">
                                                    {product.description || "—"}
                                                </div>
                                            </td>

                                            <td>{product.brand_name}</td>
                                            <td>{product.category_name}</td>

                                            <td>
                                                {product.gender.charAt(0) +
                                                    product.gender
                                                        .slice(1)
                                                        .toLowerCase()}
                                            </td>

                                            <td className="product-price">
                                                {formatPrice(
                                                    product.selling_price
                                                )}
                                            </td>
                                            <td>
                                                <strong>{product.total_stock}</strong> pcs
                                            </td>
                                            <td>{product.minimum_stock} pcs</td>
                                            <td>
                                                <span
                                                    className={`stock-status ${product.stock_status.toLowerCase()}`}
                                                >
                                                    {product.stock_status === "OUT_OF_STOCK"
                                                        ? "Out of stock"
                                                        : product.stock_status === "LOW_STOCK"
                                                            ? `Low stock - ${product.total_stock} left`
                                                            : "In stock"}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`product-status ${
                                                        product.is_active
                                                            ? "active"
                                                            : "inactive"
                                                    }`}
                                                >
                                                    {product.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="product-actions">
                                                    <button
                                                        type="button"
                                                        className="edit-product-button"
                                                        onClick={() =>
                                                            openEditForm(product)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-product-button"
                                                        onClick={() =>
                                                            void handleDelete(
                                                                product
                                                            )
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                            
                                            
                                            
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && (
                        <div className="products-table-footer">
                            Showing {filteredProducts.length} of{" "}
                            {products.length} products
                        </div>
                    )}
                </section>

                {categoryModalOpen && (
                        <div
                            className="product-modal-overlay"
                            onMouseDown={(event) => {
                                if (event.target === event.currentTarget) {
                                    setCategoryModalOpen(false);
                                }
                            }}
                        >
                            <section
                                className="product-modal category-modal"
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="category-form-title"
                            >
                                <div className="product-modal-header">
                                    <div>
                                        <h2 id="category-form-title" >Add New Category</h2>
                                        <p>Create a category for your product catalogue.</p>
                                    </div>

                                    <button
                                        type="button"
                                        className="close-modal-button"
                                        onClick={() => setCategoryModalOpen(false)}
                                        aria-label="Close category form"
                                    >
                                        ×
                                    </button>
                                </div>

                                {categoryError && (
                                    <div className="products-error">
                                        {categoryError}
                                    </div>
                                )}

                                <form
                                    className="product-form"
                                    onSubmit={handleAddCategory}
                                >
                                    <label>
                                        Category Name *
                                        <input
                                            type="text"
                                            required
                                            maxLength={150}
                                            value={categoryName}
                                            onChange={(event) =>
                                                setCategoryName(event.target.value)
                                            }
                                            placeholder="e.g. Hoodies"
                                        />
                                    </label>

                                    <label>
                                        Description
                                        <textarea
                                            rows={3}
                                            value={categoryDescription}
                                            onChange={(event) =>
                                                setCategoryDescription(event.target.value)
                                            }
                                            placeholder="Enter category description..."
                                        />
                                    </label>

                                    <div className="product-form-actions">
                                        <button
                                            type="button"
                                            className="cancel-product-button"
                                            onClick={() => setCategoryModalOpen(false)}
                                            disabled={categorySaving}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="add-product-button"
                                            disabled={categorySaving}
                                        >
                                            {categorySaving ? "Saving..." : "Save Category"}
                                        </button>
                                    </div>
                                </form>
                            </section>
                        </div>
                    )}

                {formOpen && (
                    <div
                        className="product-modal-overlay"
                        onMouseDown={(event) => {
                            if (event.target === event.currentTarget) {
                                closeForm();
                            }
                        }}
                    >
                        <section
                            className="product-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="product-form-title"
                        >
                            <div className="product-modal-header">
                                <div>
                                    <h2 id="product-form-title">
                                        {editingProduct
                                            ? "Edit Product"
                                            : "Add New Product"}
                                    </h2>
                                    <p>
                                        Enter the product information below.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="close-modal-button"
                                    onClick={closeForm}
                                    aria-label="Close form"
                                >
                                    ×
                                </button>
                            </div>

                            {error && (
                                <div className="products-error">
                                    {error}
                                </div>
                            )}

                            {brands.length === 0 ||
                            categories.length === 0 ? (
                                <div className="products-error">
                                    Please create at least one brand and one
                                    category in Django Admin before adding a
                                    product.
                                </div>
                            ) : (
                                <form
                                    className="product-form"
                                    onSubmit={handleSubmit}
                                >
                                    <div className="product-form-grid">
                                        <label>
                                            Product Name *
                                            <input
                                                required
                                                maxLength={200}
                                                value={form.name}
                                                onChange={(e) =>
                                                    updateField(
                                                        "name",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="e.g. Classic Hoodie"
                                            />
                                        </label>

                                        <label>
                                            SKU / Product Code *
                                            <input
                                                required
                                                maxLength={100}
                                                value={form.sku}
                                                onChange={(e) =>
                                                    updateField(
                                                        "sku",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="e.g. HD-001"
                                            />
                                        </label>

                                        <label>
                                            Brand *
                                            <select
                                                required
                                                value={form.brand}
                                                onChange={(e) =>
                                                    updateField(
                                                        "brand",
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Select brand
                                                </option>
                                                {brands.map((brand) => (
                                                    <option
                                                        key={brand.id}
                                                        value={brand.id}
                                                    >
                                                        {brand.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label>
                                            Category *
                                            <select
                                                required
                                                value={form.category}
                                                onChange={(e) =>
                                                    updateField(
                                                        "category",
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Select category
                                                </option>
                                                {categories.map((category) => (
                                                    <option
                                                        key={category.id}
                                                        value={category.id}
                                                    >
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label>
                                            Gender *
                                            <select
                                                value={form.gender}
                                                onChange={(e) =>
                                                    updateField(
                                                        "gender",
                                                        e.target.value as ProductForm["gender"]
                                                    )
                                                }
                                            >
                                                <option value="MEN">Men</option>
                                                <option value="WOMEN">Women</option>
                                                <option value="UNISEX">Unisex</option>
                                                <option value="KIDS">Kids</option>
                                            </select>
                                        </label>
                                        


                                        <label>
                                            Minimum Stock *
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                required
                                                value={form.minimum_stock}
                                                onChange={(e) =>
                                                    updateField(
                                                        "minimum_stock",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </label>

                                        <label>
                                            Cost Price (Rs.) *
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                required
                                                value={form.cost_price}
                                                onChange={(e) =>
                                                    updateField(
                                                        "cost_price",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </label>

                                        <label>
                                            Selling Price (Rs.) *
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                required
                                                value={form.selling_price}
                                                onChange={(e) =>
                                                    updateField(
                                                        "selling_price",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </label>

                                        <label>
                                            Wholesale Price (Rs.) *
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                required
                                                value={form.wholesale_price}
                                                onChange={(e) =>
                                                    updateField(
                                                        "wholesale_price",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </label>


                                        <label className="product-active-field">
                                            <input
                                                type="checkbox"
                                                checked={form.is_active}
                                                onChange={(e) =>
                                                    updateField(
                                                        "is_active",
                                                        e.target.checked
                                                    )
                                                }
                                            />
                                            Product is active
                                        </label>
                                    </div>

                                    <label className="product-description-field">
                                        Description
                                        <textarea
                                            rows={3}
                                            value={form.description}
                                            onChange={(e) =>
                                                updateField(
                                                    "description",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Optional product details..."
                                        />
                                    </label>

                                    <div className="product-form-actions">
                                        <button
                                            type="button"
                                            className="cancel-product-button"
                                            onClick={closeForm}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="add-product-button"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving..."
                                                : editingProduct
                                                  ? "Save Changes"
                                                  : "Create Product"}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}
