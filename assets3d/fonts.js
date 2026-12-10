import te from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-telugu-700-normal.woff2';
import la from '@fontsource/baloo-tammudu-2/files/baloo-tammudu-2-latin-700-normal.woff2';
import ur from '@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-700-normal.woff2';
export const fontReady = Promise.all([
  new FontFace('BT2', `url(${te})`, {weight: '700', unicodeRange: 'U+0C00-0C7F,U+200C-200D,U+25CC'}).load(),
  new FontFace('BT2', `url(${la})`, {weight: '700', unicodeRange: 'U+0000-00FF,U+2000-206F,U+20AC'}).load(),
  new FontFace('UR', `url(${ur})`, {weight: '700'}).load(),
]).then((fs) => fs.forEach((f) => document.fonts.add(f)));
