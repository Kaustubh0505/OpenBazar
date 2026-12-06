"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, ImagePlus, Loader2, X } from "lucide-react";
import { Navbar } from "../components/Navbar";

export default function SellItemPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const uploadToCloudinary = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "thrift_upload");

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_CLOUDINARYAPI}`,
      { method: "POST", body: data }
    );

    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message);
    return json.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const errors = {};
    if (!imageFile) errors.image = "Choose a photo of your item.";
    if (!formData.name.trim()) errors.name = "Enter an item name.";
    if (!formData.description.trim()) errors.description = "Enter a description.";
    if (!(Number(formData.price) > 0)) errors.price = "Enter a price greater than ₹0.";
    if (!formData.category) errors.category = "Choose a category.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please log in to sell items.");
      setTimeout(() => router.push("/auth/login"), 2000);
      return;
    }

    setLoading(true);

    try {
      const imageUrl = await uploadToCloudinary(imageFile);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKENDURL}/api/thrift`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...formData,
            price: parseFloat(formData.price),
            image_url: imageUrl,
          }),
        }
      );

      const data = await res.json();

      if (!data.success) throw new Error(data.message);

      setSuccess("Item listed successfully!");
      setFormData({ name: "", description: "", price: "", category: "" });
      setImageFile(null);
      setImagePreview(null);

      setTimeout(() => router.push("/thrift-store"), 2000);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="storefront min-h-screen bg-[#f7f5f2] text-foreground">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex justify-start mb-4">
            <button
              onClick={() => router.push("/homePage")}
              className="text-market-muted hover:text-foreground cursor-pointer"
            >
              &larr; Back to Home
            </button>
          </div>
          <h1 className="market-heading mb-2">
            Sell Your Item
          </h1>
          <p className="text-sm text-market-muted">
            List your pre-loved items and give them a new home
          </p>
        </div>

        {/* Form */}
        <div className="bg-white border border-gray-200 p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6 text-[#867964]">
            {/* Image */}
            <div>
              <label htmlFor="thrift-item-photo" className="block text-sm text-market-muted mb-2">
                Product Image
              </label>

              <label className="flex items-center justify-center h-64 focus-within:outline-2 focus-within:outline-[#6f6451] border border-dashed border-gray-300 cursor-pointer bg-[#fafafa] hover:border-black transition">
                {imagePreview ? (
                  <div className="relative w-full h-full">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                      }}
                      className="absolute top-2 right-2 bg-black text-white p-1 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center text-market-muted">
                    <ImagePlus className="h-10 w-10 mx-auto mb-3" />
                    <p className="text-sm">
                      Click to upload or drag & drop
                    </p>
                    <p className="text-xs mt-1">
                      JPG, PNG (max 10MB)
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  id="thrift-item-photo"
                  className="sr-only"
                  aria-invalid={Boolean(fieldErrors.image)}
                  aria-describedby={fieldErrors.image ? "thrift-image-error" : undefined}
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </label>
              {fieldErrors.image && <p id="thrift-image-error" role="alert" className="mt-1.5 text-sm text-red-700">{fieldErrors.image}</p>}
            </div>

            {/* Inputs */}
            {["name", "price"].map((field) => (
              <div key={field}>
                <label className="mb-1.5 block text-sm font-medium" htmlFor={"thrift-" + field}>{field === "name" ? "Item name" : "Price (₹)"}</label>
                <input
                  id={"thrift-" + field}
                  name={field}
                  value={formData[field]}
                  onChange={handleInputChange}
                  type={field === "price" ? "number" : "text"}
                  step={field === "price" ? "any" : undefined}
                  aria-required="true"
                  aria-invalid={Boolean(fieldErrors[field])}
                  aria-describedby={fieldErrors[field] ? "thrift-error-" + field : undefined}
                  className="w-full border border-gray-300 px-4 py-2.5 text-sm"
                />
                {fieldErrors[field] && <p id={"thrift-error-" + field} role="alert" className="mt-1.5 text-sm text-red-700">{fieldErrors[field]}</p>}
              </div>
            ))}

            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="thrift-description">Description</label>
              <textarea
                id="thrift-description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the item condition and details"
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={fieldErrors.description ? "thrift-description-error" : undefined}
                className="w-full border border-gray-300 px-4 py-2.5 text-sm"
              />
              {fieldErrors.description && <p id="thrift-description-error" role="alert" className="mt-1.5 text-sm text-red-700">{fieldErrors.description}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="thrift-category">Category</label>
              <select
                id="thrift-category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.category)}
                aria-describedby={fieldErrors.category ? "thrift-category-error" : undefined}
                className="w-full border border-gray-300 px-4 py-2.5 text-sm"
              >
                <option value="">Select category</option>
                <option>Electronics</option>
                <option>Fashion</option>
                <option>Home &amp; Garden</option>
                <option>Sports</option>
                <option>Books</option>
                <option>Toys</option>
                <option>Other</option>
              </select>
              {fieldErrors.category && <p id="thrift-category-error" role="alert" className="mt-1.5 text-sm text-red-700">{fieldErrors.category}</p>}
            </div>

            {/* Messages */}
            {error && (
              <p role="alert" className="text-sm text-red-700">{error}</p>
            )}
            {success && (
              <p role="status" className="text-sm text-green-700">{success}</p>
            )}

            {/* Actions */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[#867964] text-white py-3 text-sm font-medium hover:bg-[#736958] transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Upload className="h-4 w-4" />
                    List Item
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => router.push("/homePage")}
                className="border border-gray-300 px-6 py-3 text-sm hover:border-black transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
