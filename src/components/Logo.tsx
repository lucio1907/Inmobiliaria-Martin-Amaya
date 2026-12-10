'use client'

import { getSettings } from "@/app/actions/settings"
import { SiteSettings } from "@/types/settings"
import { useEffect, useState } from "react"
import LogoMark from "@/components/LogoMark"

interface LogoProps {
  className?: string
  /** horizontal: mark beside the wordmark (navbar). stacked: mark above the wordmark (brand blocks). */
  variant?: "horizontal" | "stacked"
  animated?: boolean
}

export default function Logo({ className = "", variant = "horizontal", animated = false }: LogoProps) {
  const [settings, setSettings] = useState<SiteSettings | null>(null)

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  const professionalTitle = settings?.about.professional_title || "M.P. N° 4022"

  if (variant === "stacked") {
    return (
      <div className={`flex flex-col items-center text-ink ${className}`}>
        <LogoMark animated={animated} className="h-20 w-auto text-accent" />
        <span className="mt-3 font-wordmark text-3xl leading-none tracking-[0.08em]">J.MARTIN AMAYA</span>
        <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-ink-faint">
          {professionalTitle}
        </span>
      </div>
    )
  }

  return (
    <div className={`flex items-center gap-3 text-ink ${className}`}>
      <LogoMark animated={animated} strokeWidth={5} className="h-9 w-auto shrink-0 text-accent md:h-10" />
      <div className="flex flex-col leading-none">
        <span className="font-wordmark text-[1.35rem] tracking-[0.08em] md:text-2xl">J.MARTIN AMAYA</span>
        <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.22em] text-ink-faint">
          {professionalTitle}
        </span>
      </div>
    </div>
  )
}
