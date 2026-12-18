

import SectionTitle from '@/design-system/components/ui/SectionTitle'
import SearchResulteContainer from '@/features/search/components/SearchResulteContainer';
import {  Stack, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'


type Props = {
  searchParams: Promise<{
    q?: string;
  }>;
};


async function Page({ searchParams }: Props) {

  const { q } = await searchParams;
  const t = await getTranslations("search")

  return (
    <Stack spacing={{
      xs: 3,
      md: 5
    }} sx={{ padding: 3 }}>
      <Typography variant='h2' component="h1" sx={{ fontSize: { xs: "2rem", md: "3rem" }, overflowWrap: "anywhere" }}>{t("heading", { q: q ?? "" })}</Typography>
      <Stack>
        <SectionTitle title='title.titles' />
        {!!q?.trim()?.length && (
          <SearchResulteContainer q={q?.trim()} />
        )}
      </Stack>
     
    </Stack>
  )
}

export default Page
