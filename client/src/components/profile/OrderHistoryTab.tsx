import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { getMyOrders } from '@/features/order/orderSlice';
import { Link } from 'react-router-dom';
import { IOrder } from '@/types';
// UI Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';


const OrderHistoryTab = () => {
    const dispatch = useAppDispatch();
    const { orders, status, error } = useSelector((state: RootState) => state.order);

    useEffect(() => {
        dispatch(getMyOrders());
    }, [dispatch]);

    const getStatusBadgeVariant = (status: IOrder['orderStatus']) => {
        switch (status) {
            case 'Processing':
                return 'secondary';
            case 'Shipped':
                return 'default';
            case 'Delivered':
                return 'outline';
            case 'Cancelled':
                return 'destructive';
            default:
                return 'default';
        }
    };
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Order History</CardTitle>
                <CardDescription>View the details of your past orders.</CardDescription>
            </CardHeader>
            <CardContent>
                {status === 'loading' && <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin"/></div>}
                {status === 'failed' && <div className="text-destructive">{error}</div>}
                {status === 'succeeded' && (
                    <Table>
                        <TableHeader>
                            <TableRow><TableHead>Order ID</TableHead><TableHead>Date</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead></TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.length > 0 ? orders.map(order => (
                                <TableRow key={order._id}>
                                    <TableCell className="font-mono text-xs">#{order._id.substring(0, 8)}...</TableCell>
                                    <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell>{formatCurrency(order.totalPrice)}</TableCell>
                                    <TableCell><Badge variant={getStatusBadgeVariant(order.orderStatus)}>{order.orderStatus}</Badge></TableCell>
                                    <TableCell><Link to={`/order/${order._id}`} className="font-semibold text-pink-600 hover:underline">View Details</Link></TableCell>
                                </TableRow>
                            )) : <TableRow><TableCell colSpan={5} className="text-center h-24">You have not placed any orders yet.</TableCell></TableRow>}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
};
export default OrderHistoryTab;