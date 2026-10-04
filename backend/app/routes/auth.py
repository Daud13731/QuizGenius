import io
import datetime

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from PIL import Image, ImageOps, UnidentifiedImageError
import random
import string
from app.database import get_db
from app.models import User
from app.schemas import (
    QuizPreferencesUpdate,
    Token,
    UserCreate,
    UserLogin,
    UserProfileUpdate,
    UserResponse,
    PasswordChangeRequest,
)
from app.utils.auth import get_password_hash, verify_password, create_access_token, get_current_user
from app.plans import resolve_plan_id

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])

# Profile photo rules: only real image formats, original upload capped at 5 MB.
MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024
ALLOWED_IMAGE_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}
# Permanent storage size: a 512x512 JPEG avatar is plenty and keeps the row small.
PROFILE_IMAGE_SIZE = 512
MIN_PASSWORD_LENGTH = 6


def _process_profile_image(raw: bytes) -> bytes:
    """Validate, center-crop and compress an uploaded image into a square JPEG."""
    try:
        image = Image.open(io.BytesIO(raw))
        image_format = (image.format or "").upper()
        if image_format not in ALLOWED_IMAGE_FORMATS:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, PNG or WEBP images are allowed",
            )
        image.load()
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, ValueError):
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid image")

    # Flatten transparency (PNG/WEBP) so JPEG output stays correct.
    if image.mode in ("RGBA", "LA", "P"):
        image = image.convert("RGBA")
        background = Image.new("RGB", image.size, (255, 255, 255))
        background.paste(image, mask=image.split()[-1])
        image = background
    elif image.mode != "RGB":
        image = image.convert("RGB")

    # Square crop biased slightly upward, so faces are not cut off.
    fitted = ImageOps.fit(
        image,
        (PROFILE_IMAGE_SIZE, PROFILE_IMAGE_SIZE),
        method=Image.LANCZOS,
        centering=(0.5, 0.35),
    )

    buffer = io.BytesIO()
    fitted.save(buffer, format="JPEG", quality=85, optimize=True)
    return buffer.getvalue()

def _generate_student_id(db: Session) -> str:
    for _ in range(20):
        sid = "STU-" + "".join(random.choices(string.digits, k=4))
        exists = db.query(User).filter(User.student_id == sid).first()
        if not exists:
            return sid
    raise HTTPException(status_code=500, detail="Could not generate unique student ID")


def _photo_version_token_from_str(value: str) -> str:
    """Digits-only stamp of a version string, so the client's ISO formatting and
    the server's isoformat() compare equal regardless of separators/suffixes."""
    return "".join(ch for ch in (value or "") if ch.isdigit())


def _photo_version_token(updated_at) -> str:
    """Digits-only stamp of when the stored photo last changed."""
    if not updated_at:
        return ""
    return _photo_version_token_from_str(updated_at.isoformat())

@router.post("/register", response_model=UserResponse)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    # Check if user exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    if user_data.role not in ["teacher", "student"]:
        raise HTTPException(status_code=400, detail="Invalid role")

    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        hashed_password=hashed_password,
        role=user_data.role,
        university=user_data.university,
        department=user_data.department,
        subject=user_data.subject,
        roll_number=user_data.roll_number,
        batch=user_data.batch,
    )
    if user_data.role == "student" and not new_user.student_id:
        new_user.student_id = _generate_student_id(db)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=Token)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    # Built as a plain dict so the read-only plan resolution never marks the
    # user row dirty. UserResponse coerces a missing plan to FREE.
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role.value,
        "university": current_user.university,
        "department": current_user.department,
        "subject": current_user.subject,
        "roll_number": current_user.roll_number,
        "batch": current_user.batch,
        "student_id": current_user.student_id,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "subscription_plan": resolve_plan_id(current_user),
        "has_profile_picture": current_user.has_profile_picture,
        "profile_picture_updated_at": current_user.profile_picture_updated_at,
    }


