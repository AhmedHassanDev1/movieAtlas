import { protectedApi } from "@/api"

/** One review per user and title: submitting again replaces it. */
export const submitReview = async (titleId: string, content: string) => {
    return (await protectedApi.put(`/title/${titleId}/review`, { content })).data
}
