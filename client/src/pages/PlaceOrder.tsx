import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/features/store";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage, formatCurrency } from "@/lib/utils";
import API from "@/api/axiosConfig";
// import { clearCartOnLogout } from "@/features/cart/cartSlice";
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
import { IOrder, IAddress } from "@/types";

declare global {
  interface Window {
    cashfree?: {
      Cashfree: new (options?: { mode?: 'sandbox' | 'production' | string }) => {
        checkout: (
          opts: { paymentSessionId: string; orderId?: string } & Record<string, unknown>
        ) => Promise<{ error?: { message: string }; redirect?: boolean } | undefined>;
      };
    };
  }
}

const isFullAddress = (address: Partial<IAddress>): address is IAddress => {
    return !!address.addressLine1 && !!address.city && !!address.postalCode && !!address.state && !!address.country && !!address.phone;
};

const PlaceOrder = () => {
  const navigate = useNavigate();
  // const dispatch = useDispatch();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);

  const { userInfo } = useSelector((state: RootState) => state.auth);
  const cart = useSelector((state: RootState) => state.cart);
    
  const { items: cartItems, shippingAddress, paymentMethod } = cart;

  useEffect(() => {
    if (!isFullAddress(shippingAddress)) {
      navigate("/shipping");
    } else if (!paymentMethod) {
      navigate("/payment");
    }
  }, [shippingAddress, paymentMethod, navigate]);
  
  // Guard against a rare race condition where user info isn't loaded yet
  if (!userInfo) {
      return <div className="flex justify-center items-center h-screen"><Loader2 className="h-16 w-16 animate-spin" /></div>;
  }

  // Calculations
  const itemsPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.qty,
    0
  );
  const shippingPrice = itemsPrice > 1000 ? 0 : 50;
  const taxPrice = 0;
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

 const placeOrderHandler = async () => {
        if (cartItems.length === 0 || !isFullAddress(cart.shippingAddress)) {
          navigate("/cart");
          return;
        }
        setLoading(true);
        // Double-check with the type guard before proceeding.
        // if (!isFullAddress(cart.shippingAddress)) {
        //     toast({
        //         variant: 'destructive',
        //         title: 'Missing Address',
        //         description: 'Please complete your shipping address before placing an order.',
        //     });
        //     navigate('/shipping');
        //     return;
        // }

        // setLoading(true);
        try {
            const orderPayload = {
                orderItems: cartItems,
                shippingAddress,
                paymentMethod,
                itemsPrice, taxPrice, shippingPrice, totalPrice
            };

            // Now, we create the real order in our DB *first* to get a persistent ID
            const { data: createdOrder } = await API.post<IOrder>('/orders', orderPayload);

            if (!createdOrder || !createdOrder._id) {
              throw new Error('Failed to create order. Please try again.');
            }

            // Then, use that ID to create the Cashfree session
            const { data: cashfreeSession } = await API.post('/payment/create-session', {
              orderId: createdOrder._id,
            })


            const { payment_session_id } = cashfreeSession;
            if (!payment_session_id) {
              throw new Error('Failed to create payment session. Please try again.');
            }

            const CashfreeClass = window.cashfree?.Cashfree;
            if (!CashfreeClass) {
                toast({
                    variant: 'destructive',
                    title: 'Payment Unavailable',
                    description: 'Payment provider is not available. Please try again later.',
                });
            } else {
                const cashfree = new CashfreeClass({ mode: "sandbox" });

                cashfree.checkout({
                    paymentSessionId: payment_session_id,
                    orderId: createdOrder._id, 
                }).then((result: { error?: { message: string }; redirect?: boolean } | undefined) => {
                    if (result?.error) {
                        toast({ variant: 'destructive', title: 'Payment Failed', description: result.error.message });
                    }

                    if (result?.redirect) {
                        console.log("Payment process initiated, redirecting...");
                    }
                }).catch((err: unknown) => {
                    toast({ variant: 'destructive', title: 'Payment Error', description: getErrorMessage(err) });
                });
            }
        } catch (error) {
            toast({ variant: 'destructive', title: 'Order Failed', description: getErrorMessage(error) });
        } finally {
            setLoading(false);
        }
    };
    

  if (!shippingAddress?.addressLine1) {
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

        {/* Order Summary */}
        <div className="md:col-span-1">
          <Card className="shadow-lg sticky top-24">
            <CardHeader>
              <CardTitle className="text-2xl">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span>Items</span>
                <span>{formatCurrency(itemsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                {shippingPrice === 0 ? (
                  <span className="font-semibold text-green-600">FREE</span>
                ) : (
                  <span>{formatCurrency(shippingPrice)}</span>
                )}
              </div>
              {/* <div className="flex justify-between">
                <span>Tax (GST)</span>
                <span>{formatCurrency(taxPrice)}</span>
              </div> */}
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-xl">
                <span>Order Total</span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
              <Button
                className="w-full text-lg h-12 mt-4"
                size="lg"
                onClick={placeOrderHandler}
                disabled={cartItems.length === 0 || loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : null}
                {loading
                  ? "Processing..."
                  : `Pay ${formatCurrency(totalPrice)}`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default PlaceOrder;
