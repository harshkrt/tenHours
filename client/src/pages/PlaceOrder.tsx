import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState, useAppDispatch } from "@/features/store";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../hooks/use-toast";
import { getErrorMessage, formatCurrency } from "@/lib/utils";
import API from "@/api/axiosConfig";
import { clearCartDB } from "@/features/cart/cartSlice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Home, CreditCard, ShoppingBag } from "lucide-react";
import { IAddress } from "@/types";

// Type guard function for address
const isFullAddress = (address: Partial<IAddress>): address is IAddress => {
    return !!address.addressLine1 && !!address.city && !!address.postalCode && !!address.state && !!address.country && !!address.phone;
};

const PlaceOrder = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const { userInfo } = useSelector((state: RootState) => state.auth);
  const cart = useSelector((state: RootState) => state.cart);
  const { items: cartItems, shippingAddress, paymentMethod } = cart;

  useEffect(() => {
    if (!isFullAddress(shippingAddress)) navigate("/shipping");
    else if (!paymentMethod) navigate("/payment");
  }, [shippingAddress, paymentMethod, navigate]);
  
  if (!userInfo) {
      return <div className="flex justify-center items-center h-screen"><Loader2 className="h-16 w-16 animate-spin" /></div>;
  }

  // Calculations
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingPrice = itemsPrice > 1000 ? 0 : 50;
  const taxPrice = 0;
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  const placeOrderHandler = async () => {
    if (cartItems.length === 0) return;
    setLoading(true);

    try {
        const { data: razorpayData } = await API.post('/payment/create-razorpay-order', {
          orderItems: cartItems,
          taxPrice,
          shippingPrice,
        });

        const { razorpayOrderId, amount, currency, key } = razorpayData;
        if (!razorpayOrderId || !key) throw new Error('Could not initialize Razorpay order.');

        if (!window.Razorpay) {
            throw new Error("Razorpay payment gateway is not available.");
        }

        const options = {
          key,
          amount,
          currency,
          name: "Ten Hours",
          description: "Payment for your Ten Hours order",
          order_id: razorpayOrderId,
          handler: async function (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) {
            try {
              const { data } = await API.post('/payment/verify-razorpay-payment', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderItems: cartItems,
                shippingAddress,
                paymentMethod,
                taxPrice,
                shippingPrice,
              });

              await dispatch(clearCartDB());
              toast({ title: 'Payment Successful', description: 'Your order has been placed.' });
              navigate(`/order/${data.order._id}`);
            } catch (error) {
              toast({ variant: 'destructive', title: 'Payment Verification Failed', description: getErrorMessage(error) });
              setLoading(false);
            }
          },
          prefill: {
            name: userInfo?.name,
            email: userInfo?.email,
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
            },
          },
        };

        const razorpayInstance = new window.Razorpay(options);
        razorpayInstance.on('payment.failed', function (response: { error: { description: string } }) {
          toast({ variant: 'destructive', title: 'Payment Failed', description: response.error.description });
          setLoading(false);
        });
        razorpayInstance.open();

    } catch (error) {
        toast({ variant: 'destructive', title: 'Order Process Failed', description: getErrorMessage(error) });
        setLoading(false);
    }
  };
    
  if (!isFullAddress(shippingAddress)) {
    return null;
  }

  return (
    <div className="container mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8">Final Review & Place Order</h1>
      <div className="grid md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-2 space-y-6">
          {/* Shipping Address */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <Home className="h-6 w-6 text-muted-foreground" />
              <div>
                <CardTitle>Shipping Address</CardTitle>
                <CardDescription>
                  Your order will be delivered here.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-1 pl-12">
              <p>
                <strong>{shippingAddress.addressLine1}</strong>
              </p>
              {shippingAddress.addressLine2 && (
                <p>{shippingAddress.addressLine2}</p>
              )}
              {shippingAddress.landmark && (
                <p>Landmark: {shippingAddress.landmark}</p>
              )}
              <p>
                {shippingAddress.city}, {shippingAddress.state} -{" "}
                {shippingAddress.postalCode}
              </p>
              <p>{shippingAddress.country}</p>
              <p>Phone: {shippingAddress.phone}</p>
              <Link
                to="/shipping"
                className="text-sm text-pink-600 hover:underline font-semibold"
              >
                Change Address
              </Link>
            </CardContent>
          </Card>
          {/* Payment Method */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <CreditCard className="h-6 w-6 text-muted-foreground" />
              <div>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>Your selected payment option.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="text-muted-foreground pl-12">
              <p>
                <strong>{paymentMethod}</strong>
              </p>
              <Link
                to="/payment"
                className="text-sm text-pink-600 hover:underline font-semibold"
              >
                Change Method
              </Link>
            </CardContent>
          </Card>
          {/* Order Items */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <ShoppingBag className="h-6 w-6 text-muted-foreground" />
              <CardTitle>Review Your Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.product} className="flex items-center gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div className="flex-grow">
                      <Link
                        to={`/product/${item.product}`}
                        className="font-semibold hover:underline"
                      >
                        {item.name}
                      </Link>
                    </div>
                    <div className="text-muted-foreground text-sm text-right">
                      {item.qty} x {formatCurrency(item.price)}
                      <br />
                      <strong className="text-foreground">
                        {formatCurrency(item.qty * item.price)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-1">
          <Card className="shadow-lg sticky top-24">
            <CardHeader>
              <CardTitle className="text-2xl">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between"><span>Items</span><span>{formatCurrency(itemsPrice)}</span></div>
              <div className="flex justify-between"><span>Shipping</span>{shippingPrice === 0 ? <span className="font-semibold text-green-600">FREE</span> : <span>{formatCurrency(shippingPrice)}</span>}</div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-xl"><span>Order Total</span><span>{formatCurrency(totalPrice)}</span></div>
              <Button
                className="w-full text-lg h-12 mt-4"
                size="lg"
                onClick={placeOrderHandler}
                disabled={cartItems.length === 0 || loading}
              >
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                {loading ? "Processing..." : `Pay ${formatCurrency(totalPrice)}`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default PlaceOrder;
