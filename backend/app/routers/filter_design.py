from fastapi import APIRouter, Body
from app.models.filter_models import PolesZeros, FrequencyResponse
from app.core.dsp_processor import calculate_frequency_response, generate_c_code
from scipy import signal # Need to import signal for zpk2tf

router = APIRouter(
    prefix="/api/v1/filter",
    tags=["Filter Design"],
)

@router.post("/response", response_model=FrequencyResponse)
async def get_frequency_response(data: PolesZeros = Body(
    ...,
    example={
        "zeros": [],
        "poles": [{"real": 0.9, "imag": 0.0}]
    }
)):
    """
    Receives pole-zero locations and returns the calculated frequency response.
    The response magnitude is in dB and the phase is in radians.
    """
    return calculate_frequency_response(data)

@router.post("/generate-code", response_model=dict)
async def get_c_code(data: PolesZeros = Body(
    ...,
    example={
        "zeros": [],
        "poles": [{"real": 0.9, "imag": 0.0}]
    }
)):
    """
    Receives pole-zero locations and returns generated C code for a
    Direct Form II Transposed filter implementation.
    """
    code = generate_c_code(data)
    return {"language": "c", "code": code}

# --- NEW ENDPOINT ---
@router.post("/coefficients", response_model=dict)
async def get_coefficients(data: PolesZeros = Body(
    ...,
    example={
        "zeros": [],
        "poles": [{"real": 0.9, "imag": 0.0}]
    }
)):
    """
    Receives pole-zero locations and returns the filter coefficients (b, a).
    These are the numerator and denominator of the transfer function.
    """
    # Convert Pydantic models to NumPy complex numbers
    zeros = [complex(z.real, z.imag) for z in data.zeros]
    poles = [complex(p.real, p.imag) for p in data.poles]

    # Convert zeros, poles, and a gain of 1 to transfer function coefficients
    b, a = signal.zpk2tf(zeros, poles, 1.0)
    
    # Return the coefficients as lists in a JSON response
    return {"b": b.tolist(), "a": a.tolist()}
