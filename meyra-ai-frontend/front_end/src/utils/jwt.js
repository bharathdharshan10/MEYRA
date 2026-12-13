/** Reads the `exp` claim (seconds since epoch) from a JWT without verifying it. */
export function getTokenExpiry(token) {
  try {
    const payload = token.split('.')[1];
    const json = decodeURIComponent(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    );
    const { exp } = JSON.parse(json);
    return typeof exp === 'number' ? exp : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token, skewSeconds = 5) {
  const exp = getTokenExpiry(token);
  return exp !== null && exp * 1000 <= Date.now() + skewSeconds * 1000;
}
