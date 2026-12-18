
export type userUpdate = {
    userId: string;
    user_name?: string;
    bio?: string;
    allow_rating?: boolean;
    allow_watchlist?: boolean;
}

export type UpdateAvatarType={
    userId:string
    fileBuffer:Buffer
}