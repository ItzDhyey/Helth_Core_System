// components/status-badge.tsx
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: string
  className?: string
}

const statusVariants: Record<string, { label: string; className: string }> = {
  scheduled: { label: "Scheduled", className: "bg-blue-100 text-blue-700 border-blue-200" },
  completed: { label: "Completed", className: "bg-green-100 text-green-700 border-green-200" },
  cancelled: { label: "Cancelled", className: "bg-red-100 text-red-700 border-red-200" },
  pending: { label: "Pending", className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  active: { label: "Active", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  // 1. Normalize the status to lowercase to match our map keys
  const normalizedStatus = status?.toLowerCase() || "pending"
  
  // 2. Get the variant, or use a fallback 'default' variant to prevent undefined errors
  const variant = statusVariants[normalizedStatus] || {
    label: status, 
    className: "bg-gray-100 text-gray-700" 
  }

  return (
    <Badge 
      variant="secondary" 
      className={cn("font-medium shadow-none", variant.className, className)}
    >
      {variant.label}
    </Badge>
  )
}