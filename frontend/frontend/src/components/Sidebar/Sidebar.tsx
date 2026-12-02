import {NavLink,useNavigate} from "react-router-dom";
import {logout} from "../../api/auth";
import "./Sidebar.css"

export default function Sidebar(){
    const navigate = useNavigate();
    function handleLogout(){
        logout();
        navigate("/login");
    }
    return(
        <aside className="sidebar">

            <div className="sidebar-logo">
                FactoryERP
            </div>


            <nav className="sidebar-nav">

                <NavLink to="/dashboard">
                    Dashboard
                </NavLink>

                <NavLink to="/products">
                    Products
                </NavLink>
                <NavLink to="/production">
                    Production
                </NavLink>

                <NavLink to="/fabrics">
                    Fabrics
                </NavLink>
                <NavLink to="/fabric-requirements">
                    Fabric Requirements
                </NavLink>

                <NavLink to="/orders">
                    Orders
                </NavLink>

                <NavLink to="/customers">
                    Customers
                </NavLink>

                <NavLink to="/suppliers">
                    Suppliers
                </NavLink>

                <NavLink to="/inventory">
                    Inventory
                </NavLink>

                <NavLink to="/users">
                    Users
                </NavLink>
            </nav>
            <button className="logout-button"  onClick={handleLogout}>Logout</button>
        </aside>
    );
}