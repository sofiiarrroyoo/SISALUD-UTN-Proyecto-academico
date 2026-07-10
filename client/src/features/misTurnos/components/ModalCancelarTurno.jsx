import React from 'react';

const ModalCancelarTurno = ({
  turno,
  motivo,
  cancelando,
  errorModal,
  onCerrar,
  onConfirmar,
  onMotivoChange,
}) => {
  if (!turno) return null;

  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <h3 id="modal-title">¿Cancelar este turno?</h3>
        <p>
          {turno.fecha} - {turno.hora} hs
          <br />
          {turno.medico && `${turno.medico.nombre} ${turno.medico.apellido}`}
        </p>
        <textarea
          className="modal-motivo"
          placeholder="Motivo (opcional)"
          value={motivo}
          onChange={(e) => onMotivoChange(e.target.value)}
        />
        {errorModal && <div className="mensaje-error">{errorModal}</div>}
        <div className="modal-botones">
          <button className="btn-secundario" onClick={onCerrar} disabled={cancelando}>
            Volver
          </button>
          <button className="btn-cancelar" onClick={onConfirmar} disabled={cancelando}>
            {cancelando ? 'Cancelando...' : 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCancelarTurno;
