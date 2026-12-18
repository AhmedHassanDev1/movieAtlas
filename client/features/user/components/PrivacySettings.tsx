"use client"

import { Box, FormControlLabel, Switch, Typography } from '@mui/material'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { queryClient } from '@/design-system/components/providers'
import useAuth from '@/hooks/useAuth'
import { errorMessage, successMessage } from '@/utils/message'
import { GetSettings, UpdateProfileInfo } from '../api/client'

// Only the flags the API enforces; the other allow_* columns protect nothing yet.
const FLAGS = [["allow_rating", "showRatings"], ["allow_watchlist", "showWatchlist"]] as const

function PrivacySettings() {
    const t = useTranslations("user")
    const tValidation = useTranslations("validation")
    const { data: user } = useAuth()
    const queryKey = ["user settings", user?.id]
    const { data: settings } = useQuery({
        queryKey,
        queryFn: () => GetSettings(user!.id),
        enabled: Boolean(user?.id),
    })
    const { mutate, isPending } = useMutation({
        mutationFn: UpdateProfileInfo,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey })
            successMessage(t("profileUpdated"))
        },
        onError: () => errorMessage(tValidation("serverError")),
    })

    return (
        <Box component="fieldset" sx={{ border: 0, m: 0, px: 3, pb: 3, display: "flex", flexDirection: "column" }}>
            <Typography component="legend" variant="h6">{t("privacy")}</Typography>
            {FLAGS.map(([flag, label]) => (
                <FormControlLabel
                    key={flag}
                    label={t(label)}
                    control={
                        <Switch
                            checked={settings?.[flag] ?? false}
                            disabled={!settings || isPending}
                            onChange={(_, checked) => mutate({ [flag]: checked })}
                        />
                    }
                />
            ))}
        </Box>
    )
}

export default PrivacySettings
