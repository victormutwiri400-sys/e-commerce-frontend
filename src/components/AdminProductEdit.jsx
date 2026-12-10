import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "./api";
import ProductImageInput from "./ProductImageInput";
import { isAdminUser } from "./auth";
import { FaArrowLeft, FaSpinner } from "react-icons/fa";

function AdminProductEdit() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    image_url: "",
  });
  const [imageMethod, setImageMethod] = useState("url");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const fetchProduct = useCallback(async () => {
    try {
      const response = await api.get(`/products/${productId}`, {
        withCredentials: true,
      });
      const p = response.data;
      setProduct(p);
      setForm({
        title: p.title || "",
        description: p.description || "",
        price: p.price || "",
        category: p.category || "",
        image_url: p.image_url || "",
      });
      setImagePreview(p.image_url || "");
    } catch (err) {
      setError(
        "Unable to load product: " + (err.response?.data?.error || err.message),
      );
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (!isAdminUser()) {
      navigate("/", { replace: true });
      return;
    }
    fetchProduct();
  }, [fetchProduct, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const selectImageFile = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    setUploadError("");
  };

  const uploadProductImage = async (file) => {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId) return;
    setMessage("Updating...");
    setError("");
    try {
      const payload = {};
      if (form.title) payload.title = form.title;
      if (form.description !== undefined)
        payload.description = form.description;
      if (form.price !== "") payload.price = Number(form.price);
      if (form.category) payload.category = form.category;

      if (imageMethod === "upload" && imageFile) {
        const uploadResult = await uploadProductImage(imageFile);
        payload.image_url = uploadResult.image_url;
        payload.image_public_id = uploadResult.image_public_id;
      } else if (form.image_url !== product.image_url) {
        payload.image_url = form.image_url;
      }

      await api.put(`/products/${productId}`, payload, {
        withCredentials: true,
      });
      setMessage("Product updated successfully!");
      setTimeout(() => {
        navigate(`/products/${productId}`);
      }, 1500);
    } catch (err) {
      setError(
        "Error: " +
          (err.response?.data?.error || err.message || "Update failed"),
      );
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <FaSpinner className="spinner-border" />
        <p className="mt-2">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          {error || "Product not found."}
        </div>
        <Link to="/admin" className="btn btn-primary">
          <FaArrowLeft className="me-2" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3 mb-4">
        <div>
          <span className="text-primary fw-bold small text-uppercase">
            Admin
          </span>
          <h2 className="fw-bold mb-1">Update Product</h2>
          <p className="text-muted mb-0">
            Editing: {product.title} (ID: {product.id})
          </p>
        </div>
        <Link to="/admin" className="btn btn-outline-secondary">
          <FaArrowLeft className="me-2" /> Back to Dashboard
        </Link>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm border-0 rounded-4">
        <div className="card-body p-4 p-md-5">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Product Title</label>
                <input
                  type="text"
                  className="form-control"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Category</label>
                <select
                  className="form-select"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="books">Books</option>
                  <option value="apparel">Apparel</option>
                  <option value="TVs">TVs</option>
                  <option value="Laptops">Laptops</option>
                  <option value="Flash Drives">Flash Drives</option>
                  <option value="AirPods">AirPods</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Price (KES)</label>
                <input
                  type="number"
                  className="form-control"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Description</label>
                <textarea
                  className="form-control"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                />
              </div>
              <div className="col-12">
                <ProductImageInput
                  label="Product Image"
                  method={imageMethod}
                  onMethodChange={setImageMethod}
                  value={form.image_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, image_url: e.target.value }))
                  }
                  file={imageFile}
                  onFileChange={(e) => selectImageFile(e)}
                  preview={
                    imagePreview ||
                    (imageMethod === "url" ? form.image_url : product.image_url)
                  }
                  uploading={uploading}
                  uploadError={uploadError}
                />
              </div>
            </div>
            <div className="mt-4">
              <button type="submit" className="btn btn-primary px-4">
                Save Changes
              </button>
              <Link to="/admin" className="btn btn-outline-secondary ms-2">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminProductEdit;
