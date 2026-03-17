export default function ShareButtons({ url, title }) {
  const encoded = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      color: 'bg-blue-600 hover:bg-blue-700',
      icon: 'f',
    },
    {
      label: 'Twitter/X',
      href: `https://twitter.com/intent/tweet?url=${encoded}&text=${encodedTitle}`,
      color: 'bg-black hover:bg-gray-800',
      icon: '𝕏',
    },
    {
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`,
      color: 'bg-blue-700 hover:bg-blue-800',
      icon: 'in',
    },
  ];

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Share:</span>
      {links.map(({ label, href, color, icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer"
          className={`${color} text-white text-xs font-bold px-4 py-2 rounded-full transition`}>
          {icon} {label}
        </a>
      ))}
    </div>
  );
}
