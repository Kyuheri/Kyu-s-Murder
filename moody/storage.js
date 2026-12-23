/* Moody Crow – where entries live.
   Android app (Capacitor): each entry is a .txt file.
     - main copy in the app's private folder (always readable by the app)
     - visible copy in Documents/MoodyCrow, so you can open the files with any file manager
   Web app (iPhone home screen): entries are kept in the browser storage of this device only. */

const Store = (() => {
  const cap = window.Capacitor;
  const isNative = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const FS = isNative ? cap.Plugins.Filesystem : null;
  const PRIV = { directory: "DATA", folder: "entries" };
  const PUB  = { directory: "DOCUMENTS", folder: "MoodyCrow" };
  const WKEY = "moodycrow-entries";

  /* ---------- web ---------- */
  const webAll = () => { try { return JSON.parse(localStorage.getItem(WKEY)) || {}; } catch(e){ return {}; } };
  const webPut = (all) => localStorage.setItem(WKEY, JSON.stringify(all));
  if(!isNative && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{});

  /* ---------- native helpers ---------- */
  let askedPerm = false;
  async function ensurePerm(){
    if(askedPerm) return; askedPerm = true;
    try { await FS.requestPermissions(); } catch(e){}      // only matters on Android 10 and older
  }
  async function nativeNames(){
    try {
      const r = await FS.readdir({ path: PRIV.folder, directory: PRIV.directory });
      return r.files.map(f => typeof f === "string" ? f : f.name).filter(n => n.endsWith(".txt"));
    } catch(e){ return []; }
  }

  async function list(){
    if(!isNative){
      return Object.entries(webAll()).map(([name,v]) => ({ name, text: v.text, ts: v.ts }));
    }
    const names = await nativeNames(), out = [];
    for(const name of names){
      try {
        const r = await FS.readFile({ path: `${PRIV.folder}/${name}`, directory: PRIV.directory, encoding: "utf8" });
        out.push({ name, text: r.data, ts: 0 });
      } catch(e){}
    }
    return out;
  }

  async function uniqueName(base){
    const taken = isNative ? new Set(await nativeNames()) : new Set(Object.keys(webAll()));
    let name = `${base}.txt`, i = 2;
    while(taken.has(name)) name = `${base}_${i++}.txt`;
    return name;
  }

  async function save(base, text){
    const name = await uniqueName(base);
    if(!isNative){
      const all = webAll(); all[name] = { text, ts: Date.now() }; webPut(all);
      return name;
    }
    await FS.writeFile({ path: `${PRIV.folder}/${name}`, data: text, directory: PRIV.directory, encoding: "utf8", recursive: true });
    try {
      await ensurePerm();
      await FS.writeFile({ path: `${PUB.folder}/${name}`, data: text, directory: PUB.directory, encoding: "utf8", recursive: true });
    } catch(e){ console.warn("Could not write public copy", e); }
    return name;
  }

  async function remove(name){
    if(!isNative){ const all = webAll(); delete all[name]; webPut(all); return; }
    try { await FS.deleteFile({ path: `${PRIV.folder}/${name}`, directory: PRIV.directory }); } catch(e){}
    try { await FS.deleteFile({ path: `${PUB.folder}/${name}`, directory: PUB.directory }); } catch(e){}
  }

  /* import one entry; returns false if an identical entry already exists */
  async function importEntry(name, text){
    const existing = await list();
    if(existing.some(e => e.name === name && e.text === text)) return false;
    await save(name.replace(/\.txt$/i, ""), text);
    return true;
  }

  /* hand a text file to the user: share sheet where possible (iPhone), else download.
     In the Android app (no downloads in the WebView) the file is written to Documents/MoodyCrow instead. */
  async function exportText(name, text){
    if(isNative){
      await ensurePerm();
      await FS.writeFile({ path: `${PUB.folder}/${name}`, data: text, directory: PUB.directory, encoding: "utf8", recursive: true });
      return "native";
    }
    const file = new File([text], name, { type: "text/plain" });
    if(navigator.canShare && navigator.canShare({ files: [file] })){
      try { await navigator.share({ files: [file], title: name }); return true; }
      catch(e){ if(e.name === "AbortError") return false; }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
    return true;
  }

  return { isNative, list, save, remove, exportText, importEntry };
})();
