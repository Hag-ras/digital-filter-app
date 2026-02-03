import numpy as np
from scipy import signal
from app.models.filter_models import PolesZeros, FrequencyResponse, ComplexNumber

def calculate_frequency_response(
    data: PolesZeros, 
    num_points: int = 512
) -> FrequencyResponse:
    """
    Calculates the frequency response of a filter defined by its poles and zeros.

    Args:
        data: An object containing lists of pole and zero complex numbers.
        num_points: The number of points to calculate for the frequency response.

    Returns:
        An object containing frequencies, magnitude (dB), and phase (radians).
    """
    # Convert the Pydantic models to NumPy complex arrays
    zeros = [complex(z.real, z.imag) for z in data.zeros]
    poles = [complex(p.real, p.imag) for p in data.poles]

    # Convert zeros, poles, and gain (k=1) to a transfer function (numerator, denominator)
    b, a = signal.zpk2tf(zeros, poles, 1.0)

    # Calculate the frequency response
    w, h = signal.freqz(b, a, worN=num_points)

    # Convert results to the required format
    frequencies = (w / np.pi).tolist()  # Normalize frequency from 0 to 1 (Nyquist)
    magnitude_db = (20 * np.log10(abs(h))).tolist()
    phase_rad = np.unwrap(np.angle(h)).tolist()

    return FrequencyResponse(
        frequencies=frequencies,
        magnitude=magnitude_db,
        phase=phase_rad
    )

def generate_c_code(data: PolesZeros) -> str:
    """
    Generates C code for a Direct Form II Transposed filter realization.
    """
    zeros = [complex(z.real, z.imag) for z in data.zeros]
    poles = [complex(p.real, p.imag) for p in data.poles]

    b, a = signal.zpk2tf(zeros, poles, 1.0)

    # Create C-style array initializers
    b_str = ", ".join([f"{x:.8f}f" for x in b])
    a_str = ", ".join([f"{x:.8f}f" for x in a])
    
    num_taps = max(len(b), len(a))

    # C code template
    code = f"""
#define NUM_TAPS {num_taps}

// Filter state (delay line)
static float state[NUM_TAPS] = {{0.0f}};

// Filter coefficients
const float b[{len(b)}] = {{ {b_str} }}; // Numerator (zeros)
const float a[{len(a)}] = {{ {a_str} }}; // Denominator (poles)

float process_sample(float x) {{
    float y = b[0] * x + state[0];

    // Update state for Direct Form II Transposed
    for (int i = 0; i < NUM_TAPS - 1; ++i) {{
        if (i < {len(b)} - 1) {{
            state[i] = b[i + 1] * x;
        }} else {{
            state[i] = 0.0f;
        }}
        
        if (i < {len(a)} - 1) {{
            state[i] -= a[i + 1] * y;
        }}
    }}

    return y;
}}
"""
    return code.strip()

