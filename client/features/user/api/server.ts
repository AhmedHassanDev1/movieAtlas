import { getCookieHeader } from "@/api/server"
import { TitleResponseType } from "@/features/title/types/title"

export const getUserTitleInteraction = async (
    userId: string,
    type: "rating" | "watchlist" | "watched",
    limit = 20,
    page = 1
): Promise<TitleResponseType | "private" | undefined> => {
    try {
        const res = await fetch(`${process.env.API_URL}/user/${userId}/${type}?limit=${limit}&page=${page}`, {
            cache: "no-store",
            headers: { cookie: await getCookieHeader() },
        })
        if (res.status === 403) return "private"
        if (!res.ok) return
        return await res.json()
    } catch (error) {

    }
}
