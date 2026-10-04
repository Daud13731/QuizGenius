"""Server-side subscription quota accounting.

Usage is derived from real database records rather than a counter, so it can
never drift and it survives refresh, logout/login, browser restarts and
different devices:

    teacher -> Quiz rows created by that teacher in the current month
    student -> QuizAttempt rows that student COMPLETED in the current month

Because a row only exists after the work succeeded, a failed generation, a
failed submission or an abandoned attempt consumes nothing.

A period can also carry a recorded reset (see UsagePeriodReset), which forgives
units that were already consumed without deleting the records behind them.
"""
from datetime import datetime

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Quiz, QuizAttempt, UsagePeriodReset, User, UserRole
from app.plans import (
    PLAN_MONTHLY_PRICES,
    PLAN_NAMES,
    limit_message,
    plan_quiz_limit,
    resolve_plan_id,
    usage_unit,
)

# HTTP 402 Payment Required separates "you are out of quota" from every other
# failure, so the frontend can show the upgrade prompt instead of a generic error.
QUOTA_EXCEEDED_STATUS = 402


def current_period_start(now: datetime = None) -> datetime:
    """First instant of the current monthly billing period (UTC)."""
    now = now or datetime.utcnow()
    return now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)


def is_student(user) -> bool:
    return getattr(user.role, "value", user.role) == "student"


def reset_offset(db: Session, user, since: datetime) -> int:
    """Units forgiven for this user in this exact billing period.

    Matched on the period start rather than "the current month", so a reset
    recorded for one month can never discount a later one. Returns 0 when no
    reset exists, which is the case for every normal account.
    """
    total = db.query(func.coalesce(func.sum(UsagePeriodReset.used_offset), 0)).filter(
        UsagePeriodReset.user_id == user.id,
        UsagePeriodReset.period_start == since,
    ).scalar() or 0
    return max(0, int(total))


def count_usage(db: Session, user, since: datetime) -> int:
    """Real records consumed by this user in the current period."""
    if is_student(user):
        # Only a submitted attempt counts. Merely opening a quiz, refreshing,
        # revisiting a result or re-reading results never adds usage.
        raw = db.query(func.count(QuizAttempt.id)).filter(
            QuizAttempt.student_id == user.id,
            QuizAttempt.is_completed == True,
            QuizAttempt.completed_at >= since,
        ).scalar() or 0
    else:
        # A quiz counts only once it exists, i.e. after generation succeeded.
        raw = db.query(func.count(Quiz.id)).filter(
            Quiz.creator_id == user.id,
            Quiz.created_at >= since,
        ).scalar() or 0

    # Never report negative usage if a period somehow outruns its reset.
    return max(0, raw - reset_offset(db, user, since))


def get_usage(db: Session, user) -> dict:
    """Full usage payload for the signed-in user."""
    since = current_period_start()
    plan_id = resolve_plan_id(user)
    limit = plan_quiz_limit(user)
    used = count_usage(db, user, since)
    unit = usage_unit(user.role)
    return {
        "plan": plan_id,
        "plan_name": PLAN_NAMES[plan_id],
        "monthly_limit": limit,
        "used": used,
        "remaining": max(0, limit - used),
        "unit": unit,
        "period_start": since.strftime("%Y-%m-%d"),
        "monthly_price": PLAN_MONTHLY_PRICES[plan_id],
    }


def quota_error(db: Session, user):
    """Build the 402 the frontend uses to render the upgrade prompt."""
    usage = get_usage(db, user)
    return HTTPException(
        status_code=QUOTA_EXCEEDED_STATUS,
        detail={
            "message": limit_message(user.role),
            "usage_text": (
                f"You have used {usage['used']} of {usage['monthly_limit']} "
                f"{usage['unit']} this month."
            ),
            "plan": usage["plan"],
            "plan_name": usage["plan_name"],
            "limit": usage["monthly_limit"],
            "used": usage["used"],
            "remaining": usage["remaining"],
            "unit": usage["unit"],
        },
    )


def check_quota(db: Session, user) -> None:
    """Raise 402 when the user is already at their monthly limit.

    This is a pre-check for fast feedback. It deliberately does not consume
    anything: usage only ever moves when a real record is written.
    """
    if count_usage(db, user, current_period_start()) >= plan_quiz_limit(user):
        raise quota_error(db, user)


def lock_and_check_quota(db: Session, user) -> None:
    """Authoritative quota check for the moment usage is about to be recorded.

    Locks the user's row first so two simultaneous requests cannot both pass
    the check. On PostgreSQL the second request blocks until the first commits
    and then counts with a fresh snapshot; on SQLite writes are already
    serialised. Call this in the same transaction that writes the usage row.
    """
    # The authenticated user is resolved by the auth dependency, which uses its
    # own session. Read the locked row from *this* session so the plan is taken
    # from the row we just locked instead of refreshing across sessions.
    locked = db.query(User).filter(User.id == user.id).with_for_update().first()
    account = locked if locked is not None else user
    if count_usage(db, account, current_period_start()) >= plan_quiz_limit(account):
        raise quota_error(db, account)


def reset_period_usage(
    db: Session,
    user,
    to_used: int = 0,
    period_start: datetime = None,
    note: str = None,
) -> int:
    """Record a quota reset for one user in one billing period.

    This is the only supported way to clear usage, because usage is derived
    from real records: instead of deleting quizzes, attempts or results, the
    units already consumed are forgiven in a ledger row and subtracted on read.
    Nothing under the usage is touched, so the data stays intact and the reset
    is exactly reversible by deleting the ledger row.

    Safe to run more than once for the same period - the offset only ever grows
    to reach the target and is never reduced, so repeated calls cannot inflate
    the allowance beyond what was already forgiven.

    Returns the offset now in force for the period.
    """
    since = period_start or current_period_start()

    existing = reset_offset(db, user, since)
    used = count_usage(db, user, since)
    # Undo the existing offset to get the real record count, then forgive
    # everything above the requested target.
    required = (used + existing) - max(0, to_used)
    new_offset = max(existing, required)

    row = db.query(UsagePeriodReset).filter(
        UsagePeriodReset.user_id == user.id,
        UsagePeriodReset.period_start == since,
    ).first()

    if row is None:
        row = UsagePeriodReset(
            user_id=user.id,
            period_start=since,
            used_offset=new_offset,
            note=note,
        )
        db.add(row)
    else:
        row.used_offset = new_offset
        if note:
            row.note = note

    db.commit()
    return new_offset
