from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session, selectinload

from app import models, schemas
from app.database import get_db
from app.dependencies import get_current_user
from app.timeutils import utc_now

router = APIRouter(tags=["bookings"])


@router.post(
    "/api/events/{event_id}/book",
    response_model=schemas.BookingOut,
    status_code=status.HTTP_201_CREATED,
)
def book_tickets(
    event_id: int,
    payload: schemas.BookingCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    event = db.get(models.Event, event_id)
    if event is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")

    if event.starts_at <= utc_now():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Event has already started")

    # One atomic statement: take the seats only if enough are still left.
    result = db.execute(
        update(models.Event)
        .where(
            models.Event.id == event_id,
            models.Event.seats_available >= payload.tickets,
        )
        .values(seats_available=models.Event.seats_available - payload.tickets)
    )
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Not enough seats available")

    booking = models.Booking(
        user_id=current_user.id,
        event_id=event_id,
        tickets=payload.tickets,
        total_price=round(event.ticket_price * payload.tickets, 2),
        status="confirmed",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking

@router.get("/api/bookings/me", response_model=list[schemas.BookingDetailOut])
def my_bookings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """The logged-in user's bookings, newest first, each with its event."""
    query = (
        select(models.Booking)
        .where(models.Booking.user_id == current_user.id)
        .options(selectinload(models.Booking.event))
        .order_by(models.Booking.booked_at.desc(), models.Booking.id.desc())
    )
    return list(db.scalars(query))


