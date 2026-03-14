import { useEffect, useState, FormEvent, useCallback } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import API from '@/api/axiosConfig';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { addToCartDB } from '@/features/cart/cartSlice';
import { useToast } from "../hooks/use-toast";
import { getErrorMessage, formatCurrency } from '@/lib/utils';
import { IProduct, IReview, IInquiry } from '@/types';
import { cn } from '@/lib/utils';

// UI Component Imports
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2, Star, ShoppingCart, UserCircle, ShieldCheck, Leaf, ChevronLeft, ChevronRight, Clock, XCircle, CheckCircle
} from 'lucide-react';


const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  const [product, setProduct] = useState<IProduct | null>(null);
  const [inquiry, setInquiry] = useState<IInquiry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const { items: cartItems } = useSelector((state: RootState) => state.cart);

  // --- Calculated Business Logic ---
  const isWholesaler = userInfo?.role === "wholesaler";
  const minOrderQty = isWholesaler ? 50 : 3;
  const maxOrderQty = isWholesaler ? Infinity : 10;
  
  useEffect(() => {
    setQty(minOrderQty);
  }, [minOrderQty]);

  // --- Data Fetching Logic ---
  const fetchPageData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const productPromise = API.get<IProduct>(`/products/${id}`);
      const inquiryPromise = userInfo ? API.get('/inquiries/my-inquiry') : Promise.resolve({ data: null });
      const [productResponse, inquiryResponse] = await Promise.all([productPromise, inquiryPromise]);

      setProduct(productResponse.data);
      if (productResponse.data.images && productResponse.data.images.length > 0) {
        setMainImageIndex(0);
      }
      setInquiry(inquiryResponse.data);
    } catch (error) {
      setError("Data could not be loaded.");
      toast({ variant: "destructive", title: "Error", description: getErrorMessage(error) });
      navigate("/buy");
    } finally {
      setLoading(false);
    }
  }, [id, userInfo, navigate, toast]);

  useEffect(() => {
    fetchPageData();
    if (location.state?.inquiryStatus === 'pending') {
        toast({ title: "Application Sent!", description: "We'll review your inquiry and be in touch." });
        navigate(location.pathname, { replace: true, state: {} });
    }
  }, [fetchPageData, location.state, location.pathname, navigate, toast]);
  
  // --- Carousel Navigation ---
  const nextImage = useCallback(() => { if (product && product.images.length > 1) { setMainImageIndex(prev => (prev + 1) % product.images.length); }}, [product]);
  const prevImage = useCallback(() => { if (product && product.images.length > 1) { setMainImageIndex(prev => (prev - 1 + product.images.length) % product.images.length); }}, [product]);

  // --- Event Handlers ---
  const handleAddToCart = async () => {
    if (!product || isAddingToCart) return;
    // Quantity validation...
    if (qty < minOrderQty) { toast({ variant: "destructive", title: "Quantity Error", description: `Minimum order is ${minOrderQty} units.` }); return; }
    if (qty > maxOrderQty) { toast({ variant: "destructive", title: "Quantity Error", description: `Maximum order is ${maxOrderQty} units.` }); return; }
    // User role validation...
    if (!userInfo) { navigate('/login'); toast({ variant: "destructive", title: "Please Login" }); return; }
    if (userInfo.role === "admin") { toast({ variant: "destructive", title: "Action Not Allowed" }); return; }

    setIsAddingToCart(true);
    try {
        const price = isWholesaler ? product.wholesalePrice : product.retailPrice;
        await dispatch(addToCartDB({ product, qty, price })).unwrap();
        toast({ title: "Success", description: `${qty} x ${product.name} added to cart.` });
    } catch (error) {
        toast({ variant: "destructive", title: "Failed to add item", description: getErrorMessage(error) });
    } finally {
        setIsAddingToCart(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setIsSubmittingReview(true);
    try {
      await API.post(`/products/${product._id}/reviews`, { rating, comment });
      toast({ title: "Review Submitted!", description: "Thank you for your feedback." });
      await fetchPageData(); // Re-fetch all data to get latest reviews
      setRating(0);
      setComment("");
    } catch (error) {
      toast({ variant: "destructive", title: "Submission Failed", description: getErrorMessage(error) });
    } finally {
      setIsSubmittingReview(false);
    }
  };
  
  // --- Render Logic ---
  if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="h-16 w-16 animate-spin text-pink-500" /></div>;
  if (error || !product) return <div className="text-center text-red-500 text-2xl mt-20">{error || "Product not found."}</div>;

  const isItemInCart = cartItems.some((item) => item.product === product._id);
  const displayPrice = isWholesaler ? product.wholesalePrice : product.retailPrice;
  const hasUserReviewed = userInfo && product.reviews.some((review) => review.user === userInfo._id);

  // Helper function to render the correct wholesale status box
  const renderWholesaleStatus = () => {
    if (userInfo?.role === 'wholesaler') {
        return <div className="mb-6 bg-green-50/60 border-l-4 border-green-500 p-4 rounded-lg flex items-center gap-3"><CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" /><div><h3 className="font-bold text-green-900">Wholesale Account Active</h3><p className="text-sm text-green-800">Special pricing is applied to your account.</p></div></div>;
    }
    if (inquiry?.status === 'pending') {
        return <div className="mb-6 bg-yellow-50/60 border-l-4 border-yellow-400 p-4 rounded-lg flex items-center gap-3"><Clock className="h-6 w-6 text-yellow-600 flex-shrink-0" /><div><h3 className="font-bold text-yellow-900">Application Pending</h3><p className="text-sm text-yellow-800">Your wholesale application is under review.</p></div></div>;
    }
    if (inquiry?.status === 'rejected') {
        return <div className="mb-6 bg-red-50/60 border-l-4 border-red-400 p-4 rounded-r-lg"><XCircle className="h-6 w-6 text-red-600 flex-shrink-0 inline-block mr-2" /><div><h3 className="font-bold text-red-900">Application Status</h3><p className="text-sm text-red-800">Your application was not approved. Please contact support.</p></div></div>;
    }
    return null;
  };
  

  return (
    <div className="container mx-auto px-4 py-12">
        {renderWholesaleStatus()} {/* Render the status box at the top */}
        
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 mb-12">
            {/* Image Gallery */}
            <div>
                <div className="relative mb-4">
                    <img key={mainImageIndex} src={product.images[mainImageIndex]} alt={product.name} className="w-full h-auto aspect-square object-cover rounded-lg shadow-lg border animate-fade-in" />
                    {product.images.length > 1 && (<>
                        <Button size="icon" variant="ghost" className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white rounded-full h-10 w-10" onClick={prevImage}><ChevronLeft className="h-6 w-6" /></Button>
                        <Button size="icon" variant="ghost" className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white rounded-full h-10 w-10" onClick={nextImage}><ChevronRight className="h-6 w-6" /></Button>
                    </>)}
                </div>
                {product.images.length > 1 && (<div className="flex flex-wrap justify-center gap-2">
                    {product.images.map((img, index) => (
                        <button key={index} onClick={() => setMainImageIndex(index)}>
                            <img src={img} alt={`${product.name} thumbnail ${index + 1}`} 
                                className={cn("w-16 h-16 md:w-20 md:h-20 object-cover rounded-md cursor-pointer border-2 transition-all", mainImageIndex === index ? 'border-pink-500 ring-2 ring-pink-500 ring-offset-2' : 'border-transparent hover:border-slate-300')}
                            />
                        </button>
                    ))}
                </div>)}
            </div>

            {/* Product Details & Actions */}
            <div className="flex flex-col">
                <div>
                    <h1 className="text-4xl font-bold my-2">{product.name}</h1>
                    <p className="text-gray-500 text-lg ">By {product.brand}</p>
                    <Badge variant="secondary" className="mb-2">{product.category}</Badge>
                    <div className="flex items-center mb-6">
                        <div className="flex items-center">{[...Array(5)].map((_, i) => <Star key={i} className={`h-5 w-5 ${i < Math.round(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"}`} />)}</div>
                        <a href="#reviews" className="text-gray-500 ml-2 hover:underline">({product.numReviews} reviews)</a>
                    </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-lg my-6">
                    <div className="flex items-baseline justify-between">
                        <p className="text-4xl font-bold text-pink-600">{formatCurrency(displayPrice)}</p>
                        <Badge variant={product.countInStock > 0 ? "default" : "destructive"} className="bg-green-100 text-green-800">{product.countInStock > 0 ? `${product.countInStock} In Stock` : "Out of Stock"}</Badge>
                    </div>
                </div>

                <div className="flex items-end gap-4">
                    {isItemInCart ? (
                        <Button size="lg" className="flex-grow h-12 bg-green-600 hover:bg-green-700 text-white text-lg" onClick={() => navigate("/cart")}><ShoppingCart className="mr-2 h-5 w-5" />Go to Cart</Button>
                    ) : (
                        <>
                            <div>
                                <label htmlFor="qty" className="text-sm font-medium mb-1 block">Quantity</label>
                                <Input id="qty" type="number" value={qty}
                                    onChange={(e) => setQty(Math.max(1, Math.min(product.countInStock, Number(e.target.value))))}
                                    min={minOrderQty} max={maxOrderQty > product.countInStock ? product.countInStock : maxOrderQty} className="w-24 h-12 text-center text-lg" disabled={product.countInStock === 0}/>
                            </div>
                            <Button size="lg" className="flex-grow h-12 bg-gradient-to-r from-pink-500 to-rose-400 text-white text-lg" onClick={handleAddToCart} disabled={product.countInStock === 0 || isAddingToCart}>
                                {isAddingToCart ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <ShoppingCart className="mr-2 h-5 w-5" />}
                                {isAddingToCart ? "Adding..." : "Add to Cart"}
                            </Button>
                        </>
                    )}
                </div>

                <div className="flex-grow mt-4">
                    {userInfo?.role === 'customer' && !inquiry && (
                        <>
                          <Separator className="my-6" />
                          <div className="bg-blue-50/50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                            <h3 className="font-bold text-blue-900">Interested in Wholesale?</h3>
                            <p className="text-sm text-blue-800 mt-1">Get special partner pricing and benefits.</p>
                            <Button variant="outline" className="mt-4 border-blue-500 text-blue-600 hover:bg-blue-100 hover:text-blue-700" onClick={() => navigate(`/wholesale-inquiry/${product._id}`)}>Apply for Wholesale Account</Button>
                          </div>
                        </>
                    )}
                </div>
                
                <div className="border-t pt-6 space-y-4 mt-6">
                    <div className="flex items-center gap-3"><ShieldCheck className="h-6 w-6 text-pink-500" /><p><strong>100% Secure Checkout:</strong> Your information is protected.</p></div>
                    <div className="flex items-center gap-3"><Leaf className="h-6 w-6 text-green-600" /><p><strong>Eco-Friendly Packaging:</strong> Kind to you and the planet.</p></div>
                </div>
            </div>
        </div>

        <div style={{ minHeight: "500px" }}>
            <Tabs defaultValue="description" className="w-full" id="reviews">
                <TabsList className="grid w-full grid-cols-2 md:grid-cols-3">
                    <TabsTrigger value="description">Description</TabsTrigger>
                    <TabsTrigger value="specifications">Specifications</TabsTrigger>
                    <TabsTrigger value="reviews">Reviews ({product.numReviews})</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="py-6 px-1 prose max-w-none text-muted-foreground"><div dangerouslySetInnerHTML={{ __html: product.description }} /></TabsContent>
                <TabsContent value="specifications" className="py-6">
                    <table className="w-full text-left max-w-2xl"><tbody>
                        {product.specifications && product.specifications.length > 0 ? (
                          product.specifications.map(spec => <tr key={spec.key} className="border-b"><th className="py-2 pr-4 font-medium">{spec.key}</th><td className="py-2 text-muted-foreground">{spec.value}</td></tr>)
                        ) : ( <tr><td>No specifications provided.</td></tr> )}
                    </tbody></table>
                </TabsContent>
                <TabsContent value="reviews" className="py-6"><div className="grid md:grid-cols-2 gap-10">
                    <div>
                        <h3 className="text-2xl font-bold mb-4">Customer Feedback</h3>
                        {product.reviews.length === 0 ? <p>No reviews yet.</p> : <div className="space-y-6">
                          {product.reviews.map((review: IReview) => (<div key={review._id} className="flex gap-4">
                            <UserCircle className="h-10 w-10 text-gray-400 mt-1 flex-shrink-0" />
                            <div>
                                <div className="flex items-center gap-2"><p className="font-semibold">{review.name}</p><p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p></div>
                                <div className="flex items-center my-1">{[...Array(5)].map((_, i) => <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />)}</div>
                                <p className="text-muted-foreground text-sm">{review.comment}</p>
                            </div>
                          </div>))}
                        </div>}
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold mb-4">Write a Review</h3>
                        {userInfo ? ( hasUserReviewed ? <p className='text-blue-600 font-medium'>You've already reviewed this product!</p> :
                          <form onSubmit={handleReviewSubmit} className="space-y-4">
                            <div><label className="font-medium">Your Rating</label><div className="flex items-center gap-1 mt-2">{[...Array(5)].map((_, i) => <Star key={i + 1} className={`h-7 w-7 cursor-pointer transition-all ${i + 1 <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300 hover:scale-110'}`} onClick={() => setRating(i + 1)} />)}</div></div>
                            <div><label htmlFor="comment" className="font-medium">Your Comment</label><Textarea id="comment" value={comment} onChange={e => setComment(e.target.value)} placeholder="Tell us what you think..." required className="mt-2" /></div>
                            <Button type="submit" disabled={isSubmittingReview || rating === 0 || comment.trim() === ''}>{isSubmittingReview && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Submit Review</Button>
                          </form>
                        ) : <p>Please <Link to="/login" className="text-pink-600 underline font-semibold">log in</Link> to write a review.</p>}
                    </div>
                </div></TabsContent>
            </Tabs>
        </div>
    </div>
  );
};

export default ProductDetail;