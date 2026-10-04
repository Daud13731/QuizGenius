import { useRef, useState, type ReactNode } from 'react'
import { Camera, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import { api } from '../../utils/api'
import { clearProfilePhotoCache } from '../../utils/profilePhoto'
import UserAvatar from '../UserAvatar'
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_PROFILE_IMAGE_BYTES,
  settingsCardClass,
  settingsInlineButtonClass,
  settingsInlineDangerButtonClass,
  settingsSpinnerClass,
} from './settingsTheme'

interface ProfilePhotoCardProps {
  fullName: string
  roleLabel: string
  email?: string | null
  /** Optional badge row under the email, e.g. a read-only student ID. */
  meta?: ReactNode
  className?: string
}

/**
 * Identity card with a working profile-photo control.
 *
 * Uses the same authenticated endpoints as the Teacher Settings page
 * (POST/DELETE /auth/profile-picture), so the photo is stored on the account and
 * survives refresh and logout/login. `UserAvatar` reads the stored bytes, so the
 * upload also updates every avatar that renders the signed-in user (dashboard
 * sidebar, mobile bar) once the cache is dropped.
 *
 * The API is always called without an id: the backend resolves the user from
 * the bearer token, so one account can never write to another.
 */
export default function ProfilePhotoCard({
  fullName,
  roleLabel,
  email,
  meta,
  className = '',
}: ProfilePhotoCardProps) {
  const { user, refreshUser } = useAuth()
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePhotoSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Reset so selecting the same file again still fires a change event.
    event.target.value = ''
    if (!file) return

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Please choose a JPG, PNG or WEBP image.')
      return
    }
    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      toast.error('Image must be 5 MB or smaller.')
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    setUploadingPhoto(true)
    try {
      await api.post('/auth/profile-picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      // Drop the cached blob so the new photo is fetched immediately.
      clearProfilePhotoCache()
      await refreshUser()
      toast.success('Profile photo updated successfully.')
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || 'Could not upload the photo. Please try again.'
      )
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleRemovePhoto = async () => {
    try {
      await api.delete('/auth/profile-picture')
      clearProfilePhotoCache()
      await refreshUser()
      toast.success('Profile photo removed.')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Could not remove the photo.')
    }
  }

  return (
    <section className={`${settingsCardClass} ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="relative w-fit">
          <UserAvatar className="w-20 h-20" textClassName="text-2xl" />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingPhoto}
            title="Change photo"
            aria-label="Change photo"
            className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#6366F1] border-2 border-[#0D0D14] flex items-center justify-center text-white transition hover:bg-[#4F46E5] disabled:opacity-60"
          >
            <Camera className="w-4 h-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handlePhotoSelected}
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-white truncate">{fullName}</h2>
          <p className="text-sm text-[#6366F1] font-medium">{roleLabel}</p>
          <p className="mt-0.5 text-sm text-[#94A3B8] truncate">{email}</p>

          {meta}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              className={settingsInlineButtonClass}
            >
              {uploadingPhoto ? (
                <>
                  <span className={`w-3.5 h-3.5 ${settingsSpinnerClass}`} />
                  Uploading...
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  Change Photo
                </>
              )}
            </button>
            {user?.has_profile_picture && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className={settingsInlineDangerButtonClass}
              >
                <Trash2 className="w-4 h-4" />
                Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-[#64748B]">
            JPG, PNG or WEBP up to 5 MB. Stored on your account.
          </p>
        </div>
      </div>
    </section>
  )
}