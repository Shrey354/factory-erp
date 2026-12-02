
import api from "./axios";
export interface LoginResponse{
    access : string;
    refresh : string;
}
export async function login(
    username: string,
    password: string,
)
export async function login(
    username: string,
    password: string,
): Promise<LoginResponse>{

    const response = 
        await api.post<LoginResponse>(
            "/auth/login/",
            {
                username,
                password,
            },

        );
    return response.data;
}
export function logout(){
    localStorage.removeItem(
        "access_token"
    );
    localStorage.removeItem(
        "refresh_token"
    );
}
   