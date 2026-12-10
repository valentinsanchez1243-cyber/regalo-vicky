// Sirve la página de Vicky desde Bunny Storage (la clave de solo lectura vive en una variable de entorno).
const BASE = "https://br.storage.bunnycdn.com/portafolio-valentin/VISCTORIA/para-vicky/";
const TYPES = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  webmanifest: "application/manifest+json", webp: "image/webp", png: "image/png", jpg: "image/jpeg", mp4: "video/mp4", mp3: "audio/mpeg", m4a: "audio/mp4", ogg: "audio/ogg", webm: "video/webm", json: "application/json" };
const CODE = /\.(html|js|css|webmanifest)$/;
module.exports = async (req, res) => {
  let p = req.query.p; if (Array.isArray(p)) p = p.join("/");
  p = String(p || "").replace(/^\/+/, "") || "index.html";
  if (p.endsWith("/")) p += "index.html";
  if (p.includes("..") || p.includes("\\")) { res.statusCode = 400; return res.end("ruta inválida"); }
  const key = process.env.BUNNY_RO_KEY;
  if (!key) { res.statusCode = 500; return res.end("falta configurar BUNNY_RO_KEY"); }
  const headers = { AccessKey: key };
  if (req.headers.range) headers.Range = req.headers.range;
  let r;
  try { r = await fetch(BASE + p.split("/").map(encodeURIComponent).join("/"), { headers }); }
  catch (e) { res.statusCode = 502; return res.end("no pude traer el archivo"); }
  if (r.status === 404) { res.statusCode = 404; res.setHeader("Content-Type", "text/plain; charset=utf-8"); return res.end("no encontrado"); }
  res.statusCode = r.status;
  const ext = (p.split(".").pop() || "").toLowerCase();
  res.setHeader("Content-Type", TYPES[ext] || "application/octet-stream");
  for (const h of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) { const v = r.headers.get(h); if (v) res.setHeader(h, v); }
  if (!r.headers.get("accept-ranges") && ext === "mp4") res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Cache-Control", CODE.test(p) || p === "sw.js" ? "public, max-age=0, s-maxage=60, stale-while-revalidate=300" : "public, max-age=86400, s-maxage=604800");
  if (p === "sw.js") res.setHeader("Service-Worker-Allowed", "/");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(Buffer.from(await r.arrayBuffer()));
};
