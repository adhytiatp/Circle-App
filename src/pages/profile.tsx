import { type ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { RootState } from "../store";
import { logout } from "../store/authSlice";
import {
  clearProfile,
  type Profile as UserProfileState,
  updateProfile,
} from "../store/profileSlice";
import { LeftSidebar, RightSidebar } from "../components/home";
import {
  EditProfileModal,
  ProfileHeaderBar,
  ProfileOverviewSection,
} from "../components/profile";
import { ThreadDetailPopup, ThreadList } from "../components/thread";
import { useHomeThreads } from "../presentation/home/useHomeThreads";
import { useSuggestedUsers } from "../presentation/home/useSuggestedUsers";
import { followRepository, type FollowType } from "../data/profile/followRepository";
import { profileRepository } from "../data/profile/profileRepository";
import { threadRepository } from "../data/thread/threadRepository";
import type { ThreadDetail as ThreadDetailEntity } from "../domain/thread/entities";

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });

const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { username: usernameParam } = useParams();
  const [searchParams] = useSearchParams();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const profile = useSelector((state: RootState) => state.profile.data);
  const [viewedProfile, setViewedProfile] = useState<UserProfileState | null>(null);
  const [profileFetchError, setProfileFetchError] = useState("");
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [fullNameInput, setFullNameInput] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [bioInput, setBioInput] = useState("");
  const [photoProfileInput, setPhotoProfileInput] = useState<string | null>(null);
  const [backgroundPhotoInput, setBackgroundPhotoInput] = useState<string | null>(
    null,
  );
  const [photoProfileFile, setPhotoProfileFile] = useState<File | null>(null);
  const [backgroundPhotoFile, setBackgroundPhotoFile] = useState<File | null>(null);
  const profilePhotoInputRef = useRef<HTMLInputElement | null>(null);
  const backgroundPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const detailReplyImageInputRef = useRef<HTMLInputElement | null>(null);
  const [followFetchError, setFollowFetchError] = useState("");
  const [saveProfileError, setSaveProfileError] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isFollowingViewedUser, setIsFollowingViewedUser] = useState(false);
  const [isUpdatingFollowStatus, setIsUpdatingFollowStatus] = useState(false);
  const [openedThreadId, setOpenedThreadId] = useState<number | null>(null);
  const [openedThreadDetail, setOpenedThreadDetail] =
    useState<ThreadDetailEntity | null>(null);
  const [isLoadingThreadDetail, setIsLoadingThreadDetail] = useState(false);
  const [threadDetailError, setThreadDetailError] = useState("");
  const [detailReplyContent, setDetailReplyContent] = useState("");
  const [detailReplyImageFile, setDetailReplyImageFile] = useState<File | null>(
    null,
  );
  const [isSubmittingDetailReply, setIsSubmittingDetailReply] = useState(false);

  const selectedFollowType: FollowType =
    searchParams.get("type") === "following" ? "following" : "followers";
  const normalizedUsernameParam = (usernameParam ?? "").toLowerCase().trim();
  const isOwnProfile =
    !usernameParam ||
    normalizedUsernameParam === (authUser?.username ?? "").toLowerCase().trim() ||
    normalizedUsernameParam === (profile?.username ?? "").toLowerCase().trim();

  const {
    threads,
    likeStateByThreadId,
    isLoading,
    loadThreads,
    toggleThreadLike,
    deleteThread,
  } = useHomeThreads();
  const {
    suggestedUsers,
    isLoadingSuggestedUsers,
    suggestedUsersError,
    updatingSuggestedUserId,
    toggleFollowSuggestedUser,
  } = useSuggestedUsers();

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  useEffect(() => {
    if (isOwnProfile) {
      setViewedProfile(profile);
      setProfileFetchError("");
      return;
    }

    if (!usernameParam) {
      setViewedProfile(null);
      return;
    }

    let isCancelled = false;
    const loadTargetProfile = async () => {
      try {
        setProfileFetchError("");
        const result = await profileRepository.getProfileByUsername(usernameParam);
        if (isCancelled) return;
        setViewedProfile({
          id: result.data.id,
          username: result.data.username,
          email: result.data.email,
          full_name: result.data.full_name,
          bio: result.data.bio,
          photo_profile: result.data.photo_profile,
          background_photo: result.data.background_photo,
          joined_at: result.data.created_at,
          followers: result.data.followers,
          following: result.data.following,
        });
      } catch {
        if (!isCancelled) {
          setProfileFetchError("Profile user tidak ditemukan.");
          setViewedProfile(null);
        }
      }
    };

    void loadTargetProfile();
    return () => {
      isCancelled = true;
    };
  }, [isOwnProfile, profile, usernameParam]);

  const activeProfile = isOwnProfile ? profile : viewedProfile;

  const displayName = useMemo(() => {
    if (!activeProfile) return "Guest";
    return activeProfile.full_name || activeProfile.username;
  }, [activeProfile]);

  const profileHandle = useMemo(() => {
    if (!activeProfile) return "@guest";
    return `@${activeProfile.username}`;
  }, [activeProfile]);

  const profileBio = activeProfile?.bio ?? "picked over by the worms, and weird fishes";
  const profilePhoto = activeProfile?.photo_profile ?? null;
  const backgroundPhoto = activeProfile?.background_photo ?? null;
  const followingCount = activeProfile?.following ?? 0;
  const followersCount = activeProfile?.followers ?? 0;
  const joinedAtFromAuth =
    authUser?.created_at ??
    ((authUser as { createdAt?: string | null } | null)?.createdAt ?? null);

  useEffect(() => {
    if (!isOwnProfile || !profile || profile.joined_at || !joinedAtFromAuth) {
      return;
    }

    dispatch(updateProfile({ joined_at: joinedAtFromAuth }));
  }, [dispatch, isOwnProfile, joinedAtFromAuth, profile]);

  useEffect(() => {
    if (!activeProfile?.id) {
      return;
    }

    let isCancelled = false;
    const loadFollowStats = async () => {
      try {
        setFollowFetchError("");
        const response = await followRepository.getUserFollows(
          activeProfile.id,
          selectedFollowType,
        );

        if (isCancelled) {
          return;
        }

        if (isOwnProfile) {
          dispatch(
            updateProfile({
              followers: response.meta.followers,
              following: response.meta.following,
            }),
          );
        } else {
          setViewedProfile((prev) =>
            prev
              ? {
                  ...prev,
                  followers: response.meta.followers,
                  following: response.meta.following,
                }
              : prev,
          );
        }
      } catch {
        if (!isCancelled) {
          setFollowFetchError("Gagal memuat data followers/following.");
        }
      }
    };

    void loadFollowStats();

    return () => {
      isCancelled = true;
    };
  }, [activeProfile?.id, dispatch, isOwnProfile, selectedFollowType]);

  useEffect(() => {
    if (isOwnProfile || !authUser?.id || !activeProfile?.id) {
      setIsFollowingViewedUser(false);
      return;
    }

    let isCancelled = false;
    const loadFollowingStatus = async () => {
      try {
        const result = await followRepository.getUserFollows(authUser.id, "following");
        if (isCancelled) return;
        setIsFollowingViewedUser(
          result.data.some((user) => user.id === activeProfile.id),
        );
      } catch {
        if (!isCancelled) {
          setIsFollowingViewedUser(false);
        }
      }
    };

    void loadFollowingStatus();
    return () => {
      isCancelled = true;
    };
  }, [activeProfile?.id, authUser?.id, isOwnProfile]);

  const joinedLabel = useMemo(() => {
    const joinedAt = activeProfile?.joined_at ?? joinedAtFromAuth ?? null;
    if (!joinedAt) {
      return `Joined ${new Date().getFullYear()}`;
    }

    const date = new Date(joinedAt);
    if (Number.isNaN(date.getTime())) {
      return `Joined ${new Date().getFullYear()}`;
    }

    return `Joined ${date.getFullYear()}`;
  }, [activeProfile?.joined_at, joinedAtFromAuth]);

  const detailReplyImagePreviewUrl = useMemo(() => {
    if (!detailReplyImageFile) {
      return null;
    }

    return URL.createObjectURL(detailReplyImageFile);
  }, [detailReplyImageFile]);

  useEffect(() => {
    if (!detailReplyImagePreviewUrl?.startsWith("blob:")) {
      return;
    }

    return () => {
      URL.revokeObjectURL(detailReplyImagePreviewUrl);
    };
  }, [detailReplyImagePreviewUrl]);

  const profileThreads = useMemo(() => {
    if (!activeProfile) {
      return [];
    }

    return threads.filter((thread) => thread.created_by === activeProfile.id);
  }, [activeProfile, threads]);

  const loadThreadDetailPopup = async (threadId: number) => {
    try {
      setIsLoadingThreadDetail(true);
      setThreadDetailError("");
      const detail = await threadRepository.getDetail(threadId);
      setOpenedThreadDetail(detail);
    } catch {
      setThreadDetailError("Gagal memuat detail thread.");
    } finally {
      setIsLoadingThreadDetail(false);
    }
  };

  const handleOpenThreadDetailPopup = (threadId: number) => {
    setOpenedThreadId(threadId);
    setDetailReplyContent("");
    setDetailReplyImageFile(null);
    if (detailReplyImageInputRef.current) {
      detailReplyImageInputRef.current.value = "";
    }
    void loadThreadDetailPopup(threadId);
  };

  const handleCloseThreadDetailPopup = () => {
    setOpenedThreadId(null);
    setOpenedThreadDetail(null);
    setThreadDetailError("");
    setDetailReplyContent("");
    setDetailReplyImageFile(null);
    if (detailReplyImageInputRef.current) {
      detailReplyImageInputRef.current.value = "";
    }
  };

  const handleSubmitDetailReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!openedThreadId) {
      return;
    }

    const trimmedContent = detailReplyContent.trim();
    if (!trimmedContent && !detailReplyImageFile) {
      setThreadDetailError("Reply tidak boleh kosong.");
      return;
    }

    try {
      setIsSubmittingDetailReply(true);
      setThreadDetailError("");
      await threadRepository.createComment(openedThreadId, {
        content: trimmedContent || null,
        image: null,
        imageFile: detailReplyImageFile,
      });
      setDetailReplyContent("");
      setDetailReplyImageFile(null);
      if (detailReplyImageInputRef.current) {
        detailReplyImageInputRef.current.value = "";
      }
      await Promise.all([loadThreadDetailPopup(openedThreadId), loadThreads()]);
    } catch {
      setThreadDetailError("Gagal mengirim reply.");
    } finally {
      setIsSubmittingDetailReply(false);
    }
  };

  const handleUpdateDetailReply = async (
    threadId: number,
    replyId: number,
    content: string,
  ) => {
    try {
      setThreadDetailError("");
      await threadRepository.updateComment(threadId, replyId, {
        content: content.trim() || null,
      });
      await Promise.all([loadThreadDetailPopup(threadId), loadThreads()]);
    } catch {
      setThreadDetailError("Gagal mengubah reply.");
      throw new Error("Failed to update reply");
    }
  };

  const handleDeleteDetailReply = async (threadId: number, replyId: number) => {
    try {
      setThreadDetailError("");
      await threadRepository.deleteComment(threadId, replyId);
      await Promise.all([loadThreadDetailPopup(threadId), loadThreads()]);
    } catch {
      setThreadDetailError("Gagal menghapus reply.");
      throw new Error("Failed to delete reply");
    }
  };

  const handleOpenEditProfile = () => {
    setFullNameInput(activeProfile?.full_name ?? "");
    setUsernameInput(activeProfile?.username ?? "");
    setBioInput(activeProfile?.bio ?? "");
    setPhotoProfileInput(activeProfile?.photo_profile ?? null);
    setBackgroundPhotoInput(activeProfile?.background_photo ?? null);
    setPhotoProfileFile(null);
    setBackgroundPhotoFile(null);
    setSaveProfileError("");
    setIsEditProfileOpen(true);
  };

  const handleChangeProfilePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const dataUrl = await readFileAsDataUrl(file);
    setPhotoProfileInput(dataUrl);
    setPhotoProfileFile(file);
  };

  const handleChangeBackgroundPhoto = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const dataUrl = await readFileAsDataUrl(file);
    setBackgroundPhotoInput(dataUrl);
    setBackgroundPhotoFile(file);
  };

  const handleSaveProfile = async () => {
    const normalizedUsername = usernameInput.trim().replace(/^@+/, "");
    if (!normalizedUsername) {
      return;
    }

    try {
      setIsSavingProfile(true);
      setSaveProfileError("");
      const result = await profileRepository.updateMyProfile({
        full_name: fullNameInput.trim(),
        username: normalizedUsername,
        bio: bioInput.trim(),
        photo_profile_file: photoProfileFile,
        background_photo_file: backgroundPhotoFile,
      });

      const nextProfilePatch = {
        full_name: result.data.full_name,
        username: result.data.username,
        bio: result.data.bio,
        photo_profile: result.data.photo_profile,
        background_photo: result.data.background_photo,
        joined_at: result.data.created_at,
      };

      dispatch(updateProfile(nextProfilePatch));
      setViewedProfile((prev) =>
        prev
          ? {
              ...prev,
              ...nextProfilePatch,
            }
          : prev,
      );

      setIsEditProfileOpen(false);
    } catch {
      setSaveProfileError("Gagal menyimpan profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleToggleFollowUser = async () => {
    if (isOwnProfile || !activeProfile?.id) {
      return;
    }

    try {
      setIsUpdatingFollowStatus(true);
      if (isFollowingViewedUser) {
        await followRepository.unfollowUser(activeProfile.id);
      } else {
        await followRepository.followUser(activeProfile.id);
      }

      const refresh = await followRepository.getUserFollows(
        activeProfile.id,
        "followers",
      );

      setIsFollowingViewedUser(!isFollowingViewedUser);
      if (isOwnProfile) {
        dispatch(
          updateProfile({
            followers: refresh.meta.followers,
            following: refresh.meta.following,
          }),
        );
      } else {
        setViewedProfile((prev) =>
          prev
            ? {
                ...prev,
                followers: refresh.meta.followers,
                following: refresh.meta.following,
              }
            : prev,
        );
      }
    } finally {
      setIsUpdatingFollowStatus(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1014] text-[#f5f5f5]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
        <LeftSidebar
          onLogout={() => {
            dispatch(logout());
            dispatch(clearProfile());
          }}
        />

        <main className="min-w-0 flex-1 border-x border-zinc-800 bg-[#0f1014] text-[#f5f5f5]">
          <ProfileHeaderBar
            displayName={displayName}
            postCount={profileThreads.length}
            onBack={() => navigate("/")}
          />

          <ProfileOverviewSection
            displayName={displayName}
            profileHandle={profileHandle}
            profileBio={profileBio}
            profilePhoto={profilePhoto}
            backgroundPhoto={backgroundPhoto}
            joinedLabel={joinedLabel}
            followingCount={followingCount}
            followersCount={followersCount}
            isOwnProfile={isOwnProfile}
            isFollowingViewedUser={isFollowingViewedUser}
            isUpdatingFollowStatus={isUpdatingFollowStatus}
            followFetchError={followFetchError}
            profileFetchError={profileFetchError}
            onEditProfile={handleOpenEditProfile}
            onToggleFollow={() => {
              void handleToggleFollowUser();
            }}
            onOpenFollowing={() =>
              navigate(
                `/follows/${activeProfile?.username ?? authUser?.username ?? ""}?type=following`,
              )
            }
            onOpenFollowers={() =>
              navigate(
                `/follows/${activeProfile?.username ?? authUser?.username ?? ""}?type=followers`,
              )
            }
          />

          <section className="mt-2 border-t border-zinc-800">
            <div className="grid grid-cols-4 border-b border-zinc-800 text-base font-semibold">
              <button
                type="button"
                className="relative px-2 py-4 text-center text-zinc-100">
                Posts
                <span className="absolute bottom-0 left-1/2 h-1 w-12 -translate-x-1/2 rounded-full bg-[#00b733]" />
              </button>
              <button type="button" className="px-2 py-4 text-center text-zinc-500">
                Replies
              </button>
              <button type="button" className="px-2 py-4 text-center text-zinc-500">
                Media
              </button>
              <button type="button" className="px-2 py-4 text-center text-zinc-500">
                Likes
              </button>
            </div>

            <div className="bg-[#0f1014]">
              <ThreadList
                threads={profileThreads}
                likeStateByThreadId={likeStateByThreadId}
                isLoading={isLoading}
                currentUserId={authUser?.id}
                currentUserPhotoProfile={
                  profile?.photo_profile ?? authUser?.photo_profile ?? null
                }
                onToggleLike={toggleThreadLike}
                onOpenThread={handleOpenThreadDetailPopup}
                onEditThread={() => undefined}
                onDeleteThread={(threadId) => {
                  void deleteThread(threadId);
                }}
              />
            </div>
          </section>
        </main>

        <RightSidebar
          users={suggestedUsers}
          isLoading={isLoadingSuggestedUsers}
          error={suggestedUsersError}
          updatingUserId={updatingSuggestedUserId}
          onToggleFollow={toggleFollowSuggestedUser}
        />
      </div>

      <ThreadDetailPopup
        isOpen={Boolean(openedThreadId)}
        isLoading={isLoadingThreadDetail}
        error={threadDetailError}
        threadDetail={openedThreadDetail}
        onClose={handleCloseThreadDetailPopup}
        onToggleLike={async (threadId) => {
          await toggleThreadLike(threadId);
          await Promise.all([loadThreadDetailPopup(threadId), loadThreads()]);
        }}
        likeStateByThreadId={likeStateByThreadId}
        authUserId={authUser?.id}
        profilePhoto={profilePhoto}
        displayName={displayName}
        replyContent={detailReplyContent}
        onReplyContentChange={setDetailReplyContent}
        replyImagePreviewUrl={detailReplyImagePreviewUrl}
        onReplyImageFileChange={setDetailReplyImageFile}
        replyImageInputRef={detailReplyImageInputRef}
        onOpenReplyImagePicker={() => detailReplyImageInputRef.current?.click()}
        onClearReplyImage={() => {
          setDetailReplyImageFile(null);
          if (detailReplyImageInputRef.current) {
            detailReplyImageInputRef.current.value = "";
          }
        }}
        onSubmitReply={handleSubmitDetailReply}
        isSubmittingReply={isSubmittingDetailReply}
        onUpdateReply={handleUpdateDetailReply}
        onDeleteReply={handleDeleteDetailReply}
      />

      <EditProfileModal
        isOpen={isOwnProfile && isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        fullNameInput={fullNameInput}
        usernameInput={usernameInput}
        bioInput={bioInput}
        photoProfileInput={photoProfileInput}
        backgroundPhotoInput={backgroundPhotoInput}
        displayName={displayName}
        profilePhotoInputRef={profilePhotoInputRef}
        backgroundPhotoInputRef={backgroundPhotoInputRef}
        onChangeFullName={setFullNameInput}
        onChangeUsername={setUsernameInput}
        onChangeBio={setBioInput}
        onChangeProfilePhoto={(event) => {
          void handleChangeProfilePhoto(event);
        }}
        onChangeBackgroundPhoto={(event) => {
          void handleChangeBackgroundPhoto(event);
        }}
        onSave={() => {
          void handleSaveProfile();
        }}
        isSaving={isSavingProfile}
        saveError={saveProfileError}
      />
    </div>
  );
};

export default Profile;
