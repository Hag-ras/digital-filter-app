/**
 * Applies a digital filter to an input signal using its coefficients.
 * This is a pure function with no React-related code.
 * @param {number[]} signal - The input signal array.
 * @param {number[]} b - The numerator coefficients (from zeros).
 * @param {number[]} a - The denominator coefficients (from poles).
 * @returns {Float32Array} The filtered output signal.
 */
export function applyFilter(signal, b, a) {
  const na = a.length;
  const nb = b.length;
  const filtered = new Float32Array(signal.length);
  const x_state = new Array(nb).fill(0); // Input state (for FIR part)
  const y_state = new Array(na).fill(0); // Output state (for IIR part)

  for (let i = 0; i < signal.length; i++) {
    // Update input state buffer
    x_state.unshift(signal[i]);
    x_state.pop();

    // Calculate the new output sample (yn)
    let yn = 0;

    // FIR part (feedforward)
    for (let j = 0; j < nb; j++) {
      yn += b[j] * x_state[j];
    }

    // IIR part (feedback)
    for (let j = 1; j < na; j++) {
      yn -= a[j] * y_state[j - 1];
    }

    // Update output state buffer
    y_state.unshift(yn);
    y_state.pop();

    filtered[i] = yn;
  }
  return filtered;
}
