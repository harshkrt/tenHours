import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/features/store';
import { logout } from '@/features/auth/authSlice';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Tag,
  BarChart3,
  LogOut,
  Inbox
} from 'lucide-react';
import { DropdownMenuLabel } from '@radix-ui/react-dropdown-menu';
// import { Resizable } from 're-resizable';

const AdminLayout = () => {
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      {/* Sidebar Navigation */}
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r bg-background sm:flex">
        <nav className="flex flex-col gap-4 p-4">
            <div className="flex h-16 items-center px-2">
                <LayoutDashboard className="h-8 w-8 text-pink-600" />
                <h1 className="ml-2 text-xl font-bold text-foreground">Admin Panel</h1>
            </div>
            <AdminNavLink to="/admin/dashboard" icon={BarChart3}>Dashboard</AdminNavLink>
            <AdminNavLink to="/admin/products" icon={ShoppingBag}>Products</AdminNavLink>
            <AdminNavLink to="/admin/orders" icon={ShoppingBag}>Orders</AdminNavLink>
            <AdminNavLink to="/admin/users" icon={Users}>Users</AdminNavLink>
            <AdminNavLink to="/admin/coupons" icon={Tag}>Coupons</AdminNavLink>
            <AdminNavLink to="/admin/inquiries" icon={Inbox}>Inquiries</AdminNavLink>
        </nav>
      </aside>

      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-72">
        {/* Top Header Bar (The Admin "Navbar") */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <div className="relative ml-auto flex-1 md:grow-0">
             {/* This could be a search bar in the future */}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="overflow-hidden rounded-full">
                <div className="bg-pink-500 text-white font-bold flex items-center justify-center w-full h-full">
                  {userInfo?.name.charAt(0).toUpperCase()}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Hi, {userInfo?.name}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Main Content where pages will render */}
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            <Outlet />
        </main>
      </div>
    </div>
  );
};

// Helper component for styled sidebar links
const AdminNavLink = ({ to, icon: Icon, children }: { to: string, icon: React.ElementType, children: React.ReactNode }) => (
  <NavLink to={to} end className={({ isActive }) =>
      cn( "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary", isActive && "bg-muted text-primary font-semibold" )}>
    <Icon className="h-4 w-4" />
    {children}
  </NavLink>
);

export default AdminLayout;