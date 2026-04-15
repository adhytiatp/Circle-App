import api from "../../api/axiosClient";

type UpdateProfileInput = {
  full_name: string;
  username: string;
  bio: string;
  photo_profile_file?: File | null;
  background_photo_file?: File | null;
};

type UpdateProfileResponse = {
  message: string;
  data: {
    id: number;
    username: string;
    full_name: string | null;
    email: string;
    bio: string | null;
    photo_profile: string | null;
    background_photo: string | null;
    created_at: string;
  };
};

type GetProfileByUsernameResponse = {
  data: {
    id: number;
    username: string;
    full_name: string | null;
    email: string;
    bio: string | null;
    photo_profile: string | null;
    background_photo: string | null;
    created_at: string;
    followers: number;
    following: number;
  };
};

export const profileRepository = {
  async getProfileByUsername(username: string) {
    const response = await api.get<GetProfileByUsernameResponse>(
      `/users/by-username/${encodeURIComponent(username)}`,
    );
    return response.data;
  },

  async updateMyProfile(payload: UpdateProfileInput) {
    const formData = new FormData();
    formData.append("full_name", payload.full_name);
    formData.append("username", payload.username);
    formData.append("bio", payload.bio);

    if (payload.photo_profile_file) {
      formData.append("photo_profile", payload.photo_profile_file);
    }

    if (payload.background_photo_file) {
      formData.append("background_photo", payload.background_photo_file);
    }

    const response = await api.patch<UpdateProfileResponse>("/users/me/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  },
};
