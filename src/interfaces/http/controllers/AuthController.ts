import { Request, Response } from "express";
import { AuthService } from "../../../application/services/AuthService";
import { PrismaAuthRepository } from "../../../infrastructure/repositories/PrismaAuthRepository";
import { AppError } from "../../../application/errors/AppError";

const authService = new AuthService(new PrismaAuthRepository());

const handleError = (error: unknown, res: Response) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  return res.status(500).json({ message: "Terjadi kesalahan server", error });
};

export const register = async (req: Request, res: Response) => {
  try {
    const result = await authService.register(req.body);
    return res.status(201).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const result = await authService.login(req.body);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const result = await authService.forgotPassword(req.body);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const result = await authService.resetPassword(req.body);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(error, res);
  }
};
