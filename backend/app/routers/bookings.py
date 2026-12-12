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

@router.post("/api/bookings/{booking_id}/cancel", response_model=schemas.BookingDetailOut)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    booking = db.get(models.Booking, booking_id)
    if booking is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Booking not found")

    if booking.user_id != current_user.id:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN, "You can only cancel your own bookings"
        )

    if booking.status == "cancelled":
        raise HTTPException(status.HTTP_409_CONFLICT, "Booking is already cancelled")

    if booking.event.starts_at <= utc_now():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Event has already started")

    # Flip the status only if it is still 'confirmed', so that two simultaneous
    # cancel requests can never both return the seats.
    result = db.execute(
        update(models.Booking)
        .where(models.Booking.id == booking_id, models.Booking.status == "confirmed")
        .values(status="cancelled")
    )
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Booking is already cancelled")

    db.execute(
        update(models.Event)
        .where(models.Event.id == booking.event_id)
        .values(seats_available=models.Event.seats_available + booking.tickets)
    )
    db.commit()
    db.refresh(booking)
    return booking


