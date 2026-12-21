"use client"
import * as Primitive from "@radix-ui/react-popover"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
export const Popover = Primitive.Root
export const PopoverTrigger = Primitive.Trigger
export function PopoverContent({
  className,
  sideOffset = 8,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        collisionPadding={10}
        sideOffset={sideOffset}
        className={cn(
          "z-50 rounded-2xl bg-white p-4 shadow-xl border border-border outline-none max-h-[var(--radix-popover-content-available-height)] overflow-y-auto",
          className,
        )}
        {...props}
      />
    </Primitive.Portal>
  )
}
