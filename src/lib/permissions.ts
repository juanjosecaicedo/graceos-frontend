/**
 * Permission constants for all entities in the system
 * Each entity has standard CRUD permissions: create, view, edit, delete
 */
export const PERMISSIONS = {
  //Dashboard

  DASHBOARD: {
    VIEW: 'view_dashboard'
  },

  //Settings
  SETTINGS: {
    VIEW: 'view_settings',
    EDIT: 'edit_settings',
  },

  JOBS: {
    VIEW: 'view_jobs',
    EDIT: 'edit_jobs',
    DELETE: 'delete_jobs',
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

  // Members entity
  MEMBERS: {
    CREATE: 'create_members',
    VIEW: 'view_members',
    EDIT: 'edit_members',
    DELETE: 'delete_members',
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

  // Courses entity
  COURSES: {
    CREATE: 'create_courses',
    VIEW: 'view_courses',
    EDIT: 'edit_courses',
    DELETE: 'delete_courses',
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

  COMMERCIAL_USERS: {
    CREATE: 'create_commercial_users',
    VIEW: 'view_commercial_users',
    EDIT: 'edit_commercial_users',
    DELETE: 'delete_commercial_users',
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
  INVOICES: {
    CREATE: 'create_invoices',
    VIEW: 'view_invoices',
    EDIT: 'edit_invoices',
    DELETE: 'delete_invoices',
  },
  EXPORTS: {
    VIEW: 'view_exports',
  },

  // Feedback entity — any authenticated user can create; admins can view/edit
  FEEDBACKS: {
    CREATE: 'create_feedbacks',
    VIEW: 'view_feedbacks',
    EDIT: 'edit_feedbacks',
    DELETE: 'delete_feedbacks',
  },

  EVENT_COLLECTIONS: {
    CREATE: 'create_event_collections',
    VIEW: 'view_event_collections',
    EDIT: 'edit_event_collections',
    DELETE: 'delete_event_collections',
  },

} as const;