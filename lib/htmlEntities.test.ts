import { describe, it, expect } from "vitest";

import { decodeEntities } from "./htmlEntities";

describe("decodeEntities", () => {
  it("decodes decimal numeric references", () => {
    expect(decodeEntities("It&#8217;s a test")).toBe("It’s a test");
  });

  it("decodes hex numeric references", () => {
    expect(decodeEntities("It&#x2019;s a test")).toBe("It’s a test");
  });

  it("still decodes the named entities", () => {
    expect(decodeEntities("&amp;")).toBe("&");
    expect(decodeEntities("&lt;x&gt;")).toBe("<x>");
    expect(decodeEntities('&quot;q&quot;')).toBe('"q"');
    expect(decodeEntities("&#39;")).toBe("'");
    expect(decodeEntities("a&nbsp;b")).toBe("a b");
  });

  it("decodes every spelling of a non-breaking space to a plain space", () => {
    expect(decodeEntities("a&#160;b&#xA0;c")).toBe("a b c");
  });

  it("reads references 128 to 159 as windows-1252, like browsers do", () => {
    expect(decodeEntities("It&#146;s &#128;5")).toBe("It’s €5");
    expect(decodeEntities("It&#x92;s &#x80;5")).toBe("It’s €5");
    expect(decodeEntities("&#159;")).toBe("Ÿ"); // last code in the range
  });

  it("decodes each reference only once", () => {
    expect(decodeEntities("&amp;#39;")).toBe("&#39;");
    expect(decodeEntities("&amp;#x2019;")).toBe("&#x2019;");
    expect(decodeEntities("&amp;lt;")).toBe("&lt;");
    expect(decodeEntities("&#38;lt;")).toBe("&lt;");
  });

  it("decodes code points outside the basic plane", () => {
    expect(decodeEntities("&#128512; &#X1F600;")).toBe("\u{1F600} \u{1F600}");
  });

  it("leaves invalid or out-of-range references untouched", () => {
    expect(decodeEntities("&#1114112;")).toBe("&#1114112;"); // > 0x10FFFF
    expect(decodeEntities("&#x110000;")).toBe("&#x110000;");
    expect(decodeEntities("&#99999999999999999999;")).toBe("&#99999999999999999999;");
    expect(decodeEntities("&#xD800;")).toBe("&#xD800;"); // lone surrogate
    expect(decodeEntities("&#57343;")).toBe("&#57343;"); // lone surrogate
    expect(decodeEntities("&#0;")).toBe("&#0;");
    expect(decodeEntities("&#xZZ;")).toBe("&#xZZ;"); // not valid hex
    expect(decodeEntities("&copy;")).toBe("&copy;"); // unknown named entity
  });
});
