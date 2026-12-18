import { Box, ButtonBase, Typography } from "@mui/material"
import { useState } from "react";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import LangaugeMenu from "@/design-system/components/ui/menus/LangaugeMenu";
import { useLocale, useTranslations } from "next-intl";

function LangaugeButton() {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const locale = useLocale()
    const t = useTranslations("global")
    const isOpen = Boolean(anchorEl);
    return (
        <Box sx={{ position: "relative" }}>
            <ButtonBase
                onClick={(e) => setAnchorEl(e.currentTarget)}
                aria-label={`${t("language")}: ${locale.toUpperCase()}`}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                sx={{ minHeight: 44, minWidth: 44, borderRadius: 2, px: 0.5, "&:hover": { bgcolor: "action.hover" } }}>
                <Typography variant="h6" component="span" sx={{ textTransform: "uppercase" }}>
                    {locale}
                </Typography>
                {!isOpen ? <ArrowDropDownIcon fontSize="small" /> : <ArrowDropUpIcon fontSize="small" />}
            </ButtonBase>
            <LangaugeMenu isOpen={isOpen} anchorEl={anchorEl} setAnchorEl={setAnchorEl} />
        </Box>

    )
}

export default LangaugeButton
