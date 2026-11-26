function getProgressKey(type, moduleSlug) {
  const email = localStorage.getItem("userEmail") || "anonymous";
  return `cyber108:${type}:${encodeURIComponent(email)}:${moduleSlug}`;
}

export function hasCompletedModuleVideo(moduleSlug) {
  return localStorage.getItem(getProgressKey("video-watch-ended-v1", moduleSlug)) === "true";
}

export function markModuleVideoCompleted(moduleSlug, completed) {
  const key = getProgressKey("video-watch-ended-v1", moduleSlug);
  if (completed) {
    localStorage.setItem(key, "true");
  } else {
    localStorage.removeItem(key);
  }
}

export function hasPassedModuleCheck(moduleSlug) {
  return localStorage.getItem(getProgressKey("module-check-passed", moduleSlug)) === "true";
}

export function markModuleCheckPassed(moduleSlug) {
  localStorage.setItem(getProgressKey("module-check-passed", moduleSlug), "true");
}

export function hasPassedModuleLab(moduleSlug) {
  return localStorage.getItem(getProgressKey("module-lab-passed-v1", moduleSlug)) === "true";
}

export function markModuleLabPassed(moduleSlug, passed) {
  const key = getProgressKey("module-lab-passed-v1", moduleSlug);
  if (passed) {
    localStorage.setItem(key, "true");
  } else {
    localStorage.removeItem(key);
  }
}

export function getModuleCodeDraft(moduleSlug, initialCode = "") {
  return localStorage.getItem(getProgressKey("module-code-draft-v1", moduleSlug)) ?? initialCode;
}

export function saveModuleCodeDraft(moduleSlug, code) {
  localStorage.setItem(getProgressKey("module-code-draft-v1", moduleSlug), code);
}
