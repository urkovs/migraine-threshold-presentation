const SVG_NS = "http://www.w3.org/2000/svg";

const vessel = {
  x: 362,
  y: 76,
  width: 486,
  height: 510,
  maxLoad: 170,
  baselineThreshold: 22,
  minThreshold: 8,
  maxThreshold: 126,
};

const factors = [
  {
    id: "sleep",
    label: "Sleep disruption",
    shortLabel: "Sleep",
    color: "oklch(75% 0.09 218)",
    base: 20.5,
    reductions: { sleepCpap: 10.5, stressRegulation: 1, antidepressant: 1, botoxCgrp: 3, anticonvulsant: 2 },
  },
  {
    id: "stress",
    label: "Stress activation",
    shortLabel: "Stress",
    color: "oklch(76% 0.065 258)",
    base: 15,
    reductions: { stressRegulation: 7, antidepressant: 2.5, antihypertensive: 2, neuromodulation: 1.5, botoxCgrp: 3, anticonvulsant: 1.5 },
  },
  {
    id: "neck",
    label: "Neck tension",
    shortLabel: "Neck tension",
    color: "oklch(73% 0.09 184)",
    base: 12.5,
    reductions: { physicalTherapy: 6.5, massage: 7.5, neuromodulation: 1, botoxCgrp: 1.5 },
  },
  {
    id: "hormonal",
    label: "Hormonal shift",
    shortLabel: "Hormones",
    color: "oklch(78% 0.074 325)",
    base: 16.5,
    reductions: { botoxCgrp: 3, anticonvulsant: 1 },
  },
  {
    id: "weather",
    label: "Weather shift",
    shortLabel: "Weather",
    color: "oklch(78% 0.058 190)",
    base: 18.5,
    reductions: { botoxCgrp: 3.5, anticonvulsant: 1.5, neuromodulation: 1 },
  },
  {
    id: "hydration",
    label: "Skipped meals / dehydration",
    shortLabel: "Meals / hydration",
    color: "oklch(82% 0.1 84)",
    base: 13.5,
    reductions: { hydrationRoutine: 7.5, sleepCpap: 2, botoxCgrp: 1 },
  },
  {
    id: "travel",
    label: "Travel",
    shortLabel: "Travel",
    color: "oklch(78% 0.065 145)",
    base: 12,
    reductions: { sleepCpap: 2, stressRegulation: 2, hydrationRoutine: 2, botoxCgrp: 2 },
  },
  {
    id: "screen",
    label: "Screen time",
    shortLabel: "Screen time",
    color: "oklch(73% 0.08 250)",
    base: 8,
    reductions: { neuromodulation: 3, anticonvulsant: 1.5, botoxCgrp: 2.5, stressRegulation: 0.5 },
  },
  {
    id: "light",
    label: "Bright light / glare",
    shortLabel: "Light / glare",
    color: "oklch(84% 0.11 98)",
    base: 10.5,
    reductions: { neuromodulation: 3, anticonvulsant: 2, botoxCgrp: 3 },
  },
  {
    id: "sensory",
    label: "Noise / odors",
    shortLabel: "Noise / odors",
    color: "oklch(76% 0.07 305)",
    base: 6.5,
    reductions: { neuromodulation: 2, anticonvulsant: 1.5, botoxCgrp: 1.5, stressRegulation: 0.5 },
  },
  {
    id: "alcohol",
    label: "Alcohol",
    shortLabel: "Alcohol",
    color: "oklch(74% 0.105 32)",
    base: 17,
    reductions: { botoxCgrp: 2, hydrationRoutine: 1.5 },
  },
  {
    id: "caffeine",
    label: "Caffeine change",
    shortLabel: "Caffeine",
    color: "oklch(67% 0.075 66)",
    base: 8.5,
    reductions: { hydrationRoutine: 2, sleepCpap: 1, botoxCgrp: 1 },
  },
  {
    id: "heat",
    label: "Heat / exertion",
    shortLabel: "Heat / exertion",
    color: "oklch(76% 0.085 52)",
    base: 9.5,
    reductions: { hydrationRoutine: 3, antihypertensive: 1, botoxCgrp: 2 },
  },
];

