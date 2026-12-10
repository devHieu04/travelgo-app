let preparation: Promise<void> | undefined;

export function prepareOffline(): Promise<void> {
  if (__DEV__) return Promise.resolve();
  preparation ??= prepare().catch((error) => {
    preparation = undefined;
    throw error;
  });
  return preparation;
}

async function prepare(): Promise<void> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    throw new Error("Service workers are unavailable");
  }
  const serviceWorker = navigator.serviceWorker;
  await serviceWorker.register("/favorites-sw.js");
  await new Promise<void>((resolve, reject) => {
    const channel = new MessageChannel();
    function cleanup() {
      clearTimeout(timeout);
      serviceWorker.removeEventListener("controllerchange", start);
      channel.port1.close();
    }
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error("Offline shell preparation timed out"));
    }, 30_000);
    channel.port1.onmessage = (event: MessageEvent<{ ready?: boolean }>) => {
      cleanup();
      if (event.data?.ready === true) resolve();
      else reject(new Error("Offline shell preparation failed"));
    };
    function start() {
      const controller = serviceWorker.controller;
      if (!controller || new URL(controller.scriptURL).pathname !== "/favorites-sw.js") return;
      serviceWorker.removeEventListener("controllerchange", start);
      controller.postMessage("prepare-favorites", [channel.port2]);
    }
    serviceWorker.addEventListener("controllerchange", start);
    start();
  });
}
