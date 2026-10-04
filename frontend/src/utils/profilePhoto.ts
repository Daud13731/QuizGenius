import { api, getSessionToken } from './api'

interface CachedPhoto {
  url: string
  /**
   * Auth header the bytes were fetched with. A blob URL is only meaningful for
   * the session that created it, so a cached photo is never handed to another
   * session even for the same account.
   */
  token: string | null
}

/**
 * Profile photos live in the database and are served by an authenticated
 * endpoint, so <img src> cannot load them directly (it cannot send the Bearer
 * token). This helper fetches the bytes with the API client and hands back a
 * blob URL, cached per ACCOUNT (id + photo version), so the image is downloaded
 * once per session and automatically reloads after a new upload.
 *
 * The blob URL is only a display cache - the permanent copy is server-side, so
 * the photo survives refresh, logout/login and browser or machine restarts.
 *
 * Nothing here is keyed by role, browser or a shared localStorage slot: every
 * entry belongs to one user id and is only ever served to that user's session.
 */
const photoCache = new Map<string, CachedPhoto>()

function currentToken(): string | null {
  // Same source the request interceptor uses, so this really is the account the
  // request is sent as - not merely the last token React state held.
  return getSessionToken()
}

/** Cache key for one account's stored photo. Requires a concrete user id. */
export function profilePhotoCacheKey(userId: number, version?: string | null): string {
  return `${userId}:${version || 'v1'}`
}

/**
 * Drop every cached blob and revoke its URL.
 *
 * Called when an upload replaces a photo and whenever the session ends or
 * changes account, so no blob from a previous user survives into another one.
 */
export function resetProfilePhotoCache(): void {
  photoCache.forEach((entry) => URL.revokeObjectURL(entry.url))
  photoCache.clear()
}

/** Same operation, kept under the name the settings screens already call. */
export const clearProfilePhotoCache = resetProfilePhotoCache

export async function fetchProfilePhotoUrl(
  userId?: number,
  version?: string | null
): Promise<string | null> {
  // Without a concrete account id there is nothing safe to request: the server
  // would answer for whichever user the current token belongs to, which is how
  // one account's photo ends up rendered for another. No id means no fetch.
  if (typeof userId !== 'number') return null

  const requestToken = currentToken()
  if (!requestToken) return null

  const key = profilePhotoCacheKey(userId, version)
  const cached = photoCache.get(key)
  if (cached) {
    if (cached.token === requestToken) return cached.url
    // Same account, different session: the old blob URL was revoked with that
    // session, so fetch this account's photo again for the current one.
    URL.revokeObjectURL(cached.url)
    photoCache.delete(key)
  }

  try {
    const response = await api.get('/auth/profile-picture', {
      responseType: 'blob',
      // Account- and version-specific URL. Every account/version pair has its own
      // URL, and the endpoint answers no-store, so one account's photo can never
      // be replayed from a cache to another account.
      params: { user_id: userId, v: version || undefined },
    })
    // The authenticated account can change while the request is in flight. The
    // bytes then belong to a different user, so they are discarded rather than
    // cached under the requested account.
    if (currentToken() !== requestToken) return null

    const url = URL.createObjectURL(response.data)
    photoCache.set(key, { url, token: requestToken })
    return url
  } catch (error) {
    // No photo stored yet, or the request failed: callers fall back to initials.
    return null
  }
}