import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// Vuelve a la pantalla anterior de InmoLink. Si se entró directo (por un enlace o después
// del login de Google) no hay pantalla anterior, y volver sacaría al usuario del sitio.
export const useVolver = (rutaAlternativa = '/') => {
  const navigate = useNavigate();

  return useCallback(() => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(rutaAlternativa, { replace: true });
  }, [navigate, rutaAlternativa]);
};
