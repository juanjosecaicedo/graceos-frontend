import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const colorDotVariants = cva("rounded-full shrink-0 inline-block", {
  variants: {
    size: {
      xs: "w-2 h-2",
      sm: "w-2.5 h-2.5",
      md: "w-3 h-3",
      lg: "w-4 h-4",
      xl: "w-6 h-6",
    },
  },
  defaultVariants: {
    size: "md",
  },
})

export interface ColorDotProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color">,
    VariantProps<typeof colorDotVariants> {
  color?: string | null
}

const ColorDot = React.forwardRef<HTMLSpanElement, ColorDotProps>(
  ({ className, color, size, style, ...props }, ref) => {
    if (!color) return null

    return (
      <span
        ref={ref}
        className={cn(colorDotVariants({ size }), className)}
        style={{ backgroundColor: color, ...style }}
        {...props}
      />
    )
  }
)
ColorDot.displayName = "ColorDot"

export { ColorDot, colorDotVariants }
