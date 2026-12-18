import axios from "axios";
import { getBrowserApiBaseUrl } from "@/config/api";

export const AuthApi = axios.create({
    baseURL: getBrowserApiBaseUrl() + "/auth",
    withCredentials: true,
})

