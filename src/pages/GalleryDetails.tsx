import { useEffect, useState } from "react";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import PageMeta from "../components/common/PageMeta";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import {
  GalleryImage,
  createGallery,
  getGalleryById,
  updateGallery,
} from "../api/gallery";

const GalleryDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id && id !== "new";

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  // We maintain a list of images.
  // For existing images: they will have an ID and URL.
  // For new images: they will have a File and a preview URL.
  // For deleted images (existing): we'll track them to send _destroy if needed, or just handle in existing list logic
  // Actually api/gallery.ts updateGallery expects: { id?: string; file?: File; altEn: string; altAr: string; _destroy?: boolean }[]
  // So we'll map our local state to that structure on submit.

  interface LocalValues extends GalleryImage {
    isDeleted?: boolean;
    isNew?: boolean;
  }

  const [images, setImages] = useState<LocalValues[]>([]);

  useEffect(() => {
    if (isEditing && id) {
      loadGallery(id);
    }
  }, [id, isEditing]);

  const loadGallery = async (galleryId: string) => {
    try {
      const data = await getGalleryById(galleryId);
      setTitleEn(data.titleEn);
      setTitleAr(data.titleAr);
      setIsPublished(data.isPublished);
      setImages(data.images.map((img) => ({ ...img, isNew: false })));
    } catch (error) {
      console.error("Error loading gallery:", error);
      toast.error("Failed to load gallery details");
      navigate("/gallery");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      const newImagesPromises = newFiles.map((file) => {
        return new Promise<LocalValues>((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            resolve({
              id: `temp-${Date.now()}-${Math.random()}`, // Temp ID
              url: event.target?.result as string,
              altEn: "",
              altAr: "",
              file: file,
              isNew: true,
            });
          };
          reader.readAsDataURL(file);
        });
      });

      const newImages = await Promise.all(newImagesPromises);
      setImages((prev) => [...prev, ...newImages]);

      // Reset input
      e.target.value = "";
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => {
      const newImages = [...prev];
      const img = newImages[index];
      if (img.isNew) {
        // Just remove from array
        newImages.splice(index, 1);
      } else {
        // Mark for deletion
        img.isDeleted = true;
      }
      return newImages;
    });
  };

  const handleAltChange = (
    index: number,
    field: "altEn" | "altAr",
    value: string,
  ) => {
    setImages((prev) => {
      const newImages = [...prev];
      newImages[index] = { ...newImages[index], [field]: value };
      return newImages;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const payloadImages = images.map((img) => {
        if (img.isNew) {
          return {
            file: img.file,
            altEn: img.altEn,
            altAr: img.altAr,
          };
        } else {
          return {
            id: img.id,
            altEn: img.altEn,
            altAr: img.altAr,
            _destroy: img.isDeleted,
          };
        }
      });

      if (isEditing && id) {
        await updateGallery(id, {
          titleEn,
          titleAr,
          isPublished,
          images: payloadImages as any, // Casting because our local structure matches what API expects but TS might complain about optional fields mismatch
        });
        toast.success("Gallery updated successfully");
      } else {
        await createGallery({
          titleEn,
          titleAr,
          isPublished,
          images: payloadImages.filter((img) => img.file) as any, // Only send new files for create
        });
        toast.success("Gallery created successfully");
        navigate("/gallery");
      }

      if (isEditing && id) {
        // Reload to get fresh state (and clear dirty flags/deleted items)
        loadGallery(id);
      }
    } catch (error) {
      console.error("Error saving gallery:", error);
      toast.error("Failed to save gallery");
    } finally {
      setIsSaving(false);
    }
  };

  // Let's filter visible images for rendering, but keep 'images' state intact for submission.
  const renderImages = images.filter((img) => !img.isDeleted);

  if (isLoading) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  return (
    <div>
      <PageMeta
        title={`${isEditing ? "Edit" : "New"} Gallery | Dr. Saleh`}
        description="Gallery details"
      />
      <PageBreadcrumb pageTitle={isEditing ? "Edit Gallery" : "New Gallery"} />

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-default dark:border-gray-800 dark:bg-gray-900">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header with Buttons */}
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              {isEditing ? "Edit Gallery" : "Create New Gallery"}
            </h2>
            <div className="flex gap-3">
              <Link
                to="/gallery"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save Gallery"}
              </button>
            </div>
          </div>

          {/* Publish Toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPublished(!isPublished)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isPublished ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
              }`}
            >
              <span
                className={`${
                  isPublished ? "translate-x-6" : "translate-x-1"
                } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
              />
            </button>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {isPublished ? "Published" : "Draft (Hidden)"}
            </span>
          </div>

          {/* Titles */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Title (English) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                placeholder="Gallery Title"
              />
            </div>
            <div dir="rtl">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                العنوان (عربي) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                placeholder="عنوان المعرض"
              />
            </div>
          </div>

          <hr className="border-gray-200 dark:border-gray-800" />

          {/* Images Section */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                Gallery Photos
              </h3>
              <label className="cursor-pointer rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30">
                + Add Photos
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>

            {renderImages.length === 0 ? (
              <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800/50">
                No photos added yet.
              </div>
            ) : (
              <div className="space-y-4">
                {images.map((img, index) => {
                  if (img.isDeleted) return null;
                  return (
                    <div
                      key={img.id || index}
                      className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-gray-50/50 p-4 sm:flex-row sm:items-start dark:border-gray-800 dark:bg-gray-800/50"
                    >
                      {/* Preview */}
                      <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-lg sm:w-48">
                        <img
                          src={img.url}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute top-2 right-2 rounded-full bg-red-600 p-1.5 text-white hover:bg-red-700"
                          title="Remove Image"
                        >
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>

                      {/* Inputs */}
                      <div className="grid flex-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                            Alt Text (English)
                          </label>
                          <input
                            type="text"
                            value={img.altEn}
                            onChange={(e) =>
                              handleAltChange(index, "altEn", e.target.value)
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            placeholder="Image description"
                          />
                        </div>
                        <div dir="rtl">
                          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                            النص البديل (عربي)
                          </label>
                          <input
                            type="text"
                            value={img.altAr}
                            onChange={(e) =>
                              handleAltChange(index, "altAr", e.target.value)
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            placeholder="وصف الصورة"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default GalleryDetailsPage;
