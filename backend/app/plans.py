"""Single source of truth for QuizGenius subscription plans.

Every plan limit in the backend is defined here. Routes and schemas import from
this module so a limit can never drift between the enforcement layer and the
usage that is displayed to the user.

These are MONTHLY QUIZ limits, not question limits:

    teacher -> successful AI quiz generations per month
    student -> completed quiz attempts per month

The number of questions inside a quiz is never limited by the subscription.
A free teacher may generate a 50-question quiz and it still costs one
generation, exactly like a 5-question quiz.
"""

# Ordered by tier so the frontend/API can present them consistently.
PLAN_IDS = ("free", "pro", "institution")

# Any user without a stored plan is treated as being on this plan.
DEFAULT_PLAN_ID = "free"

PLAN_NAMES = {
    "free": "FREE",
    "pro": "PRO",
    "institution": "INSTITUTION",
}

PLAN_MONTHLY_PRICES = {
    "free": 0,
    "pro": 1500,
    "institution": 3000,
}

# One number per plan applies to BOTH roles. Teachers spend it on quiz
# generations, students spend it on completed quiz attempts.
PLAN_QUIZ_LIMITS = {
    "free": 10,
    "pro": 40,
    "institution": 100,
}

# Labels used in the limit-reached messages, e.g.
# "You have used 10 of 10 quiz generations this month."
TEACHER_USAGE_UNIT = "quiz generations"
STUDENT_USAGE_UNIT = "quiz attempts"

TEACHER_LIMIT_MESSAGE = "Monthly quiz generation limit reached."
STUDENT_LIMIT_MESSAGE = "Monthly quiz attempt limit reached."


def resolve_plan_id(user) -> str:
    """Return the plan for a user, defaulting to FREE.

    Existing accounts were created before plans existed and have no stored
    value; they resolve to FREE rather than being rejected or rewritten.
    """
    raw = getattr(user, "subscription_plan", None)
    value = (raw or "").strip().lower()
    if value in PLAN_QUIZ_LIMITS:
        return value
    return DEFAULT_PLAN_ID


def plan_quiz_limit(user) -> int:
    """Monthly quiz allowance for the user's plan."""
    return PLAN_QUIZ_LIMITS[resolve_plan_id(user)]


def usage_unit(role) -> str:
    """Role-appropriate wording for the quota."""
    if getattr(role, "value", role) == "student":
        return STUDENT_USAGE_UNIT
    return TEACHER_USAGE_UNIT


def limit_message(role) -> str:
    if getattr(role, "value", role) == "student":
        return STUDENT_LIMIT_MESSAGE
    return TEACHER_LIMIT_MESSAGE
