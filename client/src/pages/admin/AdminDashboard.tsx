import { useEffect, useState } from "react";
import API from "@/api/axiosConfig";
import { getErrorMessage, formatCurrency } from "@/lib/utils";
import { Link } from "react-router-dom";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  IndianRupee,
  Users,
  ShoppingBag,
  BarChart2,
  Loader2,
} from "lucide-react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  productsSold: number;
}
interface MonthlySale {
  _id: { month: number };
  totalSales: number;
}
interface RecentOrder {
  _id: string;
  user: { name: string };
  totalPrice: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<{
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor: string;
      borderColor: string;
      borderWidth: number;
    }[];
  }>({ labels: [], datasets: [] });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { data } = await API.get("/stats/summary");

        setStats(data.stats);
        setRecentOrders(data.recentOrders);

        // Format data for the sales chart
        const months = [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ];
        const salesData = new Array(12).fill(0);
        data.monthlySales.forEach((sale: MonthlySale) => {
          // month is 1-indexed, so we subtract 1 for array index
          salesData[sale._id.month - 1] = sale.totalSales;
        });

        setChartData({
          labels: months,
          datasets: [
            {
              label: "Sales (₹)",
              data: salesData,
              backgroundColor: "rgba(236, 72, 153, 0.6)",
              borderColor: "rgba(219, 39, 119, 1)",
              borderWidth: 1,
            },
          ],
        });
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: "top" as const } },
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-20 w-20 animate-spin text-pink-500" />
      </div>
    );
  if (error)
    return (
      <div className="text-center text-red-500 text-lg">Error: {error}</div>
    );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
        <p className="text-gray-500">
          A real-time summary of your store's performance.
        </p>
      </div>

      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(stats.totalRevenue)}
            icon={IndianRupee}
            description="From all paid orders"
          />
          <StatCard
            title="Total Orders"
            value={stats.totalOrders.toLocaleString()}
            icon={ShoppingBag}
            description="All time"
          />
          <StatCard
            title="Total Customers"
            value={stats.totalCustomers.toLocaleString()}
            icon={Users}
            description="All registered users"
          />
          <StatCard
            title="Products Sold"
            value={stats.productsSold.toLocaleString()}
            icon={BarChart2}
            description="Total item quantity"
          />
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-12 lg:col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle>Sales Performance (Current Year)</CardTitle>
          </CardHeader>
          <CardContent>
            <Bar options={chartOptions} data={chartData} />
          </CardContent>
        </Card>

        <Card className="col-span-12 lg:col-span-3 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length > 0 ? (
              <ul className="space-y-4">
                {recentOrders.map((order) => (
                  <li key={order._id} className="flex items-center gap-4">
                    <div className="p-2 bg-green-100 rounded-full">
                      <ShoppingBag className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="hover:underline"
                        >
                          Order from {order.user?.name || "N/A"}
                        </Link>
                      </p>
                      <p className="text-sm text-gray-500">
                        Total: {formatCurrency(order.totalPrice)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">No recent orders found.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const StatCard = ({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  description: string;
}) => {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
};

export default AdminDashboard;
