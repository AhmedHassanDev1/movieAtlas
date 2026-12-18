"use client"
import { useLocale, useTranslations } from "next-intl";
import { Button, Typography } from "@mui/material"
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-toastify";


/** Takes the viewer to the videos of a title (scrolls when already on its page). */
function WatchTrailer({ titleId }: { titleId: string }) {
  const t = useTranslations("button")
  const tTitle = useTranslations("title")
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  return (
    <Button
      component="span"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!pathname.endsWith(titleId)) return router.push(`/${locale}/title/${titleId}#videos`);
        const videos = document.getElementById("videos");
        if (videos) videos.scrollIntoView({ behavior: "smooth" });
        else toast.info(tTitle("noTrailer"));
      }}
      size="small"
      sx={{
        boxShadow: 3,
        fontWeight: 700,
        fontSize: "18px",
        width: "fit-content",
        px: 3,
        whiteSpace: "nowrap",
      }}>
      <PlayArrowIcon />
      <Typography
        variant="subtitle1"
        component="span"
        sx={{
          fontWeight: 700,

        }}>
        {t("watchTrailer")}
      </Typography>
    </Button>
  )
}

export default WatchTrailer
