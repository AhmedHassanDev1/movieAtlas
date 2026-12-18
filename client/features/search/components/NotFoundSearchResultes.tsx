"use client"
import SearchOffIcon from "@mui/icons-material/SearchOff";
import { Button, Stack, Typography } from "@mui/material";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function SearchNotFound( ) {
    const locale=useLocale()
    const t=useTranslations("search")
    const searchParams=useSearchParams()
    const q=searchParams.get("q")
    return (
        <Stack

            sx={{
                minHeight: "70vh",
                textAlign: "center",
                px: 2,
                gap: 2,
                alignItems: "center",
                justifyContent: "center"
            }}
        >
            <SearchOffIcon
                sx={{
                    fontSize: 100,
                    opacity: 0.6,
                }}
            />

            <Typography variant="h3" sx={{ fontWeight: 700 }}>
                {t("emptyTitle")}
            </Typography>

            <Typography
                variant="body1"
                color="text.secondary"
                sx={{ maxWidth: 500 }}
            >
                {t("emptyBody", { q: q ?? "" })}
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 3 }}>
                <Button
                    variant="contained"
                    fullWidth={false}
                    component={Link}
                    href={`/${locale}/`}
                >
                    {t("backHome")}
                </Button>

                <Button
                    variant="outlined"
                    fullWidth={false}
                    component={Link}
                    href={`/${locale}/movies/popular`}
                >
                    {t("popular")}
                </Button>
            </Stack>
        </Stack>
    );
}