const preventives = [
  { id: "physicalTherapy", label: "PT", buffer: 5, color: "oklch(78% 0.07 188)" },
  { id: "sleepCpap", label: "Sleep / CPAP", buffer: 7, color: "oklch(78% 0.07 224)" },
  { id: "stressRegulation", label: "Stress regulation", buffer: 6, color: "oklch(78% 0.062 265)" },
  { id: "botoxCgrp", label: "Botox / CGRP", buffer: 25, color: "oklch(72% 0.11 246)" },
  { id: "neuromodulation", label: "Neuromodulation", buffer: 9, color: "oklch(77% 0.078 286)" },
  { id: "antihypertensive", label: "Anti-hypertensive", buffer: 6, color: "oklch(77% 0.055 204)" },
  { id: "anticonvulsant", label: "Anticonvulsant", buffer: 12, color: "oklch(74% 0.075 166)" },
  { id: "antidepressant", label: "Antidepressant", buffer: 3, color: "oklch(80% 0.06 324)" },
  { id: "hydrationRoutine", label: "Hydration", buffer: 7, color: "oklch(82% 0.075 150)" },
  { id: "massage", label: "Massage", buffer: 10, color: "oklch(81% 0.06 72)" },
];

const els = {};
let activeFactors = new Set(getInitialSet("triggers", factors));
let activePreventives = new Set(getInitialSet("preventives", preventives));
let patientBaselineThreshold = vessel.baselineThreshold;
let dragActive = false;

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  buildPreventiveLayers();
  buildLayers();
  buildTriggerChips();
  buildPreventiveChips();
  bindControls();
  render();
});

function cacheElements() {
  els.svg = document.querySelector("#containerSvg");
  els.layers = document.querySelector("#containerLayers");
  els.preventiveLayers = document.querySelector("#preventiveLayers");
  els.baselineThresholdLine = document.querySelector("#baselineThresholdLine");
  els.thresholdLine = document.querySelector("#containerThresholdLine");
  els.thresholdHandle = document.querySelector("#thresholdHandle");
  els.thresholdLeader = document.querySelector("#thresholdHandleLeader");
  els.thresholdDot = document.querySelector("#thresholdHandleDot");
  els.thresholdTag = document.querySelector("#containerThresholdTag");
  els.thresholdLabel = document.querySelector("#containerThresholdLabel");
  els.totalLine = document.querySelector("#containerTotalLine");
  els.totalLabel = document.querySelector("#containerTotalLabel");
  els.overflowGlow = document.querySelector("#overflowGlow");
  els.attackBadge = document.querySelector("#attackBadge");
  els.triggerChips = document.querySelector("#triggerChips");
  els.preventionChips = document.querySelector("#preventionChips");
  els.loadOutput = document.querySelector("#loadOutput");
  els.preventionOutput = document.querySelector("#preventionOutput");
  els.resetButton = document.querySelector("#resetButton");
}

function bindControls() {
  els.resetButton.addEventListener("click", () => {
    activeFactors = new Set();
    activePreventives = new Set();
    patientBaselineThreshold = vessel.baselineThreshold;
    updateUrlState();
    render();
  });

  els.thresholdHandle.addEventListener("pointerdown", startThresholdDrag);
  window.addEventListener("pointermove", updateThresholdDrag);
  window.addEventListener("pointerup", stopThresholdDrag);
  els.thresholdHandle.addEventListener("keydown", handleThresholdKeydown);
}

