
from pathlib import Path
import math

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, field_validator
from llist import sllist

app = FastAPI()

BASE_DIR = Path(__file__).resolve().parent.parent.parent
FRONTEND_DIR = BASE_DIR / "frontend" / "dist" / "frontend" / "browser"


class RunData(BaseModel):
    runs: list[list[float]]

    @field_validator("runs")
    @classmethod
    def validate_numbers(cls, runs):
        total = sum(len(run) for run in runs)

        if total == 0:
            raise ValueError("At least one number is required.")

        if total > 10000:
            raise ValueError("Maximum input size is 10,000 numbers.")

        if any(len(run) == 0 for run in runs):
            raise ValueError("Empty runs are not allowed.")

        for run in runs:
            for number in run:
                if not math.isfinite(number):
                    raise ValueError("All numbers must be finite.")

        return runs


@app.post("/decompose")
def receive_runs(data: RunData):
    linlists = []
    length = 0

    for run in data.runs:
        linlists.append(sllist(run))
        length += len(run)

    sortedlink = sllist()

    for r in range(length):
        key = None
        val = None

        for i in range(len(linlists)):
            if linlists[i].first is not None:
                if val is None or linlists[i].first.value < val:
                    key = i
                    val = linlists[i].first.value

        if key is None:
            break

        sortedlink.append(val)
        linlists[key].popleft()

    return {"sorted": list(sortedlink)}


app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
