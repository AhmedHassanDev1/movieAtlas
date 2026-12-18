"use client"

import { Chip, Stack } from '@mui/material'
import { GenreType } from '../../types/title'
import Link from 'next/link'
import { useLocale } from 'next-intl'


function GenresList({ genres }: { genres: GenreType[] }) {
  const locale = useLocale()
  return (
    <Stack direction={"row"} useFlexGap sx={{ gap: 1.5, flexWrap: "wrap" }} >
      {genres.map(el => (
        <Link
          href={`/${locale}/interest/${el.id}`}
          key={el.id}

        >
          <Chip
            clickable
            tabIndex={-1}
            variant='outlined'
            label={el.name}
          />
        </Link>

      ))}
    </Stack>
  )
}

export default GenresList
