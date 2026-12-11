import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground dark:bg-input/30 flex field-sizing-content min-h-20 w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-base shadow-xs transition-[color,box-shadow,border-color] outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm hover:border-primary/35",
        "focus-visible:border-primary/50 focus-visible:ring-primary/25 focus-visible:ring-[4px]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