@router.patch("/me", response_model=UserResponse)
def update_profile(
    profile_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update the signed-in user's own profile. Email/role are not editable."""
    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if profile_data.full_name is not None:
        full_name = profile_data.full_name.strip()
        if not full_name:
            raise HTTPException(status_code=400, detail="Full name cannot be empty")
        user.full_name = full_name
    if profile_data.university is not None:
        user.university = profile_data.university.strip() or None
    if profile_data.department is not None:
        user.department = profile_data.department.strip() or None

    db.commit()
    db.refresh(user)
    return user


@router.patch("/me/quiz-preferences", response_model=UserResponse)
def update_quiz_preferences(
    preferences: QuizPreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Persist the teacher's default quiz-generation values."""
    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    data = preferences.model_dump(exclude_none=True)
    if not data:
        raise HTTPException(status_code=400, detail="No preferences provided")

    allowed_difficulties = {"easy", "medium", "hard", "mixed"}
    for field, value in data.items():
        if field == "default_difficulty":
            if value not in allowed_difficulties:
                raise HTTPException(status_code=400, detail="Invalid difficulty")
            setattr(user, field, value)
        elif field == "default_time_limit":
            if not 5 <= int(value) <= 180:
                raise HTTPException(status_code=400, detail="Time limit must be between 5 and 180 minutes")
            setattr(user, field, int(value))
        else:
            if not 0 <= int(value) <= 50:
                raise HTTPException(status_code=400, detail="Question counts must be between 0 and 50")
            setattr(user, field, int(value))

    db.commit()
    db.refresh(user)
    return user


@router.post("/change-password")
def change_password(
    payload: PasswordChangeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(payload.current_password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    new_password = payload.new_password.strip()
    if len(new_password) < MIN_PASSWORD_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"New password must be at least {MIN_PASSWORD_LENGTH} characters",
        )

    user.hashed_password = get_password_hash(new_password)
    db.commit()
    return {"message": "Password updated successfully"}


@router.post("/profile-picture", response_model=UserResponse)
async def upload_profile_picture(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Store one optimized profile photo for the signed-in user, replacing any previous one."""
    if (file.content_type or "").lower() not in ALLOWED_IMAGE_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, PNG or WEBP images are allowed")

    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="The uploaded file is empty")
    if len(raw) > MAX_PROFILE_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image must be 5 MB or smaller")

    processed = _process_profile_image(raw)

    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Single photo per user: this replaces the previous image, no extra rows/files.
    user.profile_picture = processed
    user.profile_picture_mime = "image/jpeg"
    user.profile_picture_updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(user)
    return user


@router.get("/profile-picture")
def get_profile_picture(
    user_id: Optional[int] = None,
    v: Optional[str] = None,
    current_user: User = Depends(get_current_user),
):
    """Serve the signed-in user's stored profile photo.

    The response is per account, so it must never be reusable by anyone else:

    * the URL carries the account id and the photo version
      (`?user_id=24&v=<version stamp>`), so every account/version has its own
      distinct URL;
    * `no-store` keeps the bytes out of the browser cache entirely;
    * `Vary: Authorization` scopes any cache that does store it to the session.

    Both query values are cache keys only. The bytes always come from the user
    resolved from the bearer token, and a query that does not match that user is
    rejected, so no request can read another account's photo.
    """
    if not current_user.profile_picture:
        raise HTTPException(status_code=404, detail="No profile photo uploaded")

    if user_id is not None and user_id != current_user.id:
        raise HTTPException(status_code=404, detail="No profile photo uploaded")

    if v and _photo_version_token(current_user.profile_picture_updated_at) != _photo_version_token_from_str(v):
        raise HTTPException(status_code=404, detail="Profile photo version is out of date")

    return Response(
        content=bytes(current_user.profile_picture),
        media_type=current_user.profile_picture_mime or "image/jpeg",
        headers={
            # Never stored: a shared, cacheable URL used to let one account's
            # photo be replayed to the next account that requested it.
            "Cache-Control": "private, no-store, max-age=0",
            "Vary": "Authorization",
            "Content-Disposition": "inline",
        },
    )


@router.delete("/profile-picture")
def delete_profile_picture(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.profile_picture = None
    user.profile_picture_mime = None
    user.profile_picture_updated_at = None
    db.commit()
    return JSONResponse(content={"message": "Profile photo removed"})
