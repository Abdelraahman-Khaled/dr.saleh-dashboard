import { useEffect, useState } from "react";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import PageMeta from "../components/common/PageMeta";
import { Link } from "react-router";
import { toast } from "react-toastify";
import {
  Academic,
  deleteAcademic,
  getAcademics,
  updateAcademic,
} from "../api/academic";

const AcademicPage = () => {
  const [academics, setAcademics] = useState<Academic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewLanguage, setViewLanguage] = useState<"en" | "ar">("en");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = academics.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(academics.length / itemsPerPage);

  useEffect(() => {
    loadAcademics();
  }, []);

  const loadAcademics = async () => {
    try {
      const data = await getAcademics();
      setAcademics(data.reverse());
    } catch (error) {
      console.error("Error loading academic galleries:", error);
      toast.error("Failed to load academic galleries");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      window.confirm("Are you sure you want to delete this academic gallery?")
    ) {
      try {
        await deleteAcademic(id);
        toast.success("Academic gallery deleted successfully");
        loadAcademics();
      } catch (error) {
        console.error("Error deleting academic gallery:", error);
        toast.error("Failed to delete academic gallery");
      }
    }
  };

  const handleTogglePublish = async (academic: Academic) => {
    try {
      const newStatus = !academic.isPublished;
      await updateAcademic(academic.id, {
        titleEn: academic.titleEn,
        titleAr: academic.titleAr,
        isPublished: newStatus,
        images: [], // No image changes
      });
      toast.success(
        `Academic gallery ${newStatus ? "published" : "unpublished"} successfully`,
      );
      loadAcademics();
    } catch (error) {
      console.error("Error updating academic gallery status:", error);
      toast.error("Failed to update academic gallery status");
    }
  };

  return (
    <div>
      <PageMeta
        title="Academic Gallery Management | Dr. Saleh"
        description="Manage your academic photo galleries"
      />
      <PageBreadcrumb pageTitle="Academic Gallery Management" />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
              Academic Galleries
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage your academic photo galleries
            </p>
          </div>
          <Link
            to="/academic/new"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add New Academic Gallery
          </Link>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {/* Language Toggle */}
          <div className="flex justify-end">
            <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-800">
              <button
                onClick={() => setViewLanguage("en")}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                  viewLanguage === "en"
                    ? "bg-white text-blue-600 shadow-sm dark:bg-gray-700 dark:text-white"
                    : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                English
              </button>
              <button
                onClick={() => setViewLanguage("ar")}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                  viewLanguage === "ar"
                    ? "bg-white text-blue-600 shadow-sm dark:bg-gray-700 dark:text-white"
                    : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                Arabic
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex h-40 items-center justify-center text-gray-500">
              Loading...
            </div>
          ) : academics.length === 0 ? (
            <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-gray-300 text-gray-500 dark:border-gray-700">
              No academic galleries found. Click "Add New Academic Gallery" to
              create one.
            </div>
          ) : (
            <div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {currentItems.map((academic) => {
                  const isRtl = viewLanguage === "ar";
                  const title = isRtl ? academic.titleAr : academic.titleEn;
                  const coverImage = academic.images[0]?.url;

                  return (
                    <div
                      key={academic.id}
                      className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]"
                      dir={isRtl ? "rtl" : "ltr"}
                    >
                      <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                        {coverImage ? (
                          <img
                            src={coverImage}
                            alt={title}
                            className="h-full w-full object-cover transition-transform hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-400">
                            No Images
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-medium ${
                              academic.isPublished
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                          >
                            {academic.isPublished ? "Published" : "Draft"}
                          </span>
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="mb-2 text-lg font-bold text-gray-800 dark:text-white line-clamp-1">
                          {title || "Untitled"}
                        </h3>
                        <p className="mb-4 text-sm text-gray-500">
                          {academic.images.length} Photos
                        </p>

                        <div className="flex gap-2 border-t border-gray-100 pt-4 dark:border-gray-800/50">
                          <button
                            onClick={() => handleTogglePublish(academic)}
                            className={`flex-1 rounded-lg px-3 py-2 text-center text-sm font-medium transition-colors ${
                              academic.isPublished
                                ? "bg-orange-50 text-orange-600 hover:bg-orange-100 dark:bg-orange-900/10 dark:text-orange-400 dark:hover:bg-orange-900/20"
                                : "bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/10 dark:text-green-400 dark:hover:bg-green-900/20"
                            }`}
                          >
                            {academic.isPublished ? "Unpublish" : "Publish"}
                          </button>
                          <Link
                            to={`/academic/${academic.id}`}
                            className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(academic.id)}
                            className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 dark:bg-red-900/10 dark:text-red-400 dark:hover:bg-red-900/20"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Previous
                  </button>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcademicPage;
