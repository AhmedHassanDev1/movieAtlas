import { menuProfileList } from "@/constants/lists/menu";
import { logout } from "@/features/auth/api/AuthApi";
import useAuth from "@/hooks/useAuth";
import { Menu, MenuItem, MenuList } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { toast } from "react-toastify";


export type MenuPropsType = {
    anchorEl: null | HTMLElement
    isOpen: boolean
    setAnchorEl: (anchorEl: null | HTMLElement) => void
}


function ProfileMenu({ anchorEl, isOpen, setAnchorEl }: MenuPropsType) {
    const { isSuccess, data } = useAuth()
    const locale = useLocale()
  
  
    const t=useTranslations()
    const queryClient = useQueryClient()
    const { mutate } = useMutation({
        mutationFn: logout,
        mutationKey: ["logout"],
        onSuccess: () => {
            queryClient.clear()
            window.location.href = `/${locale}`
        },
        // Never pretend to be logged out when the cookies may still be set.
        onError: () => {
            setAnchorEl(null)
            toast.error(t("validation.serverError"))
        }
    })
    if (!isSuccess) return null;


    return (
        <Menu
            sx={{
                minWidth: 156
            }}
            anchorEl={anchorEl}
            open={isOpen}
            onClose={() => setAnchorEl(null)}
        >
            <MenuList sx={{ minWidth: "100%" }}>
                {menuProfileList.map(el => (
                    <MenuItem
                        key={el.title}
                        component={Link}
                        href={`/${locale}/user/${data?.id}${el.href}`}
                        onClick={() => setAnchorEl(null)}
                    >
                        {t(`user.${el.title}`)}
                    </MenuItem>
                ))}
                <MenuItem onClick={() => mutate()}>
                {t("button.logout")}
                </MenuItem>
            </MenuList>

        </Menu>
    )
}

export default ProfileMenu
