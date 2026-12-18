
import { Injectable } from '@nestjs/common';

import { PrismaService } from 'src/shared/services/prisma.service';


@Injectable()
export class InteractionsService {
    constructor(
        private readonly Repo: PrismaService
    ) { }

    /** Counts of lists the owner has hidden are returned as null to everyone else. */
    async getUserStat(userId: string, viewerId?: string) {
        const where = { user_id: userId }
        const [
            rating_count,
            reviews_count,
            watchlist_count,
            watched_count,
            interests_count
        ] = await Promise.all([
            this.Repo.rating.count({ where }),
            this.Repo.review.count({ where }),
            this.Repo.watchlist.count({ where }),
            this.Repo.watched.count({ where }),
            this.Repo.userInterest.count({ where }),
        ])
        const allowed = viewerId === userId ? null : await this.Repo.user.findUnique({
            where: { id: userId },
            select: {
                allow_rating: true,
                allow_reviews: true,
                allow_watchlist: true,
                allow_watched: true,
                allow_interest: true,
            },
        })
        const visible = (count: number, allow?: boolean) => allow === false ? null : count
        return {
            rating_count: visible(rating_count, allowed?.allow_rating),
            reviews_count: visible(reviews_count, allowed?.allow_reviews),
            watchlist_count: visible(watchlist_count, allowed?.allow_watchlist),
            watched_count: visible(watched_count, allowed?.allow_watched),
            interests_count: visible(interests_count, allowed?.allow_interest)
        }
    }

    async getTitleStat(userId: string, titleId: string) {
        const where = {
            user_id: userId,
            title_id: titleId
        }
        const watched = await this.Repo.watched.findFirst({ where })
        const rating = await this.Repo.rating.findFirst({ where })
        const watchlist = await this.Repo.watchlist.findFirst({ where })
        return {
            watched: !!watched,
            watchlist: !!watchlist,
            rating: rating?.value || 0
        }
    }
}
