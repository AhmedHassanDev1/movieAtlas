import { getLocale } from 'next-intl/server'
import { Box  } from "@mui/material"

import { getDiscover } from "../api/discover"
import SectionTitle from "@/design-system/components/ui/SectionTitle"
import CarouselContainer from "@/design-system/components/layout/CarouselContainer"
import MovieCard from "@/features/title/components/ui/card/MovieCard"

import Link from "next/link"



async function NowPlaySection() {

       const data = await getDiscover("now-playing", 15)
    if (!data?.data?.length) return null
    const titles = data.data

    return (
        <Box component="section">
            <Link href={`/${await getLocale()}`}>
                <Box sx={{
                    display: "flex",
                    gap: 1,
                    alignItems: "center"
                }}>
                    <SectionTitle title='title.nowPlay' />
            
                </Box>
            </Link>
            <CarouselContainer>
                {titles.map(el => {
                    return <MovieCard
                        key={el.rank}
                        title={el.title}
                    />
                })}
            </CarouselContainer>
        </Box>
  )
}

export default NowPlaySection
