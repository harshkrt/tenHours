import { useEffect, useState } from 'react';
import API from '@/api/axiosConfig';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
import { useToast } from "../../hooks/use-toast"; // Adjust the path if your toast utility is named differently
interface Order {
  _id: string;
  user: {
      name: string;
  };
  createdAt: string;
  totalPrice: number;
  isPaid: boolean;
  orderStatus: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
}

const OrderList = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders');
        setOrders(data);
      } catch (error) {
        console.error('Failed to fetch orders', error);
        toast({ variant: "destructive", title: "Error", description: "Could not fetch orders." });
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusBadgeVariant = (status: Order['orderStatus']) => {
    switch (status) {
        case 'Delivered': return 'default';
        case 'Shipped': return 'secondary';
        case 'Processing': return 'outline';
        case 'Cancelled': return 'destructive';
        default: return 'outline';
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-16 w-16 animate-spin text-pink-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
        <div>
            <h1 className="text-3xl font-bold">Order Management</h1>
            <p className="text-gray-500">View all customer orders.</p>
        </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order ID</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order._id}>
              <TableCell className="font-medium text-xs">#{order._id.substring(0, 8)}</TableCell>
              <TableCell>{order.user?.name || 'Guest User'}</TableCell>
              <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
              <TableCell>
                  <Badge variant={getStatusBadgeVariant(order.orderStatus)}>
                      {order.orderStatus}
                  </Badge>
              </TableCell>
               <TableCell>
                  <Badge variant={order.isPaid ? 'default' : 'destructive'}>
                      {order.isPaid ? 'Paid' : 'Pending'}
                  </Badge>
              </TableCell>
              <TableCell className="text-right">${order.totalPrice.toFixed(2)}</TableCell>
              <TableCell className="text-center">
                  <Button variant="ghost" size="sm" onClick={() => navigate(`/order/${order._id}`)}>
                    <Eye className="h-4 w-4 mr-2"/>
                    View Details
                  </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default OrderList;