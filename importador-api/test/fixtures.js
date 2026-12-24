"use strict";
/* Respuestas grabadas a mano con la forma real de cada API (para probar sin red). */
const IA = {
  Nosferatu_1922: {
    metadata: { identifier: "Nosferatu_1922", mediatype: "movies", title: "Nosferatu", year: "1922", description: "<p>Classic <b>silent</b> horror film by F. W. Murnau.</p>", subject: ["horror; silent film"], language: "eng", licenseurl: "http://creativecommons.org/publicdomain/mark/1.0/", collection: ["feature_films", "moviesandfilms"] },
    files: [{ name: "Nosferatu_1922.mp4", format: "h.264", size: "500000000", length: "5649.0" }, { name: "Nosferatu_1922_512kb.mp4", format: "512Kb MPEG4", size: "300000000", length: "5649.0" }, { name: "Nosferatu.en.srt", format: "SubRip" }]
  },
  prestamo_1999: { metadata: { identifier: "prestamo_1999", mediatype: "movies", title: "Película prestada", year: "1999", collection: ["inlibrary"], "access-restricted-item": "true" }, files: [{ name: "x.mp4" }] },
  sin_licencia: { metadata: { identifier: "sin_licencia", mediatype: "movies", title: "Algo sin licencia", year: "1950" }, files: [{ name: "a.mp4", length: "3600" }] },
  cc_nc: { metadata: { identifier: "cc_nc", mediatype: "movies", title: "Corto NC", year: "2015", licenseurl: "https://creativecommons.org/licenses/by-nc/4.0/" }, files: [{ name: "c.mp4", length: "600" }] }
};
const WD_SEARCH = {
  nosferatu: [{ id: "Q151895" }, { id: "Q999" }],
  "el padrino": [{ id: "Q47703" }],
  "big buck bunny": [{ id: "Q350513" }],
  "night of the living dead": [{ id: "Q209538" }],
  "la noche de los muertos vivientes": [{ id: "Q209538" }]
};
const WD_ENT = {
  Q151895: { id: "Q151895", labels: { es: { value: "Nosferatu" }, en: { value: "Nosferatu" } }, sitelinks: { eswiki: { title: "Nosferatu (película de 1922)" } },
    claims: { P31: [{ mainsnak: { datavalue: { value: { id: "Q11424" } } } }], P577: [{ mainsnak: { datavalue: { value: { time: "+1922-03-04T00:00:00Z" } } } }],
      P136: [{ mainsnak: { datavalue: { value: { id: "Q200092" } } } }], P57: [{ mainsnak: { datavalue: { value: { id: "Q55407" } } } }], P364: [{ mainsnak: { datavalue: { value: { id: "Q188" } } } }],
      P2047: [{ mainsnak: { datavalue: { value: { amount: "+94", unit: "http://www.wikidata.org/entity/Q7727" } } } }], P3383: [{ mainsnak: { datavalue: { value: "Nosferatu poster.jpg" } } }] } },
  Q999: { id: "Q999", labels: { es: { value: "Nosferatu (banda)" } }, claims: { P31: [{ mainsnak: { datavalue: { value: { id: "Q215380" } } } }] } },
  Q47703: { id: "Q47703", labels: { es: { value: "El padrino" }, en: { value: "The Godfather" } }, sitelinks: { eswiki: { title: "El padrino" } },
    claims: { P31: [{ mainsnak: { datavalue: { value: { id: "Q11424" } } } }], P577: [{ mainsnak: { datavalue: { value: { time: "+1972-03-15T00:00:00Z" } } } }], P136: [{ mainsnak: { datavalue: { value: { id: "Q130232" } } } }], P57: [{ mainsnak: { datavalue: { value: { id: "Q56094" } } } }] } },
  Q350513: { id: "Q350513", labels: { es: { value: "Big Buck Bunny" } }, sitelinks: {}, claims: { P31: [{ mainsnak: { datavalue: { value: { id: "Q202866" } } } }], P577: [{ mainsnak: { datavalue: { value: { time: "+2008-05-30T00:00:00Z" } } } }] } },
  Q209538: { id: "Q209538", labels: { es: { value: "La noche de los muertos vivientes" }, en: { value: "Night of the Living Dead" } }, sitelinks: { eswiki: { title: "La noche de los muertos vivientes" } }, claims: { P31: [{ mainsnak: { datavalue: { value: { id: "Q11424" } } } }], P577: [{ mainsnak: { datavalue: { value: { time: "+1968-10-01T00:00:00Z" } } } }] } }
};
const LABELS = { Q200092: "terror", Q55407: "F. W. Murnau", Q188: "alemán", Q130232: "drama", Q56094: "Francis Ford Coppola" };
const WIKI = { "Nosferatu_(película_de_1922)": "Nosferatu es una película muda alemana de 1922 dirigida por F. W. Murnau.", "El_padrino": "El padrino es una película estadounidense de 1972 dirigida por Francis Ford Coppola.", "La_noche_de_los_muertos_vivientes": "Película de terror de 1968 dirigida por George A. Romero." };

