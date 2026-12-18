"use client"

import AddIcon from '@mui/icons-material/Add';
import { Button } from '@mui/material'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import useAuth from '@/hooks/useAuth'
import { ReviewType } from '../../../types'
import AddReviewDialog from '../../AddReviewDialog'

function AddReviewButton({ titleId, reviews }: { titleId: string, reviews: ReviewType[] }) {
  const t = useTranslations("interaction")
  const locale = useLocale()
  const router = useRouter()
  const { data: user, isLoading } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="outlined"
        color="inherit"
        startIcon={<AddIcon />}
        disabled={isLoading}
        onClick={() => user ? setOpen(true) : router.push(`/${locale}/login`)}
      >
        {t("writeReview")}
      </Button>
      {/* shortcut: prefills only from the reviews on the page; fetch the user's own when titles collect many */}
      {open && (
        <AddReviewDialog
          titleId={titleId}
          initialContent={reviews.find(el => el.user_id === user?.id)?.content ?? ""}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

export default AddReviewButton
