import type { MemberLookupData } from '../api-client/members'

const COOKIE_NAME = 'public_member_session'
const LOCAL_STORAGE_KEY = 'public_member_session'

export function getPublicMemberSession(): MemberLookupData | null {
  if (typeof window === 'undefined') return null

  try {
    // Try cookie first
    const match = document.cookie.match(new RegExp('(^| )' + COOKIE_NAME + '=([^;]+)'))
    if (match && match[2]) {
      const decoded = decodeURIComponent(match[2])
      return JSON.parse(decoded) as MemberLookupData
    }

    // Fallback to localStorage
    const local = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (local) {
      return JSON.parse(local) as MemberLookupData
    }
  } catch (err) {
    console.error('Error parsing public member session:', err)
  }

  return null
}

export function setPublicMemberSession(member: MemberLookupData): void {
  if (typeof window === 'undefined') return

  try {
    const jsonStr = JSON.stringify(member)
    const encoded = encodeURIComponent(jsonStr)
    // 7 days expiration
    const maxAge = 60 * 60 * 24 * 7
    document.cookie = `${COOKIE_NAME}=${encoded}; path=/; max-age=${maxAge}; SameSite=Lax`
    localStorage.setItem(LOCAL_STORAGE_KEY, jsonStr)
  } catch (err) {
    console.error('Error setting public member session:', err)
  }
}

export function clearPublicMemberSession(): void {
  if (typeof window === 'undefined') return

  try {
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`
    localStorage.removeItem(LOCAL_STORAGE_KEY)
  } catch (err) {
    console.error('Error clearing public member session:', err)
  }
}
