const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

/**
 * Fetches the filter's frequency response from the backend.
 * @param {object} polesZerosData - The poles and zeros to send.
 * @returns {Promise<object|null>} The frequency response data or null on error.
 */
export const getFilterResponse = async (polesZerosData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/filter/response`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(polesZerosData),
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch filter response:", error);
    return null;
  }
};

/**
 * Fetches generated C code from the backend.
 * @param {object} polesZerosData - The poles and zeros to send.
 * @returns {Promise<object|null>} The C code data or null on error.
 */
export const getGeneratedCode = async (polesZerosData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/filter/generate-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(polesZerosData),
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch generated code:", error);
    return null;
  }
};

/**
 * Fetches filter coefficients (b, a) from the backend.
 * @param {object} polesZerosData - The poles and zeros to send.
 * @returns {Promise<object|null>} The coefficients data or null on error.
 */
export const getFilterCoefficients = async (polesZerosData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/filter/coefficients`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(polesZerosData),
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch filter coefficients:", error);
    return null;
  }
};
