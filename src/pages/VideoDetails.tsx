import React, { useEffect, useState } from "react";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import PageMeta from "../components/common/PageMeta";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import { createVideo, getVideoById, updateVideo } from "../api/video";

const VideoDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id && id !== "new";

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [isPublished, setIsPublished] = useState(false);

  // Image handling
  const [coverImagePreview, setCoverImagePreview] = useState("");
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (isEditing && id) {
      loadVideo(id);
    }
  }, [id, isEditing]);

  const loadVideo = async (videoId: string) => {
    try {
      const data = await getVideoById(videoId);
      setTitleEn(data.titleEn);
      setTitleAr(data.titleAr);
      setVideoUrl(data.videoUrl);
      setIsPublished(data.isPublished);
      setCoverImagePreview(data.coverImage);
    } catch (error) {
      console.error("Error loading video:", error);
      toast.error("Failed to load video details");
      navigate("/videos");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setCoverImageFile(file);

      const reader = new FileReader();
      reader.onload = (event) => {
        setCoverImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const data = {
        titleEn,
        titleAr,
        videoUrl,
        isPublished,
        coverImageFile: coverImageFile || undefined,
      };

      if (isEditing && id) {
        await updateVideo(id, data);
        toast.success("Video updated successfully");
      } else {
        await createVideo(data);
        toast.success("Video created successfully");
        navigate("/videos");
      }

      if (isEditing && id) {
        loadVideo(id);
      }
    } catch (error) {
      console.error("Error saving video:", error);
      toast.error("Failed to save video");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  return (
    <div>
      <PageMeta
        title={`${isEditing ? "Edit" : "New"} Video | Dr. Saleh`}
        description="Video details"
      />
      <PageBreadcrumb pageTitle={isEditing ? "Edit Video" : "New Video"} />

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-default dark:border-gray-800 dark:bg-gray-900">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header with Buttons */}
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              {isEditing ? "Edit Video" : "Create New Video"}
            </h2>
            <div className="flex gap-3">
              <Link
                to="/videos"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save Video"}
              </button>
            </div>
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
                placeholder="Video Title"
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
                placeholder="عنوان الفيديو"
              />
            </div>
          </div>

          {/* Video URL */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Video URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              placeholder="https://youtube.com/..."
            />
          </div>

          {/* Cover Image */}
          <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 dark:border-gray-800 dark:bg-gray-800/10">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Cover Image
            </label>
            <div className="flex flex-col gap-4">
              {coverImagePreview && (
                <img
                  src={coverImagePreview}
                  alt="Cover Preview"
                  className="h-48 w-full max-w-sm rounded-lg object-cover"
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-400"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Status
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPublished(!isPublished)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  isPublished
                    ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100 focus:ring-green-500 dark:border-green-900/30 dark:bg-green-900/10 dark:text-green-400"
                    : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 focus:ring-gray-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-gray-400"
                }`}
              >
                <div
                  className={`h-4 w-4 rounded-full border-2 ${isPublished ? "bg-green-500 border-green-600" : "bg-gray-300 border-gray-400"}`}
                />
                {isPublished ? "Published" : "Draft"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VideoDetailsPage;
