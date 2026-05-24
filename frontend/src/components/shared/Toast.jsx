import { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error:   'bg-red-50 border-red-200 text-red-800',
    info:    'bg-purple-50 border-purple-200 text-purple-800',
  };
  const icons = { success: '✓', error: '✕', info: 'ℹ' };

  return (
    <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3
                     border rounded-xl shadow-lg text-sm font-medium
                     animate-slide-in ${styles[type]}`}>
      <span className="text-base">{icons[type]}</span>
      {message}
      <button onClick={onClose} className="ml-2 opacity-50 hover:opacity-100 text-xs">✕</button>
    </div>
  );
}