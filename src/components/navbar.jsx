import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaCompress,
  FaExpand,
  FaHeart,
  FaMoon,
  FaShoppingCart,
  FaSun,
  FaUser,
} from "react-icons/fa";
import api from "./api";
import { useAuth } from "./auth";
import { useTheme } from "./ThemeContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme, compact, toggleCompact } = useTheme();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const { user, logout } = useAuth();
  const admin = user?.role === "admin";

  useEffect(() => {
    if (!user) return;
    Promise.allSettled([api.get("/api/cart"), api.get("/api/wishlist")]).then(
      ([cart, wishlist]) => {
        if (cart.status === "fulfilled")
          setCartCount(cart.value.data?.length || 0);
        if (wishlist.status === "fulfilled")
          setWishlistCount(wishlist.value.data?.length || 0);
      },
    );
  }, [user]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.log(err);
    }
    navigate("/signin");
  };

  return (
    <nav className="navbar navbar-expand-lg store-navbar">
      <div className="container py-2 position-relative" ref={mobileMenuRef}>
        <NavLink
          className="navbar-brand d-flex align-items-center gap-2 fw-bold"
          to="/"
        >
          <span
            className="navbar-logo-container"
            style={{ width: 40, height: 40 }}
          >
            <img src="/techstore-logo.svg" alt="TechStore" />
          </span>
          <span>
            Tech<span className="text-primary">Store</span>
          </span>
        </NavLink>

        <button
          className="navbar-toggler mobile-menu-button d-lg-none"
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobileNavigation"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <FaBars />
        </button>

        <div className="navbar-collapse d-none d-lg-flex" id="storeNavigation">
          <div className="input-group store-search mx-lg-auto my-3 my-lg-0">
            <span className="input-group-text">
              <FaBars />
            </span>
            <input
              className="form-control border-start-0"
              type="search"
              placeholder="Search electronics"
              aria-label="Search electronics"
              onKeyDown={(event) => {
                if (event.key === "Enter")
                  navigate(
                    `/products?search=${encodeURIComponent(event.currentTarget.value)}`,
                  );
              }}
            />
          </div>

          <ul className="navbar-nav align-items-lg-center gap-lg-1">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/products">
                Shop
              </NavLink>
            </li>
            {user && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/orders">
                  Orders
                </NavLink>
              </li>
            )}
            {admin && (
              <li className="nav-item">
                <NavLink className="nav-link text-primary" to="/admin">
                  Dashboard
                </NavLink>
              </li>
            )}

            {user && (
              <>
                <li className="nav-item">
                  <NavLink
                    className="nav-link icon-button"
                    to="/wishlist"
                    aria-label="Wishlist"
                  >
                    <FaHeart />
                    {wishlistCount > 0 && (
                      <span className="nav-badge">{wishlistCount}</span>
                    )}
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className="nav-link icon-button"
                    to="/cart"
                    aria-label="Cart"
                  >
                    <FaShoppingCart />
                    {cartCount > 0 && (
                      <span className="nav-badge">{cartCount}</span>
                    )}
                  </NavLink>
                </li>
              </>
            )}

            <li className="nav-item">
              <button
                className="btn btn-outline-secondary icon-button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                {theme === "dark" ? <FaSun /> : <FaMoon />}
              </button>
            </li>
            <li className="nav-item">
              <button
                className="btn btn-outline-secondary icon-button"
                onClick={toggleCompact}
                aria-label={`Switch to ${compact ? "normal" : "compact"} view`}
              >
                {compact ? <FaCompress /> : <FaExpand />}
              </button>
            </li>

            {!user ? (
              <li className="nav-item">
                <NavLink className="btn btn-primary px-3" to="/signin">
                  <FaUser className="me-2" />
                  Account
                </NavLink>
              </li>
            ) : (
              <li className="nav-item">
                <button
                  className="btn btn-outline-secondary px-3"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            )}
          </ul>
        </div>

        {mobileMenuOpen && (
          <div className="mobile-navigation d-lg-none" id="mobileNavigation">
            <NavLink className="mobile-navigation-link" to="/" onClick={closeMobileMenu}>Home</NavLink>
            <NavLink className="mobile-navigation-link" to="/products" onClick={closeMobileMenu}>Shop</NavLink>
            {user && <NavLink className="mobile-navigation-link" to="/orders" onClick={closeMobileMenu}>Orders</NavLink>}
            {admin && <NavLink className="mobile-navigation-link" to="/admin" onClick={closeMobileMenu}>Dashboard</NavLink>}
            {user && <NavLink className="mobile-navigation-link" to="/wishlist" onClick={closeMobileMenu}>Wishlist{wishlistCount > 0 && <span className="mobile-nav-badge">{wishlistCount}</span>}</NavLink>}
            {user && <NavLink className="mobile-navigation-link" to="/cart" onClick={closeMobileMenu}>Cart{cartCount > 0 && <span className="mobile-nav-badge">{cartCount}</span>}</NavLink>}
            {!user ? (
              <NavLink className="mobile-navigation-link mobile-navigation-account" to="/signin" onClick={closeMobileMenu}>Sign in</NavLink>
            ) : (
              <button className="mobile-navigation-link mobile-navigation-account" type="button" onClick={() => { closeMobileMenu(); handleLogout(); }}>Logout</button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
