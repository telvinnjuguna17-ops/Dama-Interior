// Base URL of the Django backend.
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://telvo.alwaysdata.net';

console.log('API:', API_BASE_URL);


/**
 * Convert Django/DRF error responses into a useful human-readable message.
 */
function getErrorMessage(payload, fallback) {
  if (!payload) {
    return fallback;
  }

  if (typeof payload === 'string') {
    try {
      const parsed = JSON.parse(payload);
      return getErrorMessage(parsed, fallback);
    } catch {
      return payload;
    }
  }

  if (payload.error) {
    return typeof payload.error === 'string'
      ? payload.error
      : JSON.stringify(payload.error);
  }

  if (payload.detail) {
    return typeof payload.detail === 'string'
      ? payload.detail
      : JSON.stringify(payload.detail);
  }

  // DRF validation errors:
  // {
  //   "field": ["This field is required."]
  // }
  if (typeof payload === 'object') {
    const messages = [];

    Object.entries(payload).forEach(([field, value]) => {
      if (Array.isArray(value)) {
        value.forEach((message) => {
          messages.push(
            field === 'non_field_errors'
              ? String(message)
              : `${field}: ${String(message)}`
          );
        });
      } else if (typeof value === 'string') {
        messages.push(
          field === 'non_field_errors'
            ? value
            : `${field}: ${value}`
        );
      }
    });

    if (messages.length > 0) {
      return messages.join(' ');
    }
  }

  return fallback;
}


export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('dama_access_token');

  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
        ...options.headers,
      },
    }
  );


  /*
   * Some Django responses may have no body.
   * Reading the response as text first allows us to
   * handle both JSON and empty responses safely.
   */
  const text = await response.text();

  let payload = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }


  if (!response.ok) {
    const message = getErrorMessage(
      payload,
      `Request failed with status ${response.status}.`
    );

    console.log('Status:', response.status);
    console.log('Response:', payload);

    const error = new Error(message);

    // Preserve useful information for callers.
    error.status = response.status;
    error.data = payload;

    throw error;
  }


  // Successful empty response.
  if (!text) {
    return null;
  }


  return payload;
}