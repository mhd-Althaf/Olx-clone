import React, { useEffect, useRef, useState } from "react";
import Navbar from "../../Components/Navbar/Navbar";
import Footer from "../../Components/Footer/Footer";
import { useNavigate } from "react-router-dom";
import { UserAuth } from "../Context/Auth";
import {
  collection, query, where, getDocs, deleteDoc, doc, updateDoc,
} from "firebase/firestore";
import { fireStore } from "../Firebase/Firebase";
import { toast } from "react-toastify";
import loadingGif from "../../assets/loading.gif";

const MAX_PHOTOS = 20;

const CATEGORIES = [
  "Cars", "Motorcycles", "Mobile Phones",
  "For Sale: Houses & Apartments", "Scooters",
  "Commercial & Other Vehicles", "Electronics & Appliances",
  "Furniture", "Fashion", "Books, Sports & Hobbies", "Pets", "Services",
];
const CONDITIONS = ["Brand New", "Like New", "Lightly Used", "Well Used", "For Parts"];

const inputCls  = "w-full border-2 border-gray-300 rounded-lg px-3 pt-5 pb-2 text-sm focus:outline-none focus:border-blue-500 bg-white transition-colors";
const selectCls = "w-full border-2 border-gray-300 rounded-lg px-3 pt-5 pb-2 text-sm focus:outline-none focus:border-blue-500 bg-white appearance-none transition-colors";

const Field = ({ id, label, required, children }) => (
  <div className="relative w-full">
    {children}
    <label htmlFor={id} className="absolute pl-1 pr-1 left-3 top-0 bg-white text-xs text-gray-500 font-medium pointer-events-none">
      {label}{required && " *"}
    </label>
  </div>
);

/* helper: read a File → data-URL */
const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onloadend = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });

