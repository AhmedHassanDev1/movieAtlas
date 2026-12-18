import { protectedApi, publicApi } from "@/api"
import { isAxiosError } from "axios"
import { updateUserType, UserType } from "../types/user"



export const GetMe = async () => {
    try {
        return (await protectedApi.get("/user/me")).data;
    } catch (error) {
        if (isAxiosError(error) && error.response?.status === 401) {
            return null;
        }

        throw error;
    }
};

export const GetProfileInfo = async (userId: string): Promise<UserType> => {
    return (await protectedApi.get(`user/${userId}`)).data
}


export const UpdateAvatar = async (blob: Blob) => {


    const formData = new FormData()

    formData.append("avatar", blob, "avatar.jpg")

    try {
        const res = await protectedApi.patch(
            "user/me/avatar",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        )

        return res.data
    } catch (err) {
        console.error("Avatar upload failed", err)
        throw err
    }

}



export type PrivacySettingsType = { allow_rating: boolean, allow_watchlist: boolean }

export const GetSettings = async (userId: string): Promise<PrivacySettingsType> => {
    return (await publicApi.get(`/user/${userId}/settings`)).data
}

export const UpdateProfileInfo = async (data: Partial<updateUserType & PrivacySettingsType>) => {


    try {

        const res = await protectedApi.patch("/user/me", data)

        return res.data
    } catch (err) {
        console.error("Avatar upload failed", err)
        throw err
    }

}

export type getUserTitleInteractionParametersType = {
    userId: string | undefined
    type: "rating" | "watchlist" | "watched",
    limit?: number,
    page?: number
}



export const getUserTitleInteraction = async ({
    userId,
    type,
    limit = 10,
    page = 1
}: getUserTitleInteractionParametersType) => {
    return (await publicApi.get(`/user/${userId}/${type}`, {
        params: {
            limit,
            page
        }
    })).data
}


