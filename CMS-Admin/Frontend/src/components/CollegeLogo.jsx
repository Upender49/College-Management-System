import { getCollegeLogo, getInitials } from '../utils/logoHelper';

const sizeConfig = {
  sm:  { wrap: 'w-9 h-9',  text: 'text-xs' },
  md:  { wrap: 'w-11 h-11', text: 'text-sm' },
  lg:  { wrap: 'w-16 h-16', text: 'text-xl' },
  xl:  { wrap: 'w-20 h-20', text: 'text-2xl' },
};

/**
 * Renders the college logo image from assets (if available)
 * or falls back to a coloured initials circle.
 */
export default function CollegeLogo({ college = {}, size = 'md', className = '' }) {
  const logoSrc = getCollegeLogo(college);
  const initials = getInitials(college.collegeName || college.name || '');
  const { wrap, text } = sizeConfig[size] || sizeConfig.md;

  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt={college.collegeName || 'College logo'}
        className={`${wrap} rounded-xl object-contain border border-gray-100 bg-white p-0.5 flex-shrink-0 shadow-sm ${className}`}
        onError={(e) => { e.target.style.display = 'none'; }}
      />
    );
  }

  // Initials fallback
  return (
    <div
      className={`${wrap} rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white font-bold flex items-center justify-center flex-shrink-0 shadow-sm ${text} ${className}`}
    >
      {initials}
    </div>
  );
}
