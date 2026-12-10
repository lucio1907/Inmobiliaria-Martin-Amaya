'use client'

import { getSettings } from "@/app/actions/settings"
import { SiteSettings } from "@/types/settings"
import { useEffect, useState } from "react"

export default function Logo({ className = "" }: { className?: string }) {
  const [settings, setSettings] = useState<SiteSettings | null>(null)

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  return (
    <div className={`flex flex-col leading-none text-ink ${className}`}>
      <span className="font-display text-[1.6rem] tracking-[-0.01em] md:text-[1.75rem]">
        J. Martin <span className="italic text-accent">Amaya</span>
      </span>
      <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.22em] text-ink-faint md:text-[10px]">
        {settings?.about.professional_title || "M.P. N° 4022"}
      </span>
    </div>
  )
}
