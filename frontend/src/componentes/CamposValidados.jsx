import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import {
  reglaCampo,
  normalizarNombre,
  errorEntrada,
  errorValor,
  requisitosContrasena,
  campoServidor,
} from '../utilidades/validacionCampos.js';
const ContextoFormulario = createContext({ errorServidor: '', ocupado: false });
export function FormularioValidado({
  children,
  onSubmit,
  errorServidor = '',
  ocupado = false,
  ...props
}) {
  function enviarFormulario(evento) {
    if (ocupado) {
      evento.preventDefault();
      return;
    }
    const controles = [...evento.currentTarget.elements].filter(
      (control) => control.willValidate,
    );
    const invalido = controles.filter((control) => !control.checkValidity());
    if (invalido.length) {
      evento.preventDefault();
      controles.forEach((control) => control.dispatchEvent(new Event('altoke:validar')));
      invalido[0].focus();
      return;
    }
    onSubmit?.(evento);
  }
  return (
    <ContextoFormulario.Provider value={{ errorServidor, ocupado }}>
      <form {...props} aria-busy={ocupado} noValidate onSubmit={enviarFormulario}>
        {ocupado && (
          <div className="estado-guardado" role="status">
            Procesando solicitud…
          </div>
        )}
        {children}
      </form>
    </ContextoFormulario.Provider>
  );
}

function Campo({
  como: Etiqueta = 'input',
  tipoDocumentoElegido,
  tipoNombre,
  mensajeObligatorio,
  name: nombreCampo,
  value: valor,
  onChange,
  onBlur,
  onPaste,
  className = '',
  children,
  ...props
}) {
  const id = useId();
  const control = useRef(null);
  const [tocado, fijarTocado] = useState(false);
  const [avisoCampo, fijarAvisoCampo] = useState('');
  const { errorServidor, ocupado } = useContext(ContextoFormulario);
  const regla = reglaCampo(nombreCampo, { ...props, tipoDocumentoElegido, tipoNombre, mensajeObligatorio });
  const omitir =
    ocupado ||
    props.disabled ||
    props.readOnly ||
    ['checkbox', 'radio'].includes(props.type);
  const error = omitir ? '' : errorValor(valor, regla, props.required);
  const errorDelServidor = campoServidor(errorServidor) === nombreCampo ? errorServidor : '';
  const mensaje =
    avisoCampo || errorDelServidor || (tocado || String(valor ?? '').length > 0 ? error : '');
  useEffect(() => {
    const campoEntrada = control.current;
    campoEntrada?.setCustomValidity(error);
    if (campoEntrada) {
      const grupo = campoEntrada.closest('.input-group');
      const contenedor = grupo ? grupo.parentElement : campoEntrada.parentElement;
      const etiqueta = contenedor?.querySelector('label');
      if (etiqueta && !etiqueta.htmlFor) {
        etiqueta.htmlFor = campoEntrada.id;
      }
    }
    const validarCampo = () => fijarTocado(true);
    campoEntrada?.addEventListener('altoke:validar', validarCampo);
    return () => campoEntrada?.removeEventListener('altoke:validar', validarCampo);
  }, [error]);

  function cambiarValor(evento) {
    const rechazado = omitir ? '' : errorEntrada(evento.target.value, regla);
    fijarAvisoCampo(rechazado);
    fijarTocado(true);
    if (!rechazado) {
      onChange?.(evento);
    }
  }

  function alPegar(evento) {
    if (Etiqueta !== 'input' && Etiqueta !== 'textarea') {
      return;
    }
    if (omitir) {
      return;
    }
    const campoEntrada = evento.currentTarget;
    const entrante = evento.clipboardData.getData('text');
    const propuesto =
      String(valor ?? '').slice(0, campoEntrada.selectionStart ?? 0) +
      entrante +
      String(valor ?? '').slice(campoEntrada.selectionEnd ?? String(valor ?? '').length);
    const rechazado = errorEntrada(propuesto, regla);
    if (rechazado) {
      evento.preventDefault();
      fijarAvisoCampo(`No se pegó el contenido. ${rechazado}`);
      return;
    }
    onPaste?.(evento);
  }

  function antesDeEscribir(evento) {
    if (omitir || Etiqueta !== 'input') {
      return;
    }
    const datos = evento.nativeEvent.data;
    if (!datos) {
      return;
    }
    const campoEntrada = evento.currentTarget;
    const propuesto =
      String(valor ?? '').slice(0, campoEntrada.selectionStart ?? 0) +
      datos +
      String(valor ?? '').slice(campoEntrada.selectionEnd ?? String(valor ?? '').length);
    const rechazado = errorEntrada(propuesto, regla);
    if (rechazado) {
      evento.preventDefault();
      fijarAvisoCampo(rechazado);
    }
  }
  const esNumericoCampo = ['entero', 'importe'].includes(regla.clase);
  const longitudMaxima =
    regla.clase === 'documento'
      ? regla.max
      : ['text', 'personName', 'clientName'].includes(regla.clase)
        ? regla.max
        : props.maxLength;
  return (
    <>
      <Etiqueta
        {...props}
        disabled={props.disabled || ocupado}
        ref={control}
        id={props.id || id}
        name={nombreCampo}
        value={valor}
        type={Etiqueta === 'input' && esNumericoCampo ? 'text' : props.type}
        inputMode={
          (regla.clase === 'documento' && regla.nombre !== 'CE') || regla.clase === 'entero'
            ? 'numeric'
            : regla.clase === 'importe'
              ? 'decimal'
              : props.inputMode
        }
        maxLength={longitudMaxima}
        placeholder={props.placeholder ?? (regla.clase === 'documento' ? `Ej. ${regla.ejemplo}` : undefined)}
        min={regla.clase === 'fecha' ? regla.min : props.min}
        max={regla.clase === 'fecha' ? regla.max : props.max}
        className={`${className} ${mensaje ? 'is-invalid' : ''}`}
        aria-invalid={!!mensaje}
        aria-describedby={mensaje ? `${id}-error` : undefined}
        onBeforeInput={antesDeEscribir}
        onChange={cambiarValor}
        onPaste={alPegar}
        onBlur={(evento) => {
          fijarTocado(true);
          // Al salir se limpia el aviso temporal
          fijarAvisoCampo('');
          if (!omitir && (tipoNombre || ['nombres', 'apellidos', 'nombre_razon_social'].includes(nombreCampo))) {
            const normalizado = normalizarNombre(evento.target.value);
            if (normalizado !== evento.target.value) {
              evento.target.value = normalizado;
              onChange?.(evento);
            }
          }
          onBlur?.(evento);
        }}
      >
        {children}
      </Etiqueta>
      {mensaje && (
        <div
          id={`${id}-error`}
          className="error-campo invalid-feedback d-block"
          role="status"
        >
          {mensaje}
        </div>
      )}
      {regla.clase === 'contrasena' && !omitir && (
        <ul className="lista-requisitos" aria-label="Requisitos de contraseña">
          {requisitosContrasena.map(([etiqueta, prueba]) => (
            <li
              key={etiqueta}
              className={prueba(String(valor ?? '')) ? 'text-success' : 'text-muted'}
            >
              <span aria-hidden="true">{prueba(String(valor ?? '')) ? '✓' : '○'}</span>{' '}
              {etiqueta}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
export function EntradaValidada(props) {
  return <Campo {...props} />;
}
export function SelectorValidado(props) {
  return <Campo {...props} como="select" />;
}
export function AreaTextoValidada(props) {
  return <Campo {...props} como="textarea" />;
}
