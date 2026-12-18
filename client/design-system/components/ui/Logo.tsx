"use client"
import { useLocale } from "next-intl"

import {Link} from "@mui/material"
import Image from "next/image"
function Logo() {
  const locale = useLocale()
  return (
    <Link href={`/${locale}`}>
      <Image src="/Movie_Logo.png" width={130} height={50} alt="Movie Atlas" style={{ maxWidth: "26vw", height: "auto" }} />
    </Link>
  )
}

export default Logo
