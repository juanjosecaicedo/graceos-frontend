// src/repositories/auditRepository.ts
import { NewAuditCategory, auditCategories, NewMemberAudit, memberAudits, NewAuditSchedule, auditSchedules } from "@/drizzle/schema"
import { BaseRepository } from "@/lib/baseRepository"

class AuditCategoriesRepositoryClass extends BaseRepository<typeof auditCategories, NewAuditCategory, any> {
  constructor() {
    super(auditCategories, auditCategories.id)
  }
}

class MemberAuditsRepositoryClass extends BaseRepository<typeof memberAudits, NewMemberAudit, any> {
  constructor() {
    super(memberAudits, memberAudits.id)
  }
}

class AuditSchedulesRepositoryClass extends BaseRepository<typeof auditSchedules, NewAuditSchedule, any> {
  constructor() {
    super(auditSchedules, auditSchedules.id)
  }
}

export const AuditCategoriesRepository = new AuditCategoriesRepositoryClass()
export const MemberAuditsRepository = new MemberAuditsRepositoryClass()
export const AuditSchedulesRepository = new AuditSchedulesRepositoryClass()

// Exportar repositorio principal para compatibilidad con servicios
export const AuditRepository = MemberAuditsRepository