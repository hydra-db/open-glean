const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  nbsp: " ",
};

/** Numeric spellings of `&nbsp;` become a plain space too, like the named one. */
const NBSP = 0xa0;

const WINDOWS_1252 = new TextDecoder("windows-1252");

/**
 * Decode the HTML entities that turn up in scraped page text: a few named ones,
 * plus decimal (`&#8217;`) and hex (`&#x2019;`) references.
 *
 * Everything is decoded in one pass, so each reference is decoded exactly once:
 * `&amp;#39;` is the escaped text `&#39;`, not an apostrophe. References to
 * invalid code points are left as they are.
 */
export function decodeEntities(s: string): string {
  return s.replace(
    /&(?:(amp|lt|gt|quot|nbsp)|#(\d+)|#[xX]([0-9a-fA-F]+));/g,
    (match, name?: string, dec?: string, hex?: string) => {
      if (name) return NAMED[name] ?? match;
      const code = dec ? parseInt(dec, 10) : parseInt(hex!, 16);
      if (!isValidCodePoint(code)) return match;
      if (code === NBSP) return " ";
      // Browsers read 128-159 as windows-1252, which old pages rely on.
      if (code >= 0x80 && code <= 0x9f) return WINDOWS_1252.decode(Uint8Array.of(code));
      return String.fromCodePoint(code);
    },
  );
}

/** NUL and lone surrogates are not valid characters in HTML text. */
function isValidCodePoint(code: number): boolean {
  return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff);
}
