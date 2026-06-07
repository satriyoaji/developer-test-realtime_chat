function fetchData(url, callback) {
  setTimeout(() => {
    if (!url) {
      callback(new Error("URL is required"), null);
      return;
    }

    callback(null, `Data from ${url}`);
  }, 1000);
}

function processData(data, callback) {
  setTimeout(() => {
    if (!data) {
      callback(new Error("Data is required"), null);
      return;
    }

    callback(null, data.toUpperCase());
  }, 1000);
}

function fetchDataAsync(url) {
  return new Promise((resolve, reject) => {
    fetchData(url, (err, data) => {
      if (err) {
        reject(err);
        return;
      }

      resolve(data);
    });
  });
}

function processDataAsync(data) {
  return new Promise((resolve, reject) => {
    processData(data, (err, processedData) => {
      if (err) {
        reject(err);
        return;
      }

      resolve(processedData);
    });
  });
}

async function main() {
  try {
    const url = "https://example.com";
    const data = await fetchDataAsync(url);
    const processedData = await processDataAsync(data);
    console.log("Processed Data:", processedData);
  } catch (err) {
    console.error("Error:", err instanceof Error ? err.message : err);
  }
}

main();
