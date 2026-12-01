export function downloadRecoveryCodes(codes: string[], email: string): void {
  if (!codes.length) return;
  const content = [
    "GraceOS - Two-Factor Authentication Recovery Codes",
    `Account: ${email}`,
    `Generated: ${new Date().toISOString()}`,
    "",
    ...codes.map((code, idx) => `${idx + 1}. ${code}`),
    "",
    "Each recovery code can only be used once.",
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "graceos-2fa-recovery-codes.txt";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
