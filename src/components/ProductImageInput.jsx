import React from "react";

export const FALLBACK_IMAGE = "/image-fallback.svg";

export default function ProductImageInput({
  value = "",
  onChange,
  file,
  onFileChange,
  method = "url",
  onMethodChange,
  preview,
  uploadError,
  uploading = false,
  label = "Product image",
}) {
  const displayedImage = preview || value;
  return (
    <div className="mb-3">
      <label className="form-label fw-semibold">{label}</label>
      <div
        className="segmented-control mb-3"
        role="group"
        aria-label="Image source"
      >
        <button
          type="button"
          className={method === "upload" ? "active" : ""}
          onClick={() => onMethodChange("upload")}
        >
          Local Image
        </button>
        <button
          type="button"
          className={method === "url" ? "active" : ""}
          onClick={() => onMethodChange("url")}
        >
          Image URL
        </button>
      </div>
      {method === "url" ? (
        <input
          type="url"
          className="form-control"
          placeholder="https://example.com/image.jpg"
          value={value}
          onChange={onChange}
        />
      ) : (
        <input
          type="file"
          accept="image/*"
          className="form-control"
          onChange={onFileChange}
        />
      )}
      {file && method === "upload" && (
        <div className="form-text">{file.name}</div>
      )}
      {uploading && (
        <div className="text-primary small mt-2">Uploading image…</div>
      )}
      {uploadError && (
        <div className="text-danger small mt-2">{uploadError}</div>
      )}
      {displayedImage ? (
        <img
          src={displayedImage}
          alt="Product preview"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="mt-2 rounded border"
          style={{ width: 120, height: 100, objectFit: "contain" }}
        />
      ) : (
        <div className="form-text mt-2">
          Choose a file or enter a URL to preview it.
        </div>
      )}
    </div>
  );
}
