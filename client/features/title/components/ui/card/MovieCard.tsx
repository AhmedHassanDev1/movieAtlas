"use client"
import { TitleDetails } from '@/features/title/types/title'
import { genImageUrl } from '@/utils/url'
import { Box, Paper, Typography } from '@mui/material'
import { grey } from '@mui/material/colors'
import Image from 'next/image'
import Link from 'next/link'
import WatchListButton from '../../../../Interactions/components/ui/buttons/WatchListButton'
import { GetFullYear, parseRunTime } from '@/utils/time'
import Rate from './Rate'

import RateButton from '@/features/Interactions/components/ui/buttons/RateButton'
import { useLocale } from 'next-intl'

function MovieCard({ title }: { title: TitleDetails }) {
  const posterUrl = genImageUrl(title.poster_path, "poster")
  const runtime = parseRunTime(title?.runtime)
  const local = useLocale()
  const name = title.title || title.original_title
  return (
    <Paper
      sx={{
        flex: "0 0 auto",
        width: "100%",
        maxWidth: 350,
        aspectRatio: "2 / 3",
        borderRadius: "0px 10px 10px 10px",
        overflow: "hidden",
        background: grey[900],
        userSelect: "none",
        position: "relative",
        "&:hover img, &:focus-within img": { transform: "scale(1.05)" },
        "&:focus-within": { outline: "2px solid #fff", outlineOffset: 2 },
      }}
    >
      {/* the whole card opens the title; the other controls sit above this link */}
      <Link href={`/${local}/title/${title.id}`} scroll={true} aria-label={name} style={{ position: "absolute", inset: 0, display: "block" }}>
        {posterUrl && (
          <Image
            src={posterUrl}
            fill
            sizes="(max-width: 600px) 50vw, 350px"
            alt=""
            style={{ objectFit: "cover", objectPosition: "center", transition: "transform 0.3s ease" }}
          />
        )}
      </Link>

      <Box
        sx={{
          position: "absolute",
          insetInline: 0,
          bottom: 0,
          p: { xs: 1.5, sm: 2 },
          pt: 7,
          display: "flex",
          flexDirection: "column",
          gap: 0.5,
          pointerEvents: "none",
          background: "linear-gradient(to top, rgba(0,0,0,0.95) 35%, rgba(0,0,0,0.75) 65%, transparent)",
        }}
      >
        <Typography
          variant='h6'
          component="h3"
          sx={{ overflow: "hidden", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2 }}
        >
          {name}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", columnGap: 1 }}>
          <Rate rate={title.vote_average} />
          {title.release_date && (
            <Typography variant="body2">{GetFullYear(title.release_date)}</Typography>
          )}
          {runtime && <Typography variant="body2" dir="ltr">{runtime}</Typography>}
          <Box sx={{ pointerEvents: "auto", marginInlineStart: "auto" }}>
            <RateButton titleId={title.id} onlyIcon={true} titleName={title.title} />
          </Box>
        </Box>
      </Box>

      <Box sx={{ position: "absolute", insetInlineStart: 4, top: 4 }}>
        <WatchListButton titleId={title.id} type='icon' />
      </Box>
    </Paper>
  )
}

export default MovieCard
