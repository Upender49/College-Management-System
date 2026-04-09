// Logo asset map — all logos statically imported for Vite bundling
import anuragLogo from '../assets/anurag_logo.png';
import bvritLogo from '../assets/bvrit_logo.png';
import cbitLogo from '../assets/cbit_logo.png';
import cvrLogo from '../assets/cvr_logo.png';
import grietLogo from '../assets/griet_logo.png';
import jntuhLogo from '../assets/jntuh_logo.png';
import kitswLogo from '../assets/kitsw_logo.png';
import mgitLogo from '../assets/mgit_logo.jpeg';
import ouLogo from '../assets/ou_logo.png';
import snistLogo from '../assets/snist_logo.png';
import vardhamanLogo from '../assets/vardhaman_logo.jpeg';
import vasaviLogo from '../assets/vasavi_logo.gif';
import vnrvjietLogo from '../assets/vnrvjiet_logo.png';

/** Maps logo filename (stored in DB) → imported asset URL */
const LOGO_BY_FILENAME = {
  'anurag_logo.png': anuragLogo,
  'bvrit_logo.png': bvritLogo,
  'cbit_logo.png': cbitLogo,
  'cvr_logo.png': cvrLogo,
  'griet_logo.png': grietLogo,
  'jntuh_logo.png': jntuhLogo,
  'kitsw_logo.png': kitswLogo,
  'mgit_logo.jpeg': mgitLogo,
  'ou_logo.png': ouLogo,
  'snist_logo.png': snistLogo,
  'vardhaman_logo.jpeg': vardhamanLogo,
  'vasavi_logo.gif': vasaviLogo,
  'vnrvjiet_logo.png': vnrvjietLogo,
};

/** Maps college code (fallback) → imported asset URL */
const LOGO_BY_CODE = {
  ANURAG: anuragLogo,
  BVRIT: bvritLogo,
  CBIT: cbitLogo,
  CVR: cvrLogo,
  GRIET: grietLogo,
  JNTUH: jntuhLogo,
  KITSW: kitswLogo,
  MGIT: mgitLogo,
  OU: ouLogo,
  SNIST: snistLogo,
  VARDHAMAN: vardhamanLogo,
  VASAVI: vasaviLogo,
  VNRVJIET: vnrvjietLogo,
};

/**
 * Returns the imported asset URL for a college's logo.
 * Priority: college.logo (filename) → college.code → null (use initials fallback)
 */
export function getCollegeLogo(college) {
  if (!college) return null;
  if (college.logo && LOGO_BY_FILENAME[college.logo]) {
    return LOGO_BY_FILENAME[college.logo];
  }
  if (college.code && LOGO_BY_CODE[college.code?.toUpperCase()]) {
    return LOGO_BY_CODE[college.code.toUpperCase()];
  }
  return null;
}

/** Returns 1-2 uppercase initials from a name string */
export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 2);
}
