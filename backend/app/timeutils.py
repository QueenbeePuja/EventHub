from datetime import datetime, timezone


def utc_now() -> datetime:
    """Current time as naive UTC, matching how datetimes are stored in the database."""
    return datetime.now(timezone.utc).replace(tzinfo=None)