import { NotificationData } from "../types";

export function getNotificationDisplayText(notification: NotificationData): {
  title: string;
  message: string;
} {
  let title = notification.title?.trim() || "";
  let message = notification.message?.trim() || "";

  // If both are already present and non-empty, return immediately
  if (title && message) {
    return { title, message };
  }

  const type = notification.type || "";
  const rawData = ((notification as unknown as { data?: Record<string, unknown> }).data ||
    {}) as Record<string, unknown>;

  if (!title) {
    if (type.includes("DailyVerseExpiredAlertNotification")) {
      const date = rawData.assigned_date ? String(rawData.assigned_date) : "";
      title = date
        ? `Asignación de Versículo Diario expirada (${date})`
        : "Asignación de Versículo Diario expirada";
    } else if (type.includes("DailyVerseRejectedAlertNotification")) {
      const date = rawData.assigned_date ? String(rawData.assigned_date) : "";
      title = date
        ? `Versículo Diario rechazado (${date})`
        : "Versículo Diario rechazado";
    } else if (type.includes("ServiceReminderNotification")) {
      title = rawData.service_name
        ? `Recordatorio de servicio: ${rawData.service_name}`
        : "Recordatorio de servicio";
    } else if (type.includes("Appointment")) {
      title = "Notificación de cita";
    } else if (type.includes("Volunteer")) {
      title = "Notificación de voluntariado";
    } else {
      title = "Nueva notificación";
    }
  }

  if (!message) {
    if (type.includes("DailyVerseExpiredAlertNotification")) {
      const member =
        rawData.member_name ||
        (rawData.member_id ? `Miembro #${rawData.member_id}` : "El miembro designado");
      const phase = rawData.phase === "upload" ? "la carga de contenido" : "la confirmación";
      message = `El plazo para ${phase} de ${member} ha vencido sin completarse.`;
    } else if (type.includes("DailyVerseRejectedAlertNotification")) {
      const member =
        rawData.member_name ||
        (rawData.member_id ? `Miembro #${rawData.member_id}` : "El miembro");
      const reason = rawData.reason ? ` Motivo: ${rawData.reason}` : "";
      message = `${member} no podrá participar en la fecha designada.${reason}`;
    } else if (type.includes("ServiceReminderNotification")) {
      const time = rawData.start_time ? ` a las ${rawData.start_time}` : "";
      message = `Te recordamos que el servicio comenzará pronto${time}.`;
    } else {
      message = "Tienes una nueva actualización en la plataforma.";
    }
  }

  return { title, message };
}
