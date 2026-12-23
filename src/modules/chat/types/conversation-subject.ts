/** Lo que tiene un chat de servicio, equipo o evento, para su subtítulo. */
export interface ConversationSubjectMeta {
  starts_at?: string | null;
  people_count?: number | null;
  color?: string | null;
  church_name?: string | null;
}

export interface ConversationSubject {
  type: string;
  id: number;
  meta?: ConversationSubjectMeta | null;
}
