
from datetime import datetime, timezone

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StrictInt,
    field_serializer,
    field_validator,
)

class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    role: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"

class EventCreate(BaseModel):
    code: str = Field(min_length=1, max_length=50)
    name: str = Field(min_length=1, max_length=200)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=50)
    starts_at: datetime
    ticket_price: float = Field(ge=0)
    seats_available: int = Field(ge=0)

    @field_validator("starts_at")
    @classmethod
    def convert_to_naive_utc(cls, value: datetime) -> datetime:
        """Store every datetime as UTC so comparisons are always consistent."""
        if value.tzinfo is not None:
            value = value.astimezone(timezone.utc).replace(tzinfo=None)
        return value


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    ticket_price: float
    seats_available: int

    @field_serializer("starts_at")
    def serialize_starts_at(self, value: datetime) -> str:
        """Send the time as UTC with a 'Z' so the frontend reads it correctly."""
        return value.replace(tzinfo=timezone.utc).isoformat().replace("+00:00", "Z")

class EventUpdate(EventCreate):
    """PUT replaces every field, so it accepts the same body as create."""


class AddSeats(BaseModel):
    seats: int = Field(gt=0)

class BookingCreate(BaseModel):
    # StrictInt: only a real whole number is accepted (not 1.5, "2" or "two").
    tickets: StrictInt = Field(ge=1)


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_id: int
    user_id: int
    tickets: int
    total_price: float
    booked_at: datetime
    status: str

    @field_serializer("booked_at")
    def serialize_booked_at(self, value: datetime) -> str:
        return value.replace(tzinfo=timezone.utc).isoformat().replace("+00:00", "Z")

class BookingDetailOut(BookingOut):
    """A booking together with the event it is for (for the My Bookings page)."""

    event: EventOut






    