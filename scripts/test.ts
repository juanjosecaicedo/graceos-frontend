import * as jwt from "jsonwebtoken"


(async () => {
  const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI1IiwiZW1haWwiOiJhZG1pbkBpZ2xlc2lhLmNvbSIsInJvbGVJZCI6IjEiLCJzdGF0dXMiOiJhY3Rpdm8iLCJyZXF1ZXN0TmV3UGFzc3dvcmQiOmZhbHNlLCJpYXQiOjE3NjI4Mjk1MDksImV4cCI6MTc2MjkxNTkwOX0.nQdduNF-p68guC2n_JrtWpseMj4xSbcOOaaG8nzNwps"

  const decoded = jwt.verify(token, "church") as jwt.JwtPayload
  console.log(decoded)
})()
