import React, { useState, useEffect, useRef } from 'react';
import './Notificaciones.css';

const Notificaciones = ({ usuarioId }) => {
  const [unreadList, setUnreadList] = useState([]);
  const [readList, setReadList] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('unread'); // 'unread' | 'read'
  const [cargando, setCargando] = useState(false);
  const [procesandoId, setProcesandoId] = useState(null);
  const dropdownRef = useRef(null);

  // Carga notificaciones desde la API
  const fetchNotificaciones = async (silencioso = false) => {
    if (!usuarioId) return;
    try {
      if (!silencioso) setCargando(true);
      const resUnread = await fetch(`${process.env.REACT_APP_API_URL}/notificaciones/${usuarioId}?leidas=false`);
      const unreadData = await resUnread.json();

      const resRead = await fetch(`${process.env.REACT_APP_API_URL}/notificaciones/${usuarioId}?leidas=true`);
      const readData = await resRead.json();

      setUnreadList(Array.isArray(unreadData) ? unreadData : []);
      setReadList(Array.isArray(readData) ? readData : []);
    } catch (error) {
      console.error("Error al cargar notificaciones:", error);
    } finally {
      if (!silencioso) setCargando(false);
    }
  };

  useEffect(() => {
    fetchNotificaciones(false);
    const interval = setInterval(() => fetchNotificaciones(true), 30000);
    return () => clearInterval(interval);
  }, [usuarioId]);

  // Cerrar al hacer clic afuera o presionar Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleMarkAsRead = async (idNoti) => {
    if (procesandoId === idNoti) return;
    setProcesandoId(idNoti);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/notificaciones/${idNoti}`, {
        method: 'PATCH',
      });
      if (response.ok) {
        const notiEncontrada = unreadList.find(n => n.id === idNoti);
        if (notiEncontrada) {
          setUnreadList(unreadList.filter(n => n.id !== idNoti));
          setReadList([{ ...notiEncontrada, leida: true }, ...readList]);
        }
      }
    } catch (error) {
      console.error("Error al marcar como leída:", error);
    } finally {
      setProcesandoId(null);
    }
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="notif-wrapper" ref={dropdownRef}>
      <button
        className={`notif-bell-btn ${isOpen ? 'active' : ''}`}
        onClick={toggleDropdown}
        aria-label="Campana de notificaciones"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <svg className="bell-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadList.length > 0 && (
          <span className="notif-badge" aria-label={`${unreadList.length} notificaciones pendientes`}>
            {unreadList.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notif-dropdown" role="dialog" aria-label="Notificaciones recibidas">
          <div className="notif-header">
            <h4>Notificaciones</h4>
          </div>

          <div className="notif-tabs" role="tablist">
            <button
              className={`tab-btn ${activeTab === 'unread' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === 'unread'}
              onClick={() => setActiveTab('unread')}
            >
              Pendientes ({unreadList.length})
            </button>
            <button
              className={`tab-btn ${activeTab === 'read' ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === 'read'}
              onClick={() => setActiveTab('read')}
            >
              Leídas ({readList.length})
            </button>
          </div>

          <div className="notif-body">
            {cargando && (unreadList.length === 0 && readList.length === 0) ? (
              <div className="notif-skeletons">
                <div className="skeleton-item">
                  <div className="skeleton-line short"></div>
                  <div className="skeleton-line long"></div>
                  <div className="skeleton-line medium"></div>
                </div>
                <div className="skeleton-item">
                  <div className="skeleton-line short"></div>
                  <div className="skeleton-line long"></div>
                </div>
              </div>
            ) : activeTab === 'unread' ? (
              unreadList.length === 0 ? (
                <div className="notif-empty">No tienes notificaciones pendientes</div>
              ) : (
                unreadList.map(noti => (
                  <div key={noti.id} className="notif-item unread">
                    <div className="notif-item-header">
                      <span className="notif-sender">{noti.remitente}</span>
                      <span className="notif-date">{new Date(noti.fechaHoraCreacion).toLocaleDateString()}</span>
                    </div>
                    <p className="notif-message">{noti.mensaje}</p>
                    <button
                      className="notif-action-btn"
                      onClick={() => handleMarkAsRead(noti.id)}
                      disabled={procesandoId === noti.id}
                    >
                      {procesandoId === noti.id ? 'Marcando...' : 'Marcar como leída ✓'}
                    </button>
                  </div>
                ))
              )
            ) : (
              readList.length === 0 ? (
                <div className="notif-empty">Historial vacío</div>
              ) : (
                readList.map(noti => (
                  <div key={noti.id} className="notif-item read">
                    <div className="notif-item-header">
                      <span className="notif-sender">{noti.remitente}</span>
                      <span className="notif-date">{new Date(noti.fechaHoraCreacion).toLocaleDateString()}</span>
                    </div>
                    <p className="notif-message">{noti.mensaje}</p>
                  </div>
                ))
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notificaciones;
