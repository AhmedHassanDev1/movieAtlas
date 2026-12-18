"use client"

import { UpdateAvatar } from '@/features/user/api/client'
import { AvatarCropperDialog } from '@/features/user/components/AvatarCropper/AvatarCropperDialog'
import EditeProfileForm from '@/features/user/components/EditeProfileForm'
import PrivacySettings from '@/features/user/components/PrivacySettings'
import UserAvatar from '@/features/user/components/UserAvatar'
import useAuth from '@/hooks/useAuth'
import { getCroppedImg } from '@/utils/canvasCrop'
import { Box, Button, Divider, Grid, Paper, Typography } from '@mui/material'
import { queryClient } from '@/design-system/components/providers'
import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'
import { errorMessage, successMessage } from '@/utils/message'
import { ChangeEvent, useRef, useState } from 'react'
import { Area } from 'react-easy-crop'



function Page() {
  const t = useTranslations("user")
  const tButton = useTranslations("button")
  const { data, refetch } = useAuth()
  const [open, setOpen] = useState(false)
  const prevUrl = useRef<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const tValidation = useTranslations("validation")

  const [image, setImage] = useState<string | null>(null)
  const { mutateAsync, isPending } = useMutation({
    mutationFn: UpdateAvatar,
    mutationKey: ["update avatar", data?.id],
    onSuccess: () => {
      refetch()
      successMessage(t("avatarUpdated"))
    },
    onError: () => errorMessage(tValidation("serverError"))
  })
  const onSelectFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // allow picking the same file again after closing the cropper
    e.target.value = ""

    if (!file) return
    const maxSize = 2 * 1024 * 1024

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp"
    ]

    if (!allowedTypes.includes(file.type)) return errorMessage(t("avatarType"))

    if (file.size > maxSize) return errorMessage(t("maxFileSize"))

    if (prevUrl.current) {
      URL.revokeObjectURL(prevUrl.current)
    }

    const url = URL.createObjectURL(file)

    prevUrl.current = url

    setImage(url)
    setOpen(true)
  }

  return (
    <>
      <Paper
        sx={{
          width: "calc(100% - 32px)",
          maxWidth: "md",
          mx: "auto",
          my: { xs: 3, md: 8 },
          "&:hover": { transform: "none" }
        }}>
        <Typography variant='h3' component="h1" sx={{ padding: 3 }}>{t("editeProfile")}</Typography>
        <Divider />
        <Grid container columnSpacing={2} rowSpacing={2} sx={{ padding: 3 }}>
          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              alignItems: "center"
            }}>
            <UserAvatar avatar={data?.avatar?.url} user_name={data?.user_name} />
            <Button variant='outlined' color="inherit" fullWidth={false} sx={{ px: 3 }} startIcon={<PhotoCameraIcon />} onClick={() => fileInput.current?.click()}>
              {t("uploadImage")}
            </Button>
            <Typography variant='body2' color="text.secondary">{t("maxFileSize")}</Typography>
            <input
              ref={fileInput}
              id='avatar-upload'
              type='file'
              multiple={false}
              accept="image/png, image/jpeg, image/webp"
              hidden
              onChange={onSelectFile}
            />
          </Grid>

          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{
              borderInlineStart: { md: "1px solid" },
              borderBlockStart: { xs: "1px solid", md: "none" },
              borderColor: "divider",
              paddingInlineStart: { md: 3 },
              paddingBlockStart: { xs: 3, md: 0 },
            }}
          >
            <EditeProfileForm />
          </Grid>
        </Grid>
        <Divider />
        <Box sx={{ pt: 2 }}><PrivacySettings /></Box>
      </Paper>
      <AvatarCropperDialog
        open={open}
        image={image as string}
        onClose={() => setOpen(false)}
        isPending={isPending}
        onSave={async (croppedAreaPixels:Area) => {
          if (!image) return

          const blob = await getCroppedImg(image, croppedAreaPixels)

          await mutateAsync(blob)
          await queryClient.invalidateQueries({
            queryKey: ["me"],
          });
          setOpen(false)

        }}
      />
    </>
  )
}

export default Page
