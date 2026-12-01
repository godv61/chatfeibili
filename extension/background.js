function openLibrary() {
  return chrome.tabs.create({ url: chrome.runtime.getURL("library.html") });
}

chrome.action.onClicked.addListener(openLibrary);
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message === "open-library" && sender.id === chrome.runtime.id) openLibrary();
});
