

export type InteractionsTitleStat = {
    watched: boolean;
    watchlist: boolean;
    rating: number;
}


export type RatingResponseType = {
    user_id: string
    title_id: string
    value: number
    createdAt: Date
}


export type WatchedResponseType = {
    user_id: string
    title_id: string
    createdAt: Date
}

export type ProfileStatisticsType = {
    /** null when the owner has hidden that list */
    reviews_count: number | null
    rating_count: number | null
    watchlist_count: number | null
    interests_count: number | null
    watched_count: number | null
}