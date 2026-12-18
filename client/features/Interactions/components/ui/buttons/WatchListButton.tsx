"use client"

import Loading from "@/design-system/components/ui/loading";

import { Box, Button, IconButton, Tooltip } from "@mui/material"
import { useMutation } from "@tanstack/react-query";
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined';
import BookmarkAddedIcon from '@mui/icons-material/BookmarkAdded';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import useTitleStatistics from "@/features/title/hooks/useTitleStatistics";
import { addToWatchList, deleteFromWatchList } from "@/features/Interactions/api/watchList";
import { queryClient } from "@/design-system/components/providers";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from 'next/navigation';
import useAuth from '@/hooks/useAuth';
import { InteractionsTitleStat } from "@/features/Interactions/types/interactions";
import { errorMessage, successMessage } from "@/utils/message";
import { MouseEvent } from "react";

function WatchListButton({
  titleId,
  type = "text"

}: {
  titleId: string
  type?: "icon" | "text"
}) {
  const t = useTranslations("button");
  const tInteraction = useTranslations("interaction");
  const locale = useLocale();
  const router = useRouter();
  const { data: user } = useAuth();
  const { data: stat, isLoading, } = useTitleStatistics(titleId)
  const queryKey = ["title-stat", titleId];

  const { mutate, isPending } = useMutation({
    mutationFn: async (remove: boolean) =>
      remove ? deleteFromWatchList({ titleId }) : addToWatchList({ titleId }),

    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });

      const previous = queryClient.getQueryData(queryKey);

      queryClient.setQueryData(queryKey, (old: InteractionsTitleStat | undefined) => {
        if (!old) return old;
        return {
          ...old,
          watchlist: !old.watchlist,
        };
      });

      return { previous };
    },

    onError: (_err, _vars, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
      errorMessage(tInteraction("failed"));
    },
    onSuccess: (_data, removed) => {
      queryClient.invalidateQueries({ queryKey: ["user profile statistics"] });
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
      successMessage(tInteraction(removed ? "removedFromWatchlist" : "addedToWatchlist"));
      // server-rendered profile lists are cached by the router
      router.refresh();
    }
  });

  const state = Boolean(stat?.watchlist)

  const toggle = (e: MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (!user) return router.push(`/${locale}/login`);
    if (!isPending) mutate(state);
  }

  if (isLoading && type === "icon") {
    return (
      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44 }}>
        <Loading />
      </Box>
    )
  }

  if (type === "icon") {
    const label = state ? t("removeFromWatchList") : t("addToWatchlist")
    return (
      <Tooltip title={label}>
        <IconButton
          onClick={toggle}
          aria-label={label}
          aria-pressed={state}
          sx={{
            width: 44,
            height: 44,
            bgcolor: 'rgba(10,10,10,0.7)',
            '&:hover': { bgcolor: 'rgba(10,10,10,0.9)' },
          }}
        >
          {state
            ? <BookmarkAddedIcon sx={{ color: '#facc15', fontSize: 26 }} />
            : <BookmarkAddOutlinedIcon sx={{ color: '#fff', fontSize: 26 }} />}
        </IconButton>
      </Tooltip>
    )
  }

  return (
    <Button
      onClick={toggle}
      loading={isLoading || isPending}
      variant={state ? "outlined" : "contained"}
      color={state ? "inherit" : "info"}
      aria-pressed={state}
      startIcon={state ? <CheckIcon /> : <AddIcon />}
      // the default info blue is below 4.5:1 against white text
      sx={{ px: 3, whiteSpace: "nowrap", ...(!state && { bgcolor: "#1d4ed8", "&:hover": { bgcolor: "#1e40af" } }) }}
    >
      {state ? t("removeFromWatchList") : t("addToWatchlist")}
    </Button>
  );
}

export default WatchListButton;
