import axiosInstance from "./axiosInstance";

// --- Types ---
export interface AcademicImage {
  id: string;
  url: string;
  altEn: string;
  altAr: string;
  file?: File;
}

export interface Academic {
  id: string;
  titleEn: string;
  titleAr: string;
  images: AcademicImage[];
  isPublished: boolean;
  createdAt: string;
}

// --- API Response Types ---
interface RawAcademicPhoto {
  id: number;
  url: string;
  alt_ar: string;
  alt_en: string;
}

interface RawAcademicResponse {
  id: number;
  title_ar: string;
  title_en: string;
  is_published: boolean;
  created_at: string;
  gallery_photos: RawAcademicPhoto[];
  category?: string;
}

// --- Mapper Logic ---
const mapRawToAcademic = (raw: RawAcademicResponse): Academic => {
  if (!raw) {
    console.error(
      "Received raw academic gallery response is null or undefined",
    );
    return {
      id: "",
      titleEn: "",
      titleAr: "",
      images: [],
      isPublished: true,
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

export const getAcademics = async (): Promise<Academic[]> => {
  const response = await axiosInstance.get<RawAcademicResponse[]>("/galleries");
  return response.data
    .filter((item) => item.category === "academic")
    .map(mapRawToAcademic);
};

export const getAcademicById = async (id: string): Promise<Academic> => {
  const response = await axiosInstance.get<RawAcademicResponse>(
    `/galleries/${id}`,
  );
  return mapRawToAcademic(response.data);
};

export const createAcademic = async (data: {
  titleEn: string;
  titleAr: string;
  isPublished: boolean;
  images: { file: File; altEn: string; altAr: string }[];
}): Promise<Academic> => {
  const formData = new FormData();

  formData.append("gallery[title_en]", data.titleEn);
  formData.append("gallery[title_ar]", data.titleAr);
  formData.append("gallery[is_published]", data.isPublished.toString());
  formData.append("gallery[category]", "academic");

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

  const response = await axiosInstance.post<RawAcademicResponse>(
    "/galleries",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return mapRawToAcademic(response.data);
};

export const updateAcademic = async (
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
): Promise<Academic> => {
  const formData = new FormData();

  formData.append("gallery[title_en]", data.titleEn);
  formData.append("gallery[title_ar]", data.titleAr);
  formData.append("gallery[category]", "academic");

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

  const response = await axiosInstance.put<RawAcademicResponse>(
    `/galleries/${id}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return mapRawToAcademic(response.data);
};

export const deleteAcademic = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/galleries/${id}`);
};