/* ─────────────────────────────────────────────
   EditPage  –  self-contained, handles its own save
───────────────────────────────────────────── */
const EditPage = ({ editingAd, setEditingAd, onSaved }) => {
  if (!editingAd) return null;

  /* local form state – mirrors editingAd but editable */
  const [form, setForm] = useState({ ...editingAd });
  const setField = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  /*
   * Existing images come from:
   *   editingAd.imageUrls  → string[]  (if multi-image was saved before)
   *   editingAd.imageUrl   → string    (legacy single image)
   *
   * We normalise them into a single array of { src: string, file?: File }
   */
  const initialImages = (() => {
    const urls = editingAd.imageUrls?.length
      ? editingAd.imageUrls
      : editingAd.imageUrl
        ? [editingAd.imageUrl]
        : [];
    return urls.map((src) => ({ src }));
  })();

  const [images, setImages] = useState(initialImages); // { src: string, file?: File }[]
  const fileRef = useRef(null);

  const handlePickImages = (e) => {
    const files = Array.from(e.target.files || []);
    setImages((prev) => {
      const newEntries = files.map((f) => ({ src: URL.createObjectURL(f), file: f }));
      const combined = [...prev, ...newEntries];
      if (combined.length > MAX_PHOTOS) {
        toast.warning(`Max ${MAX_PHOTOS} photos allowed.`);
        return combined.slice(0, MAX_PHOTOS);
      }
      return combined;
    });
    e.target.value = "";
  };

  const removeImage = (idx) => setImages((p) => p.filter((_, i) => i !== idx));

  /* ── Save: optimistic update → close immediately → sync to Firestore in background ── */
  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.title?.trim() || !form.category || !form.price || !form.description?.trim()) {
      toast.error("Title, Category, Price and Description are required.");
      return;
    }

    /* 1. Read any newly picked Files to data-URLs */
    const resolvedImages = await Promise.all(
      images.map(async (img) => {
        if (img.file) {
          const dataUrl = await readAsDataUrl(img.file);
          localStorage.setItem(`image_${img.file.name}`, dataUrl);
          return dataUrl;
        }
        return img.src;
      })
    );

    const imageUrl   = resolvedImages[0] || "";
    const imageUrls  = resolvedImages;

    const updatedAd = {
      ...form,
      imageUrl,
      imageUrls,
    };

    /* 2. Optimistic update – UI changes instantly */
    onSaved(updatedAd);
    setEditingAd(null);
    toast.success("Ad updated!");

    /* 3. Background Firestore sync */
    updateDoc(doc(fireStore, "products", editingAd.id), {
      title:       updatedAd.title,
      category:    updatedAd.category,
      price:       updatedAd.price,
      location:    updatedAd.location    || "",
      condition:   updatedAd.condition   || "",
      brand:       updatedAd.brand       || "",
      model:       updatedAd.model       || "",
      year:        updatedAd.year        || "",
      description: updatedAd.description,
      imageUrl,
      imageUrls,
    }).catch((err) => {
      console.error(err);
      toast.error("Sync failed – changes may not have saved.");
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" style={{ backgroundColor: "#f2f4f5" }}>
      {/* Top bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 shadow-sm" style={{ backgroundColor: "#002f34" }}>
        <h2 className="text-white font-bold text-lg">Edit Ad</h2>
        <button type="button" onClick={() => setEditingAd(null)} className="text-white hover:text-gray-300 text-2xl leading-none">✕</button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <form onSubmit={handleSave} className="flex flex-col gap-6">

          {/* ── Photos ── */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <p className="text-sm font-bold text-blue-600 mb-1">
              Photos <span className="text-gray-400 font-normal text-xs">({images.length}/{MAX_PHOTOS})</span>
            </p>
            <p className="text-xs text-gray-400 mb-3">First photo is the cover. Hover to remove.</p>

            <div className="flex flex-wrap gap-3">
              {images.map((img, idx) => (
                <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-gray-200 group flex-shrink-0">
                  <img src={img.src} alt="" className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-[10px] text-center py-0.5">Cover</span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition shadow"
                  >✕</button>
                </div>
              ))}

              {images.length < MAX_PHOTOS && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 hover:border-blue-400 hover:bg-blue-50 transition-colors flex-shrink-0"
                >
                  <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-xs text-gray-400">Add Photo</span>
                </button>
              )}
            </div>

            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePickImages} />

            {images.length === 0 && (
              <p className="text-xs text-amber-500 mt-2">⚠ No photos — ad will appear without an image.</p>
            )}
          </div>

          {/* ── Ad Details ── */}
          <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col gap-5">
            <p className="text-sm font-bold text-gray-700 -mb-2">Ad Details</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="ea-title" label="Title" required>
                <input id="ea-title" type="text" value={form.title || ""} onChange={setField("title")} className={inputCls} required />
              </Field>
              <Field id="ea-category" label="Category" required>
                <select id="ea-category" value={form.category || ""} onChange={setField("category")} className={selectCls}>
                  <option value="">Select Category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </span>
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="ea-price" label="Price (₹)" required>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm mt-1">₹</span>
                  <input id="ea-price" type="number" min="0" value={form.price || ""} onChange={setField("price")} className={inputCls + " pl-7"} required />
                </div>
              </Field>
              <Field id="ea-location" label="Location">
                <input id="ea-location" type="text" value={form.location || ""} onChange={setField("location")} className={inputCls} />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="ea-condition" label="Condition">
                <select id="ea-condition" value={form.condition || ""} onChange={setField("condition")} className={selectCls}>
                  <option value="">Select Condition</option>
                  {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </span>
              </Field>
              <Field id="ea-brand" label="Brand">
                <input id="ea-brand" type="text" value={form.brand || ""} onChange={setField("brand")} className={inputCls} />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="ea-model" label="Model">
                <input id="ea-model" type="text" value={form.model || ""} onChange={setField("model")} className={inputCls} />
              </Field>
              <Field id="ea-year" label="Year">
                <input id="ea-year" type="number" min="1900" max={new Date().getFullYear()} value={form.year || ""} onChange={setField("year")} className={inputCls} />
              </Field>
            </div>

            <Field id="ea-description" label="Description" required>
              <textarea id="ea-description" rows={5} value={form.description || ""} onChange={setField("description")} className={inputCls + " resize-none"} required />
            </Field>
          </div>

          {/* ── Actions ── */}
          <div className="flex justify-end gap-3 pb-4">
            <button type="button" onClick={() => setEditingAd(null)} className="px-6 py-3 rounded-lg border-2 border-gray-300 text-gray-600 font-semibold text-sm hover:bg-gray-100 transition">
              Cancel
            </button>
            <button type="submit" className="px-8 py-3 rounded-lg text-white font-semibold text-sm shadow-md hover:opacity-90 transition" style={{ backgroundColor: "#002f34" }}>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ── Delete confirmation dialog ── */
const DeleteDialog = ({ deleteId, setDeleteId, confirmDelete }) => {
  if (!deleteId) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg max-w-sm w-full mx-4">
        <h3 className="text-lg font-bold mb-2 text-gray-800">Delete Ad?</h3>
        <p className="mb-6 text-gray-500 text-sm">Are you sure you want to delete this ad? This action cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteId(null)} className="px-5 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition">Cancel</button>
          <button onClick={confirmDelete} className="px-5 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition">Delete</button>
        </div>
      </div>
    </div>
  );
};

