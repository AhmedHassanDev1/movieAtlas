"use client"

import { Button, Dialog, DialogActions, DialogContent, Rating, Typography, Box, IconButton } from "@mui/material"
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { addRating, removeRating } from "../api/rating";
import { queryClient } from "@/design-system/components/providers";
import useTitleStatistics from "@/features/title/hooks/useTitleStatistics";
import { errorMessage, successMessage } from "@/utils/message";


type AddRatingDialogProps = {
    isOpen: boolean;
    titleId: string;
    titleName: string;

    onClose: () => void
}


function AddRatingDialog({ isOpen, titleId, titleName, onClose }: AddRatingDialogProps) {

    const { data: stat } = useTitleStatistics(titleId)


    const { mutate: DeleteRating, isPending: removing } = useMutation({
        mutationFn: () => removeRating({ titleId }),
        mutationKey: ["delete rating", titleId],
        onSuccess: () => {
            queryClient.setQueryData(["title-stat", titleId], (old: Record<string, unknown> | undefined) => {
                if (!old) return old;
                return { ...old, rating: 0 };
            });
            // replaces any older in-flight read that would restore the previous rating
            queryClient.invalidateQueries({ queryKey: ["title-stat", titleId] });
            queryClient.invalidateQueries({ queryKey: ["user profile statistics"] });
            queryClient.invalidateQueries({ queryKey: ["rating"] });
            successMessage(t("interaction.ratingRemoved"));
            onClose();
        },
        onError: () => errorMessage(t("interaction.failed"))
    })
    const { mutate, isPending: adding } = useMutation({
        mutationFn: addRating,
        mutationKey: ["add rating", titleId],
        onSuccess: (_, variables) => {
            queryClient.setQueryData(["title-stat", titleId], (old: Record<string, unknown> | undefined) => {
                if (!old) return old;
                return { ...old, rating: variables.value };
            });
            // replaces any older in-flight read that would restore the previous rating
            queryClient.invalidateQueries({ queryKey: ["title-stat", titleId] });
            queryClient.invalidateQueries({ queryKey: ["user profile statistics"] });
            queryClient.invalidateQueries({ queryKey: ["rating"] });
            successMessage(t("interaction.ratingSaved"));
            onClose();
        },
        onError: () => errorMessage(t("interaction.failed"))
    })
    const t = useTranslations("")
    const [rating, setRating] = useState<number | null>(stat?.rating || 0)

    const handleSubmit = () => {
        if (rating) {
            mutate({ titleId, value: rating });
        }
    }

    const handleRemoveRating = () => {
        DeleteRating();
    }
    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            aria-labelledby="rating-dialog-title"
            maxWidth="sm"
            fullWidth
            sx={{
                '& .MuiBackdrop-root': {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    backdropFilter: 'blur(8px)',
                }
            }}
            scroll="paper"
            slotProps={{
                paper: {
                    sx: {
                        backgroundColor: '#111827',
                        backgroundImage: 'linear-gradient(to bottom, rgba(255,255,255,0.05), rgba(255,255,255,0))',
                        borderRadius: 4,
                        border: '1px solid rgba(255,255,255,0.1)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        overflow: "hidden",
                    },
                },
            }}
        >
            <Box sx={{ position: 'relative', pt: 4, px: 3, pb: 1, textAlign: 'center' }}>
                <IconButton
                    onClick={onClose}
                    aria-label={t("global.close")}
                    sx={{ position: 'absolute', top: 12, insetInlineEnd: 12, color: 'text.secondary', '&:hover': { background: 'rgba(255,255,255,0.1)', color: 'white' } }}
                >
                    <CloseRoundedIcon />
                </IconButton>
                <Box sx={{ 
                    width: 64, height: 64, borderRadius: '50%', background: 'rgba(234, 179, 8, 0.1)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2 
                }}>
                    <StarRoundedIcon sx={{ fontSize: 36, color: '#eab308' }} />
                </Box>
                <Typography id="rating-dialog-title" variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
                    {t("title.rateThisTitle")}
                </Typography>
                <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    {titleName}
                </Typography>
            </Box>

            <DialogContent sx={{ px: { xs: 1, sm: 4 }, py: 4, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <Rating
                    onClick={(e) => e.stopPropagation()}
                    name="hover-feedback"
                    value={rating}
                    max={10}
                    aria-label={t("title.rateThisTitle")}
                    onChange={(_, newValue) => setRating(newValue)}
                    sx={{
                        // ten stars must fit a 320px screen
                        fontSize: { xs: '1.6rem', sm: '2.5rem' },
                        direction: 'ltr',
                        '& .MuiRating-iconFilled': { color: '#eab308' },
                        '& .MuiRating-iconHover': { color: '#facc15' },
                        '& .MuiRating-iconEmpty': { color: 'rgba(255, 255, 255, 0.2)' }
                    }}
                />
            </DialogContent>

            <DialogActions sx={{ px: 4, pb: 4, pt: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
                <Button
                    loading={adding || removing}
                    onClick={handleSubmit}
                    variant="contained"
                    fullWidth
                    disabled={!rating}
                    sx={{
                        borderRadius: 2, py: 1.5, fontSize: '1rem', fontWeight: 600,
                    }}
                >
                    {t("button.rate")}
                </Button>
                
                {stat?.rating ? (
                    <Button
                        loading={adding || removing}
                        variant="text"
                        onClick={handleRemoveRating}
                        fullWidth
                        sx={{
                            borderRadius: 2, py: 1.5, fontSize: '0.9rem', fontWeight: 500,
                            color: 'text.secondary', textTransform: 'none',
                            '&:hover': { background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }
                        }}
                    >
                        {t("button.removeRate")}
                    </Button>
                ) : null}
            </DialogActions>
        </Dialog>
    );
}

export default AddRatingDialog;