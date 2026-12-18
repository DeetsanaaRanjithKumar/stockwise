export default function Modal({ title, onClose, children, wide }) {
  return <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className="modal" role="dialog" aria-modal="true" style={wide ? { maxWidth: 960 } : null}>
      <div className="head"><h2>{title}</h2><button className="btn ghost sm" onClick={onClose}>Close</button></div>{children}</div></div>;
}
export function Confirm({ text, onYes, onNo }) {
  return <Modal title="Please confirm" onClose={onNo}><p>{text}</p><div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn ghost" onClick={onNo}>Cancel</button><button className="btn danger" onClick={onYes}>Confirm</button></div></Modal>;
}
