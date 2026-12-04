import {useEffect, useState} from "react";
import {ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,} from "recharts";
import axios from "axios";
import api from '../../api/axios'; 
import Sidebar from "../../components/Sidebar/Sidebar";
import "./Dashboard.css";
 interface DashboardData {
    summary :{
        total_products: number;
        total_orders: number;
        total_customers: number;
        total_suppliers: number;
        total_production: number;
        today_production: number;
        low_stock_fabric_count:number;
        total_sales: number;
        remaining_production: number;
        remaining_orders: number;
    };
    monthly_sales: {
        month : string;
        sales : number;
    }[];
    sales_by_customer: {
        customer: string;
        sales : number;
    }[];
 }
export default function Dashboard() {
    const [dashboard, setDashboard] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    useEffect(() =>{
        async function fetchDashboard(){
            try {
                const response = await api.get<DashboardData>("/dashboard/");
                setDashboard(response.data);
            }catch(err: unknown) {
                console.error("Dashboard API error:", err);
                if (axios.isAxiosError(err)) {
                    console.error("Status:", err.response?.status);
                    console.error("Response data:", err.response?.data);
                } else {
                    console.error("Unexpected error:", err);
                }
                setError("Unable to load dashboard data.");                
            }finally{
                setLoading(false);
            }
        }
        fetchDashboard();
    }, []);
    const summary = dashboard?.summary;
    const formatNumber = (value?: number) =>
        (value ?? 0).toLocaleString();
    /*const formatSales = (value: number) =>
        'Rs. ${value.toLocaleString("en-IN")}'; */

    const formatCurrency = (value?: number) =>
        `Rs. ${formatNumber(value)}`; 
    return (
        <div className="app-layout">
            <Sidebar />

            <main className="main-content">
                <section className= "kpi-section">
                    <div className= "dashboard-header">
                        <h1>Dashboard</h1>
                        <p>Overview of factory operations</p>
                    </div>
                    {loading && (<p>Loading dashboard...</p>)}
                    {error && (<p className="error">{error}</p>)}
                    {!loading && !error && dashboard && summary && (
                        <>
                            <div className="kpi-grid">
                                <div className="kpi-card">
                                    <p className="kpi-label">
                                        Total Products
                                    </p>
                                    <h2>{formatNumber(summary.total_products)}</h2>
                                    <span>Products in inventory</span>
                                </div>

                                <div className= "kpi-card">
                                    <p className="kpi-label">
                                            Total customers
                                    </p>
                                    <h2>{formatNumber(summary.total_customers)}</h2>
                                    <span>Registered Customers</span>
                                </div>
                                <div className = "kpi-card">
                                    <p className="kpi-label">
                                        Total Suppliers
                                    </p>
                                    <h2>{formatNumber(summary.total_suppliers)}</h2>
                                    <span>Registered Suppliers</span>
                                </div>
                                <div className="kpi-card">
                                    <p className="kpi-label"> 
                                        Total Orders
                                    </p>
                                    <h2>{formatNumber(summary.total_orders)}</h2>
                                    <span>All orders received to date </span>
                                </div>
                                <div className="kpi-card">
                                    <p className="kpi-label"> 
                                        Pending Orders
                                    </p>
                                    <h2>{formatNumber(summary.remaining_orders)}</h2>
                                    <span>Orders awaiting completion</span>
                                </div>
                                <div className="kpi-card">
                                    <p className="kpi-label">
                                        Today's Production
                                    </p>
                                    <h2>{formatNumber(summary.total_production)}</h2>
                                    <span>Units producded today</span>
                                </div>
                                <div className="kpi-card">
                                    <p className="kpi-label">
                                        Low Stock Fabrics
                                    </p>
                                    <h2>{formatNumber(summary.low_stock_fabric_count)}</h2>
                                    <span>Fabrics requiring attention</span>
                                </div>
                                <div className="kpi-card">
                                    <p className="kpi-label">
                                        Total Sales
                                    </p>
                                    <h2>{formatCurrency(summary.total_sales)}</h2>
                                    <span>Total sales revenue generated</span>
                                </div>
                                <div className="kpi-card">
                                    <p className="kpi-label">
                                        Remaining Production
                                    </p>
                                    <h2>{formatNumber(summary.remaining_production)}</h2>
                                    <span>Remaining Production</span>
                                </div>
                            </div>
                            <section className="sales-section">
                                <div className ="sales-section-header">
                                    <div>
                                        <h2>Sales Overview</h2>
                                        <p>Review sales trends and customer contributions.</p>
                                    </div>
                                </div>
                                <div className="sales-chart-grid">
                                    <div className="sales-chart-card">
                                        <div className="chart-header">
                                            <h3>Monthly Sales</h3>
                                            <p>Sales performance by month</p>
                                        </div>
                                        <div className="chart-container">
                                            {dashboard.monthly_sales.length > 0 ?(
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <LineChart
                                                        data={dashboard.monthly_sales}
                                                        margin={{top:10, right:20, left:10, bottom:5,}}
                                                    >
                                                        <CartesianGrid 
                                                            strokeDasharray= "3 3" 
                                                            vertical={false} 
                                                        />
                                                        <XAxis
                                                            dataKey="month"
                                                            tick={{fontSize: 12,}}
                                                            axisLine={false}
                                                            tickLine={false}
                                                        />
                                                        <YAxis
                                                            tick={{
                                                                fontSize: 12,
                                                            }}
                                                            axisLine={false}
                                                            tickLine={false}
                                                            tickFormatter={(value) =>
                                                                Number(value).toLocaleString("en-IN")
                                                            }
                                                        />
                                                        <Tooltip
                                                            formatter={(value) => [
                                                                formatCurrency(
                                                                    Number(value)
                                                                ),
                                                                "Sales",
                                                            ]}
                                                        />

                                                        <Line
                                                            type="monotone"
                                                            dataKey="sales"
                                                            name="Sales"
                                                            stroke="#2563eb"
                                                            strokeWidth={3}
                                                            dot={{
                                                                r: 4,
                                                                fill: "#2563eb",
                                                            }}
                                                            activeDot={{
                                                                r: 6,
                                                            }}
                                                        />
                                                       
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <p className="chart-empty">No monty sales data available.</p>

                                            )}        
                                        </div>
                                    </div>

                                    <div className="sales-chart-card">
                                    <div className="chart-header">
                                        <h3>Sales by Customer</h3>
                                        <p>
                                            Sales grouped by customer
                                        </p>
                                    </div>

                                    <div className="chart-container">
                                        {dashboard.sales_by_customer.length > 0 ? (
                                            <ResponsiveContainer
                                                width="100%"
                                                height="100%"
                                            >
                                                <BarChart
                                                    data={dashboard.sales_by_customer}
                                                    layout="vertical"
                                                    margin={{
                                                        top: 5,
                                                        right: 20,
                                                        left: 10,
                                                        bottom: 5,
                                                    }}
                                                >
                                                    <CartesianGrid
                                                        strokeDasharray="3 3"
                                                        horizontal={false}
                                                    />

                                                    <XAxis
                                                        type="number"
                                                        tick={{
                                                            fontSize: 12,
                                                        }}
                                                        axisLine={false}
                                                        tickLine={false}
                                                    />

                                                    <YAxis
                                                        type="category"
                                                        dataKey="customer"
                                                        width={100}
                                                        tick={{
                                                            fontSize: 11,
                                                        }}
                                                        axisLine={false}
                                                        tickLine={false}
                                                    />

                                                    <Tooltip
                                                        formatter={(value) => [
                                                            formatCurrency(
                                                                Number(value)
                                                            ),
                                                            "Sales",
                                                        ]}
                                                    />

                                                    <Bar
                                                        dataKey="sales"
                                                        name="Sales"
                                                        fill="#0d9488"
                                                        radius={[0, 5, 5, 0]}
                                                        barSize={22}
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <p className="chart-empty">
                                                No customer sales data available.
                                            </p>
                                        )}
                                    </div>
                                </div>
                                </div>
                            </section>
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}
