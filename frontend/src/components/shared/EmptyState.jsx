export default function EmptyState({ icon = '📭', title, subtitle, action, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center h-full py-16 text-center px-6">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-sm font-medium text-gray-900 mb-1">{title}</h3>
      {subtitle && <p className="text-xs text-gray-400 max-w-xs leading-relaxed mb-4">{subtitle}</p>}
      {action && (
        <button onClick={onAction}
          className="text-xs text-green-700 border border-green-200 px-4 py-2 rounded-lg hover:bg-green-50 transition-colors">
          {action}
        </button>
      )}
    </div>
  );
}