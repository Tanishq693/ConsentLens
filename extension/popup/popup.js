import {scan} from "../scripts/scan.mjs";

const get = id => document.getElementById(id);
const button = get("scan");

async function currentTab() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
  const url = new URL(tab.url);
  get("domain").textContent = url.hostname || "Local file";
  return tab.id;
}

function render({risk, findings}) {
  get("intro").hidden = true;
  get("report").hidden = false;
  get("rating").className = risk;
  get("risk").textContent = findings.length ? risk + " risk" : "Risk unknown";
  get("summary").textContent = findings.length
    ? findings.slice(0,2).map(item => item.summary).join(" ")
    : "No matching terms found. Open the full policy and scan again. This page may still collect data.";
  const list = get("findings");
  list.replaceChildren();
  if (findings.length) {
    const heading = document.createElement("h2");
    heading.textContent = "Matches (" + findings.length + ") · Click for source text";
    list.append(heading);
  }
  for (const item of findings) {
    const row = document.createElement("details");
    const title = document.createElement("summary");
    title.textContent = item.title;
    const explanation = document.createElement("p");
    explanation.textContent = item.summary;
    const quote = document.createElement("blockquote");
    quote.textContent = item.quote;
    row.append(title, explanation, quote);
    list.append(row);
  }
}

currentTab().catch(() => {get("domain").textContent = "Current tab";});
button.onclick = async () => {
  button.disabled = true;
  get("error").hidden = true;
  try {
    const tabId = await currentTab();
    const [{result}] = await chrome.scripting.executeScript({
      target: {tabId},
      func: () => document.body?.innerText.slice(0, 150000) || ""
    });
    render(scan(result));
    button.textContent = "Scan again ↻";
  } catch {
    get("report").hidden = true;
    get("intro").hidden = true;
    get("error").hidden = false;
    get("error").textContent = "Can't read this tab. Open a regular web page or the localhost demo and try again.";
  } finally {
    button.disabled = false;
  }
};
