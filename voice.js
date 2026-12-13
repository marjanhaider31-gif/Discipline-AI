
document.addEventListener("DOMContentLoaded", function () {

  const voiceBox = document.createElement("section");

  voiceBox.id = "voiceAssistant";

  voiceBox.innerHTML = `
    <h2>🎙️ AI Voice Assistant</h2>
    <p>Speak in English or Urdu.</p>
    <button id="englishVoice">English Voice</button>
    <button id="urduVoice">Urdu Voice</button>
    <p id="voiceStatus">Ready to listen.</p>
    <p id="voiceResult">Your words will appear here.</p>
  `;

  document.body.appendChild(voiceBox);

  const status = document.getElementById("voiceStatus");
  const result = document.getElementById("voiceResult");

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    status.textContent = "Voice recognition is not supported.";
    return;
  }

  localStorage.setItem("userName", "Marjan Gill");
  const savedName = localStorage.getItem("userName");

  const taskNames = [
    "Excel / Word / PowerPoint",
    "Accounting Practice",
    "English Practice",
    "Trading Education"
  ];

  // Voice task control
  function controlTask(index, shouldComplete) {

    const checkboxes = document.querySelectorAll(
      "#taskList .task input[type='checkbox']"
    );

    const checkbox = checkboxes[index];

    if (!checkbox) return false;

    if (checkbox.checked !== shouldComplete) {
      checkbox.checked = shouldComplete;

      checkbox.dispatchEvent(
        new Event("change", { bubbles: true })
      );
    }

    return true;
  }

  function startListening(language) {

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;

    const isUrdu = language === "ur-PK";

    status.textContent = isUrdu
      ? "سن رہا ہوں، بولیں۔"
      : "Listening... Speak now.";

    recognition.onresult = function (event) {

      const spokenText =
        event.results[0][0].transcript.toLowerCase();

      result.textContent = "You said: " + spokenText;

      let savedData = JSON.parse(
        localStorage.getItem("disciplineAI_v2") || "{}"
      );

      const completed = savedData.completed || [];

      const currentScore =
        Math.round(completed.length / taskNames.length * 100);

      const remaining = taskNames.filter(
        (task, index) => !completed.includes(index)
      );

      const completedNames = taskNames.filter(
        (task, index) => completed.includes(index)
      );

      let reply = "";

      // Complete task command
      const completeIndex = taskNames.findIndex(task => {
        const keyword = task.toLowerCase();
        return spokenText.includes("complete " + keyword) ||
          spokenText.includes("complete task " + keyword) ||
          spokenText.includes("مکمل کرو " + keyword);
      });

      // Undo task command
      const undoIndex = taskNames.findIndex(task => {
        const keyword = task.toLowerCase();
        return spokenText.includes("undo " + keyword) ||
          spokenText.includes("uncomplete " + keyword) ||
          spokenText.includes("واپس کرو " + keyword);
      });

      if (completeIndex !== -1) {

        const success = controlTask(completeIndex, true);

        reply = success
          ? (isUrdu
              ? taskNames[completeIndex] + " مکمل کر دیا گیا ہے۔"
              : taskNames[completeIndex] + " completed successfully.")
          : "I could not find that task.";

      }

      else if (undoIndex !== -1) {

        const success = controlTask(undoIndex, false);

        reply = success
          ? (isUrdu
              ? taskNames[undoIndex] + " واپس نامکمل کر دیا گیا ہے۔"
              : taskNames[undoIndex] + " marked incomplete.")
          : "I could not find that task.";

      }

      // Name command
      else if (
        spokenText.includes("who am i") ||
        spokenText.includes("who i am") ||
        spokenText.includes("mera naam") ||
        spokenText.includes("میرا نام") ||
        spokenText.includes("میں کون ہوں") ||
        spokenText.includes("میرا نام کیا ہے")
      ) {
        reply = isUrdu
          ? `آپ کا نام ${savedName} ہے، اور میں آپ کا ذاتی ڈسپلن اے آئی کوچ ہوں۔`
          : `You are ${savedName}, and I am your personal Discipline AI coach.`;
      }

      // Greeting
      else if (
        spokenText.includes("hello") ||
        spokenText.includes("ہیلو") ||
        spokenText.includes("السلام علیکم")
      ) {
        reply = isUrdu
          ? "وعلیکم السلام! خوش آمدید۔ آج ہم اپنے مقاصد پر کام کریں گے۔"
          : `Hello ${savedName}! Welcome back!`;
      }

      // All tasks
      else if (
        spokenText.includes("tasks") ||
        spokenText.includes("میرے کام") ||
        spokenText.includes("کام بتاؤ") ||
        spokenText.includes("kaam")
      ) {
        reply = isUrdu
          ? "آپ کے روزانہ کے چار کام ہیں: ایکسل، اکاؤنٹنگ، انگلش اور ٹریڈنگ۔"
          : "Your four daily tasks are Excel, Accounting, English and Trading.";
      }

      // Actual score
      else if (
        spokenText.includes("score") ||
        spokenText.includes("marks") ||
        spokenText.includes("اسکور") ||
        spokenText.includes("میرے نمبر")
      ) {
        reply = isUrdu
          ? `آپ کا آج کا ڈسپلن اسکور ${currentScore} فیصد ہے۔`
          : `Your current discipline score is ${currentScore} percent.`;
      }

      // Completed tasks
      else if (
        spokenText.includes("completed") ||
        spokenText.includes("complete tasks") ||
        spokenText.includes("مکمل کام")
      ) {
        reply = isUrdu
          ? completedNames.length
            ? "آپ نے مکمل کیے ہیں: " + completedNames.join("، ")
            : "آپ نے ابھی کوئی کام مکمل نہیں کیا۔"
          : completedNames.length
            ? "You completed: " + completedNames.join(", ")
            : "You have not completed any tasks yet.";
      }

      // Remaining tasks
      else if (
        spokenText.includes("remaining") ||
        spokenText.includes("left tasks") ||
        spokenText.includes("باقی کام")
      ) {
        reply = isUrdu
          ? remaining.length
            ? "آپ کے باقی کام ہیں: " + remaining.join("، ")
            : "مبارک ہو! آپ کے تمام کام مکمل ہو گئے ہیں۔"
          : remaining.length
            ? "Your remaining tasks are: " + remaining.join(", ")
            : "Congratulations! All your tasks are complete.";
      }

      // Motivation
      else if (
        spokenText.includes("motivate") ||
        spokenText.includes("motivation") ||
        spokenText.includes("حوصلہ") ||
        spokenText.includes("موٹیویٹ")
      ) {
        reply = isUrdu
          ? "اپنے خوابوں کے لیے آج ہی عمل شروع کریں۔ وقت ضائع نہ کریں!"
          : "Stop delaying your goals. Take action now!";
      }

      else {
        reply = isUrdu
          ? "میں یہ کمانڈ سیکھ رہا ہوں۔ براہ کرم کوئی دوسری کمانڈ آزمائیں۔"
          : "I am learning this command. Please try another command.";
      }

      status.textContent = reply;

      const speech = new SpeechSynthesisUtterance(reply);
      speech.lang = language;
      speech.rate = 0.85;
      speech.volume = 1;

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(speech);
    };

    recognition.onerror = function () {
      status.textContent = isUrdu
        ? "آپ کی آواز سمجھ نہیں آئی۔ دوبارہ کوشش کریں۔"
        : "Could not hear you. Please try again.";
    };

    recognition.start();
  }

  document.getElementById("englishVoice")
    .addEventListener("click", function () {
      startListening("en-US");
    });

  document.getElementById("urduVoice")
    .addEventListener("click", function () {
      startListening("ur-PK");
    });

});
