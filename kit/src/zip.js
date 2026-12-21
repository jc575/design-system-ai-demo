// Minimal ZIP writer (stored, no compression), shared by the Node build and the browser hub.
// Fixed timestamps so the same input always gives the same bytes.
function makeZip(entries) {
  var table = makeZip.table || (makeZip.table = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })());
  function crc32(b) { var c = 0xffffffff; for (var i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  var enc = new TextEncoder();
  var chunks = [], central = [], offset = 0;
  function u16(a, v) { a.push(v & 0xff, (v >>> 8) & 0xff); }
  function u32(a, v) { a.push(v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff); }
  entries.forEach(function (e) {
    var name = enc.encode(e.path);
    var data = typeof e.data === 'string' ? enc.encode(e.data) : e.data;
    var crc = crc32(data);
    var h = [];
    u32(h, 0x04034b50); u16(h, 20); u16(h, 0x0800); u16(h, 0); u16(h, 0); u16(h, 0x0021);
    u32(h, crc); u32(h, data.length); u32(h, data.length); u16(h, name.length); u16(h, 0);
    chunks.push(new Uint8Array(h), name, data);
    var c = [];
    u32(c, 0x02014b50); u16(c, 20); u16(c, 20); u16(c, 0x0800); u16(c, 0); u16(c, 0); u16(c, 0x0021);
    u32(c, crc); u32(c, data.length); u32(c, data.length); u16(c, name.length); u16(c, 0); u16(c, 0);
    u16(c, 0); u16(c, 0); u32(c, 0); u32(c, offset);
    central.push(new Uint8Array(c), name);
    offset += h.length + name.length + data.length;
  });
  var cdSize = central.reduce(function (s, p) { return s + p.length; }, 0);
  var end = [];
  u32(end, 0x06054b50); u16(end, 0); u16(end, 0); u16(end, entries.length); u16(end, entries.length);
  u32(end, cdSize); u32(end, offset); u16(end, 0);
  var all = chunks.concat(central, [new Uint8Array(end)]);
  var out = new Uint8Array(all.reduce(function (s, p) { return s + p.length; }, 0));
  var pos = 0; all.forEach(function (p) { out.set(p, pos); pos += p.length; });
  return out;
}
