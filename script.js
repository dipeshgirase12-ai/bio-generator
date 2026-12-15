const bioTemplates = {
  professional: [
    "{name} | {profession} 🚀\nBuilding Smart Solutions\nTurning Ideas into Reality",
    "Professional {profession}\nDriven by Passion 💼\nFuture Ready 🔥"
  ],
  attitude: [
    "{name} ⚡\nSilent Mind, Loud Results\nNo Competition 👑",
    "Born to Express 😎\n{profession}\nBuilt Different 🔥"
  ],
  coder: [
    "Eat ☕ Code 💻 Repeat 🔁\n{name} | {profession}",
    "Debugging Life One Line at a Time\nFuture Tech Leader 🚀"
  ],
  rajput: [
    "Rajput Blood ❤️‍🔥\n{name}\nLegacy | Honor | Pride ⚔️",
    "Warrior Mindset ⚔️\nBorn to Rule 👑"
  ],
  love: [
    "{name} ❤️\nLiving with Emotions\nSpreading Positivity ✨",
    "Dreamer | Believer 💫\n{profession}"
  ]
};

function generateBio() {
  const name = document.getElementById("name").value || "Your Name";
  const profession = document.getElementById("profession").value || "Creator";
  const category = document.getElementById("category").value;

  const templates = bioTemplates[category];
  const randomBio = templates[Math.floor(Math.random() * templates.length)];

  const finalBio = randomBio
    .replace("{name}", name)
    .replace("{profession}", profession);

  document.getElementById("result").value = finalBio;
  document.getElementById("copy-status").textContent = "";
}

async function copyBio() {
  const textArea = document.getElementById("result");
  const status = document.getElementById("copy-status");

  if (!textArea.value.trim()) {
    status.textContent = "Generate a bio first.";
    return;
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(textArea.value);
      status.textContent = "Bio copied.";
      return;
    }
  } catch {
    // Fall back when the browser refuses Clipboard API access.
  }

  textArea.focus();
  textArea.select();
  let copied = false;
  try {
    copied = typeof document.execCommand === "function" && document.execCommand("copy");
  } catch {
    // Leave the bio selected for manual copy.
  }
  status.textContent = copied ? "Bio copied." : "Couldn’t copy automatically. Copy the selected bio manually.";
}
