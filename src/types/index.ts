export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

export interface Essay {
  id: number;
  user_id: number;
  content: string;
  image_url?: string;
  prompt?: string;
  created_at: Date;
}

export interface GradingResult {
  id: number;
  essay_id: number;
  score: number;
  feedback: string;
  criteria_scores?: Record<string, number>;
  created_at: Date;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends AuthRequest {
  username: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    username: string;
    email: string;
  };
}

export interface GradingRequest {
  essay: string;
  image?: Express.Multer.File;
  prompt?: string;
}

export interface GradingResponse {
  id: number;
  score: number;
  feedback: string;
  criteria_scores?: Record<string, number>;
}

export interface JwtPayload {
  userId: number;
  email: string;
}

