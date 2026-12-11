from fastapi import FastAPI

app = FastAPI(title = "Event Ticket Booking System")

@app.get("/api/health")
def health_check():
    return {"status" : "ok"}