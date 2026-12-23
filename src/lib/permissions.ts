/**
 * Permission constants for all entities in the system
 * Each entity has standard CRUD permissions: create, view, edit, delete
 */
export const PERMISSIONS = {
  //Dashboard

  DASHBOARD: {
    VIEW: 'view_dashboard'
  },

  // System settings
  SETTINGS: {
    VIEW: 'view_settings',
    EDIT: 'edit_settings',
  },

  // Users entity
  USERS: {
    CREATE: 'create_users',
    VIEW: 'view_users',
    EDIT: 'edit_users',
    DELETE: 'delete_users',
    ASSIGN_CHURCHES: 'assign_churches_to_users',
  },

  // Events entity
  EVENTS: {
    CREATE: 'create_events',
    VIEW: 'view_events',
    EDIT: 'edit_events',
    DELETE: 'delete_events',
  },

  // Event Collections entity
  EVENT_COLLECTIONS: {
    CREATE: 'create_event_collections',
    VIEW: 'view_event_collections',
    EDIT: 'edit_event_collections',
    DELETE: 'delete_event_collections',
  },

  // Event Registrations entity
  EVENT_REGISTRATIONS: {
    CREATE: 'create_event_registrations',
    VIEW: 'view_event_registrations',
    EDIT: 'edit_event_registrations',
    DELETE: 'delete_event_registrations',
    CHECKIN: 'checkin_event_registrations',
  },

  // Members entity
  MEMBERS: {
    CREATE: 'create_members',
    VIEW: 'view_members',
    EDIT: 'edit_members',
    DELETE: 'delete_members',
  },

  // Employees entity
  EMPLOYEES: {
    CREATE: 'create_employees',
    VIEW: 'view_employees',
    EDIT: 'edit_employees',
    DELETE: 'delete_employees',
  },

  // Absences entity
  ABSENCES: {
    CREATE: 'create_absences',
    VIEW: 'view_absences',
    EDIT: 'edit_absences',
    DELETE: 'delete_absences',
    APPROVE: 'approve_absences',
  },

  // Contracts entity
  CONTRACTS: {
    CREATE: 'create_contracts',
    VIEW: 'view_contracts',
    EDIT: 'edit_contracts',
    DELETE: 'delete_contracts',
  },

  // Pastors entity
  PASTORS: {
    CREATE: 'create_pastors',
    VIEW: 'view_pastors',
    EDIT: 'edit_pastors',
    DELETE: 'delete_pastors',
  },

  // Churches entity
  CHURCHES: {
    CREATE: 'create_churches',
    VIEW: 'view_churches',
    EDIT: 'edit_churches',
    DELETE: 'delete_churches',
  },

  // Finances entity
  FINANCES: {
    CREATE: 'create_finances',
    VIEW: 'view_finances',
    EDIT: 'edit_finances',
    DELETE: 'delete_finances',
  },

  // Attendance entity
  ATTENDANCE: {
    CREATE: 'create_attendance',
    VIEW: 'view_attendance',
    EDIT: 'edit_attendance',
    DELETE: 'delete_attendance',
  },

  // Inventory entity
  INVENTORY: {
    CREATE: 'create_inventory',
    VIEW: 'view_inventory',
    EDIT: 'edit_inventory',
    DELETE: 'delete_inventory',
  },

  // Volunteers entity
  VOLUNTEERS: {
    CREATE: 'create_volunteers',
    VIEW: 'view_volunteers',
    EDIT: 'edit_volunteers',
    DELETE: 'delete_volunteers',
  },

  // Volunteer opportunities entity
  VOLUNTEER_OPPORTUNITIES: {
    CREATE: 'create_volunteer_opportunities',
    VIEW: 'view_volunteer_opportunities',
    EDIT: 'edit_volunteer_opportunities',
    DELETE: 'delete_volunteer_opportunities',
  },

  // Volunteer enrollments entity
  VOLUNTEER_ENROLLMENTS: {
    CREATE: 'create_volunteer_enrollments',
    VIEW: 'view_volunteer_enrollments',
    EDIT: 'edit_volunteer_enrollments',
    DELETE: 'delete_volunteer_enrollments',
  },

  // Teams entity
  TEAMS: {
    CREATE: 'create_teams',
    VIEW: 'view_teams',
    EDIT: 'edit_teams',
    DELETE: 'delete_teams',
  },

  // QR Codes entity
  QR_CODES: {
    CREATE: 'create_qr_codes',
    VIEW: 'view_qr_codes',
    EDIT: 'edit_qr_codes',
    DELETE: 'delete_qr_codes',
  },

  // Notifications entity
  NOTIFICATIONS: {
    CREATE: 'create_notifications',
    VIEW: 'view_notifications',
    EDIT: 'edit_notifications',
    DELETE: 'delete_notifications',
  },

  //News entinty
  NEWS: {
    CREATE: 'create_news',
    VIEW: 'view_news',
    EDIT: 'edit_news',
    DELETE: 'delete_news'
  },

  // Conferences entity
  CONFERENCES: {
    CREATE: 'create_conferences',
    VIEW: 'view_conferences',
    EDIT: 'edit_conferences',
    DELETE: 'delete_conferences',
  },

  // Library entity
  LIBRARY: {
    CREATE: 'create_library',
    VIEW: 'view_library',
    EDIT: 'edit_library',
    DELETE: 'delete_library',
  },

  // Pastoral Agenda entity
  PASTORAL_AGENDA: {
    CREATE: 'create_pastoral_agenda',
    VIEW: 'view_pastoral_agenda',
    EDIT: 'edit_pastoral_agenda',
    DELETE: 'delete_pastoral_agenda',
  },

  // Spiritual Tracking entity
  SPIRITUAL_TRACKING: {
    CREATE: 'create_spiritual_tracking',
    VIEW: 'view_spiritual_tracking',
    EDIT: 'edit_spiritual_tracking',
    DELETE: 'delete_spiritual_tracking',
  },

  INCOMES: {
    CREATE: 'create_incomes',
    VIEW: 'view_incomes',
    EDIT: 'edit_incomes',
    DELETE: 'delete_incomes',
  },

  INCOME_CATEGORIES: {
    CREATE: 'create_income_categories',
    VIEW: 'view_income_categories',
    EDIT: 'edit_income_categories',
    DELETE: 'delete_income_categories',
  },

  EXPENSES: {
    CREATE: 'create_expenses',
    VIEW: 'view_expenses',
    EDIT: 'edit_expenses',
    DELETE: 'delete_expenses',
  },

  EXPENSE_CATEGORIES: {
    CREATE: 'create_expense_categories',
    VIEW: 'view_expense_categories',
    EDIT: 'edit_expense_categories',
    DELETE: 'delete_expense_categories',
  },

  // Fundraising Campaigns entity
  DONATIONS_CATEGORIES: {
    CREATE: 'create_donation_categories',
    VIEW: 'view_donation_categories',
    EDIT: 'edit_donation_categories',
    DELETE: 'delete_donation_categories',
  },

  FUNDRAISING_CAMPAIGNS: {
    CREATE: 'create_fundraising_campaigns',
    VIEW: 'view_fundraising_campaigns',
    EDIT: 'edit_fundraising_campaigns',
    DELETE: 'delete_fundraising_campaigns',
  },

  DONATIONS: {
    CREATE: 'create_donations',
    VIEW: 'view_donations',
    EDIT: 'edit_donations',
    DELETE: 'delete_donations',
  },

  // Roles entity
  ROLES: {
    CREATE: 'create_roles',
    VIEW: 'view_roles',
    EDIT: 'edit_roles',
    DELETE: 'delete_roles',
  },

  // Role Permissions entity
  ROLE_PERMISSIONS: {
    CREATE: 'create_role_permissions',
    VIEW: 'view_role_permissions',
    EDIT: 'edit_role_permissions',
    DELETE: 'delete_role_permissions',
  },
  SCHOOLS_TRACKING: {
    CREATE: 'create_schools_tracking',
    VIEW: 'view_schools_tracking',
    EDIT: 'edit_schools_tracking',
    DELETE: 'delete_schools_tracking',
  },

  SERVICES: {
    CREATE: 'create_services',
    VIEW: 'view_services',
    EDIT: 'edit_services',
    DELETE: 'delete_services',
  },

  // Appointments entity
  APPOINTMENTS: {
    CREATE: 'create_appointments',
    VIEW: 'view_appointments',
    EDIT: 'edit_appointments',
    DELETE: 'delete_appointments',
  },

  // Courses entity
  COURSES: {
    CREATE: 'create_courses',
    VIEW: 'view_courses',
    EDIT: 'edit_courses',
    DELETE: 'delete_courses',
  },

  COURSE_LESSONS: {
    CREATE: 'create_course_lessons',
    VIEW: 'view_course_lessons',
    EDIT: 'edit_course_lessons',
    DELETE: 'delete_course_lessons',
  },

  COURSE_ENROLLMENTS: {
    CREATE: 'create_course_enrollments',
    VIEW: 'view_course_enrollments',
    EDIT: 'edit_course_enrollments',
    DELETE: 'delete_course_enrollments',
  },

  COURSE_ASSESSMENTS: {
    CREATE: 'create_course_assessments',
    VIEW: 'view_course_assessments',
    EDIT: 'edit_course_assessments',
    DELETE: 'delete_course_assessments',
  },

  COURSE_COMMENTS: {
    MODERATE: 'moderate_course_comments',
  },

  COURSE_LESSON_PROGRESS: {
    CREATE: 'create_course_lesson_progress',
    VIEW: 'view_course_lesson_progress',
    EDIT: 'edit_course_lesson_progress',
    DELETE: 'delete_course_lesson_progress',
  },

  // Audit Logs entity
  AUDIT_LOGS: {
    CREATE: 'create_audit_logs',
    VIEW: 'view_audit_logs',
    EDIT: 'edit_audit_logs',
    DELETE: 'delete_audit_logs',
  },

  RESPONSIBILITIES: {
    CREATE: 'create_responsibilities',
    VIEW: 'view_responsibilities',
    EDIT: 'edit_responsibilities',
    DELETE: 'delete_responsibilities',
  },

  AUDITS: {
    CREATE: 'create_audits',
    VIEW: 'view_audits',
    EDIT: 'edit_audits',
    DELETE: 'delete_audits',
    VIEW_ALL: 'view_all_audits', // Ver auditorías de todos los equipos
    MANAGE_CATEGORIES: 'manage_audit_categories'
  },

  DISTRICTS: {
    CREATE: 'create_districts',
    VIEW: 'view_districts',
    EDIT: 'edit_districts',
    DELETE: 'delete_districts',
  },
  COMMUNICATION_TEMPLATES: {
    CREATE: 'create_communication_templates',
    VIEW: 'view_communication_templates',
    EDIT: 'edit_communication_templates',
    DELETE: 'delete_communication_templates',
  },
  FOLDERS: {
    CREATE: 'create_folders',
    VIEW: 'view_folders',
    EDIT: 'edit_folders',
    DELETE: 'delete_folders',
  },
  FILES: {
    CREATE: 'create_files',
    VIEW: 'view_files',
    EDIT: 'edit_files',
    DELETE: 'delete_files',
  },

  // Database backups entity — also requires the acting user to have is_system: true
  BACKUPS: {
    CREATE: 'create_backups',
    VIEW: 'view_backups',
    DELETE: 'delete_backups',
  },

  // Tasks entity
  TASKS: {
    CREATE: 'create_tasks',
    VIEW: 'view_tasks',
    EDIT: 'edit_tasks',
    DELETE: 'delete_tasks',
    MANAGE_TAGS: 'manage_task_tags',
  },

  // Daily Verses (Platform Global)
  DAILY_VERSES: {
    VIEW: 'daily_verses.view',
    CREATE: 'daily_verses.create',
    ASSIGN: 'daily_verses.assign',
    APPROVE: 'daily_verses.approve',
    REASSIGN: 'daily_verses.reassign',
    SETTINGS: 'daily_verses.settings',
    STATS: 'daily_verses.stats',
    DELETE: 'daily_verses.delete',
  },

  // Prayer Requests entity
  PRAYER_REQUESTS: {
    VIEW: 'view_prayer_requests',
    CREATE: 'create_prayer_requests',
    EDIT: 'edit_prayer_requests',
    DELETE: 'delete_prayer_requests',
    MODERATE: 'moderate_prayer_requests',
  },

  // Kids check-in
  KIDS_CHECKIN: {
    VIEW: 'view_kids_checkin',
    OPERATE: 'operate_kids_checkin',
    APPROVE: 'approve_kids_pickups',
    MANAGE: 'manage_kids_checkin',
  },

  // Small Groups entity
  SMALL_GROUPS: {
    VIEW: 'view_small_groups',
    CREATE: 'create_small_groups',
    EDIT: 'edit_small_groups',
    DELETE: 'delete_small_groups',
    MANAGE_SESSIONS: 'manage_small_group_sessions',
  },

  // Reading Plans entity
  READING_PLANS: {
    VIEW: 'view_reading_plans',
    CREATE: 'create_reading_plans',
    EDIT: 'edit_reading_plans',
    DELETE: 'delete_reading_plans',
  },
  DAILY_CHALLENGES: {
    VIEW: 'view_daily_challenges',
    CREATE: 'create_daily_challenges',
    EDIT: 'edit_daily_challenges',
    DELETE: 'delete_daily_challenges',
    STATS: 'view_daily_challenge_stats',
  },

  // Word search (global worlds, levels and theme bank)
  WORD_SEARCH: {
    VIEW: 'view_word_search',
    MANAGE: 'manage_word_search',
  },

  // Sermons entity
  SERMONS: {
    VIEW: 'view_sermons',
    CREATE: 'create_sermons',
    EDIT: 'edit_sermons',
    DELETE: 'delete_sermons',
  },

  // Pastoral visits entity
  PASTORAL_VISITS: {
    VIEW: 'view_pastoral_visits',
    CREATE: 'create_pastoral_visits',
    EDIT: 'edit_pastoral_visits',
    DELETE: 'delete_pastoral_visits',
  },

  // Testimonies entity
  TESTIMONIES: {
    VIEW: 'view_testimonies',
    MODERATE: 'moderate_testimonies',
    DELETE: 'delete_testimonies',
  },

  // Worship ministry module
  WORSHIP: {
    VIEW: 'view_worship',
    MANAGE: 'manage_worship',
    MANAGE_ORGANIZERS: 'manage_worship_organizers',
  },

  // Chat stickers
  STICKERS: {
    MANAGE: 'manage_stickers',
  },
} as const;