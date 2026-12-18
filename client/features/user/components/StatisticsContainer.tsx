import { Box, Grid, Typography } from '@mui/material'
import { grey } from '@mui/material/colors'
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import useUserStatistics from '../hooks/useUserStatistics';

function StatisticsContainer({ userId }: { userId: string }) {
    const { data } = useUserStatistics(userId)
    const t = useTranslations("interaction")
    const locale = useLocale()
    const tiles = [
        { label: t("rating"), count: data?.rating_count, href: `/${locale}/user/${userId}/ratings` },
        { label: t("watchList"), count: data?.watchlist_count, href: `/${locale}/user/${userId}/watchlist` },
        { label: t("reviews"), count: data?.reviews_count },
    ]
    return (
        <Grid container columnSpacing={{ xs: 1, md: 2 }} sx={{ width: { xs: "100%", md: 420 }, alignSelf: "flex-start" }}>
            {tiles.map(({ label, count, href }) => {
                const tile = (
                    <Box
                        sx={{
                            height: "100%",
                            py: 1.5,
                            px: 1,
                            background: grey[800],
                            borderRadius: 2,
                            textAlign: "center",
                            border: "1px solid transparent",
                            transition: "border-color 0.2s ease",
                            ...(href && { "&:hover": { borderColor: "primary.main" } }),
                        }}>
                        <Typography variant='h4' component="p">{count === null ? "—" : count ?? "…"}</Typography>
                        <Typography variant='body2'>{label}</Typography>
                    </Box>
                )
                return (
                    <Grid key={label} size={4}>
                        {href ? <Link href={href} style={{ display: "block", height: "100%", borderRadius: 8 }}>{tile}</Link> : tile}
                    </Grid>
                )
            })}
        </Grid>
    )
}

export default StatisticsContainer
