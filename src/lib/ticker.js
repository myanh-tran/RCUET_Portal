// Background tabs throttle timers on the main thread (Chrome and Edge drop them to about
// once a minute after 5 minutes hidden). Timers inside a dedicated worker keep their pace,
// so the study room and the Pomodoro clock tick from a tiny inline worker instead.
const SOURCE = "let id;onmessage=(e)=>{clearInterval(id);if(e.data>0)id=setInterval(()=>postMessage(0),e.data)}";

export function startTicker(onTick, intervalMs) {
  if (typeof Worker === "function" && typeof Blob === "function" && typeof URL?.createObjectURL === "function") {
    let url = "";
    try {
      url = URL.createObjectURL(new Blob([SOURCE], { type: "text/javascript" }));
      const worker = new Worker(url);
      worker.onmessage = () => onTick();
      worker.postMessage(intervalMs);
      return () => {
        worker.postMessage(0);
        worker.terminate();
        URL.revokeObjectURL(url);
      };
    } catch {
      if (url) URL.revokeObjectURL(url);
    }
  }
  const id = window.setInterval(onTick, intervalMs);
  return () => window.clearInterval(id);
}
