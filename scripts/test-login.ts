// Script para probar el login desde la terminal
async function testLogin() {
  const users = [
    { email: "admin@iglesia.com", password: "admin123" },
    { email: "pastor@iglesia.com", password: "password123" },
    { email: "maria@iglesia.com", password: "member123" },
    { email: "lider@iglesia.com", password: "leader123" },
  ]

  console.log("🧪 Testing login for all users...\n")

  for (const user of users) {
    try {
      console.log(`🔐 Testing: ${user.email}`)

      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      })

      const result = await response.json()

      if (response.ok) {
        console.log(`✅ SUCCESS: ${user.email} - ${result.user.firstName} ${result.user.lastName}`)
        console.log(`   Role: ${result.user.role.name}`)
        console.log(
          `   Permissions: ${result.user.permissions.slice(0, 3).join(", ")}${result.user.permissions.length > 3 ? "..." : ""}`,
        )
      } else {
        console.log(`❌ FAILED: ${user.email} - ${result.error}`)
      }
    } catch (error) {
      console.log(`💥 ERROR: ${user.email} - ${error}`)
    }
    console.log("")
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  testLogin()
}

export { testLogin }
