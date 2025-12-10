import axios from "axios";
import type { User } from "../types/User";

const BASE_URL = "/api";

export interface SignInResponse {
  sso: boolean | null;
  user_id: number | null;
  login_success: boolean;
}

export interface UserInfoResponse {
  success: string;
  username?: string;
  email?: string;
  reviewsCreated?: number;
}

export async function loginWithSSO(usc_email: string): Promise<SignInResponse> {
  const params = new URLSearchParams;
  params.append("usc_email", usc_email);
  params.append("sso", "1");

  const response = await axios.post(`${BASE_URL}/sign_in`, params);
  return response.data;
}

export async function login(usc_email: string, password: string): Promise<SignInResponse> {
  const params = new URLSearchParams();
  params.append("usc_email", usc_email);
  params.append("password", password);
  params.append("sso", "0");

  const response = await axios.post(`${BASE_URL}/sign_in`, params);
  return response.data;
}

export async function signUp(usc_email: string, password: string): Promise<SignInResponse> {
  return login(usc_email, password);
}

export async function GetUser(userId: number): Promise<User | null> {
  try {
    const res = await axios.get(`${BASE_URL}/userInfo`, {
      params: { userId },
    });

    if (res.data.success !== "true") return null;

    const user: User = {
      user_id: userId,
      user_name: res.data.username,
      usc_email: res.data.email,
      user_created_at: "", // backend doesn't send this
      reviews_created: res.data.reviewsCreated,
    };

    return user;
  } catch (err) {
    console.error("GetUser error:", err);
    return null;
  }
}
