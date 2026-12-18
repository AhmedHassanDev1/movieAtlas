"use client"

import { Box, Button, Typography } from '@mui/material';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import useAuth from '@/hooks/useAuth';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarRateIcon from '@mui/icons-material/StarRate';
import Loading from '@/design-system/components/ui/loading';
import AddRatingDialog from '../../AddRatingDialog';
import { useState } from 'react';
import useTitleStatistics from '@/features/title/hooks/useTitleStatistics';

type ToggleRateButtonProps = {
  titleId: string;
  onlyIcon?: boolean;
  size?: number;
  titleName: string
}

function RateButton({
  onlyIcon = false,
  size = 25,
  titleId,
  titleName
}: ToggleRateButtonProps) {
  const t = useTranslations("title")
  const tButton = useTranslations("button")
  const locale = useLocale();
  const router = useRouter();
  const { data: user } = useAuth();
  const [open, setOpen] = useState(false);

  const { data: stat, isLoading } = useTitleStatistics(titleId);

  if (isLoading) {
    return <Box sx={{
      p: 1,
      position: "relative"
    }}>
      <Loading />
    </Box>
  }

  return (
    <Box
      onClick={(e) => {
        e.stopPropagation()
        e.preventDefault()
      }
      }>
      <Button
        size="small"
        variant="text"
        sx={{ maxWidth: "fit-content", minWidth: 44 }}
        aria-label={stat?.rating ? `${t("yourRate")} ${stat.rating}/10` : tButton("rate")}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          
          if (!user) {
              router.push(`/${locale}/login`);
              return;
          }
          
          setOpen(true)

        }}
      >
        {stat?.rating ? (
          <Box
            sx={{ display: 'flex', alignItems: "center", gap: 1, cursor: "pointer" }}>
            <StarRateIcon sx={{ fontSize: size }} />
            {!onlyIcon && <Typography
              variant='h5'
              sx={{
                display: 'flex',
                alignItems: "center",
                gap: 1,
                fontWeight: 700,
              }}
            >
              {t("yourRate")} <bdi dir="ltr">{stat.rating}/10</bdi>

            </Typography>}
          </Box>
        ) : (
          <Box sx={{ cursor: "pointer" }}>
            <StarBorderIcon sx={{
              fontSize: size
            }} />
          </Box>
        )}
      </Button>
      {open && <AddRatingDialog
        isOpen={open}
        titleId={titleId}
        titleName={titleName}
        onClose={() => setOpen(false)}
      />}

    </Box >
  )
}

export default RateButton

