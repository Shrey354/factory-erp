import api from './axios';
export interface DashBoardSummary{
    "total_products" : number;
    "total_orders": number;
    "total_customers": number;
    "total_suppliers": number;
    "total_sales" : number;
    "total_production" : number;
    "remaining_production" : number;
    "low_stock_fabric_count": number;
    "remaining_orders" : number;
}

export interface MonthlySale{
    month : string;
    sales : number;
}
export interface CustomerSale {
    customer : string;
    sales : number;
}

export interface RecentOrder{
    order_number : string;
    customer : string;
    order_date: string;
    total_amount : number;
    status : string;
}
export interface LowStockMaterial{
    name : string;
    supplier : string;
    quantity : string;
    unit : string;
    minimun_stock : number;
}
export interface DashboardData{
    summary : DashBoardSummary;
    monthly_sales : MonthlySale[];
    sales_by_customer: CustomerSale[];
    recent_orders : RecentOrder[];
    low_stock_materials : LowStockMaterial[];

}
export async function getDashboard():
    Promise<DashboardData> {
    const response = await api.get<DashboardData>("/dashboard");
    return response.data;

}