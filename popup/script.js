const toggleButton = document.querySelector("#toggle");

async function isOn() {
  const result = await browser.storage.local.get("on");
  return result.on ?? false;
}

async function delay() {
  const result = await browser.storage.local.get("delay");
  return result.delay ?? 5000;
}

let isHovered = false;

function setToggleImage(state) {
  toggleButton.src = state
    ? isHovered
      ? "../images/on-hover.svg"
      : "../images/on.svg"
    : isHovered
      ? "../images/off-hover.svg"
      : "../images/off.svg";
}

toggleButton.addEventListener("mouseenter", async () => {
  isHovered = true;
  setToggleImage(await isOn());
});

toggleButton.addEventListener("mouseleave", async () => {
  isHovered = false;
  setToggleImage(await isOn());
});

toggleButton.onclick = async () => {
  const newState = !(await isOn());
  await browser.storage.local.set({ on: newState });
  setToggleImage(newState);
};

async function updateToggleButtonImage(state) {
  if (state === undefined) {
    state = await isOn();
  }

  toggleButton.src = state ? "../images/on.svg" : "../images/off.svg";
}

updateToggleButtonImage();

const delayText = document.getElementById("delayText");
const delaySlider = document.getElementById("delay");

async function updateSliderAndTextboxValues() {
  const value = await delay();
  delayText.innerText = value;
  delaySlider.value = value;
}

updateSliderAndTextboxValues();

delaySlider.addEventListener("input", () => {
  delayText.innerText = delaySlider.value;
});

delaySlider.addEventListener("change", async (event) => {
  const value = event.target.value;
  await browser.storage.local.set({ delay: value });
});
