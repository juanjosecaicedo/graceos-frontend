import { EventNotificationService } from "@/modules/events/services/eventNotificationService";

(async () => {
  const data = {
    title: 'Evento 2',
    description: 'Esta es otro eventos ',
    category: 'conferencia',
    start: '2025-12-01T09:00:00.000Z',
    end: '2025-12-01T10:00:00.000Z',
    location: 'Iglesias local',
    churchId: 1,
    expectedAttendees: 232,
    notificationRecipients: { option: 'districts', districtIds: [1, 2, 3] },
    id: 13
  }


  const result = await EventNotificationService.sendEventNotifications(data);
  console.log(result);
})()