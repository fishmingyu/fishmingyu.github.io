// Has to be in the head tag, otherwise a flicker effect will occur.

let toggleTheme = (theme) => {
  const next = (theme == "dark") ? "light" : "dark";
  localStorage.setItem("theme-choice", next);
  setTheme(next);
}


let setTheme = (theme) =>  {
  transTheme();
  setHighlight(theme);
  setGiscusTheme(theme);

  if (theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }
  else {
    document.documentElement.removeAttribute("data-theme");
  }
  localStorage.setItem("theme", theme);

  // Updates the background of medium-zoom overlay.
  if (typeof medium_zoom !== 'undefined') {
    medium_zoom.update({
      background: getComputedStyle(document.documentElement)
          .getPropertyValue('--global-bg-color') + 'ee',  // + 'ee' for trasparency.
    })
  }
};


let setHighlight = (theme) => {
  if (theme == "dark") {
    document.getElementById("highlight_theme_light").media = "none";
    document.getElementById("highlight_theme_dark").media = "";
  } else {
    document.getElementById("highlight_theme_dark").media = "none";
    document.getElementById("highlight_theme_light").media = "";
  }
}


let setGiscusTheme = (theme) => {

  function sendMessage(message) {
    const iframe = document.querySelector('iframe.giscus-frame');
    if (!iframe) return;
    iframe.contentWindow.postMessage({ giscus: message }, 'https://giscus.app');
  }

  sendMessage({
    setConfig: {
      theme: theme
    }
  });

}


let transTheme = () => {
  document.documentElement.classList.add("transition");
  window.setTimeout(() => {
    document.documentElement.classList.remove("transition");
  }, 500)
}


let initTheme = (theme) => {
  // Light is this site's default: start in dark only when the visitor has
  // picked it with the toggle. That choice lives under "theme-choice"; the
  // older "theme" key was written on every visit while dark was the default,
  // so it says nothing about what the visitor wants.
  if (theme == null || theme == 'null' || (theme != 'dark' && theme != 'light')) {
    theme = 'light';
  }

  setTheme(theme);
}


initTheme(localStorage.getItem("theme-choice"));
