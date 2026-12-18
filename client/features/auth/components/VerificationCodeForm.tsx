"use client";

import { AuthContext, AuthContextType } from "@/app/[locale]/(auth)/layout";
import { TextField, Stack, Typography, Paper } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { use, useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { emailVerification } from "../api/AuthApi";
import { AxiosError } from "axios";
import { errorMessage } from "@/utils/message";
import { queryClient } from "@/design-system/components/providers";
import { useRouter } from "next/navigation";
import SubmitButton from "./button/SubmitButton";
import { useLocale, useTranslations } from "next-intl";

type FormData = {
    code: string[];
};

export default function VerificationCode() {
    const router = useRouter()
    const locale=useLocale()
    const t = useTranslations("auth")
    const { mutate, isPending, isIdle } = useMutation({
        mutationFn: emailVerification,
        onError: (error) => {
            const axiosError = error as AxiosError
            errorMessage(axiosError)
        },
        async onSuccess() {
            // without this the header keeps showing the signed-out state
            await queryClient.invalidateQueries({ queryKey: ["me"] })
            router.replace(`/${locale}`)
        },

    })
    const { control, setValue, watch } = useForm<FormData>({
        defaultValues: {
            code: ["", "", "", "", "", ""],
        },
    });

    const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
    const { authState: { email } } = use<AuthContextType>(AuthContext)

    const handleChange = (value: string, index: number) => {
        if (!/^\d?$/.test(value)) return;

        const current = watch("code");
        const updated = [...current];
        updated[index] = value;

        setValue("code", updated);

        // move next
        if (value && index < 5) {
            inputsRef.current[index + 1]?.focus();
        }


    };

    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
        if (e.key === "Backspace" && !watch("code")[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
    };

    const verfiy = (email: string, code: string) => {
        mutate({
            email,
            code
        })

    }
    useEffect(() => {
        const current = watch("code").filter((el) => el)
        if (current.length == 6 && email && isIdle) {
            verfiy(email, current.join(""))

        }

    }, [watch("code")])

    const handleClick = () => {
        const current = watch("code").filter((el) => el)
        if (current.length == 6 && email) {
            verfiy(email, current.join(""))
        }
    }
    return (
        <Paper sx={{ padding: 4, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }} >
            <Typography
                variant="h1"
                sx={{ fontWeight: 500 }}
            >
                {t("verificationCode")}
            </Typography>
            <Typography
                variant="h6"
                color="secondary"
                sx={{ fontWeight: 400 }} >
                {t("verificationSent")}
            </Typography>

            <Controller
                name="code"
                control={control}
                render={() => (
                    <Stack direction="row" dir="ltr" spacing={{ xs: 0.75, sm: 2 }} sx={{ maxWidth: 550 }}>
                        {Array.from({ length: 6 }).map((_, index) => (
                            <TextField
                                key={index}
                                inputRef={(el) => (inputsRef.current[index] = el)}
                                value={watch("code")[index]}
                                onChange={(e) => handleChange(e.target.value, index)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                                variant="outlined"
                                slotProps={{ htmlInput: { "aria-label": t("digit", { n: index + 1 }), inputMode: "numeric", maxLength: 1, autoComplete: index === 0 ? "one-time-code" : "off" } }}
                                disabled={isPending}
                                sx={{
                                    borderRadius: 1,
                                    "& .MuiInputBase-input": {
                                        textAlign: "center",
                                        fontSize: "20px",
                                    },
                                }}
                            />
                        ))}
                    </Stack>
                )}
            />
            <SubmitButton
                loading={isPending}
                onClick={handleClick}
            >
                {isPending ? t("verifying") : t("verify")}
            </SubmitButton>


        </Paper>
    );
}