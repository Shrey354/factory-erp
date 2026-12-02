import { useEffect, useState} from "react";
import {useNavigate, useParams } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api/axios";
import "./AddSizeColor.css";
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
    brand_name: string;
    category_name: string;
    variants: ProductVariant[];
}
interface StockRow {
    size: string;
    color: string;
    quantity: string;
}

function createEmptyRow(): StockRow {
    return {
        size: "",
        color: "",
        quantity: "",
    };
}

function makeSkuPart(value: string): string {
    return value
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "");        
}

export default function AddSizeColor(){
    const{id} = useParams< {id: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [rows, setRows] = useState<StockRow[]>([createEmptyRow()]);
    const[loading, setloading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const[success, setSuccess] = useState("");

    useEffect(() => {
        async function loadProduct() {
            try {
                setloading(true);
                setError("");

                const response = await api.get<Product>(
                    `/products/products/${id}/`
                );

                setProduct(response.data);
            } catch (err) {
                console.error("Failed to load product:", err);
                setError("Could not load product information. Please try again.");
            } finally {
                setloading(false);
            }
        }

        if (id) {
            void loadProduct();
        } else {
            setError("Product ID is missing.");
            setloading(false);
        }
    }, [id]);

    function updateRow(
        index: number,
        field: keyof StockRow,
        value: string
    ){
        setRows((currentRows) =>
            currentRows.map((row, rowIndex) =>
                rowIndex === index
                    ? { ...row, [field]: value }
                    : row
            )
        );
    }
    function addRow(){
        setRows((currentRows) => [
            ...currentRows,
            createEmptyRow(),
        ]);
    }
    function removeRow(index: number){
        setRows((currentRows) =>
            currentRows.filter((_, rowIndex) => rowIndex !== index) 
        )
    }
    const totalQuantity = rows.reduce(
        (total,row) => total + (Number(row.quantity) || 0),0
    );
    function validateRows(): string {
        if (!product){
            return "Product information is not available";
        }

        for (let i=0 ; i< rows.length ; i++){
            const row = rows[i];
            if (!row.size.trim() || !row.color.trim() || !row.quantity.trim()){
                return `Please complete all fields in row ${i + 1}.`;
            }
            const quantity = Number(row.quantity);
            if (!Number.isInteger(quantity) || quantity <=0 ){
                return `Quantity in row ${i + 1} must be a positive whole number.`;
            }
        }
        // Prevent duplicate combinations in the form.
        const combinations = rows.map(
            (row) =>
                `${row.size.trim().toLowerCase()}|${row.color.trim().toLowerCase()}`

        );
        if (new Set(combinations).size != combinations.length) {
            return "You have entered the same size and color combination more than once";
        }
        // Prevent creating a combination that already exists.
        const existingCombinations= new Set(
            (product.variants || [])
                .filter((variant) => variant.is_active)
                .map(
                    (variant) => 
                        `${variant.size.trim().toLowerCase()}|${variant.color.trim().toLowerCase()}`
                )
        );
        const alreadyExists = rows.find((row) =>
            existingCombinations.has(`${row.size.trim().toLowerCase()}|${row.color.trim().toLowerCase()}`)
        );
        if (alreadyExists) {
            return `Size ${alreadyExists.size} and color ${alreadyExists.color} already exist. Use a new combination instead.`;
        }
        return "";
    }
    async function handleSave() {
        if (!product) return;
        setError("");
        setSuccess("");
        const validationError = validateRows();
        if (validationError) {
            setError(validationError);
            return;
        }
        setSaving(true);
        let savedCount = 0;
        try {
            for (const row of rows) {
                const size = row.size.trim();
                const color = row.color.trim();

                const skuBase = [
                    makeSkuPart(product.sku),
                    makeSkuPart(size),
                    makeSkuPart(color),
                ]
                    .filter(Boolean)
                    .join("-");

                // A row index suffix keeps generated SKUs distinct
                // if two different combinations produce the same base.
                const sku = `${skuBase}-${Date.now()}-${savedCount + 1}`;

                await api.post("/products/variants/", {
                    product: product.id,
                    sku,
                    size,
                    color,
                    quantity: Number(row.quantity),
                    additional_price: "0.00",
                    is_active: true,
                });

                savedCount++;
            }
            setSuccess("Stock combinations saved successfully!");
            navigate(`/products/${product.id}`, {
                state: {stockSaved: true,},
            });
    
        } catch (err: any) {
            console.error("Failed to save stock:", err);
            const detail = 
                err?.response?.data?.detail ||
                err?.response?.data?.sku?.[0] ||
                err?.response?.data?.non_field_errors?.[0];
            if (savedCount > 0 ) {
                setError(`${savedCount} row(s) were saved, but another row failed. ${detail || "Please check your entries and try again."}`);
            }
        }finally{
            setSaving(false);
        }
    }
    if (loading) {
        return(
            <div className="add-size-color-layout">
                <Sidebar/>
                <main className ="add-size-color-main">
                    <p>Loading product information...</p>
                </main>
            </div>
        );

    }
    if (!product) {
        return(
            <div className="add-size-color-layout">
                <Sidebar />
                <main className="add-size-color-main">
                    <button className="add-size-color-main" onClick={() => navigate("/products")}>
                        ← Back to Products
                    </button>
                    <div className="add-size-message error">
                        {error || "Product not found."}
                    </div>
                </main>
            </div>
        );
    }
    return(
        <div className="add-size-color-layout">
            <Sidebar/>
            <main className="add-size-color-main">
                <button className="add-size-back-button" onClick={() => navigate(`/products/${product.id}`)}>
                    ← Back to Product Details
                </button>
                <header className="add-size-page-header">
                    <div>
                        <p className="add-size-eyebrow">
                            PRODUCT INVENTORY
                        </p>
                        <h1>Add Size & Color</h1>
                        <p className="add-size-subtitle">Add size, color and quantity combinations for this product.</p>
                    </div>
                </header>
                <section className="add-size-product-card">
                    <div>
                        <span>PRODUCT NAME</span>
                        <h2>{product.name}</h2>
                    </div>
                    <div>
                        <span>PRODUCT SKU</span>
                        <strong>{product.sku}</strong>
                    </div>
                    <div>
                        <span>BRAND</span>
                        <strong>{product.brand_name}</strong>
                    </div>
                    <div>
                        <span>CATEGORY</span>
                        <strong>{product.category_name}</strong>
                    </div>
                </section>
                <section className="add-size-form-card">
                    <div className="add-size-section-heading">
                        <div>
                            <h2>Size & Color Entries</h2>
                            <p>Add each available size and color combination with its quantity.</p>
                        </div>
                        <span className="add-size-entry-count">
                            {rows.length} {rows.length===1 ? "Entry" : "Entries"}
                        </span>
                    </div>
                    <div className="add-size-rows">
                        {rows.map((row,index) => (
                            <div className="add-size-row" key={index}>
                                <div className="add-size-row-heading">
                                    <strong>Entry {index + 1}</strong>
                                    {rows.length > 1 && (
                                        <button type="button" className="add-size-remove-button" onClick={() => removeRow(index)}>
                                            Remove
                                        </button>
                                    )}
                                </div> 
                                <div className= "add-size-fields">
                                    <div className="add-size-field">
                                        <label htmlFor={`size-${index}`}>
                                            Size
                                        </label>
                                        <input
                                            id={`size-${index}`}
                                            type="text"
                                            placeholder="e.g. S,M,L or 32"
                                            value={row.size}
                                            onChange={(event) => 
                                                updateRow(
                                                    index,
                                                    "size",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </div>
                                    <div className = "add-size-field">
                                        <label htmlFor={`color-${index}`}>
                                            Color
                                        </label>
                                        <input 
                                            id={`color-${index}`}
                                            type="text"
                                            placeholder="e.g.Black,Navy Blue"
                                            value={row.color}
                                            onChange={(event) =>
                                                updateRow(
                                                    index,
                                                    "color",
                                                    event.target.value
                                                )
                                            }
                                        />
                                        <div className="add-size-field">
                                            <label htmlFor={`quantity-${index}`}>
                                                Quantity (pieces)
                                            </label>
                                            <input 
                                                id={`quantity-${index}`}
                                                type="number"
                                                min="1"
                                                step="1"
                                                placeholder="Enter quantity"
                                                value={row.quantity}
                                                onChange={(event) => 
                                                    updateRow(
                                                        index,
                                                        "quantity",
                                                        event.target.value
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                             </div>     
                        ))}
                    </div>
                    <button type="button" className="add-size-another-button" onClick={addRow}>
                        + Add Another Size & Color
                    </button>
                    <div className="add-size-total">
                        <div>
                            <span>Total Pieces</span>
                            <small>Total quantity across all entries</small>
                        </div>
                        <strong>{totalQuantity.toLocaleString("en-IN")}</strong>
                    </div>
                    {error && (
                        <div className="add-size-message error" role="alert">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="add-size-message success" role="status">
                            {success}
                        </div>
                    )}
                    <div className="add-size-actions">
                        <button 
                            type="button"
                            className="add-size-cancel-button"
                            onClick={() =>
                                navigate(`/products/${product.id}`)
                            }
                            disabled={saving}
                        >
                            Cancel
                        </button>
                        <button 
                            type="button"
                            className="add-size-save-button"
                            onClick={() => void handleSave()}
                            disabled = {saving}
                        >
                            {saving ? "Saving Stock..." : "Save Stock"}
                        </button>
                    </div>
                </section>
            </main>
        </div>
    )

}
