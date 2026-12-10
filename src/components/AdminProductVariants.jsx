import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "./api";
import { isAdminUser } from "./auth";
import {
  FaArrowLeft,
  FaSpinner,
  FaTrash,
  FaPlus,
  FaEdit,
} from "react-icons/fa";

function AdminProductVariants() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [newVariant, setNewVariant] = useState({
    color: "",
    size: "",
    stock_quantity: "",
    price: "",
    attributes: "",
  });
  const [editingVariant, setEditingVariant] = useState(null);
  const [editForm, setEditForm] = useState({
    color: "",
    size: "",
    stock_quantity: "",
    price: "",
    attributes: "",
  });
  const [deletingVariantId, setDeletingVariantId] = useState(null);

  const fetchProduct = useCallback(async () => {
    try {
      const response = await api.get(`/products/${productId}`, {
        withCredentials: true,
      });
      setProduct(response.data);
    } catch (err) {
      setError(
        "Unable to load product: " + (err.response?.data?.error || err.message),
      );
    }
  }, [productId]);

  const fetchVariants = useCallback(async () => {
    try {
      const response = await api.get(`/products/${productId}/variants`, {
        withCredentials: true,
      });
      setVariants(response.data || []);
    } catch (err) {
      setError(
        "Unable to load variants: " +
          (err.response?.data?.error || err.message),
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
    fetchVariants();
  }, [fetchProduct, fetchVariants, navigate]);

  const handleNewVariantChange = (e) => {
    const { name, value } = e.target;
    setNewVariant((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const createVariant = async (e) => {
    e.preventDefault();
    setMessage("Creating variant...");
    setError("");
    try {
      const payload = {
        color: newVariant.color || null,
        size: newVariant.size || null,
        stock_quantity: Number(newVariant.stock_quantity) || 0,
        price: newVariant.price ? Number(newVariant.price) : null,
        attributes: newVariant.attributes
          ? JSON.parse(newVariant.attributes)
          : null,
      };
      await api.post(`/products/${productId}/variants`, payload, {
        withCredentials: true,
      });
      setMessage("Variant created successfully!");
      setNewVariant({
        color: "",
        size: "",
        stock_quantity: "",
        price: "",
        attributes: "",
      });
      fetchVariants();
    } catch (err) {
      setError(
        "Error: " +
          (err.response?.data?.error || err.message || "Create failed"),
      );
    }
  };

  const updateVariant = async (e) => {
    e.preventDefault();
    if (!editingVariant) return;
    setMessage("Updating variant...");
    setError("");
    try {
      const payload = {};
      if (editForm.color) payload.color = editForm.color;
      if (editForm.size) payload.size = editForm.size;
      if (editForm.stock_quantity !== "")
        payload.stock_quantity = Number(editForm.stock_quantity);
      if (editForm.price !== "") payload.price = Number(editForm.price);
      if (editForm.attributes !== "")
        payload.attributes = JSON.parse(editForm.attributes);

      await api.put(`/variants/${editingVariant.id}`, payload, {
        withCredentials: true,
      });
      setMessage("Variant updated successfully!");
      setEditingVariant(null);
      setEditForm({
        color: "",
        size: "",
        stock_quantity: "",
        price: "",
        attributes: "",
      });
      fetchVariants();
    } catch (err) {
      setError(
        "Error: " +
          (err.response?.data?.error || err.message || "Update failed"),
      );
    }
  };

  const deleteVariant = async (e) => {
    e.preventDefault();
    if (!deletingVariantId) return;
    if (!window.confirm("Delete this variant?")) return;
    setMessage("Deleting variant...");
    setError("");
    try {
      await api.delete(`/variants/${deletingVariantId}`, {
        withCredentials: true,
      });
      setMessage("Variant deleted successfully!");
      setDeletingVariantId(null);
      fetchVariants();
    } catch (err) {
      setError(
        "Error: " +
          (err.response?.data?.error || err.message || "Delete failed"),
      );
    }
  };

  const startEdit = (variant) => {
    setEditingVariant(variant);
    setEditForm({
      color: variant.color || "",
      size: variant.size || "",
      stock_quantity:
        variant.stock_quantity !== undefined ? variant.stock_quantity : "",
      price: variant.price !== undefined ? variant.price : "",
      attributes: variant.attributes ? JSON.stringify(variant.attributes) : "",
    });
  };

  const cancelEdit = () => {
    setEditingVariant(null);
    setEditForm({
      color: "",
      size: "",
      stock_quantity: "",
      price: "",
      attributes: "",
    });
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <FaSpinner className="spinner-border" />
        <p className="mt-2">Loading variants...</p>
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
          <h2 className="fw-bold mb-1">Manage Variants</h2>
          <p className="text-muted mb-0">
            Product: {product.title} (ID: {product.id})
          </p>
        </div>
        <Link to="/admin" className="btn btn-outline-secondary">
          <FaArrowLeft className="me-2" /> Back to Dashboard
        </Link>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm border-0 rounded-4 mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Add New Variant</h5>
          <form onSubmit={createVariant}>
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label fw-semibold">Color</label>
                <input
                  type="text"
                  className="form-control"
                  name="color"
                  value={newVariant.color}
                  onChange={handleNewVariantChange}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Size</label>
                <input
                  type="text"
                  className="form-control"
                  name="size"
                  value={newVariant.size}
                  onChange={handleNewVariantChange}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Stock</label>
                <input
                  type="number"
                  className="form-control"
                  name="stock_quantity"
                  value={newVariant.stock_quantity}
                  onChange={handleNewVariantChange}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Price (KES)</label>
                <input
                  type="number"
                  className="form-control"
                  name="price"
                  value={newVariant.price}
                  onChange={handleNewVariantChange}
                />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold">
                  Attributes (JSON)
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder='e.g. {"RAM":"8GB","Storage":"512GB"}'
                  name="attributes"
                  value={newVariant.attributes}
                  onChange={handleNewVariantChange}
                />
              </div>
              <div className="col-12 mt-2">
                <button type="submit" className="btn btn-primary px-4">
                  <FaPlus /> Add Variant
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm border-0 rounded-4">
        <div className="card-header bg-secondary text-white">
          <h5 className="mb-0">Existing Variants ({variants.length})</h5>
        </div>
        <div className="card-body">
          {variants.length === 0 ? (
            <p className="text-muted">No variants found for this product.</p>
          ) : (
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Color</th>
                  <th>Size</th>
                  <th>Stock</th>
                  <th>Price</th>
                  <th>Attributes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((variant) => (
                  <tr key={variant.id}>
                    <td>{variant.id}</td>
                    <td>{variant.color || "—"}</td>
                    <td>{variant.size || "—"}</td>
                    <td>{variant.stock_quantity ?? 0}</td>
                    <td>
                      {variant.price !== null && variant.price !== undefined
                        ? `KES ${variant.price}`
                        : "—"}
                    </td>
                    <td>
                      {variant.attributes ? (
                        <span className="badge bg-light text-dark small">
                          {Object.entries(variant.attributes)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(", ")}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {editingVariant && editingVariant.id === variant.id ? (
                        <>
                          <form
                            onSubmit={updateVariant}
                            className="d-flex gap-2"
                          >
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              name="color"
                              value={editForm.color}
                              onChange={handleEditChange}
                            />
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              name="size"
                              value={editForm.size}
                              onChange={handleEditChange}
                            />
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              name="stock_quantity"
                              value={editForm.stock_quantity}
                              onChange={handleEditChange}
                            />
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              name="price"
                              value={editForm.price}
                              onChange={handleEditChange}
                            />
                            <button
                              type="submit"
                              className="btn btn-success btn-sm px-3"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-secondary btn-sm px-3"
                              onClick={cancelEdit}
                            >
                              Cancel
                            </button>
                          </form>
                        </>
                      ) : (
                        <div className="btn-group btn-group-sm" role="group">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => startEdit(variant)}
                            title="Edit variant"
                          >
                            <FaEdit />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => setDeletingVariantId(variant.id)}
                            data-bs-toggle="modal"
                            data-bs-target="#deleteVariantModal"
                            title="Delete variant"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div
        className="modal fade"
        id="deleteVariantModal"
        tabindex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Delete Variant</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              />
            </div>
            <div className="modal-body">
              Are you sure you want to delete variant #{deletingVariantId}?
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
                onClick={() => setDeletingVariantId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={deleteVariant}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminProductVariants;
