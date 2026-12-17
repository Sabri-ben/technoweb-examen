import type { ReactNode } from "react"

type ButtonProps = {
  children: ReactNode
  variant?: "primary" | "danger"
}

export default function Button({ children, variant = "primary" }: ButtonProps) {
  const style =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-700"
      : "bg-blue-600 hover:bg-blue-700"

  return (
    <button
      type="submit"
      className={`rounded px-6 py-3 font-semibold text-white ${style}`}
    >
      {children}
    </button>
  )
}
