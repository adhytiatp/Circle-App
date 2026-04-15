type CreateUserInput = {
  username: string;
  full_name: string;
  email: string;
  password: string;
};

type AuthUser = {
  id: number;
  username: string;
  full_name: string | null;
  email: string;
  password: string;
  created_at: Date;
  photo_profile: string | null;
  background_photo?: string | null;
  bio: string | null;
};

export interface AuthRepository {
  findByEmail(email: string): Promise<AuthUser | null>;
  findByEmailOrUsername(value: string): Promise<AuthUser | null>;
  createUser(data: CreateUserInput): Promise<AuthUser>;
  updatePasswordById(userId: number, hashedPassword: string): Promise<void>;
}
