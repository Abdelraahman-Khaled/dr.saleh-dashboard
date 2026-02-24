import { useEffect, useState } from "react";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import PageMeta from "../components/common/PageMeta";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { Video, deleteVideo, getVideos } from "../api/video";

const VideosPage = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewLanguage, setViewLanguage] = useState<"en" | "ar">("en");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = videos.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(videos.length / itemsPerPage);

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    try {
      const data = await getVideos();
      setVideos(data.reverse());
    } catch (error) {
      console.error("Error loading videos:", error);
      toast.error("Failed to load videos");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this video?")) {
      try {
        await deleteVideo(id);
        toast.success("Video deleted successfully");
        loadVideos();
      } catch (error) {
        console.error("Error deleting video:", error);
        toast.error("Failed to delete video");
      }
    }
  };

  return (
    <div>
      <PageMeta
        title="Video Management | Dr. Saleh"
        description="Manage your videos"
      />
      <PageBreadcrumb pageTitle="Video Management" />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
              Videos
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage your videos library
            </p>
          </div>
          <Link
            to="/videos/new"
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
            Add New Video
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
          ) : videos.length === 0 ? (
            <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-gray-300 text-gray-500 dark:border-gray-700">
              No videos found. Click "Add New Video" to create one.
            </div>
          ) : (
            <div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {currentItems.map((video) => {
                  const isRtl = viewLanguage === "ar";
                  const title = isRtl ? video.titleAr : video.titleEn;

                  return (
                    <div
                      key={video.id}
                      className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]"
                      dir={isRtl ? "rtl" : "ltr"}
                    >
                      <div className="absolute top-3 right-3 z-10">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            video.isPublished
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                          }`}
                        >
                          {video.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>
                      <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                        {video.coverImage ? (
                          <img
                            src={video.coverImage}
                            alt={title}
                            className="h-full w-full object-cover transition-transform hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-400">
                            No Cover Image
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="mb-2 text-lg font-bold text-gray-800 dark:text-white line-clamp-1">
                          {title || "Untitled"}
                        </h3>
                        <a
                          href={video.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mb-4 block text-sm text-blue-500 hover:underline line-clamp-1"
                        >
                          {video.videoUrl}
                        </a>

                        <div className="flex gap-2 border-t border-gray-100 pt-4 dark:border-gray-800/50">
                          <Link
                            to={`/videos/${video.id}`}
                            className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(video.id)}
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

export default VideosPage;
