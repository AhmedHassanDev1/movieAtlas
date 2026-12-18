import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DTOMapper } from 'src/shared/helpers/mapper';
import { PrismaService } from 'src/shared/services/prisma.service';

import { SearchResultResponeDTO } from './dto/search-response.dto';
import { PaginationHelper } from 'src/shared/helpers/pagination.helper';

@Injectable()
export class SearchService {
    constructor(
        private readonly Repo: PrismaService,
        private readonly paginationHelper: PaginationHelper
    ) { }

    async getTitleByName(q: string, page: number, limit: number) {

        const limitValue = Number(limit) || 10
        const pageValue = Number(page) || 1
        const offset = Number(pageValue - 1) * limitValue

        const term = q.trim()

        // Full-text search alone misses stop words ("the"), partial words and non-Latin
        // titles, so it is combined with a case-insensitive title substring match.
        const like = `%${term.replace(/[\\%_]/g, "\\$&")}%`
        const document = Prisma.sql`to_tsvector('english', coalesce(title,'') || ' ' || coalesce(overview,''))`
        const query = Prisma.sql`plainto_tsquery('english', ${term})`
        const where = Prisma.sql`(${document} @@ ${query} OR title ILIKE ${like} OR original_title ILIKE ${like})`

        const [titles, count] = await Promise.all([
            this.Repo.$queryRaw<SearchResultResponeDTO[]>(
                Prisma.sql`
                    SELECT *, ts_rank(${document}, ${query}) as rank
                    FROM "Title"
                    WHERE ${where}
                    ORDER BY (title ILIKE ${like}) DESC, rank DESC, popularity DESC, id
                    LIMIT ${limitValue}
                    OFFSET ${offset}`),
            this.Repo.$queryRaw<{ count: number }[]>(
                Prisma.sql`SELECT COUNT(*) as count FROM "Title" WHERE ${where}`)
        ])

        return {
            data: titles.map(el => DTOMapper.toResponse(el, SearchResultResponeDTO)),
            meta: this.paginationHelper.buildMeta(Number(count[0].count), pageValue, limitValue)
        }
    }
}
