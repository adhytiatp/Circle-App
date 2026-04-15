import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError";
import { env } from "../../config/env";
import type { AuthRepository } from "../../domain/repositories/AuthRepository";

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: { full_name?: string; email?: string; password?: string }) {
    const { full_name, email, password } = input;

    if (!full_name || !email || !password) {
      throw new AppError("full_name, email, dan password wajib diisi", 400);
    }

    const existingUser = await this.authRepository.findByEmail(email);
    if (existingUser) {
      throw new AppError("Email sudah terdaftar", 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const username = `${email.split("@")[0]}${Math.floor(Math.random() * 1000)}`;

    const newUser = await this.authRepository.createUser({
      full_name,
      email,
      username,
      password: hashedPassword,
    });

    return {
      message: "User berhasil didaftarkan",
      user: newUser,
    };
  }

  async login(input: { email?: string; password?: string }) {
    const { email, password } = input;

    if (!email || !password) {
      throw new AppError("Email/Username dan password wajib diisi", 400);
    }

    const user = await this.authRepository.findByEmailOrUsername(email);

    if (!user) {
      throw new AppError("Email/Username atau password salah", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("Email/Username atau password salah", 401);
    }

    const token = jwt.sign({ id: user.id, email: user.email }, env.JWT_SECRET, {
      expiresIn: "1d",
    });

    return {
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        created_at: user.created_at,
        photo_profile: user.photo_profile,
        background_photo: user.background_photo,
        bio: user.bio,
      },
    };
  }

  async forgotPassword(input: { email?: string }) {
    const { email } = input;

    if (!email) {
      throw new AppError("Email wajib diisi", 400);
    }

    const user = await this.authRepository.findByEmail(email);
    if (!user) {
      throw new AppError("Email tidak ditemukan", 404);
    }

    const resetToken = jwt.sign({ id: user.id, email: user.email }, env.JWT_SECRET, {
      expiresIn: "15m",
    });

    return {
      message: "Instruksi reset password berhasil dibuat",
      resetToken,
    };
  }

  async resetPassword(input: { token?: string; newPassword?: string }) {
    const { token, newPassword } = input;

    if (!token || !newPassword) {
      throw new AppError("Token dan password baru wajib diisi", 400);
    }

    const payload = jwt.verify(token, env.JWT_SECRET) as { id?: number };
    if (!payload.id) {
      throw new AppError("Token reset tidak valid", 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.authRepository.updatePasswordById(payload.id, hashedPassword);

    return {
      message: "Password berhasil diperbarui",
    };
  }
}
