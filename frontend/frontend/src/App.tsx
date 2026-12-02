
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Products from "./pages/Products/Products";
import ProductDetails from "./pages/Products/ProductDetails";
import AddSizeColor from "./pages/Products/AddSizeColor";
import ProductionOrders from "./pages/Production/ProductionOrders";
import ProductionOrderDetails from "./pages/Production/ProductionOrderDetails";
import Fabrics from "./pages/Fabrics/Fabrics";
import ProductionOrderForm from "./pages/Production/ProductionOrderForm";
import ProductFabricRequirements from "./pages/Fabrics/ProductFabricRequirements";
import Orders from "./pages/Orders/Orders";
import CreateOrder from "./pages/Orders/CreateOrder";
import OrderDetails from "./pages/Orders/OrderDetails";
import Customers from "./pages/Customers/Customers";
import CreateCustomer from "./pages/Customers/CreateCustomer";
import Suppliers from "./pages/Suppliers/Suppliers";
import CreateSupplier from "./pages/Suppliers/CreateSupplier";
import Inventory from "./pages/Inventory/Inventory";
import Users from "./pages/Users/Users";
import AddUser from "./pages/Users/AddUser";
function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />}/>
                <Route path="/login" element={<Login />}/>
                <Route path="/dashboard" element={<Dashboard/>} />
                <Route path="/products" element={<Products/>} />
                <Route path="/fabrics" element={<Fabrics />} />
                <Route path="/products/:id" element={<ProductDetails />} />
                <Route path="/products/:id/add-size-color" element={<AddSizeColor/>} />
                <Route path="/production" element={<ProductionOrders />} />
                <Route path="/production/create" element={<ProductionOrderForm />}/>
                <Route path="/production/:id" element={<ProductionOrderDetails />} />
                <Route
                    path="/fabric-requirements"
                    element={<ProductFabricRequirements />}
                />
                <Route path="/orders" element={<Orders />} />
                <Route path="/orders/create" element={<CreateOrder />} />
                <Route path="/orders/:id" element={<OrderDetails />} />   
                <Route path="/customers" element={<Customers />} />       
                <Route path="/customers/create" element={<CreateCustomer />} />
                <Route path="/suppliers" element={<Suppliers />} />     
                <Route path="/suppliers/create" element={<CreateSupplier />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/users" element={<Users />} />
                <Route path="/users/add" element={<AddUser />} />
                
            </Routes>
        </BrowserRouter>
    );
}
export default App;
