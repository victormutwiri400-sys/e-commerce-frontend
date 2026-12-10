import { useState } from "react";
import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";

export default function Footer() {
  const [contactData, setContactData] = useState({ email: "", message: "" });
  const [contactStatus, setContactStatus] = useState("");

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactData.email || !contactData.message) {
      setContactStatus("Please provide both an email and a message.");
      return;
    }
    setContactStatus("Thank you. Your message is ready for follow-up.");
    setContactData({ email: "", message: "" });
  };

  return (
    <footer className="store-footer mt-5 py-5">
      <div className="container">
        <div className="row gy-4 justify-content-between">
          {/* About the Church */}
          <div className="col-md-6 col-lg-3">
            <h5 className="mb-3" style={{ color: "#3b82f6" }}>
              About Us
            </h5>
            <p className="mb-2">
              TechStore delivers dependable electronics, clear product details,
              and straightforward customer support for everyday technology
              needs.
            </p>
            <p className="mb-0">
              Browse phones, laptops, TVs, accessories, books and other
              available products from one organized storefront.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-md-6 col-lg-2">
            <h5 className="mb-3" style={{ color: "#3b82f6" }}>
              Quick Links
            </h5>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link
                  className="text-decoration-none"
                  to="/products"
                >
                  Shop Electronics
                </Link>
              </li>
              <li>
                <Link
                  className="text-decoration-none"
                  to="/orders"
                >
                  Orders
                </Link>
              </li>
              <li>
                <Link
                  className="text-decoration-none"
                  to="/wishlist"
                >
                  Wishlist
                </Link>
              </li>
              <li>
                <Link
                  className="text-decoration-none"
                  to="/signup"
                >
                  Sign up
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Us */}
          <div className="col-md-6 col-lg-4">
            <h5 className="mb-3" style={{ color: "#3b82f6" }}>
              Contact Us
            </h5>
            <form onSubmit={handleContactSubmit}>
              <input
                type="email"
                placeholder="Enter your email"
                className="form-control mb-3 bg-secondary text-white border-0 shadow-none"
                value={contactData.email}
                onChange={(e) =>
                  setContactData({ ...contactData, email: e.target.value })
                }
                required
              />
              <textarea
                placeholder="Leave your comments"
                className="form-control mb-3 bg-secondary text-white border-0 shadow-none"
                rows="3"
                value={contactData.message}
                onChange={(e) =>
                  setContactData({ ...contactData, message: e.target.value })
                }
                required
              ></textarea>
              <button type="submit" className="btn btn-primary w-100 fw-bold">
                Send Message
              </button>
              {contactStatus && (
                <div className="alert alert-success mt-3 mb-0">
                  {contactStatus}
                </div>
              )}
            </form>
          </div>

          {/* Stay Connected */}
          <div className="col-md-6 col-lg-3">
            <h5 className="mb-3" style={{ color: "#3b82f6" }}>
              Stay Connected
            </h5>
            <div className="d-flex gap-4 mb-3">
              <a
                href="https://www.facebook.com"
                className="text-white fs-2 hover-opacity-100"
              >
                <FaFacebook />
              </a>
              <a
                href="https://www.instagram.com"
                className="text-white fs-2 hover-opacity-100"
              >
                <FaInstagram />
              </a>
              <a
                href="https://www.twitter.com"
                className="text-white fs-2 hover-opacity-100"
              >
                <FaTwitter />
              </a>
            </div>
            <p className="mb-0">
              Follow TechStore for new arrivals and shopping updates from our
              official social channels.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