function buildPreventiveLayers() {
  preventives.forEach((preventive) => {
    const group = createSvgElement("g", {
      class: "prevention-layer-group",
      "data-layer-preventive": preventive.id,
    });
    const rect = createSvgElement("rect", {
      class: "prevention-layer",
      x: vessel.x,
      y: vessel.y + vessel.height,
      width: vessel.width,
      height: 0,
      fill: preventive.color,
    });
    const text = createSvgElement("text", {
      class: "prevention-layer-label",
      x: vessel.x + 22,
      y: vessel.y + vessel.height - 12,
    });

    text.textContent = `${preventive.label} +${preventive.buffer}`;
    group.append(rect, text);
    els.preventiveLayers.append(group);
  });
}

function buildLayers() {
  factors.forEach((factor) => {
    const group = createSvgElement("g", {
      class: "load-layer-group",
      "data-layer-factor": factor.id,
    });
    const rect = createSvgElement("rect", {
      class: "load-layer",
      x: vessel.x,
      y: vessel.y + vessel.height,
      width: vessel.width,
      height: 0,
      fill: factor.color,
    });
    const text = createSvgElement("text", {
      class: "load-layer-label",
      x: vessel.x + 22,
      y: vessel.y + vessel.height - 12,
    });

    text.textContent = factor.shortLabel;
    group.append(rect, text);
    els.layers.append(group);
  });
}

function buildTriggerChips() {
  els.triggerChips.innerHTML = "";

  factors.forEach((factor) => {
    const button = document.createElement("button");
    button.className = "trigger-chip";
    button.type = "button";
    button.dataset.factor = factor.id;
    button.setAttribute("aria-pressed", "false");
    button.style.setProperty("--chip-color", factor.color);
    button.innerHTML = `<span aria-hidden="true"></span><strong>${factor.label}</strong>`;
    button.addEventListener("click", () => toggleFactor(factor.id));
    els.triggerChips.append(button);
  });
}

function buildPreventiveChips() {
  els.preventionChips.innerHTML = "";

  preventives.forEach((preventive) => {
    const button = document.createElement("button");
    button.className = "prevention-chip";
    button.type = "button";
    button.dataset.preventive = preventive.id;
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = `<strong>${preventive.label}</strong><em>+${preventive.buffer}</em>`;
    button.addEventListener("click", () => togglePreventive(preventive.id));
    els.preventionChips.append(button);
  });
}

