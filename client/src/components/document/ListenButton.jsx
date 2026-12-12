// P6-04 «اسمع الشرح»: the browser reads the text aloud (Web Speech API) with a voice in the
// document's language. No matching voice: a clear message instead of silence.
import { useEffect, useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import "./ListenButton.css";

// Chrome fills the voice list a moment after the page loads, so wait for it once (at most 1 s).
function loadVoices() {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) return Promise.resolve(voices);
  return new Promise((resolve) => {
    const done = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1000);
  });
}

export default function ListenButton({ text, language }) {
  const { t } = useSettings();
  const [state, setState] = useState("idle"); // idle | speaking | noVoice

  // Leaving the page stops the reading.
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  async function start() {
    if (!("speechSynthesis" in window)) return setState("noVoice");
    const voices = await loadVoices();
    const voice = voices.find((item) => item.lang.toLowerCase().startsWith(language));
    if (!voice) return setState("noVoice");

    const speech = new window.SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.onend = () => setState("idle");
    speech.onerror = () => setState("idle");
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    setState("speaking");
  }

  function stop() {
    window.speechSynthesis.cancel();
    setState("idle");
  }

  return (
    <div className="listen">
      {state === "speaking" ? (
        <Button variant="secondary" onClick={stop}>
          <Icon name="stop" size={18} />
          {t("speech.stop")}
        </Button>
      ) : (
        <Button variant="secondary" onClick={start}>
          <Icon name="listen" size={18} />
          {t("speech.listen")}
        </Button>
      )}
      {state === "noVoice" && (
        <p className="listen-note" role="status">
          {t("speech.noVoice")}
        </p>
      )}
    </div>
  );
}
