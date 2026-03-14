import { useState } from 'react';
import { useNavigate, Link } from "react-router-dom";
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from "@/features/store";
import { addToCartDB } from "@/features/cart/cartSlice";
import { useToast } from "../../hooks/use-toast";
import { IProduct } from "@/types";
import { cn } from "@/lib/utils";
import { getErrorMessage, formatCurrency } from '@/lib/utils';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Star } from 'lucide-react';

interface ProductCardProps {
  product: IProduct;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const { items: cartItems } = useSelector((state: RootState) => state.cart);
  
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  
  const isItemInCart = cartItems.some(item => item.product === product._id);
  const isWholesaler = userInfo?.role === "wholesaler";

  const displayPrice = isWholesaler ? product.wholesalePrice : product.retailPrice;

  const handleAddToCart = async () => {
    if (isAddingToCart) return;

    if (!userInfo) {
      navigate('/login');
      toast({ variant: "destructive", title: "Please Login", description: "You must be logged in to add items." });
      return;
    }

    const qtyToAdd = isWholesaler ? 50 : 3;

    if (product.countInStock < qtyToAdd) {
        toast({
            variant: "destructive",
            title: "Insufficient Stock",
            description: `We can't fulfill an order for ${qtyToAdd} units at this time.`,
        });
        return;
    }

    setIsAddingToCart(true);
    try {
      const price = isWholesaler ? product.wholesalePrice : product.retailPrice;
      await dispatch(addToCartDB({ product, qty: qtyToAdd, price: price })).unwrap();
      
      toast({
        title: "Added to Cart",
        description: `${qtyToAdd} × ${product.name} has been added.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to Add Item",
        description: getErrorMessage(error),
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <Card className="border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 bg-white overflow-hidden flex flex-col">
      <Link to={`/product/${product._id}`} className="block">
        <div className="relative">
          <img
            src={product.images[0] || "https://placehold.co/400x300"}
            alt={product.name}
            className="w-full h-48 object-cover"
          />
          <div className="absolute top-4 right-4">
            <Badge className="bg-pink-500 text-white">
              <Star className="h-3 w-3 mr-1" /> {product.rating.toFixed(1)}
            </Badge>
          </div>
          {isWholesaler && (
            <div className="absolute top-4 left-4">
              <Badge variant="secondary">Wholesale Price</Badge>
            </div>
          )}
        </div>
      </Link>
      
      <CardHeader className="flex-grow">
        <Link to={`/product/${product._id}`}>
          <CardTitle className="text-gray-900 h-12 hover:text-pink-600 transition-colors line-clamp-2">
            {product.name}
          </CardTitle>
        </Link>
        <span className="text-2xl font-bold text-pink-600 pt-2">
          {formatCurrency(displayPrice)}
        </span>
      </CardHeader>
      
      <CardContent className="mt-auto">
        {isItemInCart ? (
          <Button
            onClick={() => navigate('/cart')}
            variant="outline"
            className="w-full border-green-600 text-green-600 hover:bg-green-50 hover:text-green-700 font-semibold"
          >
            Go to Cart
          </Button>
        ) : (
          <Button
            onClick={handleAddToCart}
            className={cn(
                "w-full text-white font-semibold transition-all duration-300",
                {
                    'bg-gradient-to-r from-pink-500 to-rose-500 hover:shadow-lg hover:shadow-pink-500/30': product.countInStock > 0 && !isAddingToCart,
                    'bg-gray-300 cursor-not-allowed': product.countInStock === 0 || isAddingToCart,
                }
            )}
            disabled={product.countInStock === 0 || isAddingToCart}
          >
            {isAddingToCart ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
            {product.countInStock === 0 ? "Out of Stock" : (isAddingToCart ? "Adding..." : "Add to Cart")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default ProductCard;