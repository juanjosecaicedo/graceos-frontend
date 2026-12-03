"use client"
import { useState } from "react"
import { KeyPicker } from "@/modules/worship/components/songs/key-picker/key-picker"
export default function Page() {
  const [v, set] = useState("G")
  return <div className="mx-auto max-w-md p-6"><KeyPicker value={v} onChange={set} label="k" /></div>
}
