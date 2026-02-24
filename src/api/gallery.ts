import axiosInstance from "./axiosInstance";

// --- Types ---
export interface GalleryImage {
  id: string;
  url: string;
  altEn: string;
  altAr: string;
  file?: File;
}

export interface Gallery {
  id: string;
  titleEn: string;
  titleAr: string;
  images: GalleryImage[];
  isPublished: boolean;
  createdAt: string;
}

// --- API Response Types ---
interface RawGalleryPhoto {
  id: number;
  url: string;
  alt_ar: string;
  alt_en: string;
}

interface RawGalleryResponse {
  id: number;
  title_ar: string;
  title_en: string;
  is_published: boolean;
  created_at: string;
  gallery_photos: RawGalleryPhoto[];
  category?: string;
}

// --- Mapper Logic ---
const mapRawToGallery = (raw: RawGalleryResponse): Gallery => {
  if (!raw) {
    console.error("Received raw gallery response is null or undefined");
    return {
      id: "",
      titleEn: "",
      titleAr: "",
      images: [],
      isPublished: true, // Default to true if missing, or false? Let's say false to be safe, or true if typical.
      createdAt: new Date().toISOString(),
    };
  }
  return {
    id: raw.id?.toString() || "",
    titleEn: raw.title_en || "",
    titleAr: raw.title_ar || "",
    images: (raw.gallery_photos || []).map((photo) => ({
      id: photo.id?.toString() || "",
      url: photo.url,
      altEn: photo.alt_en || "",
      altAr: photo.alt_ar || "",
    })),
    isPublished: raw.is_published,
    createdAt: raw.created_at || new Date().toISOString(),
  };
};

// --- API Methods ---

export const getGalleries = async (): Promise<Gallery[]> => {
  const response = await axiosInstance.get<RawGalleryResponse[]>("/galleries");
  return response.data
    .filter((item) => item.category !== "academic")
    .map(mapRawToGallery);
};

export const getGalleryById = async (id: string): Promise<Gallery> => {
  const response = await axiosInstance.get<RawGalleryResponse>(
    `/galleries/${id}`,
  );
  return mapRawToGallery(response.data);
};

export const createGallery = async (data: {
  titleEn: string;
  titleAr: string;
  isPublished: boolean;
  images: { file: File; altEn: string; altAr: string }[];
}): Promise<Gallery> => {
  const formData = new FormData();

  formData.append("gallery[title_en]", data.titleEn);
  formData.append("gallery[title_ar]", data.titleAr);
  formData.append("gallery[is_published]", data.isPublished.toString());

  data.images.forEach((img, index) => {
    formData.append(
      `gallery[gallery_photo_attributes][${index}][photo]`,
      img.file,
    );
    formData.append(
      `gallery[gallery_photo_attributes][${index}][alt_en]`,
      img.altEn,
    );
    formData.append(
      `gallery[gallery_photo_attributes][${index}][alt_ar]`,
      img.altAr,
    );
  });

  const response = await axiosInstance.post<RawGalleryResponse>(
    "/galleries",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return mapRawToGallery(response.data);
};

export const updateGallery = async (
  id: string,
  data: {
    titleEn: string;
    titleAr: string;
    isPublished?: boolean;
    images: {
      id?: string;
      file?: File;
      altEn: string;
      altAr: string;
      _destroy?: boolean;
    }[];
  },
): Promise<Gallery> => {
  const formData = new FormData();

  formData.append("gallery[title_en]", data.titleEn);
  formData.append("gallery[title_ar]", data.titleAr);

  if (data.isPublished !== undefined) {
    formData.append("gallery[is_published]", data.isPublished.toString());
  }

  data.images.forEach((img, index) => {
    if (img.id) {
      formData.append(
        `gallery[gallery_photo_attributes][${index}][id]`,
        img.id,
      );
    }
    if (img.file) {
      formData.append(
        `gallery[gallery_photo_attributes][${index}][photo]`,
        img.file,
      );
    }
    if (img._destroy) {
      formData.append(
        `gallery[gallery_photo_attributes][${index}][_destroy]`,
        "1",
      );
    } else {
      formData.append(
        `gallery[gallery_photo_attributes][${index}][alt_en]`,
        img.altEn,
      );
      formData.append(
        `gallery[gallery_photo_attributes][${index}][alt_ar]`,
        img.altAr,
      );
    }
  });

  const response = await axiosInstance.put<RawGalleryResponse>(
    `/galleries/${id}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return mapRawToGallery(response.data);
};

export const deleteGallery = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/galleries/${id}`);
};
