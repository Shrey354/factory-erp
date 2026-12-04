import { useState } from "react";
import {NavLink,useNavigate} from "react-router-dom";
import {logout} from "../../api/auth";
import "./Sidebar.css"

export default function Sidebar(){
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    function handleLogout(){
        logout();
        navigate("/login");
    }

    function closeMenu(){
        setMenuOpen(false);
    }

    return(
        <aside className={`sidebar${menuOpen ? " open" : ""}`}>

            <div className="sidebar-topbar">
                <div className="sidebar-logo">
                    FactoryERP
                </div>

                <button
                    type="button"
                    className="mobile-menu-button"
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    {menuOpen ? "\u2715" : "\u2630"}
                </button>
            </div>


            <div className="sidebar-menu">
                <nav className="sidebar-nav" onClick={closeMenu}>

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
            </div>
        </aside>
    );
}
