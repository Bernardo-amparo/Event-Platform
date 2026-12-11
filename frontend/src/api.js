const CLAVE = 'sesion';

export function getSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}

export const guardarSesion = (sesion) => localStorage.setItem(CLAVE, JSON.stringify(sesion));
export const cerrarSesion = () => localStorage.removeItem(CLAVE);

export async function api(ruta, { method = 'GET', body } = {}) {
  const sesion = getSesion();
  const res = await fetch(`/api${ruta}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(sesion && { Authorization: `Bearer ${sesion.token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));

  // Token vencido: cerrar sesión y volver al login
  if (res.status === 401 && sesion) {
    cerrarSesion();
    window.location.assign('/login');
  }
  if (!res.ok) throw new Error(data.message || 'No se pudo conectar con el servidor');
  return data;
}
