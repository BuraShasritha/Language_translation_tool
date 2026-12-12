const translateBtn = document.getElementById("translateBtn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const statusText = document.getElementById("status");

translateBtn.addEventListener("click", async function () {

    const text = inputText.value.trim();
    const source = sourceLang.value;
    const target = targetLang.value;

    if (text === "") {
        statusText.textContent = "Please enter some text!";
        return;
    }

    if (source === target) {
        statusText.textContent = "Select two different languages.";
        return;
    }

    if (new TextEncoder().encode(text).length > 500) {
        statusText.textContent = "Please enter text under 500 bytes.";
        return;
    }

    statusText.textContent = "Translating...";
    translateBtn.disabled = true;
    outputText.value = "";

    try {
        const url =
            "https://api.mymemory.translated.net/get?q=" +
            encodeURIComponent(text) +
            "&langpair=" + source + "|" + target;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        if (data.responseStatus !== 200) {
            throw new Error(
                data.responseDetails || "Translation unavailable"
            );
        }

        outputText.value = data.responseData.translatedText;
        statusText.textContent = "Translation completed successfully!";

    } catch (error) {
        statusText.textContent = "Error: " + error.message;
    } finally {
        translateBtn.disabled = false;
    }
});

// Copy translated text
document.getElementById("copyBtn").addEventListener("click", async () => {
    if (!outputText.value) {
        statusText.textContent = "Nothing to copy!";
        return;
    }

    try {
        await navigator.clipboard.writeText(outputText.value);
        statusText.textContent = "Text copied successfully!";
    } catch (error) {
        statusText.textContent = "Unable to copy text.";
    }
});

// Text to speech
document.getElementById("speakBtn").addEventListener("click", () => {
    if (!outputText.value) {
        statusText.textContent = "No translated text to listen to!";
        return;
    }

    const speech = new SpeechSynthesisUtterance(outputText.value);
    speech.lang = targetLang.value;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
});