/* ── Main MyAds page ── */
const MyAds = () => {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [editingAd, setEditingAd] = useState(null);
  const { user } = UserAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyAds = async () => {
      if (!user) { setLoading(false); return; }
      try {
        const q = query(collection(fireStore, "products"), where("userId", "==", user.uid));
        const snap = await getDocs(q);
        setAds(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
        toast.error("Failed to load your ads.");
      } finally {
        setLoading(false);
      }
    };
    fetchMyAds();
  }, [user]);

  const confirmDelete = async () => {
    if (!deleteId) return;
    /* Optimistic delete */
    const prev = ads;
    setAds(ads.filter((a) => a.id !== deleteId));
    setDeleteId(null);
    toast.success("Ad deleted.");
    try {
      await deleteDoc(doc(fireStore, "products", deleteId));
    } catch (err) {
      console.error(err);
      setAds(prev); // rollback
      toast.error("Failed to delete ad.");
    }
  };

  /* Called by EditPage after optimistic update */
  const handleAdSaved = (updatedAd) => {
    setAds((prev) => prev.map((a) => (a.id === updatedAd.id ? updatedAd : a)));
  };

  return (
    <div style={{ backgroundColor: "#f2f4f5", minHeight: "100vh" }} className="flex flex-col">
      <Navbar toggleModal={() => {}} toggleModalSell={() => {}} />

      <div className="flex-grow pt-28 pb-10 px-4 sm:px-10 lg:px-44">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">My Ads</h1>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <img src={loadingGif} alt="loading" className="h-16" />
          </div>
        ) : !user ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm">
            <p className="text-xl text-gray-500">Please login to view your ads.</p>
          </div>
        ) : ads.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2a4 4 0 014-4h0a4 4 0 014 4v2M7 17v-2a6 6 0 0112 0v2M12 3a4 4 0 100 8 4 4 0 000-8z" />
            </svg>
            <p className="text-lg text-gray-500 font-medium">You haven't posted any ads yet.</p>
            <button onClick={() => navigate("/sellPage")} className="mt-4 px-6 py-2 rounded-lg text-white text-sm font-semibold" style={{ backgroundColor: "#002f34" }}>
              Post an Ad
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {ads.map((ad) => (
              <div key={ad.id} className="bg-white rounded-xl shadow-sm p-4 flex flex-col sm:flex-row items-center justify-between hover:shadow-md transition gap-4">
                {/* Image + Info */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <img
                    src={ad.imageUrl || "https://via.placeholder.com/150"}
                    alt={ad.title}
                    className="w-24 h-24 object-cover rounded-lg bg-gray-100 flex-shrink-0"
                  />
                  <div>
                    <p className="text-xl font-bold text-gray-900">₹ {Number(ad.price || 0).toLocaleString("en-IN")}</p>
                    <p className="text-gray-700 mt-0.5 font-medium">{ad.title}</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded-full">{ad.category}</span>
                      {ad.condition && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{ad.condition}</span>}
                      {ad.location  && <span className="text-xs text-gray-400">📍 {ad.location}</span>}
                      {ad.imageUrls?.length > 1 && <span className="text-xs text-gray-400">🖼 {ad.imageUrls.length} photos</span>}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{ad.createAt}</p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 w-full sm:w-auto justify-end">
                  <button onClick={() => setEditingAd(ad)} className="px-5 py-2 border-2 rounded-lg font-semibold text-sm transition hover:bg-blue-50" style={{ borderColor: "#002f34", color: "#002f34" }}>
                    Edit
                  </button>
                  <button onClick={() => setDeleteId(ad.id)} className="px-5 py-2 border-2 border-red-500 text-red-500 rounded-lg font-semibold text-sm hover:bg-red-50 transition">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />

      <DeleteDialog deleteId={deleteId} setDeleteId={setDeleteId} confirmDelete={confirmDelete} />
      <EditPage editingAd={editingAd} setEditingAd={setEditingAd} onSaved={handleAdSaved} />
    </div>
  );
};

export default MyAds;
