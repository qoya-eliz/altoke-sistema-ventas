import { useEffect } from 'react';

export default function AccesibilidadModales() {
  useEffect(() => {
    const conocidos = new Map();
    const selector =
      'button:not(:disabled), input:not(:disabled):not([readonly]), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]';
    const visible = (elemento) => elemento.getClientRects().length > 0;

    function dialogos() {
      return [...document.querySelectorAll('.modal.show')]
        .filter(visible)
        .sort(
          (a, b) =>
            (Number(getComputedStyle(a).zIndex) || 1055) -
            (Number(getComputedStyle(b).zIndex) || 1055),
        );
    }

    function sincronizar() {
      for (const dialogo of dialogos()) {
        if (conocidos.has(dialogo)) {
          continue;
        }
        const focoPrevio = document.activeElement;
        conocidos.set(dialogo, focoPrevio);
        dialogo.setAttribute('role', 'dialog');
        dialogo.setAttribute('aria-modal', 'true');
        if (
          !dialogo.hasAttribute('aria-label') &&
          !dialogo.hasAttribute('aria-labelledby')
        ) {
          dialogo.setAttribute(
            'aria-label',
            dialogo.querySelector('.modal-title')?.textContent || 'Ventana de diálogo',
          );
        }
        dialogo
          .querySelectorAll('.btn-close')
          .forEach((boton) => boton.setAttribute('aria-label', 'Cerrar ventana'));
        const primero =
          dialogo.querySelector('[data-foco-inicial]') ||
          [...dialogo.querySelectorAll(selector)].find(visible);
        primero?.focus();
      }
      for (const [dialogo, focoPrevio] of conocidos) {
        if (!dialogo.isConnected) {
          conocidos.delete(dialogo);
          if (focoPrevio?.isConnected) {
            focoPrevio.focus();
          }
        }
      }
      document.body.classList.toggle('altoke-ventana-abierta', conocidos.size > 0);
    }

    function teclas(evento) {
      const dialogo = dialogos().at(-1);
      if (!dialogo) {
        return;
      }
      if (evento.key === 'Escape') {
        evento.preventDefault();
        evento.stopPropagation();
        dialogo.querySelector('.btn-cancel, .btn-close')?.click();
        return;
      }
      if (evento.key !== 'Tab') {
        return;
      }
      const controles = [...dialogo.querySelectorAll(selector)].filter(visible);
      const primero = controles[0];
      const ultimo = controles.at(-1);
      if (!primero) {
        evento.preventDefault();
        dialogo.focus();
        return;
      }
      if (
        evento.shiftKey &&
        (document.activeElement === primero || !dialogo.contains(document.activeElement))
      ) {
        evento.preventDefault();
        ultimo.focus();
      } else if (
        !evento.shiftKey &&
        (document.activeElement === ultimo || !dialogo.contains(document.activeElement))
      ) {
        evento.preventDefault();
        primero.focus();
      }
    }
    const observador = new MutationObserver(sincronizar);
    observador.observe(document.body, { childList: true, subtree: true });
    sincronizar();
    document.addEventListener('keydown', teclas, true);
    return () => {
      observador.disconnect();
      document.removeEventListener('keydown', teclas, true);
      document.body.classList.remove('altoke-ventana-abierta');
    };
  }, []);
  return null;
}