function render() {
  const thresholdBuffer = getThresholdBuffer();
  const loads = factors.map((factor) => getFactorLoad(factor));
  const totalLoad = sum(loads);
  const threshold = clamp(
    patientBaselineThreshold + thresholdBuffer,
    vessel.minThreshold,
    vessel.maxThreshold
  );
  const totalY = loadToY(totalLoad);
  const thresholdY = loadToY(threshold);
  const baselineThresholdY = loadToY(patientBaselineThreshold);
  const isAlert = totalLoad > threshold + 0.5;

  Array.from(els.triggerChips.children).forEach((button) => {
    const active = activeFactors.has(button.dataset.factor);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  Array.from(els.preventionChips.children).forEach((button) => {
    const active = activePreventives.has(button.dataset.preventive);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  renderPreventionLayers(baselineThresholdY);
  renderLayers(loads, thresholdY);
  renderThreshold(thresholdY, threshold);
  renderLoadMarker(totalY, totalLoad);
  renderAlert(totalY, thresholdY, isAlert);
  renderLoadOutput(totalLoad, isAlert);
  renderPreventionOutput(thresholdBuffer);
  updateUrlState();
}

function getFactorLoad(factor) {
  if (!activeFactors.has(factor.id)) return 0;

  const reduction = Object.entries(factor.reductions || {}).reduce((total, [preventiveId, value]) => {
    return activePreventives.has(preventiveId) ? total + value : total;
  }, 0);
  const floor = Math.min(factor.base, Math.max(factor.base * 0.4, 5.5));

  return Math.max(floor, factor.base - reduction);
}

function getThresholdBuffer() {
  return preventives.reduce((total, preventive) => {
    return activePreventives.has(preventive.id) ? total + preventive.buffer : total;
  }, 0);
}

// Prevention bands are not load; they visualize the added buffer between the patient's
// low baseline threshold and the higher threshold created by stacked preventives.
function renderPreventionLayers(baselineThresholdY) {
  let cursorY = baselineThresholdY;

  preventives.forEach((preventive) => {
    const group = els.preventiveLayers.querySelector(`[data-layer-preventive="${preventive.id}"]`);
    const rect = group.querySelector("rect");
    const label = group.querySelector("text");
    const active = activePreventives.has(preventive.id);
    const height = active ? (preventive.buffer / vessel.maxLoad) * vessel.height : 0;
    const y = cursorY - height;
    const labelY = y + height / 2 + 4;
    const labelOpacity = active && height > 14 ? "1" : "0";

    rect.setAttribute("y", y.toFixed(2));
    rect.setAttribute("height", height.toFixed(2));
    label.setAttribute("y", labelY.toFixed(2));
    label.style.opacity = labelOpacity;
    group.classList.toggle("is-empty", !active);

    if (active) cursorY = y;
  });

  els.baselineThresholdLine.setAttribute("y1", baselineThresholdY.toFixed(2));
  els.baselineThresholdLine.setAttribute("y2", baselineThresholdY.toFixed(2));
  els.baselineThresholdLine.style.opacity = activePreventives.size ? "0.58" : "0";
}

function renderLayers(loads, thresholdY) {
  let cursorY = vessel.y + vessel.height;

  factors.forEach((factor, index) => {
    const group = els.layers.querySelector(`[data-layer-factor="${factor.id}"]`);
    const rect = group.querySelector("rect");
    const label = group.querySelector("text");
    const height = (loads[index] / vessel.maxLoad) * vessel.height;
    const y = cursorY - height;

    rect.setAttribute("y", y.toFixed(2));
    rect.setAttribute("height", height.toFixed(2));

    let labelY = y + Math.max(17, Math.min(height - 8, height / 2 + 5));
    let labelOpacity = height > 14 ? "1" : "0";

    if (Math.abs(labelY - thresholdY) < 16) {
      const raisedLabel = labelY - 22;
      const loweredLabel = labelY + 22;
      if (raisedLabel > y + 16) {
        labelY = raisedLabel;
      } else if (loweredLabel < cursorY - 8) {
        labelY = loweredLabel;
      } else {
        labelOpacity = "0";
      }
    }

    label.setAttribute("y", labelY.toFixed(2));
    label.style.opacity = labelOpacity;
    group.classList.toggle("is-empty", height === 0);

    cursorY = y;
  });
}

function renderThreshold(y, threshold) {
  const tagY = clamp(y - 20, vessel.y + 8, vessel.y + vessel.height - 48);
  els.thresholdLine.setAttribute("y1", y.toFixed(2));
  els.thresholdLine.setAttribute("y2", y.toFixed(2));
  els.thresholdLeader.setAttribute("y1", y.toFixed(2));
  els.thresholdLeader.setAttribute("y2", y.toFixed(2));
  els.thresholdDot.setAttribute("cy", y.toFixed(2));
  els.thresholdTag.setAttribute("y", tagY.toFixed(2));
  els.thresholdLabel.setAttribute("y", (tagY + 25).toFixed(2));
  els.thresholdHandle.setAttribute("aria-valuenow", threshold.toFixed(0));
}

function renderLoadMarker(y, totalLoad) {
  const visible = totalLoad > 0.1;
  const labelY = clamp(y + 5, vessel.y + 30, vessel.y + vessel.height - 14);
  els.totalLine.setAttribute("y1", y.toFixed(2));
  els.totalLine.setAttribute("y2", y.toFixed(2));
  els.totalLabel.setAttribute("y", labelY.toFixed(2));
  els.totalLine.style.opacity = visible ? "0.68" : "0";
  els.totalLabel.style.opacity = visible ? "1" : "0";
}

function renderAlert(totalY, thresholdY, isAlert) {
  const overflowHeight = Math.max(0, thresholdY - totalY);
  els.overflowGlow.setAttribute("y", totalY.toFixed(2));
  els.overflowGlow.setAttribute("height", overflowHeight.toFixed(2));
  els.overflowGlow.style.opacity = isAlert ? "0.48" : "0";
  els.attackBadge.classList.toggle("is-visible", isAlert);
  els.svg.classList.toggle("is-alert", isAlert);
}

function renderLoadOutput(totalLoad, isAlert) {
  const count = activeFactors.size;
  if (!count) {
    els.loadOutput.textContent = "Choose factors to add load";
    return;
  }
  els.loadOutput.textContent = `${count} factor${count === 1 ? "" : "s"} added${isAlert ? " | threshold crossed" : ""}`;
}

function renderPreventionOutput(thresholdBuffer) {
  const count = activePreventives.size;
  if (!count) {
    els.preventionOutput.textContent = "No prevention selected | threshold +0";
    return;
  }
  els.preventionOutput.textContent = `${count} layer${count === 1 ? "" : "s"} selected | threshold +${thresholdBuffer}`;
}

function toggleFactor(factorId) {
  toggleSetValue(activeFactors, factorId);
  render();
}

function togglePreventive(preventiveId) {
  toggleSetValue(activePreventives, preventiveId);
  render();
}

function toggleSetValue(set, value) {
  if (set.has(value)) {
    set.delete(value);
  } else {
    set.add(value);
  }
}

function startThresholdDrag(event) {
  dragActive = true;
  els.thresholdHandle.setPointerCapture(event.pointerId);
  updateThresholdFromPoint(event.clientY);
}

function updateThresholdDrag(event) {
  if (!dragActive) return;
  updateThresholdFromPoint(event.clientY);
}

function stopThresholdDrag() {
  dragActive = false;
}

function handleThresholdKeydown(event) {
  const largeStep = event.shiftKey ? 5 : 1;
  const thresholdBuffer = getThresholdBuffer();

  if (event.key === "ArrowUp") {
    event.preventDefault();
    patientBaselineThreshold = clamp(
      patientBaselineThreshold + largeStep,
      vessel.minThreshold,
      vessel.maxThreshold - thresholdBuffer
    );
    render();
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    patientBaselineThreshold = clamp(
      patientBaselineThreshold - largeStep,
      vessel.minThreshold,
      vessel.maxThreshold - thresholdBuffer
    );
    render();
  }
}

function updateThresholdFromPoint(clientY) {
  const point = els.svg.createSVGPoint();
  point.x = vessel.x;
  point.y = clientY;
  const svgPoint = point.matrixTransform(els.svg.getScreenCTM().inverse());
  const rawThreshold = yToLoad(svgPoint.y);
  const thresholdBuffer = getThresholdBuffer();
  patientBaselineThreshold = clamp(
    rawThreshold - thresholdBuffer,
    vessel.minThreshold,
    vessel.maxThreshold - thresholdBuffer
  );
  render();
}

function getInitialSet(paramName, source) {
  const params = new URLSearchParams(window.location.search);
  const allowedIds = new Set(source.map((item) => item.id));
  return (params.get(paramName) || "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => allowedIds.has(value));
}

function updateUrlState() {
  const url = new URL(window.location.href);
  setCsvParam(url, "triggers", activeFactors);
  setCsvParam(url, "preventives", activePreventives);
  url.searchParams.delete("stage");
  window.history.replaceState({}, "", url);
}

function setCsvParam(url, key, set) {
  if (set.size) {
    url.searchParams.set(key, Array.from(set).join(","));
  } else {
    url.searchParams.delete(key);
  }
}

function loadToY(load) {
  return vessel.y + vessel.height - (clamp(load, 0, vessel.maxLoad) / vessel.maxLoad) * vessel.height;
}

function yToLoad(y) {
  const clampedY = clamp(y, vessel.y, vessel.y + vessel.height);
  return ((vessel.y + vessel.height - clampedY) / vessel.height) * vessel.maxLoad;
}

function createSvgElement(tagName, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tagName);
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
  return element;
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
