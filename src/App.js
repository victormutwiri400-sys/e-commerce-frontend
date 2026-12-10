import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/navbar";
import Home from "./components/home";
import Products from "./components/products";
import ProductDetails from "./components/productDetails";
import Orders from "./components/orders";
import OrderDetails from "./components/orderDetails";
import Signup from "./components/signup";
import Signin from "./components/signin";
import NotFound from "./components/notFound";
import Footer from "./components/footer";
import AdminDashboard from "./components/AdminDashboard";
import AdminProductEdit from "./components/AdminProductEdit";
import AdminProductVariants from "./components/AdminProductVariants";
import Cart from "./components/Cart";
import Wishlist from "./components/Wishlist";
import Payment from "./components/payment";
import { AuthProvider } from "./components/auth";
import { AdminRoute, ProtectedRoute } from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="store-shell">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:productId" element={<ProductDetails />} />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders/:orderId"
              element={
                <ProtectedRoute>
                  <OrderDetails />
                </ProtectedRoute>
              }
            />
            <Route path="/signup" element={<Signup />} />
            <Route path="/signin" element={<Signin />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/products/edit/:productId"
              element={
                <AdminRoute>
                  <AdminProductEdit />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/products/:productId/variants"
              element={
                <AdminRoute>
                  <AdminProductVariants />
                </AdminRoute>
              }
            />
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <Cart />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <Wishlist />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
            <Route
              path="/payment"
              element={
                <ProtectedRoute>
                  <Payment />
                </ProtectedRoute>
              }
            />
          </Routes>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
