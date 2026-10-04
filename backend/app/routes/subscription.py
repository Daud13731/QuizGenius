"""Subscription usage for the signed-in user.

Read-only: this router reports real usage and never changes a plan. Plan
changes stay a manual, verified action handled by the QuizGenius team.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import SubscriptionUsageResponse
from app.services.usage import get_usage
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/v1/subscription", tags=["Subscription"])


@router.get("/usage", response_model=SubscriptionUsageResponse)
def read_usage(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Real monthly usage for the authenticated user.

    The user is taken from the bearer token only - a user id supplied by the
    client is never trusted, so nobody can read someone else's usage.
    """
    return get_usage(db, current_user)
