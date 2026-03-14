import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { Link, useNavigate } from 'react-router-dom';
import {
  removeFromCartDB,
  updateCartQuantityDB,
} from '@/features/cart/cartSlice';
import { useToast } from "../hooks/use-toast";
import { formatCurrency, getErrorMessage, cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash, Loader2, Info, ShoppingBag } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const Cart = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { toast } = useToast();

    
    // Select the entire cart state to get items, status, and error
    const { items: cartItems, status } = useSelector((state: RootState) => state.cart);
    const { userInfo } = useSelector((state: RootState) => state.auth);

    const isWholesaler = userInfo?.role === 'wholesaler';
    const minOrderQty = isWholesaler ? 50 : 3;
    const maxOrderQty = isWholesaler ? Infinity : 10;

    const validationIssues = cartItems.map(item => {
        if (item.qty < minOrderQty) return { id: item.product, message: `Min. ${minOrderQty} units` };
        if (item.qty > maxOrderQty) return { id: item.product, message: `Max. ${maxOrderQty} units` };
        return null;
    }).filter((issue): issue is { id: string; message: string } => issue !== null);

    const isCartValid = validationIssues.length == 0;

    const handleRemoveFromCart = async (productId: string) => {
        try {
            await dispatch(removeFromCartDB(productId)).unwrap();
            toast({
                title: "Item Removed",
                description: "The item has been removed from your cart.",
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Failed to remove item",
                description: getErrorMessage(error) || "An unexpected error occurred.",
            });
        }
    };

    const handleQuantityChange = (productId: string, qty: number, stockCount: number) => {
        if (qty <= 0 || qty > stockCount) {
            return;
        }
        dispatch(updateCartQuantityDB({ productId, qty }));
    };

    const checkoutHandler = () => {
        navigate('/shipping');
    };

    const itemsCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    const totalPrice = subtotal;

        const renderContent = () => {
        if ((status === 'loading' || status === 'idle') && cartItems.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center text-center py-16">
                    <Loader2 className="h-16 w-16 animate-spin text-pink-500" />
                    <p className="mt-4 text-muted-foreground">Loading your cart...</p>
                </div>
            );
        }

        if (status === 'succeeded' && cartItems.length === 0) {
            return (
                <div className="text-center py-16 bg-gray-50/50 rounded-lg border-2 border-dashed">
                    <ShoppingBag className="mx-auto h-20 w-20 text-gray-300" />
                    <h2 className="mt-4 text-2xl font-semibold">Your Cart is Empty</h2>
                    <p className="text-muted-foreground mt-2">Let's find something for you!</p>
                    <Button asChild className="mt-6">
                        <Link to="/buy">Continue Shopping</Link>
                    </Button>
                </div>
            );
        }

               if (cartItems.length > 0) {
            return (
                <div className="grid lg:grid-cols-3 gap-8 items-start">
                    {/* Cart Items Column */}
                    <div className="lg:col-span-2 space-y-4">
                        {cartItems.map((item) => {
                            const issue = validationIssues.find(v => v.id === item.product);
                            return (
                                 <Card 
                                    key={item.product} 
                                    className={cn(
                                        "flex flex-col sm:flex-row items-center p-4 shadow-sm transition-all",
                                        issue && "border-red-500 ring-2 ring-red-100"
                                    )}
                                >
                                    <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-md" />
                                    <div className="flex-grow mx-4 my-2 sm:my-0">
                                        <Link to={`/product/${item.product}`} className="font-semibold text-lg hover:text-pink-600 transition-colors">{item.name}</Link>
                                        <p className="text-muted-foreground font-bold mt-1">{formatCurrency(item.price)}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <div className="flex items-center gap-4">
                                            <Input 
                                                type="number" 
                                                className={cn("w-20 h-10 text-center", issue && "border-red-500")}
                                                value={item.qty} 
                                                onChange={(e) => handleQuantityChange(item.product, Number(e.target.value), item.countInStock)}
                                                min={minOrderQty}
                                                max={isWholesaler ? item.countInStock : maxOrderQty}
                                            />
                                            <Button variant="ghost" size="icon" onClick={() => handleRemoveFromCart(item.product)}>
                                                <Trash className="h-5 w-5 text-destructive hover:text-red-700 transition-colors" />
                                            </Button>
                                        </div>
                                        {/* Show the validation message for the specific item */}
                                        {issue && <p className="text-xs font-semibold text-red-600 text-right">{issue.message}</p>}
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                    <div className="lg:col-span-1">
                        <Card className="shadow-lg sticky top-24">
                            <CardHeader>
                                <CardTitle className="text-2xl">Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Show a prominent warning if the cart has issues */}
                                {!isCartValid && (
                                    <div className="p-3 text-sm text-red-800 bg-red-100 rounded-lg flex items-start gap-2">
                                        <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                        <span>Please resolve the quantity issues in your cart before proceeding.</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-medium">
                                    <span>Subtotal ({itemsCount} items)</span>
                                    <span>{formatCurrency(subtotal)}</span>
                                </div>
                                <div className="flex justify-between font-medium text-muted-foreground">
                                    <span>Shipping</span>
                                    <span>Free</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-bold text-xl">
                                     <span>Total</span>
                                     <span>{formatCurrency(totalPrice)}</span>
                                </div>
                                <Button 
                                    className="w-full text-lg h-12" 
                                    size="lg" 
                                    onClick={checkoutHandler} 
                                    // Disable button if cart is empty, loading, OR INVALID
                                    disabled={cartItems.length === 0 || status === 'loading' || !isCartValid}
                                >
                                    Proceed to Checkout
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            );
        }

        return null;
    }


        return (
        <div className="container mx-auto py-12">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-bold">Shopping Cart</h1>
                {/* Subtle loading indicator for updates when cart is not empty */}
                {status === 'loading' && cartItems.length > 0 && (
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                )}
            </div>
            {renderContent()}
        </div>
    );
};

export default Cart;