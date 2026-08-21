import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { getOrderDetails } from '@/features/order/orderSlice';
import API from '@/api/axiosConfig';
import {
  Card, CardContent, CardHeader, CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, CheckCircle2, Circle, XCircle, Package, MapPin, CreditCard, Truck } from 'lucide-react';
import { cn, formatCurrency, getErrorMessage } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { IOrder } from '@/types';

const STEPS: { key: IOrder['orderStatus']; label: string }[] = [
  { key: 'Pending', label: 'Order Placed' },
  { key: 'Processing', label: 'Processing' },
  { key: 'Shipped', label: 'Shipped' },
  { key: 'Delivered', label: 'Delivered' },
];

const OrderDetails = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { currentOrder: order, status, error } = useSelector((state: RootState) => state.order);
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<IOrder['orderStatus']>('Pending');
  const [trackingNumberInput, setTrackingNumberInput] = useState('');

  useEffect(() => {
    if (id) dispatch(getOrderDetails(id));
  }, [id, dispatch]);

  useEffect(() => {
    if (order) {
      setSelectedStatus(order.orderStatus);
      setTrackingNumberInput(order.trackingNumber || '');
    }
  }, [order]);

  const handleStatusUpdate = async () => {
    if (!order) return;

    if (selectedStatus === 'Shipped' && !trackingNumberInput.trim()) {
      toast({ variant: 'destructive', title: 'Tracking Number Required', description: 'Enter the India Post tracking number before marking this order as Shipped.' });
      return;
    }

    setUpdating(true);
    try {
      await API.put(`/orders/${order._id}/status`, {
        orderStatus: selectedStatus,
        ...(selectedStatus === 'Shipped' ? { trackingNumber: trackingNumberInput.trim() } : {}),
      });
      toast({ title: 'Order Updated', description: `Status changed to ${selectedStatus}.` });
      dispatch(getOrderDetails(order._id));
    } catch (err) {
      toast({ variant: 'destructive', title: 'Update Failed', description: getErrorMessage(err) });
    } finally {
      setUpdating(false);
    }
  };

  if (status === 'loading' || status === 'idle') {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-pink-500" />
      </div>
    );
  }

  if (status === 'failed' || !order) {
    return (
      <div className="container mx-auto py-12 text-center">
        <p className="text-destructive text-lg">{error || 'Order not found.'}</p>
        <Link to="/" className="text-pink-600 underline mt-4 inline-block">Go back home</Link>
      </div>
    );
  }

  const isAdmin = userInfo?.role === 'admin';
  const isCancelled = order.orderStatus === 'Cancelled';
  const currentStepIndex = STEPS.findIndex((s) => s.key === order.orderStatus);

  return (
    <div className="container mx-auto py-12 px-4 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Order Details</h1>
        <p className="text-muted-foreground font-mono text-sm">#{order._id}</p>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          {isCancelled ? (
            <div className="flex items-center gap-3 text-destructive">
              <XCircle className="h-8 w-8" />
              <div>
                <p className="font-semibold text-lg">Order Cancelled</p>
                <p className="text-sm text-muted-foreground">This order has been cancelled.</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start">
              {STEPS.map((step, idx) => {
                const reached = idx <= currentStepIndex;
                const isLast = idx === STEPS.length - 1;
                return (
                  <div key={step.key} className={cn('flex items-center', !isLast && 'flex-1')}>
                    <div className="flex flex-col items-center text-center w-24">
                      {reached ? (
                        <CheckCircle2 className="h-8 w-8 text-pink-600" />
                      ) : (
                        <Circle className="h-8 w-8 text-muted-foreground/40" />
                      )}
                      <p className={cn('text-sm mt-2 font-medium', reached ? 'text-foreground' : 'text-muted-foreground')}>
                        {step.label}
                      </p>
                      {step.key === 'Pending' && (
                        <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                      )}
                      {step.key === 'Delivered' && order.deliveredAt && (
                        <p className="text-xs text-muted-foreground">{new Date(order.deliveredAt).toLocaleDateString()}</p>
                      )}
                    </div>
                    {!isLast && (
                      <div className={cn('h-1 flex-1 mx-2 mt-4', idx < currentStepIndex ? 'bg-pink-600' : 'bg-muted')} />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {isAdmin && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Update Order Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Select value={selectedStatus} onValueChange={(v) => setSelectedStatus(v as IOrder['orderStatus'])} disabled={updating}>
                <SelectTrigger className="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Processing">Processing</SelectItem>
                  <SelectItem value="Shipped">Shipped</SelectItem>
                  <SelectItem value="Delivered">Delivered</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleStatusUpdate} disabled={updating}>
                {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Status
              </Button>
            </div>

            {selectedStatus === 'Shipped' && (
              <div className="flex flex-col space-y-1.5 max-w-sm">
                <Label htmlFor="trackingNumber">India Post Tracking Number</Label>
                <Input
                  id="trackingNumber"
                  placeholder="e.g. EE123456789IN"
                  value={trackingNumberInput}
                  onChange={(e) => setTrackingNumberInput(e.target.value)}
                  disabled={updating}
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {order.trackingNumber && (
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-center gap-3">
            <Truck className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">Shipping / Tracking</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Courier</span>
              <span>India Post</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tracking Number</span>
              <span className="font-mono">{order.trackingNumber}</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center gap-3">
              <Package className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.orderItems.map((item) => (
                <div key={item.product} className="flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-md" />
                  <div className="flex-grow">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{item.qty} x {formatCurrency(item.price)}</p>
                  </div>
                  <p className="font-semibold">{formatCurrency(item.qty * item.price)}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-1">
              <p className="text-foreground font-medium">{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              {order.shippingAddress.landmark && <p>Landmark: {order.shippingAddress.landmark}</p>}
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.postalCode}</p>
              <p>{order.shippingAddress.country}</p>
              <p>Phone: {order.shippingAddress.phone}</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center gap-3">
              <CreditCard className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Method</span>
                <span>{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-sm items-center">
                <span className="text-muted-foreground">Status</span>
                <Badge variant={order.isPaid ? 'default' : 'destructive'}>{order.isPaid ? 'Paid' : 'Pending'}</Badge>
              </div>
              {order.isPaid && order.paidAt && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Paid On</span>
                  <span>{new Date(order.paidAt).toLocaleDateString()}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm"><span>Items</span><span>{formatCurrency(order.itemsPrice)}</span></div>
              <div className="flex justify-between text-sm">
                <span>Shipping</span>
                <span>{order.shippingPrice === 0 ? 'FREE' : formatCurrency(order.shippingPrice)}</span>
              </div>
              {order.taxPrice > 0 && (
                <div className="flex justify-between text-sm"><span>Tax</span><span>{formatCurrency(order.taxPrice)}</span></div>
              )}
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg"><span>Total</span><span>{formatCurrency(order.totalPrice)}</span></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
