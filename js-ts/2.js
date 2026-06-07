function delay(ms) {
  return new Promise((resolve, reject) => {
    if (!Number.isFinite(ms) || ms < 0) {
      reject(new TypeError("ms must be a non-negative finite number"));
      return;
    }

    setTimeout(resolve, ms);
  });
}

delay(3000).then(() => alert("runs after 3 seconds"));
