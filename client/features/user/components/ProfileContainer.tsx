"use client"
import useAuth from "@/hooks/useAuth"
import { Box, Button, Stack, Typography } from "@mui/material"
import { useQuery } from "@tanstack/react-query"
import { GetProfileInfo } from "../api/client"
import { parseJoinDate } from "@/utils/time"
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EditIcon from '@mui/icons-material/Edit';
import { useLocale, useTranslations } from "next-intl"
import StatisticsContainer from "./StatisticsContainer"
import ProfileInfoSkeleton from "./Skeleton/ProfileInfoSkeleton"
import Link from "next/link"
import UserAvatar from "./UserAvatar"


function ProfileContainer({ userId }: { userId: string }) {
    const locale = useLocale()
    const t = useTranslations("button")
    const { data: me } = useAuth()
    const { data: user, isLoading } = useQuery({
        queryFn: () => GetProfileInfo(userId),
        queryKey: ["get profile info", userId]
    })
    if (isLoading) return <ProfileInfoSkeleton />
    const avatar = user?.avatar?.url
    const isSelf = user?.id == me?.id
    return (
        <Stack
            sx={{
                justifyContent: "space-between",
                gap: 4,
                padding: 2,
                flexDirection: {
                    xs: "column",
                    md: "row"
                }
            }}
        >
            <Box sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "center", sm: "flex-start" },
                textAlign: { xs: "center", sm: "start" },
                gap: 3,
                minWidth: 0,
            }}>
                <UserAvatar avatar={avatar} user_name={user?.user_name} />
                <Stack spacing={1.5} direction={"column"} sx={{ alignItems: { xs: "center", sm: "flex-start" }, minWidth: 0 }}>
                    <Typography variant="h4" component="h1" sx={{ overflowWrap: "anywhere" }}>{user?.user_name}</Typography>
                    {user?.bio?.trim() && (
                        <Typography color="text.secondary" sx={{ maxWidth: "60ch", overflowWrap: "anywhere" }}>{user.bio}</Typography>
                    )}
                    {user?.created_at && (
                        <Typography variant="body2"
                            sx={{
                                color: "text.secondary",
                                display: 'flex',
                                gap: 1,
                                alignItems: "center"
                            }}>
                            <CalendarMonthIcon />
                            {parseJoinDate(new Date(user?.created_at), locale)}
                        </Typography>
                    )}
                    {isSelf && (
                        <Button
                            component={Link}
                            href={`/${locale}/editeprofile`}
                            variant="outlined"
                            color="inherit"
                            fullWidth={false}
                            startIcon={<EditIcon />}
                            sx={{ px: 3 }}
                        >
                            {t("editeProfile")}
                        </Button>
                    )}
                </Stack>
            </Box>
            <StatisticsContainer userId={userId} />
        </Stack>
    )
}

export default ProfileContainer
