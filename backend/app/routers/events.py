from datetime import date, datetime, time, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.dependencies import get_current_user, require_admin
from app.timeutils import utc_now

router = APIRouter(prefix="/api/events", tags=["events"])


def _upcoming_events():
    """Base query: events that have not started yet."""
    return select(models.Event).where(models.Event.starts_at > utc_now())


def _get_event_or_404(db: Session, event_id: int) -> models.Event:
    event = db.get(models.Event, event_id)
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )
    return event


def _ensure_code_is_free(db: Session, code: str, exclude_event_id: int | None = None):
    """Reject a code that another event already uses."""
    query = select(models.Event).where(models.Event.code == code)
    if exclude_event_id is not None:
        query = query.where(models.Event.id != exclude_event_id)
    if db.scalar(query):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Event code already exists",
        )


@router.post("", response_model=schemas.EventOut, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: schemas.EventCreate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    _ensure_code_is_free(db, payload.code)

    event = models.Event(**payload.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.get("", response_model=list[schemas.EventOut])
def list_events(
    db: Session = Depends(get_db),
    _user: models.User = Depends(get_current_user),
):
    query = _upcoming_events().order_by(models.Event.starts_at)
    return list(db.scalars(query))


@router.get("/search", response_model=list[schemas.EventOut])
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    from_date: date | None = None,
    to_date: date | None = None,
    db: Session = Depends(get_db),
    _user: models.User = Depends(get_current_user),
):
    """Search upcoming events. Every filter is optional and filters combine (AND)."""
    query = _upcoming_events()

    if name:
        query = query.where(models.Event.name.ilike(f"%{name}%"))
    if venue:
        query = query.where(models.Event.venue.ilike(f"%{venue}%"))
    if category:
        query = query.where(func.lower(models.Event.category) == category.lower())
    if min_price is not None:
        query = query.where(models.Event.ticket_price >= min_price)
    if max_price is not None:
        query = query.where(models.Event.ticket_price <= max_price)
    if from_date:
        query = query.where(
            models.Event.starts_at >= datetime.combine(from_date, time.min)
        )
    if to_date:
        # Inclusive: everything before midnight at the end of to_date.
        next_day = datetime.combine(to_date + timedelta(days=1), time.min)
        query = query.where(models.Event.starts_at < next_day)

    return list(db.scalars(query.order_by(models.Event.starts_at)))


@router.put("/{event_id}", response_model=schemas.EventOut)
def update_event(
    event_id: int,
    payload: schemas.EventUpdate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    event = _get_event_or_404(db, event_id)
    _ensure_code_is_free(db, payload.code, exclude_event_id=event_id)

    for field, value in payload.model_dump().items():
        setattr(event, field, value)
    db.commit()
    db.refresh(event)
    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    event = _get_event_or_404(db, event_id)

    booking_count = db.scalar(
        select(func.count())
        .select_from(models.Booking)
        .where(models.Booking.event_id == event_id)
    )
    if booking_count:
        raise HTTPException(
            status.HTTP_409_CONFLICT, "Cannot delete an event that has bookings"
        )

    db.delete(event)
    db.commit()


@router.post("/{event_id}/add-seats", response_model=schemas.EventOut)
def add_seats(
    event_id: int,
    payload: schemas.AddSeats,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin),
):
    event = _get_event_or_404(db, event_id)
    event.seats_available += payload.seats
    db.commit()
    db.refresh(event)
    return event





