from pydantic import BaseModel, Field
from typing import List, Optional

class ComplexNumber(BaseModel):
    """Represents a complex number with real and imaginary parts."""
    real: float = Field(..., example=0.5)
    imag: float = Field(..., example=0.5)

class PolesZeros(BaseModel):
    """Defines the set of poles and zeros for a digital filter."""
    zeros: List[ComplexNumber]
    poles: List[ComplexNumber]

class FrequencyResponse(BaseModel):
    """Holds the calculated frequency response data for plotting."""
    frequencies: List[float] = Field(..., description="Array of frequency points (from 0 to Nyquist).")
    magnitude: List[float] = Field(..., description="Array of magnitude responses (in dB).")
    phase: List[float] = Field(..., description="Array of phase responses (in radians).")
