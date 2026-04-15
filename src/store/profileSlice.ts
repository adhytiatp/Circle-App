import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type PersistedUser = {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  created_at?: string;
  photo_profile?: string | null;
  background_photo?: string | null;
  bio?: string | null;
};

export type Profile = {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  bio: string | null;
  following: number;
  followers: number;
  joined_at: string | null;
  photo_profile: string | null;
  background_photo: string | null;
};

type ProfileState = {
  data: Profile | null;
};

const toProfileFromUser = (user: PersistedUser): Profile => ({
  id: user.id,
  username: user.username,
  email: user.email,
  full_name: user.full_name,
  bio: user.bio ?? null,
  following: 0,
  followers: 0,
  joined_at: user.created_at ?? null,
  photo_profile: user.photo_profile ?? null,
  background_photo: user.background_photo ?? null,
});

const savedProfile = localStorage.getItem("profile");
const savedUser = localStorage.getItem("user");

let initialProfile: Profile | null = null;

if (savedProfile) {
  try {
    initialProfile = JSON.parse(savedProfile) as Profile;
  } catch {
    initialProfile = null;
  }
} else if (savedUser) {
  try {
    initialProfile = toProfileFromUser(JSON.parse(savedUser) as PersistedUser);
  } catch {
    initialProfile = null;
  }
}

const initialState: ProfileState = {
  data: initialProfile,
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setProfile: (state, action: PayloadAction<Profile>) => {
      state.data = action.payload;
      localStorage.setItem("profile", JSON.stringify(action.payload));
    },
    updateProfile: (state, action: PayloadAction<Partial<Profile>>) => {
      if (!state.data) {
        return;
      }

      state.data = {
        ...state.data,
        ...action.payload,
      };
      localStorage.setItem("profile", JSON.stringify(state.data));
    },
    clearProfile: (state) => {
      state.data = null;
      localStorage.removeItem("profile");
    },
  },
});

export const { setProfile, updateProfile, clearProfile } = profileSlice.actions;
export default profileSlice.reducer;
