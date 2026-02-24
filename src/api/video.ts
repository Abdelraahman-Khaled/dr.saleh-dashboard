import axiosInstance from "./axiosInstance";

// --- Types ---
export interface Video {
  id: string;
  titleEn: string;
  titleAr: string;
  videoUrl: string;
  coverImage: string;
  isPublished: boolean;
  imgAltTextAr: string | null;
  imgAltTextEn: string | null;
  createdAt: string;
}

// --- API Response Types ---
interface RawVideoResponse {
  id: number;
  title_ar: string;
  title_en: string;
  video_url: string;
  cover_image: string; // URL
  is_published: boolean;
  img_alt_text_ar: string | null;
  img_alt_text_en: string | null;
  created_at?: string; // Made optional as it wasn't in the snippet
}

// --- Mapper Logic ---
const mapRawToVideo = (raw: RawVideoResponse): Video => {
  if (!raw) {
    return {
      id: "",
      titleEn: "",
      titleAr: "",
      videoUrl: "",
      coverImage: "",
      isPublished: false,
      imgAltTextAr: null,
      imgAltTextEn: null,
      createdAt: new Date().toISOString(),
    };
  }
  return {
    id: raw.id?.toString() || "",
    titleEn: raw.title_en || "",
    titleAr: raw.title_ar || "",
    videoUrl: raw.video_url || "",
    coverImage: raw.cover_image || "",
    isPublished: raw.is_published || false,
    imgAltTextAr: raw.img_alt_text_ar || null,
    imgAltTextEn: raw.img_alt_text_en || null,
    createdAt: raw.created_at || new Date().toISOString(),
  };
};

// --- API Methods ---

export const getVideos = async (): Promise<Video[]> => {
  const response = await axiosInstance.get<RawVideoResponse[]>("/videos");
  return response.data.map(mapRawToVideo);
};

export const getVideoById = async (id: string): Promise<Video> => {
  const response = await axiosInstance.get<RawVideoResponse>(`/videos/${id}`);
  return mapRawToVideo(response.data);
};

export const createVideo = async (data: {
  titleEn: string;
  titleAr: string;
  videoUrl: string;
  isPublished: boolean;
  coverImageFile?: File;
}): Promise<Video> => {
  const formData = new FormData();

  formData.append("video[title_en]", data.titleEn);
  formData.append("video[title_ar]", data.titleAr);
  formData.append("video[video_url]", data.videoUrl);
  formData.append("video[is_published]", data.isPublished ? "1" : "0");

  if (data.coverImageFile) {
    formData.append("video[cover_image]", data.coverImageFile);
  }

  const response = await axiosInstance.post<RawVideoResponse>(
    "/videos",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return mapRawToVideo(response.data);
};

export const updateVideo = async (
  id: string,
  data: {
    titleEn: string;
    titleAr: string;
    videoUrl: string;
    isPublished: boolean;
    coverImageFile?: File;
  },
): Promise<Video> => {
  const formData = new FormData();

  formData.append("video[title_en]", data.titleEn);
  formData.append("video[title_ar]", data.titleAr);
  formData.append("video[video_url]", data.videoUrl);
  formData.append("video[is_published]", data.isPublished ? "1" : "0");

  if (data.coverImageFile) {
    formData.append("video[cover_image]", data.coverImageFile);
  }

  const response = await axiosInstance.put<RawVideoResponse>(
    `/videos/${id}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return mapRawToVideo(response.data);
};

export const deleteVideo = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/videos/${id}`);
};
