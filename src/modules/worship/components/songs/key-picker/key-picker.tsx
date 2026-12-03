"use client"

import { useState } from "react"
import { KeyButton } from "./key-button"
import { buildKey, KEY_ROWS, parseKey, prettyKey } from "./key-layout"
import { KeyModeSwitch } from "./key-mode-switch"

interface KeyPickerProps {
  value: string
  onChange: (value: string) => void
  label: string
}

export function KeyPicker({ value, onChange, label }: KeyPickerProps) {
  const parsed = parseKey(value)
  const [emptyMinor, setEmptyMinor] = useState(false)
  const isMinor = value ? parsed.isMinor : emptyMinor

  const changeMode = (minor: boolean) => {
    setEmptyMinor(minor)
    if (value) onChange(buildKey(parsed.root, minor))
  }

  return (
    <div role="group" aria-label={label} className="space-y-3 rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between gap-3">
        <span className="flex h-11 min-w-14 items-center justify-center rounded-lg bg-primary/10 px-3 text-2xl font-bold text-primary">
          {value ? prettyKey(value) : "—"}
        </span>
        <KeyModeSwitch isMinor={isMinor} onChange={changeMode} />
      </div>
      <div className="grid grid-cols-7 items-center gap-1.5">
        {KEY_ROWS.flatMap((row, rowIndex) =>
          row.map((root, column) =>
            root ? (
              <KeyButton
                key={root}
                value={buildKey(root, isMinor)}
                natural={rowIndex === 1}
                selected={value === buildKey(root, isMinor)}
                onSelect={() => onChange(buildKey(root, isMinor))}
              />
            ) : (
              <span key={`${rowIndex}-${column}`} aria-hidden="true" />
            )
          )
        )}
      </div>
    </div>
  )
}
