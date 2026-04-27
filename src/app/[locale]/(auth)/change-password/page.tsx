"use client"
import {useState} from "react"

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({currentPassword, newPassword, confirmPassword})
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      setError(data.error || "Error al cambiar la contraseña")
    } else {
      setSuccess("Contraseña cambiada correctamente")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      window.location.href = "/dashboard"
    }
  }

  return (
    <div style={{maxWidth: 400, margin: "40px auto"}}>
      <h2>Cambiar contraseña</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Contraseña actual</label>
          <input
            type="password"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        <div>
          <label>Nueva contraseña</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>
        <div>
          <label>Confirmar nueva contraseña</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Cambiando..." : "Cambiar contraseña"}
        </button>
        {error && <div style={{color: "red", marginTop: 8}}>{error}</div>}
        {success && <div style={{color: "green", marginTop: 8}}>{success}</div>}
      </form>
    </div>
  )
}