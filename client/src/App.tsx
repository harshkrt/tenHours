import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState, useAppDispatch } from "./features/store";
import { fetchCart } from "./features/cart/cartSlice";

import MainLayout from "./components/layout/MainLayout";
import AdminLayout from "./components/layout/AdminLayout";
import ProtectedRoute from "./components/shared/ProtectedRoute";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import About from "./pages/About";
import Contact from "./pages/Contact";
import WholesaleInquiry from "./pages/WholesaleInquiry";
import PlaceOrder from "./pages/PlaceOrder";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import TermsOfService from "./pages/TermsOfService";


import AdminDashboard from "./pages/admin/AdminDashboard";
import ProductList from "./pages/admin/ProductList";
import OrderList from "./pages/admin/OrderList";
import UserList from "./pages/admin/UserList";
import ProductEdit from "./pages/admin/ProductEdit";
import InquiryList from "./pages/admin/InquiryList";
import Shipping from "./pages/Shipping";
import Payment from "./pages/Payment";
import Profile from "./pages/Profile";
import OrderDetails from "./pages/OrderDetails";


function App() {
  const dispatch = useAppDispatch();
  const { userInfo } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (userInfo) {
      dispatch(fetchCart());
    }
  }, [userInfo, dispatch]);

  return (
    <Router>
      <Routes>        
        {/* === GROUP 1: Public Routes with Main Layout === */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="buy" element={<Products />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="terms-of-service" element={<TermsOfService />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="refund-policy" element={<RefundPolicy />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
        </Route>

        {/* === GROUP 3: Protected User Routes with Main Layout === */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/cart" element={<Cart />} />
          <Route path="/wholesale-inquiry/:id" element={<WholesaleInquiry />} />
          <Route path="/shipping" element={<Shipping />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/placeorder" element={<PlaceOrder />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/order/:id" element={<OrderDetails />} />
        </Route>

        {/* === GROUP 4: Protected Admin Routes with Admin Layout === */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Note: The 'path' here is relative to "/admin" */}
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<ProductList />} />
          <Route path="product/new" element={<ProductEdit />} />
          <Route path="product/:id/edit" element={<ProductEdit />} />
          <Route path="orders" element={<OrderList />} />
          <Route path="orders/:id" element={<OrderDetails />} />
          <Route path="users" element={<UserList />} />
          <Route path="inquiries" element={<InquiryList />} />

        </Route>

      </Routes>
    </Router>
  );
}

export default App;