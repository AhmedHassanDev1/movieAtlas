"use client"

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material"
import { useMutation } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { errorMessage, successMessage } from "@/utils/message"
import { submitReview } from "../api/client"

type Props = { titleId: string, initialContent: string, onClose: () => void }

function AddReviewDialog({ titleId, initialContent, onClose }: Props) {
  const t = useTranslations("interaction")
  const tButton = useTranslations("button")
  const router = useRouter()
  const [content, setContent] = useState(initialContent)
  const { mutate, isPending } = useMutation({
    mutationFn: () => submitReview(titleId, content.trim()),
    onSuccess: () => {
      successMessage(t("reviewSaved"))
      router.refresh() // the review list is rendered on the server
      onClose()
    },
    onError: () => errorMessage(t("failed")),
  })

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={(e) => { e.preventDefault(); mutate() }}>
        <DialogTitle>{t("writeReview")}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            multiline
            required
            minRows={5}
            margin="dense"
            label={t("yourReview")}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 5000 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={onClose}>{tButton("cancel")}</Button>
          <Button type="submit" variant="contained" loading={isPending} disabled={!content.trim()}>
            {tButton("submit")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default AddReviewDialog
