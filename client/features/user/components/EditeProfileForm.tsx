import useAuth from "@/hooks/useAuth"
import { useForm, Controller } from "react-hook-form"
import { updateUserType } from "../types/user"
import { Box, Button, TextField } from "@mui/material"
import { useMutation } from "@tanstack/react-query"
import { UpdateProfileInfo } from "../api/client"
import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { errorMessage, successMessage } from "@/utils/message"
import { queryClient } from "@/design-system/components/providers"


function EditeProfileForm() {
    const t = useTranslations("user")
    const tValidation = useTranslations("validation")
    const tButton = useTranslations("button")
    const { data, refetch } = useAuth()
    const { mutateAsync, isPending } = useMutation({
        mutationFn: UpdateProfileInfo,
        mutationKey: ["update profile info", data?.id]
    })
    const { handleSubmit, control, formState, reset } = useForm<updateUserType>({
        defaultValues: {
            user_name: data?.user_name,
            bio: data?.bio
        }
    })

    useEffect(() => {
        if (data) {
            reset({
                user_name: data.user_name,
                bio: data.bio?.trim() ?? ""
            })
        }
    }, [data, reset])

    const { isDirty, errors } = formState
    const saveChange = async (payload: updateUserType) => {
        try {
            await mutateAsync({ user_name: payload.user_name.trim(), bio: payload.bio.trim() })
            await refetch()
            queryClient.invalidateQueries({ queryKey: ["get profile info"] })
            successMessage(t("profileUpdated"))
        } catch {
            errorMessage(tValidation("serverError"))
        }
    }
    return (
        <form noValidate onSubmit={handleSubmit(saveChange)}>
            <Box sx={{
                display: 'flex',
                flexDirection: "column",
                gap: 2,
            }}>
                <Controller
                    name="user_name"
                    control={control}
                    rules={{
                        validate: (value) => (value?.trim().length ?? 0) >= 3 || tValidation("usernameLength")
                    }}
                    render={({ field }) => {
                        return <TextField
                            {...field}
                            value={field.value ?? ""}

                            label={t("username")}
                            variant="outlined"
                            error={!!errors.user_name}
                            helperText={errors.user_name?.message}
                            slotProps={{ htmlInput: { maxLength: 100 } }}
                            required />
                    }} />

                <Controller
                    name="bio"
                    control={control}
                    render={({ field }) => {
                        return <TextField
                            {...field}
                            value={field.value ?? ""}
                            label={t("bio")}
                            variant="outlined"
                            multiline
                            rows={4}
                            slotProps={{ htmlInput: { maxLength: 500 } }}
                        />
                    }} />
                <Button
                    type="submit"
                    loading={isPending}
                    disabled={isPending || !isDirty}>
                    {tButton("save")}
                </Button>
            </Box>
        </form>
    )
}

export default EditeProfileForm
