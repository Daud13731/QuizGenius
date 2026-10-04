import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { fetchProfilePhotoUrl } from '../utils/profilePhoto'

interface UserAvatarProps {
  /** Tailwind sizing classes, e.g. "w-10 h-10". */
  className?: string
  /** Text size class for the initial fallback. */
  textClassName?: string
}

/**
 * Avatar for the signed-in account: the photo stored on the server for that
 * user when one exists, and their initial otherwise.
 *
 * The displayed photo is stored together with the id of the account it was
 * fetched for and is only rendered while that account is still signed in, so a
 * teacher's photo can never appear on a student's sidebar (or the reverse)
 * while accounts are being switched.
 */
export default function UserAvatar({
  className = 'w-10 h-10',
  textClassName = 'text-sm',
}: UserAvatarProps) {
  const { user } = useAuth()
  const [photo, setPhoto] = useState<{ userId: number; url: string } | null>(null)

  const userId = user?.id
  const hasPhoto = Boolean(user?.has_profile_picture)
  const version = user?.profile_picture_updated_at

  useEffect(() => {
    let active = true
    if (!hasPhoto || typeof userId !== 'number') {
      setPhoto(null)
      return () => {
        active = false
      }
    }
    fetchProfilePhotoUrl(userId, version).then((url) => {
      if (active) setPhoto(url ? { userId, url } : null)
    })
    return () => {
      active = false
    }
  }, [hasPhoto, version, userId])

  // Guard the render too: a photo loaded for a previous account is ignored the
  // moment the account changes, before its own photo has finished loading.
  const photoUrl = photo && photo.userId === userId ? photo.url : null

  const initial = (user?.full_name?.trim()?.[0] || 'T').toUpperCase()

  return (
    <div
      className={`${className} shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white font-semibold`}
    >
      {photoUrl ? (
        <img src={photoUrl} alt={user?.full_name || 'Profile'} className="w-full h-full object-cover" />
      ) : (
        <span className={textClassName}>{initial}</span>
      )}
    </div>
  )
}