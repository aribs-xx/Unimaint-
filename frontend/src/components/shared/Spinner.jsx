export default function Spinner({ size = 'md', color = 'green' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-7 h-7', lg: 'w-10 h-10' };
  const colors = {
    green:  'border-green-700 border-t-transparent',
    purple: 'border-purple-600 border-t-transparent',
    white:  'border-white border-t-transparent',
  };
  return (
    <div className={`${sizes[size]} border-2 ${colors[color]} rounded-full animate-spin`}/>
  );
}