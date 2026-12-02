(() => {
  const messages = document.querySelector('#messages');
  const form = document.querySelector('#chat-form');
  const input = document.querySelector('#message-input');
  const voiceButton = document.querySelector('#voice-button');
  const composerMic = document.querySelector('#composer-mic');
  const voiceHint = document.querySelector('#voice-hint');
  const coreWrap = document.querySelector('.core-wrap');
  const languageSelect = document.querySelector('#language-select');
  const voiceSelect = document.querySelector('#voice-select');
  const speakToggle = document.querySelector('#speak-toggle');
  const dialog = document.querySelector('#settings-dialog');
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let listening = false;
  let count = 1;
  let voices = [];

  const languageNames = { 'fr-FR': 'français', 'en-US': 'anglais', 'es-ES': 'espagnol', 'de-DE': 'allemand', 'it-IT': 'italien', 'pt-BR': 'portugais', 'ja-JP': 'japonais' };
  const responseCopy = {
    'fr-FR': { hello: 'Bonjour. Je suis JARVIS, votre assistant personnel. Comment puis-je vous aider aujourd’hui ?', intro: 'Je suis JARVIS, un assistant conçu pour vous accompagner. Je peux discuter avec vous et vous aider à réfléchir, à organiser vos idées ou à trouver l’inspiration.', organize: 'Pour commencer simplement : choisissez vos trois priorités, bloquez un créneau pour la plus importante et prévoyez une courte pause. Quelle est la première chose que vous aimeriez accomplir ?', story: 'Le saviez-vous ? Une journée sur Vénus dure plus longtemps qu’une année vénusienne : la planète met plus de temps à tourner sur elle-même qu’à faire le tour du Soleil.', thanks: 'Avec plaisir. Je suis là si vous avez besoin de quoi que ce soit.', fallback: 'Je vous écoute. Je peux vous aider à réfléchir, à organiser une tâche ou simplement discuter. Pour des réponses ouvertes et des connaissances actualisées, cette interface doit être reliée à un service d’IA.' },
    'en-US': { hello: 'Hello. I’m JARVIS, your personal assistant. How can I help you today?', intro: 'I’m JARVIS, an assistant here to help you think, organize your ideas, and find inspiration.', organize: 'A simple start: choose your three priorities, block time for the most important one, and plan a short break. What would you like to accomplish first?', story: 'Did you know? A day on Venus is longer than its year: it takes longer to spin once than to orbit the Sun.', thanks: 'You’re welcome. I’m here if you need anything.', fallback: 'I’m listening. I can help you think things through, plan a task, or just chat. For open-ended answers and current knowledge, this interface needs to be connected to an AI service.' },
    'es-ES': { hello: 'Hola. Soy JARVIS, tu asistente personal. ¿Cómo puedo ayudarte hoy?', intro: 'Soy JARVIS, un asistente para ayudarte a pensar, organizar tus ideas y encontrar inspiración.', organize: 'Un comienzo sencillo: elige tus tres prioridades, reserva tiempo para la más importante y planifica un breve descanso. ¿Qué te gustaría conseguir primero?', story: '¿Sabías que un día en Venus dura más que un año venusiano? Tarda más en girar sobre sí mismo que en orbitar el Sol.', thanks: 'De nada. Estoy aquí si necesitas algo.', fallback: 'Te escucho. Puedo ayudarte a pensar, organizar una tarea o simplemente conversar. Para respuestas abiertas y conocimientos actuales, esta interfaz necesita conectarse a un servicio de IA.' },
    'de-DE': { hello: 'Hallo. Ich bin JARVIS, dein persönlicher Assistent. Wie kann ich dir heute helfen?', intro: 'Ich bin JARVIS und helfe dir beim Nachdenken, beim Ordnen deiner Ideen und bei der Suche nach Inspiration.', organize: 'Ein einfacher Anfang: Wähle deine drei Prioritäten, plane Zeit für die wichtigste ein und mach eine kurze Pause. Was möchtest du zuerst erreichen?', story: 'Wusstest du schon? Ein Tag auf der Venus dauert länger als ein Venusjahr: Die Rotation dauert länger als ein Umlauf um die Sonne.', thanks: 'Gern geschehen. Ich bin da, wenn du etwas brauchst.', fallback: 'Ich höre zu. Ich kann dir beim Nachdenken, Planen oder einfach beim Plaudern helfen. Für offene Antworten und aktuelles Wissen muss diese Oberfläche mit einem KI-Dienst verbunden werden.' },
    'it-IT': { hello: 'Ciao. Sono JARVIS, il tuo assistente personale. Come posso aiutarti oggi?', intro: 'Sono JARVIS e sono qui per aiutarti a riflettere, organizzare le idee e trovare ispirazione.', organize: 'Per iniziare: scegli tre priorità, riserva del tempo per la più importante e programma una breve pausa. Cosa vorresti fare per prima cosa?', story: 'Lo sapevi? Un giorno su Venere dura più di un anno venusiano: la rotazione dura più dell’orbita intorno al Sole.', thanks: 'È un piacere. Sono qui se hai bisogno.', fallback: 'Ti ascolto. Posso aiutarti a riflettere, organizzare un’attività o semplicemente fare due chiacchiere. Per risposte aperte e informazioni aggiornate, questa interfaccia deve collegarsi a un servizio IA.' },
    'pt-BR': { hello: 'Olá. Sou JARVIS, seu assistente pessoal. Como posso ajudar hoje?', intro: 'Sou JARVIS e estou aqui para ajudar você a pensar, organizar ideias e encontrar inspiração.', organize: 'Para começar: escolha três prioridades, reserve um tempo para a mais importante e planeje uma pausa breve. O que você gostaria de realizar primeiro?', story: 'Você sabia? Um dia em Vênus é mais longo que um ano venusiano: o planeta demora mais para girar do que para orbitar o Sol.', thanks: 'Por nada. Estou aqui se precisar de algo.', fallback: 'Estou ouvindo. Posso ajudar você a pensar, organizar uma tarefa ou simplesmente conversar. Para respostas abertas e informações atuais, esta interface precisa se conectar a um serviço de IA.' },
    'ja-JP': { hello: 'こんにちは。パーソナルアシスタントのJARVISです。今日はどのようにお手伝いできますか？', intro: 'JARVISです。考えを整理したり、アイデアを見つけたりするお手伝いをします。', organize: 'まずは、優先事項を3つ選び、最も重要なものに時間を確保して、短い休憩も計画してみましょう。最初に何を達成したいですか？', story: 'ご存じですか？金星の1日は金星の1年より長いのです。自転にかかる時間が、太陽を公転する時間より長いためです。', thanks: 'どういたしまして。いつでもお手伝いします。', fallback: 'お話を聞かせてください。考えを整理したり、計画を立てたり、おしゃべりしたりできます。自由な質問への回答や最新情報には、AIサービスとの接続が必要です。' }
  };
  const getCopy = () => responseCopy[languageSelect.value] || responseCopy['en-US'];
  const getText = (key) => getCopy()[key];

  function updateCount() {
    count = messages.querySelectorAll('.message').length;
    document.querySelector('#message-count').textContent = String(count).padStart(2, '0');
  }
  function addMessage(text, who) {
    const article = document.createElement('article');
    article.className = `message ${who === 'user' ? 'user-message' : 'assistant-message'}`;
    const avatar = document.createElement('div'); avatar.className = 'avatar'; avatar.textContent = who === 'user' ? 'V' : 'J';
    const content = document.createElement('div'); content.className = 'message-content';
    const meta = document.createElement('div'); meta.className = 'message-meta'; meta.textContent = who === 'user' ? 'VOUS' : 'JARVIS';
    const time = document.createElement('time'); time.textContent = new Intl.DateTimeFormat(languageSelect.value, { hour: '2-digit', minute: '2-digit' }).format(new Date()); meta.append(time);
    const paragraph = document.createElement('p'); paragraph.textContent = text;
    content.append(meta, paragraph); article.append(avatar, content); messages.append(article); messages.scrollTop = messages.scrollHeight; updateCount();
  }
  function chooseReply(text) {
    const normalized = text.toLocaleLowerCase();
    if (/bonjour|salut|hello|hi\b|hola|hallo|ciao|こんにちは/.test(normalized)) return getText('hello');
    if (/présente|qui es-tu|qui êtes-vous|ton nom|your name|introduce|quién eres|wer bist/.test(normalized)) return getText('intro');
    if (/organis|productiv|priorit|planif|organize|productive|organizar|organisieren|優先/.test(normalized)) return getText('organize');
    if (/surprend|intéressant|raconte|fun fact|interesting|surprise|dato curioso|wusstest|curiosità|sabia|ご存じ/.test(normalized)) return getText('story');
    if (/merci|thanks|thank you|gracias|danke|grazie|obrigad|ありがとう/.test(normalized)) return getText('thanks');
    return getText('fallback');
  }
  function showTyping() {
    const article = document.createElement('article'); article.className = 'message assistant-message'; article.id = 'typing-indicator';
    const avatar = document.createElement('div'); avatar.className = 'avatar'; avatar.textContent = 'J';
    const content = document.createElement('div'); content.className = 'message-content';
    const meta = document.createElement('div'); meta.className = 'message-meta'; meta.textContent = 'JARVIS';
    const dots = document.createElement('div'); dots.className = 'typing'; dots.innerHTML = '<i></i><i></i><i></i>';
    content.append(meta, dots); article.append(avatar, content); messages.append(article); messages.scrollTop = messages.scrollHeight;
  }
  function send(text) {
    const value = text.trim(); if (!value) return;
    addMessage(value, 'user'); input.value = ''; showTyping();
    window.setTimeout(() => {
      document.querySelector('#typing-indicator')?.remove();
      const answer = chooseReply(value); addMessage(answer, 'assistant'); speak(answer);
    }, 550);
  }
  function speak(text) {
    if (!speakToggle.checked || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text); utterance.lang = languageSelect.value; utterance.rate = 0.96; utterance.pitch = 0.88;
    const selected = voices.find(voice => voice.name === voiceSelect.value);
    const matching = voices.filter(voice => voice.lang.toLowerCase().startsWith(languageSelect.value.slice(0, 2).toLowerCase()));
    if (selected) utterance.voice = selected;
    else if (matching.length) utterance.voice = matching.find(v => /male|homme|mascul|david|thomas|jorge|daniel|alex/i.test(v.name)) || matching[0];
    window.speechSynthesis.speak(utterance);
  }
  function populateVoices() {
    if (!('speechSynthesis' in window)) return;
    voices = window.speechSynthesis.getVoices(); const previous = voiceSelect.value;
    voiceSelect.innerHTML = '<option value="">Voix par défaut</option>';
    voices.forEach(voice => { const option = document.createElement('option'); option.value = voice.name; option.textContent = `${voice.name} — ${voice.lang}${/male|mascul|homme/i.test(voice.name) ? ' · masculine' : ''}`; voiceSelect.append(option); });
    if (voices.some(voice => voice.name === previous)) voiceSelect.value = previous;
  }
  if ('speechSynthesis' in window) { populateVoices(); window.speechSynthesis.onvoiceschanged = populateVoices; }
  function setListening(active) {
    listening = active; coreWrap.classList.toggle('listening', active); composerMic.classList.toggle('active', active);
    voiceButton.setAttribute('aria-label', active ? 'Arrêter l’écoute' : 'Parler à JARVIS');
    voiceHint.textContent = active ? 'JE VOUS ÉCOUTE…' : 'APPUYEZ POUR PARLER';
  }
  function startListening() {
    if (!SpeechRecognition) { addMessage('La reconnaissance vocale n’est pas disponible dans ce navigateur. Essayez Safari sur iPhone ou utilisez le clavier.', 'assistant'); return; }
    if (listening) { recognition?.stop(); return; }
    recognition = new SpeechRecognition(); recognition.lang = languageSelect.value; recognition.interimResults = true; recognition.continuous = false;
    recognition.onstart = () => setListening(true);
    recognition.onresult = event => {
      const result = event.results[event.results.length - 1]; input.value = result[0].transcript;
      if (result.isFinal) { const heard = result[0].transcript; setListening(false); send(heard); }
    };
    recognition.onerror = event => { setListening(false); if (event.error !== 'no-speech' && event.error !== 'aborted') addMessage('Je n’ai pas pu accéder au microphone. Vérifiez les autorisations du navigateur et réessayez.', 'assistant'); };
    recognition.onend = () => setListening(false);
    try { recognition.start(); } catch { setListening(false); }
  }
  form.addEventListener('submit', event => { event.preventDefault(); send(input.value); });
  voiceButton.addEventListener('click', startListening); composerMic.addEventListener('click', startListening);
  document.querySelectorAll('.prompt-chip').forEach(button => button.addEventListener('click', () => send(button.dataset.prompt)));
  document.querySelector('#clear-chat').addEventListener('click', () => {
    messages.innerHTML = ''; addMessage('Bonjour. Je suis JARVIS, votre assistant personnel. Écrivez-moi ou appuyez sur le cercle pour parler.', 'assistant');
  });
  document.querySelector('#settings-button').addEventListener('click', () => { populateVoices(); dialog.showModal(); });
  languageSelect.addEventListener('change', () => { if (recognition && listening) { recognition.stop(); } });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && dialog.open) dialog.close(); });
})();
