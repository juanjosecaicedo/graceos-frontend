export function percentageColor(progress: string): string {
  const value = parseInt(progress, 10)
  if (value < 20) return "bg-red-500"
  if (value < 40) return "bg-yellow-500"
  if (value < 60) return "bg-green-500"
  if (value < 80) return "bg-blue-500"
  return "bg-lime-500"
}

