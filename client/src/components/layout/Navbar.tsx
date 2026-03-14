import { useState } from 'react';
import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger
} from "@/components/ui/sheet";
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { logout } from '@/features/auth/authSlice';
import { clearCartOnLogout } from '@/features/cart/cartSlice';
import {
    Heart, Menu, User, LogOut, ChevronDown, ShoppingCart, Home, Info, Phone
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const Navbar = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { userInfo } = useSelector((state: RootState) => state.auth);
    const { items: cartItems } = useSelector((state: RootState) => state.cart);
    const cartItemCount = cartItems.length; // Correctly counts unique items

    const handleLogout = () => {
        dispatch(logout());
        dispatch(clearCartOnLogout());
        navigate('/login');
    };
    
    // Function to close the mobile menu after navigation
    const closeMobileMenu = () => setMobileMenuOpen(false);

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center">
                
                {/* --- Left Side: Mobile Hamburger & Desktop Logo --- */}
                <div className="md:hidden">
                    <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon"><Menu className="h-6 w-6" /></Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                            <SheetHeader className="text-left mb-8">
                                <SheetTitle className="flex items-center gap-2">
                                    <Heart className="h-10 w-10 text-pink-500" /> TenHours
                                </SheetTitle>
                            </SheetHeader>
                            {/* --- Mobile Menu Content --- */}
                            <div className="flex flex-col gap-3">
                                <MobileNavLink to="/" onNavigate={closeMobileMenu}><Home className="mr-2 h-4 w-4"/>Home</MobileNavLink>
                                <MobileNavLink to="/buy" onNavigate={closeMobileMenu}><ShoppingCart className="mr-2 h-4 w-4"/>Buy Products</MobileNavLink>
                                <MobileNavLink to="/about" onNavigate={closeMobileMenu}><Info className="mr-2 h-4 w-4"/>About Us</MobileNavLink>
                                <MobileNavLink to="/contact" onNavigate={closeMobileMenu}><Phone className="mr-2 h-4 w-4"/>Contact</MobileNavLink>
                                
                                <Separator className="my-4"/>
                                
                                {!userInfo && (
                                  <>
                                    <Button asChild onClick={closeMobileMenu}><Link to="/login">Login</Link></Button>
                                    <Button asChild variant="secondary" onClick={closeMobileMenu}><Link to="/register">Sign Up</Link></Button>
                                  </>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
                
                {/* Logo */}
                <Link to="/" className="mr-6 hidden md:flex items-center text-lg p-4 space-x-2">
                    <Heart className="h-10 w-10 text-pink-500" />
                    <span className="font-bold">TenHours</span>
                </Link>
                
                {/* --- Center: Desktop Navigation --- */}
                <div className="hidden md:flex flex-1 items-center justify-center space-x-6 text-lg font-medium">
                    <Link to="/buy" className="text-foreground/60 transition-colors hover:text-foreground/80 p-4">Buy</Link>
                    <Link to="/about" className="text-foreground/60 transition-colors hover:text-foreground/80 p-4">About</Link>
                    <Link to="/contact" className="text-foreground/60 transition-colors hover:text-foreground/80 p-4">Contact</Link>
                </div>

                {/* --- Right Side: Cart & Profile --- */}
                <div className="flex flex-1 items-center justify-end space-x-4">
                    {userInfo?.role !== 'admin' && (
                        <Link to={userInfo ? "/cart" : "/login"} aria-label="Shopping Cart">
                            <Button variant="ghost" size="icon" className="relative">
                                <ShoppingCart className="h-6 w-6" />
                                {cartItemCount > 0 && (
                                    // --- CORRECTED BADGE ---
                                    <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-pink-600 text-xs font-bold text-white pointer-events-none">
                                      {cartItemCount}
                                    </div>
                                )}
                            </Button>
                        </Link>
                    )}
                    
                    {userInfo ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="flex items-center gap-2">
                                    {userInfo.name.split(' ')[0]} {/* Show first name */}
                                    <ChevronDown className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                <DropdownMenuSeparator/>
                                <DropdownMenuItem onClick={() => navigate('/profile')}>
                                    <User className="mr-2 h-4 w-4" /> Profile
                                </DropdownMenuItem>
                                {userInfo.role === 'admin' && (
                                    <DropdownMenuItem onClick={() => navigate('/admin/dashboard')}>
                                      Admin Dashboard
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={handleLogout}>
                                    <LogOut className="mr-2 h-4 w-4 text-destructive" /> 
                                    <span className="text-destructive">Log Out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <div className="hidden md:flex">
                           <Button asChild variant="ghost"><Link to="/login">Login</Link></Button>
                           <Button asChild><Link to="/register">Sign Up</Link></Button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

// Helper component for mobile navigation links to handle closing the sheet
const MobileNavLink = ({ to, onNavigate, children }: { to: string, onNavigate: () => void, children: React.ReactNode }) => (
    <Link
        to={to}
        onClick={onNavigate}
        className="flex items-center rounded-md p-2 text-lg font-medium hover:bg-accent"
    >
        {children}
    </Link>
);

export default Navbar;