import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";
import { isAdminUser } from "./auth";
import ProductImageInput from "./ProductImageInput";

function AdminDashboard() {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState(false);
  const [allOrders, setAllOrders] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("orders");
  const [progress, setProgress] = useState(0);

  // Combined Product & Initial Variant Form
  const [productForm, setProductForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "TVs",
    image_url: "",
    color: "",
    size: "",
    stock_quantity: "",
    attributes: "",
    adminMsg: "",
  });
  const [productMsg, setProductMsg] = useState("");
  const [imageMethod, setImageMethod] = useState("url");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState("");
  const [updateImageMethod, setUpdateImageMethod] = useState("url");
  const [updateImageFile, setUpdateImageFile] = useState(null);
  const [updateImagePreview, setUpdateImagePreview] = useState("");
  const [updateImageUploading, setUpdateImageUploading] = useState(false);
  const [updateImageUploadError, setUpdateImageUploadError] = useState("");

  // Create Admin form
  const [adminForm, setAdminForm] = useState({
    admin_email: "",
    admin_password: "",
    name: "",
    email: "",
    new_password: "",
    phone: "",
    adminMsg: "",
  });

  // Standalone Variant form (for adding extra variants to existing products)
  const [variantForm, setVariantForm] = useState({
    product_id: "",
    color: "",
    size: "",
    stock_quantity: 0,
    price: "",
    attributes: "",
  });
  const [variantMsg, setVariantMsg] = useState("");
  // Product that has no variant yet — used to show an "Add Product" button
  const [noVariantProduct, setNoVariantProduct] = useState(null);

  // Update product
  const [updateProductForm, setUpdateProductForm] = useState({
    id: "",
    title: "",
    description: "",
    price: "",
    image_url: "",
  });
  const [updateProductMsg, setUpdateProductMsg] = useState("");

  // Update variant
  const [updateVariantForm, setUpdateVariantForm] = useState({
    id: "",
    color: "",
    size: "",
    stock_quantity: "",
    price: "",
    attributes: "",
  });
  const [updateVariantMsg, setUpdateVariantMsg] = useState("");

  // Delete product
  const [deleteProductId, setDeleteProductId] = useState("");
  const [deleteProductMsg, setDeleteProductMsg] = useState("");

  // Delete variant
  const [deleteVariantId, setDeleteVariantId] = useState("");
  const [deleteVariantMsg, setDeleteVariantMsg] = useState("");

  // Get user by ID
  const [searchUserId, setSearchUserId] = useState("");
  const [singleUser, setSingleUser] = useState(null);

  // Update order status
  useEffect(() => {
    if (!isAdminUser()) {
      navigate("/", { replace: true });
      return;
    }
    setAuthorized(true);
    fetchAllOrders();
    fetchAllProducts();
    fetchAllUsers();
  }, [navigate]);

  const fetchAllOrders = async () => {
    setLoading(true);
    setProgress(30);
    try {
      setProgress(60);
      const response = await api.get("/orders");
      setProgress(90);
      setAllOrders(response.data || []);
      setProgress(100);
      setTimeout(() => setProgress(0), 500);
    } catch (err) {
      console.error("Order Fetch Error:", err.message);
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllProducts = async () => {
    try {
      const response = await api.get("/products");
      setAllProducts(response.data || []);
    } catch (err) {
      console.error("Product Fetch Error:", err.message);
      setError("Failed to load products");
    }
  };

  const fetchAllUsers = async () => {
    try {
      const response = await api.get("/users");
      setAllUsers(response.data || []);
    } catch (err) {
      console.error("User Fetch Error:", err.message);
      setError("Failed to load users");
    }
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const uploadProductImage = async (file, setUploading, setUploadError) => {
    if (!file) return null;
    setUploading(true);
    setUploadError("");
    try {
      const body = new FormData();
      body.append("image", file);
      const { data } = await api.post("/admin/products/images/upload", body, {
        withCredentials: true,
      });
      if (!data.image_url || !data.image_public_id || !data.image_asset_token) {
        throw new Error("Upload response is missing Cloudinary image metadata");
      }
      return {
        image_url: data.image_url,
        image_public_id: data.image_public_id,
        image_asset_token: data.image_asset_token,
      };
    } catch (err) {
      const message =
        err.response?.data?.error || err.message || "Image upload failed";
      setUploadError(message);
      throw new Error(message);
    } finally {
      setUploading(false);
    }
  };

  const selectImageFile = (event, setFile, setPreview, setUploadError) => {
    const file = event.target.files?.[0] || null;
    setUploadError("");
    setFile(file);
    setPreview(file ? URL.createObjectURL(file) : "");
  };

  const submitProductWithVariant = async (e) => {
    e.preventDefault();
    setProductMsg("Creating product and variant...");
    try {
      if (imageMethod === "upload" && !imageFile)
        throw new Error("Select an image file first");
      if (imageMethod === "url" && !productForm.image_url.trim())
        throw new Error("Enter an image URL first");
      // 1. Create the product first using your existing /products endpoint
      const productPayload = {
        title: productForm.title,
        description: productForm.description,
        price: productForm.price,
        category: productForm.category,
        ...(imageMethod === "upload"
          ? await uploadProductImage(
              imageFile,
              setImageUploading,
              setImageUploadError,
            )
          : { image_url: productForm.image_url }),
      };

      const productResponse = await api.post("/products", productPayload, {
        withCredentials: true,
      });
      const newProductId = productResponse.data.id;

      // 2. If variant details are provided, automatically submit to your /products/<id>/variants endpoint
      if (
        newProductId &&
        (productForm.color ||
          productForm.size ||
          productForm.stock_quantity !== "" ||
          productForm.price !== "" ||
          productForm.attributes !== "")
      ) {
        const attributesObj = productForm.attributes
          ? JSON.parse(productForm.attributes)
          : null;
        await api.post(`/products/${newProductId}/variants`, {
          color: productForm.color || null,
          size: productForm.size || null,
          stock_quantity: Number(productForm.stock_quantity) || 0,
          price: productForm.price ? Number(productForm.price) : null,
          attributes: attributesObj,
        });
      }

      setProductMsg(
        `Product successfully created: ${productResponse.data.title}`,
      );
      setImageFile(null);
      setImagePreview("");
      setImageMethod("url");
      setProductForm({
        title: "",
        description: "",
        price: "",
        category: "TVs",
        image_url: "",
        color: "",
        size: "",
        stock_quantity: "",
        attributes: "",
      });
      fetchAllProducts();
    } catch (err) {
      setProductMsg("Error: " + (err.response?.data?.error || err.message));
    }
  };

  const submitVariant = async (e) => {
    e.preventDefault();
    if (!variantForm.product_id) {
      setVariantMsg("Select a product first");
      return;
    }
    setVariantMsg("Creating variant...");
    try {
      const attributesObj = variantForm.attributes
        ? JSON.parse(variantForm.attributes)
        : null;
      await api.post(`/products/${variantForm.product_id}/variants`, {
        color: variantForm.color || null,
        size: variantForm.size || null,
        stock_quantity: Number(variantForm.stock_quantity),
        price: variantForm.price ? Number(variantForm.price) : null,
        attributes: attributesObj,
      });
      setVariantMsg("Variant created successfully");
      setNoVariantProduct(null);
      setVariantForm({
        product_id: "",
        color: "",
        size: "",
        stock_quantity: 0,
        price: "",
        attributes: "",
      });
      fetchAllProducts();
    } catch (err) {
      setVariantMsg("Error: " + (err.response?.data?.error || err.message));
    }
  };

  const submitUpdateProduct = async (e) => {
    e.preventDefault();
    if (!updateProductForm.id) {
      setUpdateProductMsg("Enter product ID");
      return;
    }
    setUpdateProductMsg("Updating...");
    try {
      const payload = {};
      if (updateProductForm.title) payload.title = updateProductForm.title;
      if (updateProductForm.description)
        payload.description = updateProductForm.description;
      if (updateProductForm.price) payload.price = updateProductForm.price;
      if (updateImageMethod === "upload" && updateImageFile) {
        Object.assign(
          payload,
          await uploadProductImage(
            updateImageFile,
            setUpdateImageUploading,
            setUpdateImageUploadError,
          ),
        );
      } else if (
        updateProductForm.image_url !== updateProductForm.original_image_url
      ) {
        payload.image_url = updateProductForm.image_url;
      }

      await api.put(`/products/${updateProductForm.id}`, payload, {
        withCredentials: true,
      });
      setUpdateProductMsg("Product updated successfully");
      setUpdateProductForm({
        id: "",
        title: "",
        description: "",
        price: "",
        image_url: "",
      });
      setUpdateImageFile(null);
      setUpdateImagePreview("");
      fetchAllProducts();
    } catch (err) {
      setUpdateProductMsg(
        "Error: " + (err.response?.data?.error || err.message),
      );
    }
  };

  const submitUpdateVariant = async (e) => {
    e.preventDefault();
    if (!updateVariantForm.id) {
      setUpdateVariantMsg("Enter variant ID");
      return;
    }
    setUpdateVariantMsg("Updating...");
    try {
      const payload = {};
      if (updateVariantForm.color) payload.color = updateVariantForm.color;
      if (updateVariantForm.size) payload.size = updateVariantForm.size;
      if (updateVariantForm.stock_quantity !== "")
        payload.stock_quantity = Number(updateVariantForm.stock_quantity);
      if (updateVariantForm.price !== "")
        payload.price = Number(updateVariantForm.price);
      if (updateVariantForm.attributes !== "")
        payload.attributes = JSON.parse(updateVariantForm.attributes);

      await api.put(`/variants/${updateVariantForm.id}`, payload);
      setUpdateVariantMsg("Variant updated successfully");
      setNoVariantProduct(null);
      setUpdateVariantForm({ id: "", color: "", size: "", stock_quantity: "" });
      fetchAllProducts();
    } catch (err) {
      setUpdateVariantMsg(
        "Error: " + (err.response?.data?.error || err.message),
      );
    }
  };

  const submitDeleteProduct = async (e) => {
    e.preventDefault();
    if (!deleteProductId) {
      setDeleteProductMsg("Enter product ID");
      return;
    }
    if (!window.confirm("Delete this product?")) return;
    setDeleteProductMsg("Deleting...");
    try {
      await api.delete(`/products/${deleteProductId}`);
      setDeleteProductMsg("Product deleted successfully");
      setDeleteProductId("");
      fetchAllProducts();
    } catch (err) {
      setDeleteProductMsg(
        "Error: " + (err.response?.data?.error || err.message),
      );
    }
  };

  const submitDeleteVariant = async (e) => {
    e.preventDefault();
    if (!deleteVariantId) {
      setDeleteVariantMsg("Enter variant ID");
      return;
    }
    if (!window.confirm("Delete this variant?")) return;
    setDeleteVariantMsg("Deleting...");
    try {
      await api.delete(`/variants/${deleteVariantId}`);
      setDeleteVariantMsg("Variant deleted successfully");
      setDeleteVariantId("");
      fetchAllProducts();
    } catch (err) {
      setDeleteVariantMsg(
        "Error: " + (err.response?.data?.error || err.message),
      );
    }
  };

  const handleAdmin = (e) =>
    setAdminForm({ ...adminForm, [e.target.name]: e.target.value });

  const createAdmin = async (e) => {
    e.preventDefault(); // Prevent default form submission
    setAdminForm((prev) => ({ ...prev, adminMsg: "" })); // Clear previous message
    try {
      const { data } = await api.post("/api/createAdmin", adminForm); // Assuming this is the correct endpoint
      setAdminForm((prev) => ({ ...prev, adminMsg: data.message }));
    } catch (err) {
      setAdminForm((prev) => ({
        ...prev,
        adminMsg:
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Something went wrong", // Generic error message
      }));
    }
  };

  const fetchSingleUser = async () => {
    if (!searchUserId) {
      return;
    }
    try {
      const response = await api.get(`/users/${searchUserId}`);
      setSingleUser(response.data);
    } catch (err) {
      console.error("Fetch single user error:", err);
      setSingleUser(null);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      fetchAllOrders();
    } catch (err) {
      setError("Error updating order status");
    }
  };

  // Prefill & scroll to the Update Product form with the selected product's ID
  const handleUpdateProduct = (product) => {
    setUpdateProductForm({
      id: product.id,
      title: product.title,
      description: product.description,
      price: product.price,
      image_url: product.image_url,
      original_image_url: product.image_url,
    });
    setUpdateImageFile(null);
    setUpdateImagePreview("");
    setUpdateImageMethod("url");
    document
      .getElementById("update-product-card")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Redirect to the "Add Additional Variant" form (Variants tab) for this product
  const redirectToAddVariant = (product) => {
    setUpdateVariantMsg("");
    setVariantMsg("");
    setNoVariantProduct(null);
    setActiveTab("variants");
    // Pre-select the product that is missing a variant
    setVariantForm((prev) => ({ ...prev, product_id: product.id }));
    setTimeout(() => {
      document
        .getElementById("add-variant-card")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  if (!authorized) return null;

  return (
    <div className="container py-5">
      <div className="admin-shell p-3 p-md-4">
        {progress > 0 && (
          <div className="progress mb-3" style={{ height: "4px" }}>
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        )}

        <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
          <div>
            <span className="text-primary fw-bold small text-uppercase">
              Management
            </span>
            <h2 className="fw-bold text-primary mb-1">Electronics Store Dashboard</h2>
            <p className="text-primary mb-0">
              Manage products, variants, inventory and orders.
            </p>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <ul className="admin-tabbar mb-4" role="tablist">
          <li className="nav-item">
            <button
              className={activeTab === "orders" ? "active" : ""}
              onClick={() => setActiveTab("orders")}
            >
              Orders
            </button>
          </li>
          <li className="nav-item">
            <button
              className={activeTab === "products" ? "active" : ""}
              onClick={() => setActiveTab("products")}
            >
              Products
            </button>
            <button className="btn btn-light btn-sm" onClick={fetchAllProducts}>
              Refresh Products
            </button>
          </li>
          <li className="nav-item">
            <button
              className={activeTab === "variants" ? "active" : ""}
              onClick={() => setActiveTab("variants")}
            >
              Variants
            </button>
          </li>
          <li className="nav-item">
            <button
              className={activeTab === "users" ? "active" : ""}
              onClick={() => setActiveTab("users")}
            >
              Users
            </button>
          </li>
        </ul>

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Pending Orders</h5>
              <button className="btn btn-light btn-sm" onClick={fetchAllOrders}>
                Refresh
              </button>
            </div>
            <div className="card-body">
              {loading && (
                <div className="alert alert-info">Loading orders...</div>
              )}
              {allOrders.length === 0 ? (
                <p>No orders to display.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Order ID</th>
                        <th>Username</th>
                        <th>Products</th>
                        <th>Total Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allOrders.map((order) => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>
                          <td>
                            {order.username ||
                              allUsers.find((user) => user.id === order.user_id)
                                ?.name ||
                              `User #${order.user_id}`}
                          </td>
                          <td>
                            {order.items && order.items.length > 0 ? (
                              <div className="d-flex align-items-center gap-2">
                                <img
                                  src={
                                    order.items[0].image_url ||
                                    "https://via.placeholder.com/40"
                                  }
                                  alt={order.items[0].title}
                                  className="rounded border"
                                  style={{
                                    width: "40px",
                                    height: "40px",
                                    objectFit: "cover",
                                  }}
                                />
                                <span className="small">
                                  <span className="fw-semibold d-block">
                                    {order.items[0].title}
                                  </span>
                                  {order.items.length > 1 && (
                                    <span className="text-muted">
                                      +{order.items.length - 1} more
                                    </span>
                                  )}
                                </span>
                              </div>
                            ) : (
                              <span className="text-muted">—</span>
                            )}
                          </td>
                          <td>KES {order.total_amount}</td>
                          <td>
                            <select
                              className="form-select form-select-sm"
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value)
                              }
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="signed">Signed</option>
                            </select>
                          </td>
                          <td>
                            <a
                              href={`/orders/${order.id}`}
                              className="btn btn-sm btn-primary"
                            >
                              View
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <>
            <div className="row g-3 mb-4">
              {/* UNIFIED ADD PRODUCT + INITIAL VARIANT FORM */}
              <div className="col-md-6">
                <div className="card shadow-sm p-4">
                  <h5 className="fw-bold mb-3 text-primary">
                    Add Product & Initial Variant
                  </h5>
                  {productMsg && (
                    <div className="alert alert-info">{productMsg}</div>
                  )}
                  <form onSubmit={submitProductWithVariant}>
                    <h6 className="text-muted mb-2">Product Information</h6>
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder="Title"
                      name="title"
                      value={productForm.title}
                      onChange={handleProductChange}
                      required
                    />
                    <textarea
                      className="form-control mb-2"
                      placeholder="Description"
                      name="description"
                      value={productForm.description}
                      onChange={handleProductChange}
                    />
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="Price"
                      name="price"
                      value={productForm.price}
                      onChange={handleProductChange}
                      required
                    />
                    <ProductImageInput
                      label="Product image"
                      method={imageMethod}
                      onMethodChange={setImageMethod}
                      value={productForm.image_url}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          image_url: e.target.value,
                        }))
                      }
                      file={imageFile}
                      onFileChange={(e) =>
                        selectImageFile(
                          e,
                          setImageFile,
                          setImagePreview,
                          setImageUploadError,
                        )
                      }
                      preview={imagePreview}
                      uploading={imageUploading}
                      uploadError={imageUploadError}
                    />
                    <select
                      className="form-select mb-3"
                      name="category"
                      value={productForm.category}
                      onChange={handleProductChange}
                    >
                      <option value="books">Books</option>
                      <option value="apparel">Apparel</option>
                      <option value="TVs">TVs</option>
                      <option value="Laptops">Laptops</option>
                      <option value="Flash Drives">Flash Drives</option>
                      <option value="AirPods">AirPods</option>
                    </select>

                    <hr />
                    <h6 className="text-muted mb-2">
                      Initial Variant (Optional)
                    </h6>
                    <div className="row g-2 mb-3">
                      <div className="col">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Color"
                          name="color"
                          value={productForm.color}
                          onChange={handleProductChange}
                        />
                      </div>
                      <div className="col">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Size"
                          name="size"
                          value={productForm.size}
                          onChange={handleProductChange}
                        />
                      </div>
                      <div className="col">
                        <input
                          type="number"
                          className="form-control"
                          placeholder="Stock"
                          name="stock_quantity"
                          value={productForm.stock_quantity}
                          onChange={handleProductChange}
                        />
                      </div>
                      <div className="col">
                        <input
                          type="number"
                          className="form-control"
                          placeholder="Variant Price (KES)"
                          name="price"
                          value={productForm.price}
                          onChange={handleProductChange}
                        />
                      </div>
                      <div className="col">
                        <input
                          type="text"
                          className="form-control"
                          placeholder='Attributes JSON e.g. {"RAM":"8GB"}'
                          name="attributes"
                          value={productForm.attributes}
                          onChange={handleProductChange}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-100">
                      Save Product & Variant
                    </button>
                  </form>
                </div>
              </div>

              <div className="col-md-6">
                <div
                  className="card shadow-sm p-4 mb-3"
                  id="update-product-card"
                >
                  <h5 className="fw-bold mb-3">Update Product</h5>
                  {updateProductMsg && (
                    <div className="alert alert-info">{updateProductMsg}</div>
                  )}
                  <form onSubmit={submitUpdateProduct}>
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="Product ID"
                      value={updateProductForm.id}
                      onChange={(e) =>
                        setUpdateProductForm({
                          ...updateProductForm,
                          id: e.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder="New Title (optional)"
                      value={updateProductForm.title}
                      onChange={(e) =>
                        setUpdateProductForm({
                          ...updateProductForm,
                          title: e.target.value,
                        })
                      }
                    />
                    <textarea
                      className="form-control mb-2"
                      placeholder="New Description (optional)"
                      value={updateProductForm.description}
                      onChange={(e) =>
                        setUpdateProductForm({
                          ...updateProductForm,
                          description: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="New Price (optional)"
                      value={updateProductForm.price}
                      onChange={(e) =>
                        setUpdateProductForm({
                          ...updateProductForm,
                          price: e.target.value,
                        })
                      }
                    />
                    <ProductImageInput
                      label="Replace product image (optional)"
                      method={updateImageMethod}
                      onMethodChange={setUpdateImageMethod}
                      value={updateProductForm.image_url}
                      onChange={(e) =>
                        setUpdateProductForm((prev) => ({
                          ...prev,
                          image_url: e.target.value,
                        }))
                      }
                      file={updateImageFile}
                      onFileChange={(e) =>
                        selectImageFile(
                          e,
                          setUpdateImageFile,
                          setUpdateImagePreview,
                          setUpdateImageUploadError,
                        )
                      }
                      preview={
                        updateImagePreview || updateProductForm.image_url
                      }
                      uploading={updateImageUploading}
                      uploadError={updateImageUploadError}
                    />
                    <button type="submit" className="btn btn-warning w-100">
                      Update
                    </button>
                  </form>
                </div>

                <div className="card shadow-sm p-4">
                  <h5 className="fw-bold mb-3">Delete Product</h5>
                  {deleteProductMsg && (
                    <div className="alert alert-info">{deleteProductMsg}</div>
                  )}
                  <form onSubmit={submitDeleteProduct}>
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="Product ID"
                      value={deleteProductId}
                      onChange={(e) => setDeleteProductId(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-danger w-100">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="card shadow-sm">
              <div className="card-header bg-secondary text-white">
                All Products
              </div>
              <div className="card-body">
                {allProducts.length === 0 ? (
                  <p>No products.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm table-hover align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>ID</th>
                          <th>Image</th>
                          <th>Title</th>
                          <th>Price</th>
                          <th>Description</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allProducts.map((product) => (
                          <tr key={product.id}>
                            <td>{product.id}</td>
                            <td>
                              <img
                                src={
                                  product.image_url ||
                                  "https://via.placeholder.com/40"
                                }
                                alt={product.title}
                                className="rounded border"
                                style={{
                                  width: "40px",
                                  height: "40px",
                                  objectFit: "cover",
                                }}
                              />
                            </td>
                            <td>{product.title}</td>
                            <td>KES {product.price}</td>
                            <td>{product.description}</td>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => {
                                    setActiveTab("products");
                                    setTimeout(
                                      () =>
                                        document
                                          .querySelector("#update-product-card")
                                          ?.scrollIntoView({
                                            behavior: "smooth",
                                            block: "center",
                                          }),
                                      50,
                                    );
                                  }}
                                  title="Add product"
                                >
                                  + Add
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-warning"
                                  onClick={() => handleUpdateProduct(product)}
                                  title="Edit product"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={async () => {
                                    if (
                                      !window.confirm(
                                        `Delete ${product.title}?`,
                                      )
                                    )
                                      return;
                                    try {
                                      await api.delete(
                                        `/products/${product.id}`,
                                        { withCredentials: true },
                                      );
                                      setProductMsg(
                                        "Product deleted successfully.",
                                      );
                                      fetchAllProducts();
                                    } catch (err) {
                                      setProductMsg(
                                        "Error: " +
                                          (err.response?.data?.error ||
                                            err.message),
                                      );
                                    }
                                  }}
                                  title="Delete product"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* VARIANTS TAB */}
        {activeTab === "variants" && (
          <>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <div className="card shadow-sm p-4" id="add-variant-card">
                  <h5 className="fw-bold mb-3">Add Additional Variant</h5>
                  {variantMsg && (
                    <div className="alert alert-info">{variantMsg}</div>
                  )}
                  <form onSubmit={submitVariant}>
                    <select
                      className="form-select mb-2"
                      value={variantForm.product_id}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          product_id: e.target.value,
                        })
                      }
                    >
                      <option value="">— Select Product —</option>
                      {allProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder="Color"
                      value={variantForm.color}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          color: e.target.value,
                        })
                      }
                    />
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder="Size"
                      value={variantForm.size}
                      onChange={(e) =>
                        setVariantForm({ ...variantForm, size: e.target.value })
                      }
                    />
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="Stock Quantity"
                      value={variantForm.stock_quantity}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          stock_quantity: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="Variant Price (KES)"
                      value={variantForm.price}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          price: e.target.value,
                        })
                      }
                    />
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder='Attributes JSON e.g. {"RAM":"8GB"}'
                      value={variantForm.attributes}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          attributes: e.target.value,
                        })
                      }
                    />
                    <button type="submit" className="btn btn-primary w-100">
                      Add Variant
                    </button>
                  </form>
                </div>
              </div>

              <div className="col-md-6">
                <div
                  className="card shadow-sm p-4 mb-3"
                  id="update-variant-card"
                >
                  <h5 className="fw-bold mb-3">Update Variant</h5>
                  {updateVariantMsg && (
                    <div className="alert alert-info">
                      {updateVariantMsg}
                      {noVariantProduct && (
                        <div className="mt-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() =>
                              redirectToAddVariant(noVariantProduct)
                            }
                          >
                            Add Variant
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  <form onSubmit={submitUpdateVariant}>
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="Variant ID"
                      value={updateVariantForm.id}
                      onChange={(e) =>
                        setUpdateVariantForm({
                          ...updateVariantForm,
                          id: e.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder="New Color (optional)"
                      value={updateVariantForm.color}
                      onChange={(e) =>
                        setUpdateVariantForm({
                          ...updateVariantForm,
                          color: e.target.value,
                        })
                      }
                    />
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder="New Size (optional)"
                      value={updateVariantForm.size}
                      onChange={(e) =>
                        setUpdateVariantForm({
                          ...updateVariantForm,
                          size: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="New Stock (optional)"
                      value={updateVariantForm.stock_quantity}
                      onChange={(e) =>
                        setUpdateVariantForm({
                          ...updateVariantForm,
                          stock_quantity: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="New Price (optional)"
                      value={updateVariantForm.price}
                      onChange={(e) =>
                        setUpdateVariantForm({
                          ...updateVariantForm,
                          price: e.target.value,
                        })
                      }
                    />
                    <input
                      type="text"
                      className="form-control mb-2"
                      placeholder="New Attributes JSON (optional)"
                      value={updateVariantForm.attributes}
                      onChange={(e) =>
                        setUpdateVariantForm({
                          ...updateVariantForm,
                          attributes: e.target.value,
                        })
                      }
                    />
                    <button type="submit" className="btn btn-warning w-100">
                      Update
                    </button>
                  </form>
                </div>

                <div className="card shadow-sm p-4">
                  <h5 className="fw-bold mb-3">Delete Variant</h5>
                  {deleteVariantMsg && (
                    <div className="alert alert-info">{deleteVariantMsg}</div>
                  )}
                  <form onSubmit={submitDeleteVariant}>
                    <input
                      type="number"
                      className="form-control mb-2"
                      placeholder="Variant ID"
                      value={deleteVariantId}
                      onChange={(e) => setDeleteVariantId(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-danger w-100">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="card shadow-sm">
              <div className="card-header bg-secondary text-white">
                All Variants
              </div>
              <div className="card-body">
                {allProducts.length === 0 ? (
                  <p>No variants.</p>
                ) : (
                  allProducts.map(
                    (product) =>
                      product.variants &&
                      product.variants.length > 0 && (
                        <div key={product.id} className="mb-3">
                          <h6>{product.title}</h6>
                          <table className="table table-sm table-hover">
                            <thead className="table-light">
                              <tr>
                                <th>ID</th>
                                <th>Color</th>
                                <th>Size</th>
                                <th>Stock</th>
                              </tr>
                            </thead>
                            <tbody>
                              {product.variants.map((variant) => (
                                <tr key={variant.id}>
                                  <td>{variant.id}</td>
                                  <td>{variant.color || "—"}</td>
                                  <td>{variant.size || "—"}</td>
                                  <td>{variant.stock_quantity}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ),
                  )
                )}
              </div>
            </div>
          </>
        )}

        {/* USERS TAB */}
        {activeTab === "users" && (
          <>
            <div className="card p-3 mb-3">
              <h5>Create Admin</h5>

              <form onSubmit={createAdmin} className="row g-2">
                {[
                  ["admin_email", "Superadmin Email"],
                  ["admin_password", "Superadmin Password"],
                  ["name", "Admin Name"],
                  ["email", "Admin Email"],
                  ["new_password", "Admin Password"],
                  ["phone", "Phone Number"],
                ].map(([name, placeholder]) => (
                  <div className="col-md-6" key={name}>
                    <input
                      className="form-control"
                      type={name.includes("password") ? "password" : "text"}
                      name={name}
                      placeholder={placeholder}
                      value={adminForm[name]}
                      onChange={handleAdmin}
                      required={name !== "phone"}
                    />
                  </div>
                ))}
                <button className="btn btn-success mt-2">Create Admin</button>
              </form>

              {adminForm.adminMsg && (
                <div className="alert alert-info mt-2">
                  {adminForm.adminMsg}
                </div>
              )}
            </div>
            <div className="card shadow-sm mb-4 p-4">
              <h5 className="fw-bold mb-3">Get User by ID</h5>
              <div className="input-group">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Enter user ID"
                  value={searchUserId}
                  onChange={(e) => setSearchUserId(e.target.value)}
                />
                <button className="btn btn-primary" onClick={fetchSingleUser}>
                  Search
                </button>
              </div>
              {singleUser && (
                <div className="mt-3 border rounded p-3">
                  <p>
                    <strong>ID:</strong> {singleUser.id}
                  </p>
                  <p>
                    <strong>Name:</strong> {singleUser.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {singleUser.email}
                  </p>
                  <p>
                    <strong>Role:</strong> {singleUser.role}
                  </p>
                </div>
              )}
            </div>

            <div className="card shadow-sm">
              <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">All Users</h5>
                <button
                  className="btn btn-light btn-sm"
                  onClick={fetchAllUsers}
                >
                  Refresh
                </button>
              </div>
              <div className="card-body">
                {allUsers.length === 0 ? (
                  <p>No users.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allUsers.map((user) => (
                          <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>
                              <span
                                className={`badge ${user.role === "admin" ? "bg-danger" : "bg-primary"}`}
                              >
                                {user.role}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