function json(status, datos) {
  return { status, ok: status >= 200 && status < 300, headers: { get: () => null }, text: async () => JSON.stringify(datos), json: async () => datos };
}

function crearFetch(registro, extras) {
  return async function (url, opts) {
    url = String(url);
    registro.push(url);
    const u = new URL(url);
    if (extras && extras[u.origin + u.pathname]) return extras[u.origin + u.pathname](u, opts);
    if (u.hostname === "archive.org" && u.pathname.startsWith("/metadata/")) {
      const id = decodeURIComponent(u.pathname.split("/")[2]);
      return json(200, IA[id] || {});
    }
    if (u.hostname === "archive.org" && u.pathname === "/advancedsearch.php") {
      const q = u.searchParams.get("q") || "";
      if (/living dead/i.test(q)) return json(200, { response: { docs: [{ identifier: "night_of_the_living_dead", title: "Night of the Living Dead", year: 1968 }] } });
      return json(200, { response: { docs: [] } });
    }
    if (u.hostname === "www.wikidata.org") {
      const a = u.searchParams.get("action");
      if (a === "wbsearchentities") {
        const s = (u.searchParams.get("search") || "").toLowerCase();
        return json(200, { search: WD_SEARCH[s] || [] });
      }
      if (a === "wbgetentities") {
        const ids = (u.searchParams.get("ids") || "").split("|");
        const entities = {};
        for (const id of ids) {
          if (WD_ENT[id]) entities[id] = WD_ENT[id];
          else if (LABELS[id]) entities[id] = { id, labels: { es: { value: LABELS[id] } } };
        }
        return json(200, { entities });
      }
    }
    if (/\.wikipedia\.org$/.test(u.hostname) && u.pathname.startsWith("/api/rest_v1/page/summary/")) {
      const t = decodeURIComponent(u.pathname.split("/").pop());
      return WIKI[t] ? json(200, { extract: WIKI[t], content_urls: { desktop: { page: "https://es.wikipedia.org/wiki/" + t } } }) : json(404, {});
    }
    if (u.hostname === "www.youtube.com" && u.pathname === "/oembed") {
      const v = new URL(u.searchParams.get("url")).searchParams.get("v");
      if (v === "BLOQUEADO12") return json(401, "Unauthorized");
      if (v === "NOEXISTE_99") return json(404, "Not Found");
      return json(200, { title: "Night of the Living Dead (1968) - Full Movie HD", author_name: "Canal de prueba", author_url: "https://www.youtube.com/@prueba", thumbnail_url: "https://i.ytimg.com/vi/" + v + "/hqdefault.jpg" });
    }
    if (u.hostname === "www.googleapis.com") {
      return json(200, { items: [{ status: { license: "creativeCommon", embeddable: true, privacyStatus: "public" }, contentDetails: { duration: "PT1H36M", caption: "true" }, snippet: { description: "Un corto con licencia CC.", publishedAt: "2010-01-01T00:00:00Z" } }] });
    }
    if (u.hostname === "vimeo.com" && u.pathname === "/api/oembed.json") {
      if (/1111111/.test(u.searchParams.get("url"))) return json(403, {});
      return json(200, { title: "Big Buck Bunny", author_name: "Blender", duration: 596, thumbnail_url: "https://i.vimeocdn.com/video/1.jpg", upload_date: "2008-05-30 10:00:00", description: "Corto de la Blender Foundation." });
    }
    if (url.endsWith("/api/auth?accion=me")) {
      const c = (opts && opts.headers && opts.headers.Cookie) || "";
      if (c.includes("zh_session=admin")) return json(200, { usuario: "gonzadev", rango: "owner", admin: true });
      if (c.includes("zh_session=user")) return json(200, { usuario: "pepe", rango: "user", admin: false });
      return json(401, { error: "no" });
    }
    return json(404, { error: "sin fixture: " + url });
  };
}

module.exports = { crearFetch, IA };
