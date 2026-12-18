import { getApiBaseUrl } from "@/config/api"
import { DiscoverResponse, DiscoverType } from "@/types/discover"


export async function getDiscover(type: DiscoverType, limit?: number): Promise<DiscoverResponse | undefined> {
    limit = limit || 5
    try {
        const res = await fetch(`${getApiBaseUrl()}/discover/${type}?limit=${limit}`, {
            next: {
                revalidate: 3600
            }
        })
        const data = await res.json()
        return data
    } catch (error) {

    }
}