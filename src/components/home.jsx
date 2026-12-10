import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { Carousel } from "react-bootstrap";
import api from "./api";
import { FALLBACK_IMAGE } from "./ProductImageInput";
import { STORE_CATEGORIES } from "./storeCategories";

function HomeImage({ src, alt, height }) {
  return (
    <img
      src={src}
      alt={alt}
      style={{ width: "100%", height, objectFit: "cover" }}
    />
  );
}

const Home = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/products")
      .then(({ data }) => setProducts(data || []))
      .finally(() => setLoading(false));
  }, []);

  const categories = STORE_CATEGORIES;
  const featured = products.slice(0, 4);
  const heroProducts = products
    .filter((product) => product.image_url)
    .slice(0, 5);
  const currentUser = null;

  return (
    <main>
      <div style={{ display: "none" }}>
        {/* Welcome Section */}
        <div className="text-center mb-5 mt-4 px-3">
          <h1 className="display-5 fw-bold text-light">
            Welcome,{" "}
            {currentUser
              ? currentUser.username || currentUser.name
              : "To The City Of Transformation Church"}
            !
          </h1>
          <p className="text-light fw-bold mb-0">
            Where Lives Are Transformed.
          </p>
        </div>

        {/* Floating Hero Carousel - Kept within a container for the 'float' look */}
        <div className="container pb-5">
          <Carousel
            className="shadow rounded-4 overflow-hidden mx-auto"
            style={{ maxWidth: "1100px" }}
          >
            <Carousel.Item interval={3000}>
              <HomeImage
                src="https://images.unsplash.com/photo-1720960292979-e83a74dc4586?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8cHJlYWNoaW5nfGVufDB8fDB8fHww"
                alt="Praise & Worship"
                height="500px"
              />
            </Carousel.Item>
            <Carousel.Item interval={3000}>
              <HomeImage
                src="https://images.unsplash.com/photo-1558541966-d1071f7329bd?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8cHJlYWNoaW5nfGVufDB8fDB8fHww"
                alt="Fellowship"
                height="500px"
              />
            </Carousel.Item>
            <Carousel.Item interval={3000}>
              <HomeImage
                src="https://images.unsplash.com/photo-1622598453695-4fbaf151aadc?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fHdvcnNoaXBwaW5nfGVufDB8fDB8fHww"
                alt="Worship"
                height="500px"
              />
            </Carousel.Item>
            <Carousel.Item interval={3000}>
              <HomeImage
                src="https://images.unsplash.com/photo-1543702404-38c2035462ad?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fHByYXllcnxlbnwwfHwwfHx8MA%3D%3D"
                alt="Prayer"
                height="500px"
              />
            </Carousel.Item>
          </Carousel>
        </div>

        {/* CONTENT SECTIONS - These now touch the margins */}
        <div className="container-fluid p-0">
          {/* Row 1: Church Apparel */}
          <div className="row align-items-center g-0 mb-5 pb-5 bg-primary text-light">
            <div className="col-md-6 p-0">
              <Carousel fade indicators={false} className="overflow-hidden">
                <Carousel.Item>
                  <HomeImage
                    src="https://images.unsplash.com/photo-1633966887768-64f9a867bdba?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fHRzaGlydHN8ZW58MHx8MHx8fDA%3D"
                    alt="Church T-Shirts"
                    height="450px"
                  />
                </Carousel.Item>
                <Carousel.Item>
                  <HomeImage
                    src="https://media.istockphoto.com/id/483425141/photo/blank-black-t-shirt-front-with-clipping-path.webp?a=1&b=1&s=612x612&w=0&k=20&c=MGDnvpuVZT33Lb1UXv7cVjtdPMFR9XRzdyL0lm-7LXY="
                    alt="Blank T-Shirt"
                    height="450px"
                  />
                </Carousel.Item>
              </Carousel>
            </div>
            <div className="col-md-6 px-4 px-md-5 py-4">
              <h6
                className="text-primary fw-bold text-uppercase small"
                style={{ letterSpacing: "2px" }}
              >
                Merchandise
              </h6>
              <h2 className="fw-bold mb-3">Wear Your Faith In Style</h2>
              <p className="text-white mb-4">
                Explore our collection of church t-shirts and apparel designed
                to let you share your faith with confidence. Each piece is
                crafted with comfort, quality and purpose in mind.
              </p>
              <button
                onClick={() => navigate("/products")}
                className="btn btn-dark rounded-pill px-5 shadow-sm"
              >
                Shop The Collection
              </button>
            </div>
          </div>

          {/* Row 2: The Word */}
          <div className="row align-items-center g-0 mb-5 pb-5 flex-md-row-reverse bg-primary text-light">
            <div className="col-md-6 p-0">
              <Carousel fade indicators={false} className="overflow-hidden">
                <Carousel.Item>
                  <HomeImage
                    src="https://media.istockphoto.com/id/1174109417/photo/cover-of-closed-copy-of-the-holy-bible-on-table.webp?a=1&b=1&s=612x612&w=0&k=20&c=7j8LkJa6UNhXtMicaX17qnSjdXRlkLFpavHXoP3Mxp8="
                    alt="The Holy Bible"
                    height="450px"
                  />
                </Carousel.Item>
                <Carousel.Item>
                  <HomeImage
                    src="https://media.istockphoto.com/id/168799479/photo/bible.webp?a=1&b=1&s=612x612&w=0&k=20&c=Qw6traKDKT-qfAInhkcM1S7CbGjzgIP3MaB3MpPhwgE="
                    alt="Scripture"
                    height="450px"
                  />
                </Carousel.Item>
              </Carousel>
            </div>
            <div className="col-md-6 px-4 px-md-5 py-4 text-md-end">
              <h6
                className="text-primary fw-bold text-uppercase small"
                style={{ letterSpacing: "2px" }}
              >
                Bible Teaching
              </h6>
              <h2 className="fw-bold mb-3">
                Growing In Faith Through The Word
              </h2>
              <p className="text-white mb-4">
                Join our bible studies and teaching sessions where the Word of
                God is shared with clarity and love, helping us grow in faith
                together as one church family.
              </p>
              <button
                onClick={() => navigate("/products")}
                className="btn btn-dark rounded-pill px-5 shadow-sm"
              >
                Browse Bibles & Books
              </button>
            </div>
          </div>
        </div>
      </div>
      <section className="hero-store">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="badge rounded-pill mb-3 px-3 py-2 bg-primary">
                New collection
              </span>
              <h1 className="fw-bold mb-4">Technology that moves with you.</h1>
              <p className="fs-5 mb-4">
                Discover electronics selected for work, entertainment and
                everyday connection.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <button
                  className="btn btn-primary btn-lg px-4"
                  onClick={() => navigate("/products")}
                >
                  Shop electronics <FaArrowRight className="ms-2" />
                </button>
                <Link
                  className="btn btn-outline-light btn-lg px-4"
                  to="/wishlist"
                >
                  View wishlist
                </Link>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="hero-visual">
                {heroProducts.length > 0 ? (
                  <Carousel
                    className="hero-product-carousel"
                    aria-label="Featured products"
                    interval={heroProducts.length > 1 ? 5000 : null}
                    pause="hover"
                    fade
                    controls={heroProducts.length > 1}
                    indicators={heroProducts.length > 1}
                  >
                    {heroProducts.map((product) => (
                      <Carousel.Item key={product.id}>
                        <Link
                          to={`/products/${product.id}`}
                          className="hero-product-link"
                        >
                          <img
                            className="hero-product-image"
                            src={product.image_url}
                            alt={product.title || "Featured product"}
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />
                          <div className="hero-product-shade" />
                          <div className="hero-product-caption">
                            <span>
                              {product.category || "Featured product"}
                            </span>
                            <strong>{product.title}</strong>
                            {product.price != null && (
                              <span>
                                KSh {Number(product.price).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </Link>
                      </Carousel.Item>
                    ))}
                  </Carousel>
                ) : (
                  <div className="hero-product-empty">
                    <img src={FALLBACK_IMAGE} alt="Featured product" />
                    <span>Featured products coming soon</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="container py-5">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <span className="text-primary fw-bold small text-uppercase">
                Browse
              </span>
              <h2 className="fw-bold text-primary mb-0">Shop by category</h2>
            </div>
            <Link className="btn btn-outline-primary" to="/products">
              View all
            </Link>
          </div>
          <div className="category-grid">
            {categories.map(({ name, value, Icon }) => (
              <Link
                key={value}
                className="category-card text-decoration-none"
                to={`/products?category=${encodeURIComponent(value)}`}
                aria-label={`Shop ${name}`}
              >
                <span className="category-card-icon">
                  <Icon />
                </span>
                <span className="category-card-name">{name}</span>
                <span className="category-card-action">Shop now</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container pb-5">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <span className="text-primary fw-bold small text-uppercase">
              Latest
            </span>
            <h2 className="fw-bold text-primary mb-0">Featured electronics</h2>
          </div>
        </div>
        {loading ? (
          <div className="py-5 text-center">
            <div className="spinner-border text-primary" role="status" />
          </div>
        ) : featured.length === 0 ? (
          <div className="alert alert-secondary">
            No products are available yet.
          </div>
        ) : (
          <div className="row g-4">
            {featured.map((product) => (
              <div className="col-sm-6 col-lg-3" key={product.id}>
                <Link
                  className="store-card d-block h-100 text-decoration-none"
                  to={`/products/${product.id}`}
                >
                  <img
                    className="store-card-image"
                    src={product.image_url || FALLBACK_IMAGE}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    alt={product.title}
                  />
                  <div className="p-3">
                    {product.category && (
                      <span className="badge bg-primary-subtle text-primary mb-2">
                        {product.category}
                      </span>
                    )}
                    <h5
                      className="fw-bold text-truncate mb-2"
                      style={{ color: "var(--text)" }}
                    >
                      {product.title}
                    </h5>
                    <strong className="text-success">
                      KES {product.price}
                    </strong>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Home;
