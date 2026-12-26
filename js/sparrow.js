/* 🐦 Little Sparrow — the site's guide mascot.
   Art: Sherry's Gemini sparrow, animated clip by clip with Vidnoz, keyed to transparent WebP in img/sparrow/ (see img/sparrow/meta.json).
   Works on the main site (perches on the 💬 Ask AI button) and on the officer page (greeting + personal messages from Sparrow).
   Switch: localStorage "nxs-sparrow" = "off" hides it; a 🐦 button in the top bar brings it back. */
(function () {
  "use strict";
  if (window.NXSSparrow) return;
  const BASE = (document.currentScript && document.currentScript.src.replace(/js\/sparrow\.js.*$/, "")) || "./";
  const IMG = BASE + "img/sparrow/";
  const SIZE = 0.40;                      // display scale of the clips (standing bird ≈ 100px tall)
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const IS_OFFICER = /officer-x7k2p9\.html/.test(location.pathname);   // the officer page (js/officer/core.js) vs the main site / tool pages
  const PREVIEW = (location.search.match(/[?&]sparrow=(nia|armada)/) || [])[1] || null;
  const NAP_PREVIEW = /[?&]sparrow=nap/.test(location.search);   // 👀 …/?sparrow=nap replays the All Out pop-up gag (pop-up forced, no once-a-day)   // 👀 …/?sparrow=nia shows Nia's message on the main site (nothing is marked read)
  const LS = "nxs-sparrow", READ_LS = "nxs-sparrow-read";
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- texts (12 site languages; officer page uses zh/en/pt/ar/ko) ---------- */
  const T = {
    en: { napThink: "Oh no! All Out again… 😵‍💫 Everyone, stay careful out there. I'm done — retreating for a little nap…", callBtn: "This 🐦 calls me — tap it and I'll explain just that feature.", greet: "Hi! I'm Little Sparrow 🐦 Need any help?", greet2: "OK! What are you looking for?", tourQ: "Hi! I'm Little Sparrow 🐦 Want a quick tour of this page?", tourQo: "🐦 Want a quick tour of the officer page?", ob01: "🏠 Back to the main site (guides, calendar, announcements). ‹ and › on either side go back and forward one tab.", ob02: "🌐 Language of every officer tab: 中文, English, 한국어.", ob03: "Light / dark mode.", ob04: "🔗 Copies the link of the tab you're on — handy to send another officer straight there.", ob05: "↻ Refresh: loads the newest version (and the newest saved data).", ob06: "👤 You, logged in with Discord. Tap your name to change how it shows to other officers; Log out is next to it.", ob07: "📑 The tabs you can open — tap one to switch. If one you need is missing, ask an admin.", ob08: "🐦 This button sits next to every feature. Tap it and I explain just that one.", ob09: "💬 Ask the AI anything about the officer pages — it only answers from the tabs you can open.", obDone: "That's the officer page! Pick a tab tour, or tap any 🐦 for one feature.", tourYes: "👀 Yes, show me", tourNo: "No thanks", tourDone: "That's this page! What would you like next?", tourDoneO: "Want more on one part? Tap the 🐦 next to it.", page: "🔎 Find a page", how: "🎓 How do I use…", none: "🤔 Neither of these",
      noneA: "Then please go find THAT Sparrow 🐦", pageA: "Tap the page you want and I'll fly you there.", here: "Here it is. This is what you were looking for, right?",
      howA: "Pick one here and I'll walk you through it step by step. Or just ask the AI.", sulky: "Don't need me…? Okay then.", hide: "Hide Little Sparrow", show: "Little Sparrow", call: "Call Little Sparrow to explain this",
      msg: "There's a message for you 💌 Tap 📋 at the top right.", got: "Got it", gotAll: "✅ I've read it", from: "from Sparrow", oGreet: "Hi {name}! I'm Little Sparrow. Tap me for a tour of any tab, or tap a 🐦 next to a feature and I'll explain just that one. If I still can't teach you something, go find THAT Sparrow 😄" },
    zh: { napThink: "噢不！又是 All Out⋯⋯ 😵‍💫 各位務必小心謹慎，我不行了，先撤退⋯⋯", callBtn: "這個 🐦 就是呼叫我的按鈕，點下去我就只講那一個功能。", greet: "嗨囉！我是小麻雀 🐦 需要幫忙嗎？", greet2: "好的！那你想找什麼？", tourQ: "嗨囉！我是小麻雀 🐦 要不要我帶你快速看一下這一頁？", tourQo: "🐦 要不要我帶你快速看一下幹部頁？", ob01: "🏠 回到主站（攻略、行事曆、公告）。兩邊的 ‹ 和 › 是上一個、下一個分頁。", ob02: "🌐 所有幹部分頁的語言：中文、English、한국어。", ob03: "淺色／深色模式。", ob04: "🔗 複製你現在這個分頁的連結，要叫其他幹部直接打開很方便。", ob05: "↻ 重新整理：載入最新版本（和最新存好的資料）。", ob06: "👤 這是你，用 Discord 登入的。點名字可以改其他幹部看到的名稱，旁邊是登出。", ob07: "📑 你能開的分頁都在這裡，點一下就切換。少了需要的就問管理員。", ob08: "🐦 每個功能旁邊都有這個按鈕，點下去我就只講那一個。", ob09: "💬 幹部頁的問題都可以問 AI，它只會用你打得開的分頁來回答。", obDone: "幹部頁就是這樣！可以選一個分頁導覽，或點任何一個 🐦 只看那個功能。", tourYes: "👀 好，帶我看", tourNo: "不用了", tourDone: "這一頁就是這樣！接下來想看什麼？", tourDoneO: "想多了解哪一塊？點它旁邊的 🐦。", page: "🔎 找頁面", how: "🎓 怎麼用某個功能…", none: "🤔 都不是",
      noneA: "那請你去找那個麻雀喔（Sparrow）🐦", pageA: "點你要的頁面，我飛過去帶你看。", here: "在這裡。這應該就是你要找的對吧？",
      howA: "從這裡選一個，我一步一步帶你做。也可以直接問 AI。", sulky: "不需要我嗎…？好吧。", hide: "隱藏小麻雀", show: "小麻雀", call: "呼喚小麻雀來講解",
      msg: "有給你的留言 💌 點右上角的 📋", got: "知道了", gotAll: "✅ 我看完了", from: "來自 Sparrow", oGreet: "嗨 {name}！我是小麻雀。點我可以導覽任何分頁，功能旁邊的 🐦 點下去我就只講那一個。如果我還是教不會你，就去找那個麻雀（Sparrow）吧 😄" },
    ko: { napThink: "안 돼! 또 총공격이야… 😵‍💫 다들 정말 조심해. 난 더는 못 버티겠어, 먼저 후퇴할게…", callBtn: "이 🐦 가 나를 부르는 버튼이야. 누르면 그 기능만 설명해 줄게.", greet: "안녕! 나는 작은 참새 🐦 도움이 필요해?", greet2: "알았어! 그럼 뭘 찾고 있어?", tourQ: "안녕! 나는 작은 참새 🐦 이 페이지 빠르게 둘러볼래?", tourQo: "🐦 간부 페이지 빠르게 둘러볼래?", ob01: "🏠 메인 사이트로 돌아가기 (공략, 달력, 공지). 양쪽의 ‹ 와 › 는 이전 탭, 다음 탭이에요.", ob02: "🌐 모든 간부 탭의 언어: 中文, English, 한국어.", ob03: "라이트 / 다크 모드.", ob04: "🔗 지금 탭의 링크를 복사해 — 다른 간부를 바로 그 탭으로 보낼 때 편해.", ob05: "↻ 새로고침: 최신 버전 (과 최신 저장 데이터)을 불러와.", ob06: "👤 Discord로 로그인한 나야. 이름을 누르면 다른 간부에게 보이는 이름을 바꿀 수 있고, 옆에 로그아웃이 있어.", ob07: "📑 내가 열 수 있는 탭들이야. 눌러서 바꿔. 필요한 탭이 없으면 관리자에게 물어봐.", ob08: "🐦 이 버튼은 모든 기능 옆에 있어. 누르면 그 기능만 설명해 줄게.", ob09: "💬 간부 페이지에 대해 AI에게 뭐든 물어봐 — 내가 열 수 있는 탭으로만 대답해.", obDone: "간부 페이지는 여기까지! 탭 안내를 고르거나, 아무 🐦 나 눌러 기능 하나만 봐.", tourYes: "👀 응, 보여 줘", tourNo: "괜찮아", tourDone: "이 페이지는 여기까지! 다음엔 뭘 볼래?", tourDoneO: "한 부분을 더 알고 싶으면 옆의 🐦 를 눌러.", page: "🔎 페이지 찾기", how: "🎓 기능 사용법…", none: "🤔 둘 다 아니야",
      noneA: "그럼 그 참새(Sparrow)를 찾아가 줘 🐦", pageA: "원하는 페이지를 누르면 내가 날아가서 보여줄게.", here: "여기야. 찾던 게 이거 맞지?",
      howA: "여기서 하나 고르면 단계별로 알려줄게. AI에게 물어봐도 돼.", sulky: "내가 필요 없어…? 알았어.", hide: "작은 참새 숨기기", show: "작은 참새", call: "작은 참새 불러서 설명 듣기",
      msg: "너에게 온 메시지가 있어 💌 오른쪽 위 📋 를 눌러 봐.", got: "알겠어", gotAll: "✅ 다 읽었어", from: "Sparrow가 보냄", oGreet: "안녕 {name}! 나는 작은 참새야. 나를 누르면 탭을 안내하고, 기능 옆 🐦 를 누르면 그것만 설명해 줘. 그래도 모르겠으면 그 Sparrow를 찾아가 😄" },
    de: { napThink: "Oh nein! Schon wieder All Out… 😵‍💫 Passt alle gut auf euch auf. Ich kann nicht mehr – ich ziehe mich zurück…", callBtn: "Dieses 🐦 ruft mich — tipp drauf und ich erkläre nur diese eine Funktion.", greet: "Hi! Ich bin der kleine Spatz 🐦 Brauchst du Hilfe?", greet2: "Okay! Was suchst du?", tourQ: "Hi! Ich bin der kleine Spatz 🐦 Kurze Tour durch diese Seite?", tourQo: "🐦 Kurze Tour durch diesen Tab?", tourYes: "👀 Ja, zeig mal", tourNo: "Nein danke", tourDone: "Das war diese Seite! Was möchtest du als Nächstes?", tourDoneO: "Mehr zu einem Teil? Tipp auf das 🐦 daneben.", page: "🔎 Eine Seite finden", how: "🎓 Wie benutze ich…", none: "🤔 Keins von beiden",
      noneA: "Dann geh bitte zu DEM Spatz (Sparrow) 🐦", pageA: "Tippe auf die Seite, die du willst – ich fliege hin.", here: "Hier ist es. Das hast du gesucht, oder?",
      howA: "Such dir hier eins aus, ich führe dich Schritt für Schritt durch. Oder frag einfach die KI.", sulky: "Brauchst du mich nicht…? Na gut.", hide: "Kleinen Spatz ausblenden", show: "Kleiner Spatz", call: "Kleinen Spatz rufen – erklärt das hier",
      msg: "Da ist eine Nachricht für dich 💌 Tippe oben rechts auf 📋.", got: "Alles klar", from: "von Sparrow", oGreet: "Hi {name}! Ich bin der kleine Spatz. Wenn ich dir etwas nicht erklären kann, geh zu DEM Sparrow 😄" },
    fr: { napThink: "Oh non ! Encore All Out… 😵‍💫 Soyez tous très prudents. Je n'en peux plus, je bats en retraite…", callBtn: "Ce 🐦 m'appelle — touche-le et j'explique juste cette fonction.", greet: "Salut ! Je suis Petit Moineau 🐦 Besoin d'aide ?", greet2: "D'accord ! Tu cherches quoi ?", tourQ: "Salut ! Je suis Petit Moineau 🐦 Un petit tour de cette page ?", tourQo: "🐦 Un petit tour de cet onglet ?", tourYes: "👀 Oui, montre-moi", tourNo: "Non merci", tourDone: "Voilà pour cette page ! Et ensuite ?", tourDoneO: "Envie d'en savoir plus sur une partie ? Touche le 🐦 à côté.", page: "🔎 Trouver une page", how: "🎓 Comment utiliser…", none: "🤔 Ni l'un ni l'autre",
      noneA: "Alors va voir CE Moineau-là (Sparrow) 🐦", pageA: "Touche la page que tu veux, je t'y emmène.", here: "C'est ici. C'est ce que tu cherchais, non ?",
      howA: "Choisis-en un ici et je te guide étape par étape. Ou demande à l'IA.", sulky: "Tu n'as pas besoin de moi… ? Bon.", hide: "Cacher Petit Moineau", show: "Petit Moineau", call: "Appeler Petit Moineau pour expliquer",
      msg: "Il y a un message pour toi 💌 Touche 📋 en haut à droite.", got: "Compris", from: "de Sparrow", oGreet: "Salut {name} ! Je suis Petit Moineau. Si je n'arrive pas à t'expliquer, va voir CE Sparrow-là 😄" },
    pt: { napThink: "Ah não! All Out de novo… 😵‍💫 Todo mundo, muito cuidado. Eu não aguento mais, vou recuar…", callBtn: "Este 🐦 me chama — toque nele e eu explico só aquela função.", greet: "Oi! Eu sou o Pardalzinho 🐦 Precisa de ajuda?", greet2: "Beleza! O que você está procurando?", tourQ: "Oi! Eu sou o Pardalzinho 🐦 Quer um tour rápido por esta página?", tourQo: "🐦 Quer um tour rápido pela página dos oficiais?", ob01: "🏠 Volta ao site principal (guias, calendário, anúncios). ‹ e › dos lados voltam e avançam uma aba.", ob02: "🌐 Idioma de todas as abas dos oficiais: 中文, English, Português, 한국어.", ob03: "Modo claro / escuro.", ob04: "🔗 Copia o link da aba atual — prático para mandar outro oficial direto para lá.", ob05: "↻ Atualizar: carrega a versão mais nova (e os dados salvos mais novos).", ob06: "👤 Você, conectado com o Discord. Toque no seu nome para mudar como os outros oficiais o veem; Sair fica ao lado.", ob07: "📑 As abas que você pode abrir — toque para trocar. Se faltar uma que você precisa, fale com um admin.", ob08: "🐦 Este botão fica ao lado de cada função. Toque e eu explico só aquela.", ob09: "💬 Pergunte à IA qualquer coisa sobre as páginas dos oficiais — ela só responde com as abas que você pode abrir.", obDone: "Essa é a página dos oficiais! Escolha o tour de uma aba ou toque em qualquer 🐦 para uma função.", tourYes: "👀 Sim, me mostra", tourNo: "Não, obrigado", tourDone: "Essa é a página! O que você quer agora?", tourDoneO: "Quer saber mais de uma parte? Toque no 🐦 ao lado dela.", page: "🔎 Encontrar uma página", how: "🎓 Como usar…", none: "🤔 Nenhum dos dois",
      noneA: "Então vá falar com AQUELA Sparrow 🐦", pageA: "Toque na página que você quer e eu voo até lá.", here: "Aqui está. Era isso que você procurava, né?",
      howA: "Escolha um aqui e eu te guio passo a passo. Ou pergunte à IA.", sulky: "Não precisa de mim…? Tá bom.", hide: "Esconder o Pardalzinho", show: "Pardalzinho", call: "Chamar o Pardalzinho para explicar",
      msg: "Tem uma mensagem para você 💌 Toque em 📋 no canto superior direito.", got: "Entendi", gotAll: "✅ Já li", from: "da Sparrow", oGreet: "Oi {name}! Eu sou o Pardalzinho. Toque em mim para um tour de qualquer aba, ou no 🐦 ao lado de uma função e eu explico só aquela. Se eu não conseguir te ensinar algo, vá falar com AQUELA Sparrow 😄" },
    es: { napThink: "¡Oh no! Otra vez All Out… 😵‍💫 Tened mucho cuidado todos. Yo ya no puedo, me retiro…", callBtn: "Este 🐦 me llama — tócalo y te explico solo esa función.", greet: "¡Hola! Soy Gorrioncito 🐦 ¿Necesitas ayuda?", greet2: "¡Vale! ¿Qué estás buscando?", tourQ: "¡Hola! Soy Gorrioncito 🐦 ¿Un recorrido rápido por esta página?", tourQo: "🐦 ¿Un recorrido rápido por esta pestaña?", tourYes: "👀 Sí, enséñame", tourNo: "No, gracias", tourDone: "¡Esa es la página! ¿Qué quieres ahora?", tourDoneO: "¿Quieres más sobre una parte? Toca el 🐦 de al lado.", page: "🔎 Buscar una página", how: "🎓 Cómo usar…", none: "🤔 Ninguna de las dos",
      noneA: "Entonces ve con ESA Sparrow 🐦", pageA: "Toca la página que quieres y vuelo hasta allí.", here: "Aquí está. Esto es lo que buscabas, ¿no?",
      howA: "Elige uno aquí y te guío paso a paso. O pregúntale a la IA.", sulky: "¿No me necesitas…? Bueno.", hide: "Ocultar a Gorrioncito", show: "Gorrioncito", call: "Llamar a Gorrioncito para que lo explique",
      msg: "Tienes un mensaje 💌 Toca 📋 arriba a la derecha.", got: "Entendido", from: "de Sparrow", oGreet: "¡Hola {name}! Soy Gorrioncito. Si no logro enseñarte algo, ve con ESA Sparrow 😄" },
    tr: { napThink: "Olamaz! Yine All Out… 😵‍💫 Herkes çok dikkatli olsun. Ben artık dayanamıyorum, geri çekiliyorum…", callBtn: "Bu 🐦 beni çağırır — dokun, sadece o özelliği anlatayım.", greet: "Selam! Ben Küçük Serçe 🐦 Yardım lazım mı?", greet2: "Tamam! Ne arıyorsun?", tourQ: "Selam! Ben Küçük Serçe 🐦 Bu sayfayı kısaca gezelim mi?", tourQo: "🐦 Bu sekmeyi kısaca gezelim mi?", tourYes: "👀 Evet, göster", tourNo: "Hayır, teşekkürler", tourDone: "Sayfa bu kadar! Sırada ne olsun?", tourDoneO: "Bir bölümü daha ayrıntılı mı istiyorsun? Yanındaki 🐦'a dokun.", page: "🔎 Sayfa bul", how: "🎓 Nasıl kullanılır…", none: "🤔 İkisi de değil",
      noneA: "O zaman O Serçe'ye (Sparrow) git 🐦", pageA: "İstediğin sayfaya dokun, oraya uçayım.", here: "İşte burada. Aradığın buydu, değil mi?",
      howA: "Buradan birini seç, adım adım anlatayım. Ya da yapay zekâya sor.", sulky: "Bana ihtiyacın yok mu…? Peki.", hide: "Küçük Serçe'yi gizle", show: "Küçük Serçe", call: "Küçük Serçe'yi çağır, anlatsın",
      msg: "Sana bir mesaj var 💌 Sağ üstteki 📋 simgesine dokun.", got: "Anladım", from: "Sparrow'dan", oGreet: "Selam {name}! Ben Küçük Serçe. Bir şeyi öğretemezsem O Sparrow'a git 😄" },
    id: { napThink: "Oh tidak! All Out lagi… 😵‍💫 Semuanya, hati-hati ya. Aku sudah tidak kuat, mundur dulu…", callBtn: "🐦 ini memanggilku — ketuk, dan aku jelaskan fitur itu saja.", greet: "Hai! Aku Burung Gereja Kecil 🐦 Perlu bantuan?", greet2: "Oke! Kamu cari apa?", tourQ: "Hai! Aku Burung Gereja Kecil 🐦 Mau tur singkat halaman ini?", tourQo: "🐦 Mau tur singkat tab ini?", tourYes: "👀 Ya, tunjukkan", tourNo: "Tidak, terima kasih", tourDone: "Itu halaman ini! Mau lihat apa selanjutnya?", tourDoneO: "Mau tahu lebih soal satu bagian? Ketuk 🐦 di sebelahnya.", page: "🔎 Cari halaman", how: "🎓 Cara memakai…", none: "🤔 Bukan dua-duanya",
      noneA: "Kalau begitu cari Sparrow yang ITU ya 🐦", pageA: "Ketuk halaman yang kamu mau, aku terbang ke sana.", here: "Ini dia. Ini yang kamu cari, kan?",
      howA: "Pilih satu di sini, aku pandu langkah demi langkah. Atau tanya AI saja.", sulky: "Tidak butuh aku…? Ya sudah.", hide: "Sembunyikan Burung Gereja Kecil", show: "Burung Gereja Kecil", call: "Panggil Burung Gereja Kecil untuk menjelaskan",
      msg: "Ada pesan untukmu 💌 Ketuk 📋 di kanan atas.", got: "Oke", from: "dari Sparrow", oGreet: "Hai {name}! Aku Burung Gereja Kecil. Kalau aku tetap tidak bisa mengajarimu, cari Sparrow yang ITU ya 😄" },
    ru: { napThink: "О нет! Опять All Out… 😵‍💫 Будьте все очень осторожны. Я больше не могу — отступаю…", callBtn: "Это 🐦 зовёт меня — нажми, и я объясню только эту функцию.", greet: "Привет! Я Воробушек 🐦 Нужна помощь?", greet2: "Хорошо! Что ищешь?", tourQ: "Привет! Я Воробушек 🐦 Показать эту страницу?", tourQo: "🐦 Показать эту вкладку?", tourYes: "👀 Да, покажи", tourNo: "Нет, спасибо", tourDone: "Вот и вся страница! Что дальше?", tourDoneO: "Хочешь подробнее про какую-то часть? Нажми 🐦 рядом с ней.", page: "🔎 Найти страницу", how: "🎓 Как пользоваться…", none: "🤔 Ни то, ни другое",
      noneA: "Тогда иди к ТОМУ Воробью (Sparrow) 🐦", pageA: "Нажми на нужную страницу — я прилечу туда.", here: "Вот оно. Ты это искал, да?",
      howA: "Выбери здесь, и я проведу тебя по шагам. Или просто спроси ИИ.", sulky: "Я не нужен…? Ну ладно.", hide: "Скрыть Воробушка", show: "Воробушек", call: "Позвать Воробушка — объяснит",
      msg: "Для тебя есть сообщение 💌 Нажми 📋 справа вверху.", got: "Понятно", from: "от Sparrow", oGreet: "Привет, {name}! Я Воробушек. Если я не смогу что-то объяснить, иди к ТОМУ Sparrow 😄" },
    th: { napThink: "ไม่นะ! All Out อีกแล้ว… 😵‍💫 ทุกคนระวังตัวกันด้วยนะ ฉันไม่ไหวแล้ว ขอถอยก่อน…", callBtn: "🐦 นี้คือปุ่มเรียกฉัน แตะแล้วฉันจะอธิบายเฉพาะฟีเจอร์นั้น", greet: "หวัดดี! ฉันคือนกกระจอกน้อย 🐦 ต้องการความช่วยเหลือไหม?", greet2: "ได้เลย! กำลังหาอะไรอยู่?", tourQ: "หวัดดี! ฉันคือนกกระจอกน้อย 🐦 อยากให้พาดูหน้านี้แบบเร็ว ๆ ไหม?", tourQo: "🐦 อยากให้พาดูแท็บนี้แบบเร็ว ๆ ไหม?", tourYes: "👀 เอาเลย พาดู", tourNo: "ไม่เป็นไร", tourDone: "หน้านี้มีเท่านี้! ต่อไปอยากดูอะไร?", tourDoneO: "อยากรู้เพิ่มเรื่องส่วนไหน? แตะ 🐦 ข้าง ๆ ส่วนนั้น", page: "🔎 หาหน้า", how: "🎓 ใช้ฟีเจอร์ยังไง…", none: "🤔 ไม่ใช่ทั้งสองอย่าง",
      noneA: "งั้นไปหานกกระจอกตัวนั้น (Sparrow) นะ 🐦", pageA: "แตะหน้าที่ต้องการ แล้วฉันจะบินพาไป", here: "อยู่นี่ไง นี่คือที่หาอยู่ใช่ไหม?",
      howA: "เลือกตรงนี้สักอัน ฉันจะพาทำทีละขั้น หรือถาม AI ก็ได้", sulky: "ไม่ต้องการฉันเหรอ…? ก็ได้", hide: "ซ่อนนกกระจอกน้อย", show: "นกกระจอกน้อย", call: "เรียกนกกระจอกน้อยมาอธิบาย",
      msg: "มีข้อความถึงคุณ 💌 แตะ 📋 มุมขวาบน", got: "เข้าใจแล้ว", from: "จาก Sparrow", oGreet: "หวัดดี {name}! ฉันคือนกกระจอกน้อย ถ้าฉันสอนไม่ได้ ไปหา Sparrow ตัวนั้นนะ 😄" },
    ar: { napThink: "أوه لا! All Out مرة أخرى… 😵‍💫 كونوا جميعًا حذرين جدًا. لم أعد أحتمل، سأنسحب أولًا…", callBtn: "هذا 🐦 يناديني — اضغط عليه وسأشرح تلك الميزة فقط.", greet: "مرحبًا! أنا العصفور الصغير 🐦 هل تحتاج مساعدة؟", greet2: "حسنًا! عمّ تبحث؟", tourQ: "مرحبًا! أنا العصفور الصغير 🐦 هل تريد جولة سريعة في هذه الصفحة؟", tourQo: "🐦 هل تريد جولة سريعة في صفحة الضباط؟", ob01: "🏠 العودة إلى الموقع الرئيسي (الأدلة، التقويم، الإعلانات). ‹ و › على الجانبين للرجوع والتقدم تبويبًا واحدًا.", ob02: "🌐 لغة كل تبويبات الضباط: 中文، English، العربية، 한국어.", ob03: "الوضع الفاتح / الداكن.", ob04: "🔗 ينسخ رابط التبويب الحالي — مفيد لإرسال ضابط آخر إليه مباشرة.", ob05: "↻ تحديث: يحمّل أحدث نسخة (وأحدث البيانات المحفوظة).", ob06: "👤 أنت، مسجّل الدخول عبر Discord. اضغط اسمك لتغيير كيف يراه الضباط الآخرون؛ وتسجيل الخروج بجانبه.", ob07: "📑 التبويبات التي يمكنك فتحها — اضغط للتبديل. إن نقص تبويب تحتاجه فاسأل مشرفًا.", ob08: "🐦 هذا الزر بجانب كل ميزة. اضغطه وسأشرح تلك الميزة فقط.", ob09: "💬 اسأل الذكاء الاصطناعي أي شيء عن صفحات الضباط — يجيب فقط من التبويبات التي تستطيع فتحها.", obDone: "هذه صفحة الضباط! اختر جولة تبويب، أو اضغط أي 🐦 لميزة واحدة.", tourYes: "👀 نعم، أرني", tourNo: "لا، شكرًا", tourDone: "هذه هي الصفحة! ماذا تريد بعد ذلك؟", tourDoneO: "تريد المزيد عن جزء ما؟ اضغط 🐦 بجانبه.", page: "🔎 البحث عن صفحة", how: "🎓 كيف أستخدم…", none: "🤔 لا هذا ولا ذاك",
      noneA: "إذًا اذهب إلى ذلك العصفور (Sparrow) 🐦", pageA: "اضغط على الصفحة التي تريدها وسأطير إليها.", here: "ها هي. هذا ما كنت تبحث عنه، صحيح؟",
      howA: "اختر واحدًا هنا وسأرشدك خطوة بخطوة. أو اسأل الذكاء الاصطناعي.", sulky: "لا تحتاجني…؟ حسنًا.", hide: "إخفاء العصفور الصغير", show: "العصفور الصغير", call: "نادِ العصفور الصغير ليشرح",
      msg: "لديك رسالة 💌 اضغط على 📋 في الأعلى يمينًا.", got: "فهمت", gotAll: "✅ قرأتها", from: "من Sparrow", oGreet: "مرحبًا {name}! أنا العصفور الصغير. اضغط عليّ لجولة في أي تبويب، أو على 🐦 بجانب أي ميزة لأشرحها وحدها. إن لم أستطع تعليمك شيئًا، اذهب إلى Sparrow تلك 😄" },
  };
  const IS_TOOL = !IS_OFFICER && typeof langChosen === "undefined";   // a stand-alone tool page (calculators, booking / squad guide): language from <html lang>
  const lang = () => { if (typeof currentLang !== "undefined") return currentLang; if (IS_TOOL) { const l = (document.documentElement.lang || "en").toLowerCase().split("-")[0]; return T[l] ? l : "en"; } return ls.get("nxs-officer-lang") || "en"; };
  const t = (k) => (T[lang()] || T.en)[k] || T.en[k];

  /* ---------- guided tours: texts ---------- */
  const TT = {
    en: {
      tm01: "⏰ in the chat header opens My timers; tap it again to go back to the chat. Let me open it…",
      tm02: "‹ Chat goes back to the chat; your timers keep running.",
      tm03b: "🔧 If notifications stop coming, open this: it lists what usually goes wrong (blocked for the site, a system update, Focus mode, iPhone Home Screen app, battery saving) and how to fix each one.", tm03: "Notifications: timers run on this page, but your phone only pings you when notifications are on. 🔔 Turn on notifications asks once; after that Send a test sends a push in 15 seconds — leave the app to see the red badge.",
      tm03ios: "On iPhone, notifications only work from the installed app: Share → Add to Home Screen, open NXS from the new icon and come back here. Timers still run on this page meanwhile.",
      tm04: "🔄 Officers logged in with Discord get their timers and reminders on every device; sync now pushes right away.",
      tm05: "⚡ Quick start: your last Training time and Gathering set. One tap starts it again with the same time; ✕ forgets it.",
      tm06: "＋ Set a timer opens the form. Let me open it…",
      tm07: "What is it? Pick the category: Gathering, Troops Training, Building, Research, Master, Recruit, Pet, Feast, Healing, Governor Order, Fountain, Alliance Tech, Conquest, Caravan, Appointment — or Other, with a name.",
      tm08: "Some categories ask a second choice: which troops, resource, order or position. I'll pick Troops Training…",
      tm09: "🎖️ Noble Advisor buff on now: training is faster with it, so that time is remembered separately — it switches on by itself during your Noble Advisor slot.",
      tm10: "Time left in the game: type it as the game shows it — 2:45:12, 45:00 or 3d 07:51:57. Last time's value is filled in for Training and Gathering; Gathering gets ＋ Another march, one row per march. Some categories prefill the cooldown (Governor Orders, Conquest 9 h, Fountain 12 h, Alliance Tech attempts).",
      tm11: "🤝 Count alliance help: for Building, Research and Healing the helps you'll get are taken off the time — set your Embassy level and how many helps. Turn it on right after you start, before anyone has helped.",
      tm12: "Save starts the timer (Enter does the same); Cancel closes the form.",
      tm13: "📅 Appointment: pick your Chief Minister or Noble Advisor slot (next 24 h, 30 minutes each) and how early to remind you. While the slot is live, a buff-stack checklist appears at the top of the site.",
      tm14: "Your timers, soonest first: countdown, finish time, 📅 slot (on Building, Research and Training) suggests the matching Appointment slot, ✕ removes. Done timers stay for an hour.",
      tm15: "💡 After a Building, Research or Training timer, a card suggests the Appointment slot that fits: ＋ Remind me of this slot, or ＋ Remind me to book it when booking isn't open yet; Not now hides it.",
      tm16: "🎮 Game reminders: one row per event — Bear Hunt, Arena, Mystic Trial, Journey Supplies, Intel, Swordland, Tri-Alliance, Viking, Eternity's Reach, Cesares Fury — each with the date of the next one. Since 11/07 also ⚔️ KvK city attacks (10:00 UTC) and 🏰 KvK Castle Battle (12:00 UTC) on the KvK battle day — these two are on by default.",
      tm17: "Tap a time to turn that reminder on (orange with ✓); tap again to turn it off. The times are our alliance's event times in UTC, your local time in brackets.",
      tm18: "How early: at the time, or 1–60 minutes before.",
      tm19: "🧮 BT calculator opens the Bear Hunt rally calculator — tapping a Bear reminder opens it too.",
      tm20: "🛠️ Admin reminders (officers): the to-dos from the officer Events tab, sent on the day they're due at the hour you pick, and 📍 Outpost reminders 10 minutes before one of ours turns Vulnerable. Several due at the same minute come as one notification that lists them.",
      tm22: "⚙️ Per event: each officer picks, event by event, whether to be told, at which hour (UTC) the to-do reminder comes on its due day (or none), and how many minutes before a ⏱️ timed reminder. It is your own setting and follows you to every device you log in on; the 👥 Officers table only sets the starting point.",
      tm21: "🔔 Reminders at the top of the site lists the pushes received in the last 24 hours; tap one to open it, ✓ Clear empties the list.", pick: "What do you want to learn?", tmr: "⏰ Set a timer", rem: "🎮 Game reminders", inst: "📲 Install as an app", back: "‹ Back", next: "Next ›", done: "Done ✓", stop: "✕ Stop", also: "Want me to show {x} too?", alsoYes: "Yes, show me", alsoNo: "No thanks",
      nv01: "‹ 🏠 ›: ‹ goes back to the guide you opened before, › forward again, 🏠 Home in the middle. An arrow is greyed out when there is no page to go to.",
      nv02: "⚔️ Battle plans: before Swordland Showdown or Tri-Alliance Clash, the site asks once which Legion you are in and takes you to that Legion's plan on this board. It is there until the event ends.",
      nv03: "🐦 Sparrow's little column: a small box on the right edge with a picture and a title. Tap it to read a short, fun piece about a research paper, with the source. × folds it to a 🐦 tab until the next one; on a wide screen the text sits beside the page. Under the text there is a box to send Sparrow a paper you found (name optional).",
      rs01: "🔬 Research Reports: what our own battle reports show — Viking Vengeance, rallies and garrisons, Bear Hunt, battle losses, Terror rallies, heroes and masters. Tap it, then pick a report; it opens in the language you are reading in.", h01: "📅 This week: events running now and coming up, with our times (shown in your own time). Tap a row to open its guide. Short: events that are only running sit on one “Also on” line; Coming up is one line per day. 📝 = something to do today (Alliance Championship days 1–2: sign up & update your teams). The 📆 Calendar doesn't repeat today.", h02: "✅ Daily checklist: what's still left to do today.", h03k: "👑 Coming to our kingdom: new things that unlock before the 3rd KvK from now, so you can plan about two months ahead. The list moves on by itself.", h03: "📆 Calendar: every event day of the month. Tap a day to see what's on.", h04: "📢 Announcements from the officers, newest first. A battle table in one shows in your language; 🙋 pick your name and only your part stays — a card whose note names you (like the 🔥 Tanks text) stays too. Buildings (or teams) with no name on them stay for everyone. “All” buildings too; “Same as above” follows the building above. ⏸ Stay here (next to the date) stops it switching to the next one. 🔗 Copy link gives a link that opens straight on this announcement. 🗺️ When a Swordland table is in the announcement, its map shows who attacks, defends and joins at each opening building (later phases are in the table) — tap the map to zoom.", h05: "📚 All guides: Event Guides and Growth Guides. Tap a group to pick a guide. 🤝 NAP Rules has its own button here (the alliances we never attack or scout). A small “Irregular” tag = a one-off event with no fixed cycle.", h06: "🌐 Change the language here.", h07: "💬 Ask the AI anything about the guides. ⏰ in its title bar = your timers and game reminders.", g01: "📖 This is the guide you're reading. Read it top to bottom, or just jump to the part you need.", g02: "The headings split the guide into parts (when, prep, who to send…). Skim them to find your part.", g03: "Hero cards: pick the line for your generation (Gen 1, 2, 3…) and use those heroes.", g04: "Boxes like this are rules or important tips — don't skip them.", g05: "Switch to another guide here.", g08: "🔰 New here? Read this page once: how to translate messages, our 5 core rules, then NAP, Sanctuaries, Bear Trap and the rest of your first day — with links to the full guides.", g07: "📍 Where's my spot?: type your name and you get your new X:Y for the hive move (📋 copy it), and your Bear Trap group. The map is the officers' live plan — tap any city to see who is there. 🔍 － / ＋ zoom. Lists above the map: 🤗 sitting on someone's spot, 🙃 crooked, 🫥 not home yet — 📍 lights up the right spot. Light spots = that member isn't on their spot yet; a green edge = they are.", g06: "💬 Not sure about something in this guide? Ask the AI.",
      si06: "📋 Officer page — only shows for officers.", si07: "📢 The newest announcement scrolls here. Tap it to read it.",
      site: "🧭 What the buttons on the site do", si01: "🌐 Language: tap one to read the whole site in that language. Pick another one in the same list any time — it switches right here and you stay where you are.", si02: "🔗 Copies the link of the page you're on (shows ✓ when copied) — handy for sending a guide to someone. In the app, 📥 next to it opens a link you copied (a guide, a page or an announcement) right here.", si03: "↻ Refresh: loads the newest version of the site.", si04: "Light / dark mode: tap to switch.", si05: "💬 Ask the AI anything about the guides. The ⏰ in its title bar opens your timers and game reminders.",
      inst1: "This page shows how to install the site as an app. Read it carefully — on iPhone, notifications only work from the installed app." },
    zh: {
      tm01: "聊天標題列的 ⏰ 會打開「我的計時器」；再點一次就回到聊天。我來打開它…",
      tm02: "‹ 聊天 會回到聊天，你的計時器會繼續跑。",
      tm03b: "🔧 收不到通知的時候，打開這裡：常見的狀況（網站被封鎖、系統更新、專注模式、iPhone 主畫面 App、省電模式）和解決方法都在裡面。", tm03: "通知：計時器在這個頁面上運行，但只有開啟通知時手機才會提醒你。🔔 開啟通知 只會詢問一次；之後 發送測試 會在 15 秒後送出一則推播——離開 app 就能看到紅色標記。",
      tm03ios: "在 iPhone 上，通知只在已安裝的 app 裡有效：分享 → 加入主畫面，從新的圖示打開 NXS 再回到這裡。在這期間計時器仍會在這個頁面上運行。",
      tm04: "🔄 用 Discord 登入的官員，在每個裝置上都能看到自己的計時器和提醒；立即同步 會馬上推送。",
      tm05: "⚡ 快速開始：你上一次的訓練時間和採集設定。點一下就用同樣的時間再開一次；✕ 會把它忘掉。",
      tm06: "＋ 設定計時器 會打開表單。我來打開它…",
      tm07: "這是什麼？選一個類別：採集、訓練部隊、建造、研究、大師、招募、寵物、盛宴、治療、總督命令、生命之泉、聯盟科技、征服、商隊、任命——或者「其他」，並填上名稱。",
      tm08: "有些類別會要你再選一項：哪種部隊、資源、命令或職位。我選訓練部隊…",
      tm09: "🎖️ 貴族顧問加成生效中：有加成時訓練比較快，所以那個時間會另外記住——在你的貴族顧問時段內它會自動開啟。",
      tm10: "遊戲中的剩餘時間：照遊戲顯示的方式輸入——2:45:12、45:00 或 3d 07:51:57。訓練和採集會自動填入上次的值；採集有 ＋ 再一支行軍，一支行軍一列。有些類別會預填冷卻時間（總督命令、征服 9 h、生命之泉 12 h、聯盟科技次數）。",
      tm11: "🤝 計入聯盟幫助：建造、研究和治療會把你將獲得的幫助從時間裡扣掉——設定你的大使館等級和幫助次數。開始後馬上打開它，要在有人幫助之前。",
      tm12: "儲存 會啟動計時器（按 Enter 也一樣）；取消 會關閉表單。",
      tm13: "📅 任命：選你的首席大臣或貴族顧問時段（接下來 24 h，每段 30 分鐘）以及要提前多久提醒你。時段進行中時，網站最上方會出現一份加成疊加清單。",
      tm14: "你的計時器，最快到期的在前：倒數、結束時間、📅 時段（在建造、研究和訓練上）會建議對應的任命時段，✕ 會移除。完成的計時器會保留一小時。",
      tm15: "💡 建造、研究或訓練計時器結束後，會有一張卡片建議合適的任命時段：＋ 提醒我這個時段，或在還不能預約時 ＋ 提醒我去預約；先不要 會把它隱藏。",
      tm16: "🎮 遊戲提醒：每個活動一列——狩獵巨熊、競技場、秘境試煉、旅途補給、情報任務、聖劍爭奪、三盟爭霸、維京人的掠奪、遠征永恆、凱撒之怒——每個都附有下一場的日期。 11/07 起還有 ⚔️ KvK 開始打城（UTC 10:00）和 🏰 KvK 決戰王城（UTC 12:00），只在 KvK 戰鬥日——這兩個預設是打開的。",
      tm17: "點一個時間就會開啟那個提醒（橘色加 ✓）；再點一次就關閉。這些時間是我們聯盟的活動時間，以 UTC 顯示，括號內是你的當地時間。",
      tm18: "提前多久：準時，或提前 1–60 分鐘。",
      tm19: "🧮 BT 計算器 會打開狩獵巨熊集結計算器——點巨熊提醒也會打開它。",
      tm20: "🛠️ 管理提醒（官員）：來自官員活動分頁的待辦事項，會在到期當天、你選的時刻送出，還有 📍 前哨提醒，在我們的前哨變成「可攻擊」前 10 分鐘送出。 同一分鐘要發的會合併成一則通知，裡面列出全部。",
      tm22: "⚙️ 依活動設定：每個幹部可以一個活動一個活動選：要不要通知、待辦在到期當天幾點（UTC）提醒（或不提醒）、⏱️ 定時提醒要提前幾分鐘。這是你自己的設定，登入的每台裝置都一樣；👥 幹部表只決定一開始的預設。",
      tm21: "網站最上方的 🔔 提醒 會列出最近 24 小時收到的推播；點一則就會打開它，✓ 清除 會清空列表。", pick: "想學哪一個？", tmr: "⏰ 設定計時", rem: "🎮 遊戲提醒", inst: "📲 安裝成 App", back: "‹ 返回", next: "下一步 ›", done: "完成 ✓", stop: "✕ 停止", also: "要不要也順便講 {x}？", alsoYes: "好，講吧", alsoNo: "不用了",
      nv01: "‹ 🏠 ›：‹ 回到上一個打開的攻略，› 再往下一頁，中間是 🏠 首頁。沒有頁面可以去的時候，箭頭會變灰。",
      nv02: "⚔️ 作戰公告：聖劍爭奪或三盟爭霸開打前，網站會問你一次是哪個軍團，然後帶你到公告區裡那個軍團的作戰公告。活動結束前都看得到。",
      nv03: "🐦 麻雀小專欄：右邊有一個小框，裡面是圖片和標題。點一下就能讀一篇關於研究 paper 的有趣短文，附上來源。按 × 會收成 🐦 小標籤，下一篇出來時再打開；寬螢幕上內容直接顯示在頁面旁邊。文章下面有一個輸入框，可以把你看到的 paper 送給 Sparrow（名字可不填）。",
      rs01: "🔬 研究報告：我們自己的戰報整理出來的結果——維京復仇、集結與駐防、熊獵、戰鬥損兵、巨獸集結、英雄、大師。點開後選一份，會用你現在的語言開啟。", h01: "📅 本週：正在進行和即將開始的活動，附我們的時間（會換成你當地的時間）。點一列就打開那個攻略。 精簡版：單純在進行的活動合成一行「也在進行」；即將開始一天一行。📝 = 今天有事要做（聯盟爭霸第 1、2 天：記得報名 更新隊伍）。📆 行事曆不會再重複列今天。", h02: "✅ 每日清單：今天還有哪些事沒做。", h03k: "👑 王國即將開放：從現在算起第 3 次 KvK 之前會開放的新內容，讓你可以提早兩個月左右準備。清單會自己往後更新。", h03: "📆 行事曆：這個月每天有什麼活動。點某一天就看得到。", h04: "📢 幹部發的公告，最新的在最上面。公告裡的作戰表會用你的語言顯示；🙋 選你的名字，就只留下你的部分；說明裡寫到你名字的卡（像 🔥 坦克那段）也會留下。沒有排任何人名字的建築或隊伍，每個人都看得到。標「全部」的建築也是；只寫「同上」的建築跟著上面那棟的人。日期旁的 ⏸ 停在這則 可以讓它不再自動跳到下一則。🔗 複製連結 會給你一條直接打開這則公告的連結。🗺️ 公告裡有聖劍爭奪表格時，地圖上會直接標出開場每棟建築的攻擊手、防守和跟集結的人（後面的階段看表格）——點地圖可以放大。", h05: "📚 所有攻略：活動攻略和成長攻略。點一組來選攻略。 🤝 NAP 規則也有自己的按鈕（絕對不能攻擊或偵察的聯盟）。 小標籤「不定期」= 沒有固定週期的活動。", h06: "🌐 在這裡換語言。", h07: "💬 攻略的問題都可以問 AI。它標題列的 ⏰ 是你的計時器和遊戲提醒。", g01: "📖 這是你正在看的攻略。可以從頭看到尾，也可以直接跳到你要的部分。", g02: "這些標題把攻略分成幾段（時間、準備、派誰…），掃一下就找得到你要的。", g03: "英雄卡：找你的世代那一行（第 1、2、3 代…），用那些英雄。", g04: "像這樣的框框是規則或重點提醒，不要跳過。", g05: "在這裡換到別的攻略。", g08: "🔰 新手入門：這頁看一次就好。先教你翻譯訊息，再來是 5 條核心規則，然後是 NAP、遺跡、熊陷阱等第一天要知道的事，每段都有連到完整攻略。", g07: "📍 我的新位置在哪？：輸入你的名字，就會看到搬家的新 X:Y（可以 📋 複製）和你的熊陷阱分組。地圖是幹部那邊的即時計畫——點任何一座城就看得到是誰。🔍 － / ＋ 可以放大縮小。 地圖上面有清單：🤗 調皮（佔到別人的位置）、🙃 歪了、🫥 人呢？——按 📍 就會亮出正確的位置。淺色的位置 = 那個人還沒搬到；綠邊 = 已經在位置上。", g06: "💬 攻略裡有不懂的？問 AI。",
      si06: "📋 幹部頁面，只有幹部看得到這個按鈕。", si07: "📢 最新公告會在這裡跑馬燈，點一下就能看。",
      site: "🧭 網站上的按鈕是做什麼的", si01: "🌐 語言：點一個，整個網站就換成那個語言。之後隨時在同一個選單換語言——直接在原地切換，你正在看的地方不會跑掉。", si02: "🔗 複製你現在這一頁的連結（複製好會顯示 ✓），要傳攻略給別人很方便。 在 App 裡，旁邊的 📥 可以直接打開你複製的連結（攻略、頁面或公告）。", si03: "↻ 重新整理：載入網站的最新版本。", si04: "淺色／深色模式：點一下切換。", si05: "💬 攻略的問題都可以問 AI。它標題列的 ⏰ 會打開你的計時器和遊戲提醒。",
      inst1: "這一頁教你把網站安裝成 App。請仔細看，iPhone 一定要從安裝好的 App 才收得到通知。" },
    ko: {
      tm01: "채팅 헤더의 ⏰ 를 누르면 내 타이머가 열려. 다시 누르면 채팅으로 돌아가. 내가 열어 볼게…",
      tm02: "‹ 채팅 을 누르면 채팅으로 돌아가고, 타이머는 계속 돌아가.",
      tm03b: "🔧 알림이 안 오면 여기를 열어 봐: 자주 생기는 문제(사이트 차단, 시스템 업데이트, 집중 모드, iPhone 홈 화면 앱, 배터리 절약)와 해결 방법이 있어.", tm03: "알림: 타이머는 이 페이지에서 돌아가지만, 알림을 켜야 폰이 알려 줘. 🔔 알림 켜기 는 한 번만 물어봐. 그다음 테스트 보내기 를 누르면 15초 뒤에 푸시가 와. 앱을 나가면 빨간 배지가 보여.",
      tm03ios: "iPhone에서는 설치된 앱에서만 알림이 돼. 공유 → 홈 화면에 추가 를 하고, 새 아이콘으로 NXS를 열어서 여기로 다시 와. 그동안에도 타이머는 이 페이지에서 계속 돌아가.",
      tm04: "🔄 Discord로 로그인한 관리자는 모든 기기에서 타이머와 알림을 볼 수 있어. 지금 동기화 를 누르면 바로 보내 줘.",
      tm05: "⚡ 빠른 시작: 마지막 훈련 시간과 채집 설정이야. 한 번 누르면 같은 시간으로 다시 시작하고, ✕ 를 누르면 잊어버려.",
      tm06: "＋ 타이머 설정 을 누르면 입력 폼이 열려. 내가 열어 볼게…",
      tm07: "무엇인지 고르기: 채집, 병력 훈련, 건설, 연구, 마스터, 모집, 펫, 연회, 치료, 총독 명령, 생명의 샘, 연맹 기술, 정복, 상단, 임명 중에서 골라. 아니면 기타 를 고르고 이름을 적어.",
      tm08: "어떤 분류는 하나 더 골라야 해. 어떤 병력인지, 자원인지, 명령인지, 직위인지. 나는 병력 훈련을 고를게…",
      tm09: "🎖️ 귀족 고문 버프 켜짐: 버프가 있으면 훈련이 더 빠르니까 그 시간은 따로 기억해 둬. 네 귀족 고문 시간대에는 자동으로 켜져.",
      tm10: "게임의 남은 시간: 게임에 나오는 대로 적어. 2:45:12, 45:00 또는 3d 07:51:57 처럼. 훈련과 채집은 지난번 값이 채워져 있어. 채집에는 ＋ 행군 추가 가 있어서 행군마다 한 줄씩이야. 어떤 분류는 쿨타임이 미리 채워져 (총독 명령, 정복 9 h, 생명의 샘 12 h, 연맹 기술 횟수).",
      tm11: "🤝 연맹 도움 계산: 건설, 연구, 치료는 네가 받을 도움을 시간에서 빼 줘. 대사관 레벨과 도움 횟수를 정해. 시작하자마자, 아무도 돕기 전에 켜 둬.",
      tm12: "저장 을 누르면 타이머가 시작돼 (Enter도 같아). 취소 는 폼을 닫아.",
      tm13: "📅 임명: 재상이나 귀족 고문 시간대를 고르고 (앞으로 24 h, 30분씩) 얼마나 미리 알려 줄지 정해. 시간대가 진행 중이면 사이트 맨 위에 버프 쌓기 체크리스트가 나타나.",
      tm14: "네 타이머, 빨리 끝나는 순서대로야. 카운트다운, 끝나는 시각, 📅 시간대 (건설, 연구, 훈련에 있음) 는 맞는 임명 시간대를 추천하고, ✕ 는 지워. 끝난 타이머는 한 시간 동안 남아 있어.",
      tm15: "💡 건설, 연구, 훈련 타이머가 끝나면 맞는 임명 시간대를 추천하는 카드가 떠. ＋ 이 시간대 알려 줘, 아직 예약이 안 열렸으면 ＋ 예약하라고 알려 줘 가 있고, 나중에 를 누르면 숨겨져.",
      tm16: "🎮 게임 알림: 이벤트마다 한 줄씩이야. 곰 사냥, 아레나, 신비한 시련, 여정 보급, 정보 임무, 소드랜드 결전, 삼국 연맹전, 바이킹의 복수, 영원의 손길, 케사르의 분노. 각각 다음 이벤트 날짜가 적혀 있어. 11/07부터 KvK 전투일의 ⚔️ 도시 공격 시작(UTC 10:00)과 🏰 캐슬 전투(UTC 12:00)도 있어 — 이 둘은 기본으로 켜져 있어.",
      tm17: "시간을 누르면 그 알림이 켜져 (주황색에 ✓). 다시 누르면 꺼져. 시간은 우리 연맹의 이벤트 시간이고 UTC 기준이야. 괄호 안은 네 현지 시간이야.",
      tm18: "얼마나 미리: 정각에, 아니면 1–60분 전에.",
      tm19: "🧮 BT 계산기 를 누르면 곰 사냥 집결 계산기가 열려. 곰 알림을 눌러도 열려.",
      tm20: "🛠️ 관리 알림 (관리자용): 관리자 이벤트 탭의 할 일이 마감 당일, 네가 고른 시각에 와. 그리고 📍 전초기지 알림은 우리 전초기지가 취약 상태가 되기 10분 전에 와. 같은 분에 보낼 알림이 여러 개면 하나로 묶어 모두 나열해 보내요.",
      tm22: "⚙️ 이벤트별 설정: 관리자마다 이벤트별로 알림을 받을지, 할 일 알림을 마감일 몇 시(UTC)에 받을지(또는 안 받을지), ⏱️ 시간 알림을 몇 분 전에 받을지 고를 수 있어요. 내 설정이며 로그인한 모든 기기에 적용돼요. 👥 관리자 표는 처음 기본값만 정해요.",
      tm21: "사이트 맨 위의 🔔 알림 은 최근 24시간 동안 받은 푸시를 보여 줘. 하나를 누르면 열리고, ✓ 지우기 를 누르면 목록이 비워져.", pick: "무엇을 배울까요?", tmr: "⏰ 타이머 설정", rem: "🎮 게임 알림", inst: "📲 앱으로 설치", back: "‹ 뒤로", next: "다음 ›", done: "완료 ✓", stop: "✕ 중지", also: "{x}도 보여줄까요?", alsoYes: "응, 보여줘", alsoNo: "괜찮아",
      nv01: "‹ 🏠 ›: ‹ 는 전에 연 가이드로 돌아가고, › 는 다시 앞으로, 가운데는 🏠 홈이에요. 갈 페이지가 없으면 화살표가 흐려져요.",
      nv02: "⚔️ 전투 공지: 성검 쟁탈이나 삼대 연맹전 전에 사이트가 어느 군단인지 한 번 묻고, 이 게시판에 있는 그 군단의 공지로 데려가요. 이벤트가 끝날 때까지 볼 수 있어요.",
      nv03: "🐦 참새의 작은 칼럼: 오른쪽 가장자리에 그림과 제목이 있는 작은 상자예요. 누르면 연구 논문에 대한 짧고 재미있는 글을 출처와 함께 읽을 수 있어요. ×를 누르면 다음 글이 나올 때까지 🐦 탭으로 접혀요. 넓은 화면에서는 글이 페이지 옆에 보여요. 글 아래 상자에서 발견한 논문을 Sparrow에게 보낼 수 있어요(이름은 선택).",
      rs01: "🔬 연구 보고서: 우리 전투 보고서에서 나온 내용 — 바이킹, 집결과 수비, 곰 사냥, 전투 손실, 괴수 집결, 영웅, 마스터. 누르고 보고서를 고르면 지금 읽는 언어로 열려.", h01: "📅 이번 주: 진행 중이거나 곧 시작하는 이벤트와 우리 시간 (내 현지 시간으로 표시). 한 줄을 누르면 공략이 열려. 짧게: 그냥 진행 중인 이벤트는 「함께 진행 중」 한 줄로, 곧 시작은 날짜별 한 줄. 📝 = 오늘 할 일 있음 (연맹 대항전 1–2일차: 신청하고 부대 업데이트). 📆 달력은 오늘을 다시 보여주지 않아.", h02: "✅ 일일 체크리스트: 오늘 아직 남은 일.", h03k: "👑 왕국에 곧 열리는 것: 지금부터 3번째 KvK 전에 열리는 새로운 것들이야. 두 달쯤 미리 준비할 수 있어. 목록은 알아서 넘어가.", h03: "📆 달력: 이번 달 매일의 이벤트. 날짜를 누르면 보여.", h04: "📢 간부 공지, 최신순. 공지 안의 작전표는 내 언어로 보여. 🙋 내 이름을 고르면 내 부분만 남아. 설명에 내 이름이 나오는 카드(🔥 탱크 설명 같은)도 남아. 이름이 하나도 없는 건물이나 팀은 모두에게 보여. “전원” 건물도 마찬가지고, “위 팀과 동일”은 위 건물의 사람들을 따라가. 날짜 옆 ⏸ 여기 고정을 누르면 다음 공지로 넘어가지 않아. 🔗 링크 복사는 이 공지가 바로 열리는 링크를 줘. 🗺️ 공지에 성검 쟁탈 표가 있으면 지도에 첫 단계 건물마다 공격·수비·집결 참여자가 표시돼(이후 단계는 표에서 확인) — 지도를 누르면 크게 볼 수 있어.", h05: "📚 모든 공략: 이벤트 공략과 성장 공략. 그룹을 눌러 공략을 골라. 🤝 NAP 규칙도 여기 따로 버튼이 있어 (절대 공격·정찰 금지 연맹). 작은 “비정기” 태그 = 정해진 주기가 없는 이벤트.", h06: "🌐 여기서 언어를 바꿔.", h07: "💬 공략에 대해 AI에게 뭐든 물어봐. 제목줄의 ⏰ = 내 타이머와 게임 알림.", g01: "📖 지금 읽는 공략이야. 처음부터 읽어도 되고 필요한 부분으로 바로 가도 돼.", g02: "제목들이 공략을 나눠 (시간, 준비, 누구를 보낼지…). 훑어보고 필요한 부분을 찾아.", g03: "영웅 카드: 내 세대 줄 (1, 2, 3세대…)을 찾아서 그 영웅을 써.", g04: "이런 상자는 규칙이나 중요한 팁이야. 건너뛰지 마.", g05: "여기서 다른 공략으로 바꿔.", g08: "🔰 처음 오셨나요? 이 페이지를 한 번 읽어 주세요. 메시지 번역, 핵심 규칙 5개, 그다음 NAP·유적·곰 함정 등 첫날 알아야 할 것들 — 자세한 가이드 링크도 있어요.", g07: "📍 내 자리는 어디?: 이름을 입력하면 벌집 이사의 새 X:Y(📋 복사 가능)와 곰 함정 그룹이 나와요. 지도는 간부들의 실시간 계획이에요 — 도시를 누르면 누구 자리인지 보여요. 지도 위 목록: 🤗 남의 자리 차지, 🙃 삐뚤어요, 🫥 아직 안 왔어요 — 📍 를 누르면 맞는 자리가 빛나요. 옅은 자리 = 아직 그 자리에 없음, 초록 테두리 = 자리에 있음.", g06: "💬 이 공략에서 모르는 게 있으면 AI에게 물어봐.",
      si06: "📋 간부 페이지 — 간부에게만 보여.", si07: "📢 최신 공지가 여기서 흘러가. 누르면 읽을 수 있어.",
      site: "🧭 사이트 버튼 설명", si01: "🌐 언어: 하나를 누르면 사이트 전체가 그 언어로 바뀌어. 언제든 같은 목록에서 바꾸면 그 자리에서 바로 바뀌고, 보던 곳은 그대로야.", si02: "🔗 지금 보는 페이지의 링크를 복사해 (복사되면 ✓). 공략을 누구에게 보낼 때 편해. 앱에서는 옆의 📥로 복사한 링크(공략, 페이지, 공지)를 바로 열 수 있어.", si03: "↻ 새로고침: 사이트의 최신 버전을 불러와.", si04: "라이트 / 다크 모드: 누르면 바뀌어.", si05: "💬 공략에 대해 AI에게 뭐든 물어봐. 제목줄의 ⏰ 는 내 타이머와 게임 알림을 열어.",
      inst1: "이 페이지는 사이트를 앱으로 설치하는 방법이에요. 아이폰은 설치한 앱에서만 알림이 와요. 꼼꼼히 읽어 주세요." },
    de: {
      tm01: "⏰ oben im Chat öffnet Meine Timer; tipp noch mal darauf, um zum Chat zurückzukommen. Ich öffne es mal…",
      tm02: "‹ Chat bringt dich zurück zum Chat; deine Timer laufen weiter.",
      tm03b: "🔧 Wenn keine Benachrichtigungen mehr kommen, öffne das hier: die üblichen Ursachen (für die Seite blockiert, Systemupdate, Fokus, iPhone-Home-Bildschirm-App, Energiesparen) und wie man sie behebt.", tm03: "Benachrichtigungen: Die Timer laufen auf dieser Seite, aber dein Handy meldet sich nur, wenn Benachrichtigungen an sind. 🔔 Benachrichtigungen einschalten fragt einmal; danach schickt Test senden in 15 Sekunden einen Push — verlass die App, um das rote Abzeichen zu sehen.",
      tm03ios: "Auf dem iPhone funktionieren Benachrichtigungen nur aus der installierten App: Teilen → Zum Home-Bildschirm, NXS über das neue Symbol öffnen und hierher zurückkommen. Die Timer laufen auf dieser Seite inzwischen weiter.",
      tm04: "🔄 Offiziere, die mit Discord angemeldet sind, bekommen ihre Timer und Erinnerungen auf jedem Gerät; Jetzt synchronisieren überträgt sie sofort.",
      tm05: "⚡ Schnellstart: deine letzte Truppentraining-Zeit und dein letztes Sammeln-Set. Ein Tipp startet es mit derselben Zeit noch mal; ✕ vergisst es.",
      tm06: "＋ Timer setzen öffnet das Formular. Ich öffne es mal…",
      tm07: "Was ist es? Wähl die Kategorie: Sammeln, Truppentraining, Bauen, Forschung, Meister, Rekrutieren, Haustier, Festmahl, Heilung, Gouverneursbefehl, Lebensquelle, Allianztechnologie, Eroberung, Karawane, Ernennung — oder Sonstiges, mit einem Namen.",
      tm08: "Manche Kategorien fragen nach einer zweiten Auswahl: welche Truppen, welche Ressource, welcher Befehl oder welche Position. Ich nehme Truppentraining…",
      tm09: "🎖️ Edler-Berater-Buff aktiv: Damit geht das Training schneller, deshalb wird diese Zeit separat gemerkt — es schaltet sich während deines Edler-Berater-Slots von selbst ein.",
      tm10: "Restzeit im Spiel: Tipp sie so ein, wie das Spiel sie anzeigt — 2:45:12, 45:00 oder 3d 07:51:57. Für Truppentraining und Sammeln ist der Wert vom letzten Mal schon eingetragen; bei Sammeln gibt es ＋ Weiterer Marsch, eine Zeile pro Marsch. Manche Kategorien füllen die Abklingzeit vor (Gouverneursbefehle, Eroberung 9 h, Lebensquelle 12 h, Allianztechnologie-Versuche).",
      tm11: "🤝 Allianzhilfe einrechnen: Bei Bauen, Forschung und Heilung werden die Hilfen, die du bekommst, von der Zeit abgezogen — stell dein Botschaft-Level und die Anzahl der Hilfen ein. Schalt es direkt nach dem Start ein, bevor jemand geholfen hat.",
      tm12: "Speichern startet den Timer (Enter macht dasselbe); Abbrechen schließt das Formular.",
      tm13: "📅 Ernennung: Wähl deinen Premierminister- oder Edler-Berater-Slot (nächste 24 h, je 30 Minuten) und wie früh du erinnert werden willst. Solange der Slot läuft, erscheint oben auf der Seite eine Buff-Stack-Checkliste.",
      tm14: "Deine Timer, die nächsten zuerst: Countdown, Endzeit, 📅 Slot (bei Bauen, Forschung und Truppentraining) schlägt den passenden Ernennungs-Slot vor, ✕ entfernt. Abgelaufene Timer bleiben eine Stunde stehen.",
      tm15: "💡 Nach einem Bauen-, Forschungs- oder Truppentraining-Timer schlägt eine Karte den passenden Ernennungs-Slot vor: ＋ An diesen Slot erinnern, oder ＋ Ans Buchen erinnern, wenn die Buchung noch nicht offen ist; Jetzt nicht blendet sie aus.",
      tm16: "🎮 Spiel-Erinnerungen: eine Zeile pro Event — Bärenjagd, Arena, Mystische Prüfung, Reiseproviant, Geheimdienstmissionen, Schwertland-Showdown, Dreier-Allianz-Konflikt, Wikinger-Vergeltung, Ewigkeitsgriff, Cesares' Zorn — jeweils mit dem Datum des nächsten. Seit 11/07 auch ⚔️ KvK-Stadtangriffe (10:00 UTC) und 🏰 KvK-Schlacht um das Schloss (12:00 UTC) am KvK-Kampftag — beide sind standardmäßig an.",
      tm17: "Tipp auf eine Uhrzeit, um diese Erinnerung einzuschalten (orange mit ✓); tipp noch mal, um sie auszuschalten. Die Zeiten sind die Event-Zeiten unserer Allianz in UTC, deine Ortszeit in Klammern.",
      tm18: "Wie früh: zur Uhrzeit selbst oder 1–60 Minuten davor.",
      tm19: "🧮 BT-Rechner öffnet den Bärenjagd-Rally-Rechner — ein Tipp auf eine Bären-Erinnerung öffnet ihn auch.",
      tm20: "🛠️ Admin-Erinnerungen (Offiziere): die To-dos aus dem Events-Tab der Offiziere, am Fälligkeitstag zu der Stunde geschickt, die du wählst, und 📍 Außenposten-Erinnerungen 10 Minuten bevor einer von unseren Verwundbar wird. Mehrere zur selben Minute kommen als eine Benachrichtigung, die alle auflistet.",
      tm22: "⚙️ Pro Event: Jeder Offizier wählt Event für Event, ob er benachrichtigt wird, zu welcher Stunde (UTC) die To-do-Erinnerung am Fälligkeitstag kommt (oder keine) und wie viele Minuten vor einer ⏱️ zeitgenauen Erinnerung. Das ist deine eigene Einstellung und gilt auf jedem Gerät, auf dem du angemeldet bist; die 👥 Offiziers-Tabelle legt nur den Startwert fest.",
      tm21: "🔔 Erinnerungen oben auf der Seite listet die Pushes der letzten 24 Stunden; tipp auf einen, um ihn zu öffnen, ✓ Leeren leert die Liste.", pick: "Was willst du lernen?", tmr: "⏰ Timer stellen", rem: "🎮 Spiel-Erinnerungen", inst: "📲 Als App installieren", back: "‹ Zurück", next: "Weiter ›", done: "Fertig ✓", stop: "✕ Stopp", also: "Soll ich dir auch {x} zeigen?", alsoYes: "Ja, zeig mir", alsoNo: "Nein danke",
      nv01: "‹ 🏠 ›: ‹ zurück zum zuvor geöffneten Guide, › wieder vor, in der Mitte 🏠 Start. Ein Pfeil ist ausgegraut, wenn es keine Seite dorthin gibt.",
      nv02: "⚔️ Schlachtpläne: Vor dem Schwertland-Showdown oder dem Drei-Allianz-Wettkampf fragt die Seite einmal, in welcher Legion du bist, und bringt dich zum Plan dieser Legion auf dieser Tafel. Er bleibt bis zum Ende des Events.",
      nv03: "🐦 Sparrows kleine Kolumne: ein kleiner Kasten am rechten Rand mit Bild und Titel. Tippe darauf, um einen kurzen, lustigen Text über ein Forschungspaper mit Quelle zu lesen. × klappt ihn bis zur nächsten Ausgabe zu einem 🐦-Reiter ein; auf breiten Bildschirmen steht der Text neben der Seite. Unter dem Text ist ein Feld, um Sparrow ein gefundenes Paper zu schicken (Name freiwillig).",
      rs01: "🔬 Forschungsberichte: was unsere eigenen Kampfberichte zeigen – Wikinger, Rallys und Besetzungen, Bärenjagd, Kampfverluste, Terror-Rallys, Helden und Meister. Antippen, einen Bericht wählen; er öffnet sich in deiner Sprache.", h01: "📅 Diese Woche: laufende und kommende Events mit unseren Zeiten (in deiner Ortszeit). Tipp eine Zeile für den Guide. Kurz: Events, die nur laufen, stehen in einer Zeile „Außerdem“; Demnächst ist eine Zeile pro Tag. 📝 = heute etwas zu tun (Allianzmeisterschaft Tag 1–2: anmelden & Teams aktualisieren). Der 📆 Kalender wiederholt heute nicht.", h02: "✅ Tages-Checkliste: was heute noch offen ist.", h03k: "👑 Kommt bald in unser Königreich: Neues, das vor dem 3. KvK ab jetzt freigeschaltet wird – so kannst du etwa zwei Monate vorausplanen. Die Liste rückt von selbst weiter.", h03: "📆 Kalender: alle Event-Tage des Monats. Tipp einen Tag an.", h04: "📢 Ankündigungen der Offiziere, neueste zuerst. Eine Kampftabelle darin erscheint in deiner Sprache; 🙋 wähle deinen Namen und nur dein Teil bleibt — auch Karten, deren Notiz dich nennt (wie der 🔥 Tanks-Text). Gebäude (oder Teams) ohne Namen bleiben für alle sichtbar. Gebäude mit „Alle“ ebenso; „Wie oben“ folgt dem Gebäude darüber. ⏸ Hier bleiben (neben dem Datum) stoppt das Weiterblättern. 🔗 Link kopieren gibt einen Link, der direkt diese Ankündigung öffnet. 🗺️ Steht eine Schwertland-Tabelle in der Ankündigung, zeigt die Karte an jedem Gebäude der ersten Phase, wer angreift, verteidigt und mitzieht (spätere Phasen stehen in der Tabelle) — Karte antippen zum Vergrößern.", h05: "📚 Alle Guides: Event-Guides und Wachstums-Guides. Tipp eine Gruppe, um einen Guide zu wählen. 🤝 NAP-Regeln haben hier einen eigenen Knopf (Allianzen, die wir nie angreifen oder ausspähen). Kleines „Unregelmäßig“-Schild = Event ohne festen Zyklus.", h06: "🌐 Hier die Sprache ändern.", h07: "💬 Frag die KI alles zu den Guides. ⏰ in ihrer Titelleiste = deine Timer und Spiel-Erinnerungen.", g01: "📖 Das ist der Guide, den du liest. Von oben nach unten lesen oder direkt zum passenden Teil springen.", g02: "Die Überschriften teilen den Guide (wann, Vorbereitung, wen schicken…). Überfliegen und deinen Teil finden.", g03: "Heldenkarten: nimm die Zeile deiner Generation (Gen 1, 2, 3…) und diese Helden.", g04: "Solche Kästen sind Regeln oder wichtige Tipps – nicht überspringen.", g05: "Hier zu einem anderen Guide wechseln.", g08: "🔰 Neu hier? Lies diese Seite einmal: Nachrichten übersetzen, unsere 5 Grundregeln, dann NAP, Heiligtümer, Bärenfalle und der Rest deines ersten Tages — mit Links zu den Guides.", g07: "📍 Wo ist mein Platz?: Gib deinen Namen ein und du bekommst dein neues X:Y für den Hive-Umzug (📋 kopieren) und deine Bärenfallen-Gruppe. Die Karte ist der Live-Plan der Offiziere — tipp auf eine Stadt, um zu sehen, wer dort ist. Listen über der Karte: 🤗 auf fremdem Platz, 🙃 schief, 🫥 noch nicht da — 📍 zeigt den richtigen Platz. Helle Plätze = das Mitglied steht noch nicht dort; grüner Rand = steht dort.", g06: "💬 Etwas unklar in diesem Guide? Frag die KI.",
      si06: "📋 Offiziersseite — nur für Offiziere sichtbar.", si07: "📢 Die neueste Ankündigung läuft hier durch. Tippen zum Lesen.",
      site: "🧭 Was die Knöpfe der Seite tun", si01: "🌐 Sprache: tippen, um die ganze Seite in dieser Sprache zu lesen. Jederzeit in derselben Liste wechseln — es schaltet direkt hier um und du bleibst, wo du bist.", si02: "🔗 Kopiert den Link der aktuellen Seite (zeigt ✓) — praktisch, um jemandem einen Guide zu schicken. In der App öffnet 📥 daneben einen kopierten Link (Guide, Seite oder Ankündigung) direkt hier.", si03: "↻ Aktualisieren: lädt die neueste Version der Seite.", si04: "Hell / dunkel: tippen zum Umschalten.", si05: "💬 Frag die KI alles zu den Guides. Das ⏰ in ihrer Titelleiste öffnet deine Timer und Spiel-Erinnerungen.",
      inst1: "Diese Seite zeigt, wie du die Seite als App installierst. Lies sie genau – auf dem iPhone gibt es Benachrichtigungen nur in der App." },
    fr: {
      tm01: "⏰ en haut du chat ouvre Mes minuteurs ; touche-le encore pour revenir au chat. Je l'ouvre…",
      tm02: "‹ Chat ramène au chat ; tes minuteurs continuent de tourner.",
      tm03b: "🔧 Si les notifications n'arrivent plus, ouvre ceci : les causes habituelles (bloquées pour le site, mise à jour, mode Concentration, appli iPhone sur l'écran d'accueil, économie de batterie) et comment les régler.", tm03: "Notifications : les minuteurs tournent sur cette page, mais ton téléphone ne te prévient que si les notifications sont activées. 🔔 Activer les notifications demande une fois ; ensuite Envoyer un test envoie une notification push dans 15 secondes — quitte l'appli pour voir le badge rouge.",
      tm03ios: "Sur iPhone, les notifications ne marchent que depuis l'appli installée : Partager → Sur l'écran d'accueil, ouvre NXS depuis la nouvelle icône et reviens ici. En attendant, les minuteurs tournent quand même sur cette page.",
      tm04: "🔄 Les officiers connectés avec Discord retrouvent leurs minuteurs et rappels sur tous leurs appareils ; Synchroniser maintenant les envoie tout de suite.",
      tm05: "⚡ Démarrage rapide : ton dernier temps d'Entraînement des troupes et ton dernier jeu de Collecte. Une touche le relance avec le même temps ; ✕ l'oublie.",
      tm06: "＋ Créer un minuteur ouvre le formulaire. Je l'ouvre…",
      tm07: "C'est quoi ? Choisis la catégorie : Collecte, Entraînement des troupes, Construction, Recherche, Maître, Recruter, Familier, Festin, Soins, Ordre du gouverneur, Fontaine de vie, Technologie d'alliance, Conquête, Caravane, Nomination — ou Autre, avec un nom.",
      tm08: "Certaines catégories demandent un second choix : quelles troupes, quelle ressource, quel ordre ou quel poste. Je prends Entraînement des troupes…",
      tm09: "🎖️ Bonus Conseiller noble actif : l'entraînement est plus rapide avec, donc ce temps est mémorisé à part — il s'active tout seul pendant ton créneau de Conseiller noble.",
      tm10: "Temps restant dans le jeu : tape-le comme le jeu l'affiche — 2:45:12, 45:00 ou 3d 07:51:57. La valeur de la dernière fois est pré-remplie pour l'Entraînement des troupes et la Collecte ; la Collecte a ＋ Une autre marche, une ligne par marche. Certaines catégories pré-remplissent le temps de recharge (Ordres du gouverneur, Conquête 9 h, Fontaine de vie 12 h, tentatives de Technologie d'alliance).",
      tm11: "🤝 Compter l'aide d'alliance : pour Construction, Recherche et Soins, les aides que tu vas recevoir sont déduites du temps — règle ton niveau d'Ambassade et le nombre d'aides. Active-le juste après le lancement, avant que quelqu'un ait aidé.",
      tm12: "Enregistrer lance le minuteur (Entrée fait pareil) ; Annuler ferme le formulaire.",
      tm13: "📅 Nomination : choisis ton créneau de Premier ministre ou de Conseiller noble (24 h à venir, 30 minutes chacun) et combien de temps à l'avance te rappeler. Pendant que le créneau est actif, une checklist de cumul de bonus apparaît en haut du site.",
      tm14: "Tes minuteurs, le plus proche d'abord : compte à rebours, heure de fin, 📅 créneau (sur Construction, Recherche et Entraînement des troupes) propose le créneau de Nomination qui correspond, ✕ supprime. Les minuteurs terminés restent une heure.",
      tm15: "💡 Après un minuteur de Construction, Recherche ou Entraînement des troupes, une carte propose le créneau de Nomination qui convient : ＋ Me rappeler ce créneau, ou ＋ Me rappeler de le réserver quand la réservation n'est pas encore ouverte ; Pas maintenant la masque.",
      tm16: "🎮 Rappels de jeu : une ligne par événement — Chasse à l'ours, Arène, Épreuve mystique, Provisions de voyage, Missions de renseignement, Affrontement de Swordland, Choc des trois alliances, Vengeance viking, Portée de l'éternité, Fureur de Cesares — chacun avec la date du prochain. Depuis le 07/11 aussi ⚔️ KvK : attaques de villes (10:00 UTC) et 🏰 Bataille du Château (12:00 UTC) le jour de combat KvK — activés par défaut.",
      tm17: "Touche une heure pour activer ce rappel (orange avec ✓) ; touche encore pour le désactiver. Les heures sont celles des événements de notre alliance en UTC, ton heure locale entre parenthèses.",
      tm18: "Combien de temps à l'avance : à l'heure même, ou 1–60 minutes avant.",
      tm19: "🧮 Calculateur BT ouvre le calculateur de rallye Chasse à l'ours — toucher un rappel Ours l'ouvre aussi.",
      tm20: "🛠️ Rappels admin (officiers) : les tâches de l'onglet Événements des officiers, envoyées le jour de l'échéance à l'heure que tu choisis, et 📍 Rappels d'avant-poste 10 minutes avant qu'un des nôtres devienne Vulnérable. Plusieurs prévus à la même minute arrivent en une seule notification qui les liste tous.",
      tm22: "⚙️ Par événement : chaque officier choisit, événement par événement, s'il est prévenu, à quelle heure (UTC) le rappel de tâche arrive le jour prévu (ou aucun), et combien de minutes avant un rappel ⏱️ à heure fixe. C'est ton propre réglage, sur chaque appareil où tu es connecté ; le tableau 👥 Officiers ne fixe que le point de départ.",
      tm21: "🔔 Rappels en haut du site liste les notifications push reçues dans les dernières 24 heures ; touches-en une pour l'ouvrir, ✓ Effacer vide la liste.", pick: "Tu veux apprendre quoi ?", tmr: "⏰ Mettre un minuteur", rem: "🎮 Rappels du jeu", inst: "📲 Installer en appli", back: "‹ Retour", next: "Suivant ›", done: "Terminé ✓", stop: "✕ Stop", also: "Je te montre aussi {x} ?", alsoYes: "Oui, montre-moi", alsoNo: "Non merci",
      nv01: "‹ 🏠 › : ‹ revient au guide ouvert juste avant, › avance à nouveau, 🏠 Accueil au milieu. Une flèche est grisée quand il n'y a pas de page où aller.",
      nv02: "⚔️ Plans de bataille : avant le Choc du Glaive ou le Conflit Tri-Alliance, le site te demande une fois dans quelle Légion tu es et t'amène au plan de cette Légion sur ce tableau. Il y reste jusqu'à la fin de l'évènement.",
      nv03: "🐦 La petite chronique de Sparrow : une petite boîte sur le bord droit avec une image et un titre. Touche-la pour lire un texte court et amusant sur un article de recherche, avec la source. × la replie en onglet 🐦 jusqu'au prochain numéro ; sur un grand écran, le texte est à côté de la page. Sous le texte, une case permet d'envoyer à Sparrow un article que tu as trouvé (nom facultatif).",
      rs01: "🔬 Rapports de recherche : ce que montrent nos propres rapports de combat — Vikings, ralliements et garnisons, Chasse à l'Ours, pertes au combat, ralliements de Terreur, héros et experts. Touche, choisis un rapport ; il s'ouvre dans ta langue.", h01: "📅 Cette semaine : les événements en cours et à venir, avec nos horaires (affichés dans ton heure locale). Touche une ligne pour son guide. En bref : les événements simplement en cours tiennent sur une ligne « Aussi en cours » ; À venir = une ligne par jour. 📝 = quelque chose à faire aujourd'hui (Championnat d'alliance jours 1–2 : inscris-toi et mets tes équipes à jour). Le 📆 Calendrier ne répète pas aujourd'hui.", h02: "✅ Liste du jour : ce qu'il reste à faire aujourd'hui.", h03k: "👑 Bientôt dans notre royaume : les nouveautés qui se débloquent avant le 3e KvK à partir de maintenant, pour prévoir environ deux mois à l'avance. La liste avance toute seule.", h03: "📆 Calendrier : tous les jours d'événement du mois. Touche un jour pour voir.", h04: "📢 Les annonces des officiers, les plus récentes en premier. Un tableau de bataille s'affiche dans ta langue ; 🙋 choisis ton nom et seule ta partie reste — les cartes dont la note te nomme (comme le texte 🔥 Tanks) restent aussi. Les bâtiments (ou équipes) sans aucun nom restent visibles pour tous. Ceux marqués « Tous » aussi ; « Comme ci-dessus » suit le bâtiment au-dessus. ⏸ Rester ici (à côté de la date) arrête le défilement. 🔗 Copier le lien donne un lien qui ouvre directement cette annonce. 🗺️ Quand l’annonce contient un tableau du Choc du Glaive, la carte indique à chaque bâtiment de la première phase qui attaque, défend et rejoint (les phases suivantes sont dans le tableau) — touche la carte pour zoomer.", h05: "📚 Tous les guides : guides d'événements et guides de progression. Touche un groupe pour choisir. 🤝 Règles du NAP ont leur propre bouton ici (les alliances qu'on n'attaque ni n'espionne jamais). Petite étiquette « Ponctuel » = événement sans cycle fixe.", h06: "🌐 Change la langue ici.", h07: "💬 Pose n'importe quelle question sur les guides à l'IA. Le ⏰ de sa barre = tes minuteurs et rappels de jeu.", g01: "📖 C'est le guide que tu lis. Lis-le de haut en bas ou va directement à la partie utile.", g02: "Les titres découpent le guide (quand, préparation, qui envoyer…). Survole-les pour trouver ta partie.", g03: "Cartes de héros : prends la ligne de ta génération (Gen 1, 2, 3…) et utilise ces héros.", g04: "Ces encadrés sont des règles ou des conseils importants — ne les saute pas.", g05: "Change de guide ici.", g08: "🔰 Nouveau ici ? Lis cette page une fois : traduire les messages, nos 5 règles de base, puis NAP, Sanctuaires, Piège à ours et le reste de ton premier jour — avec les liens vers les guides.", g07: "📍 Où est ma place ? : tape ton nom et tu obtiens ton nouveau X:Y pour le déménagement de ruche (📋 copie-le) et ton groupe de Piège à ours. La carte est le plan en direct des officiers — touche une ville pour voir qui est là. Listes au-dessus de la carte : 🤗 sur la place d'un autre, 🙃 de travers, 🫥 pas encore arrivé — 📍 montre la bonne place. Places claires = le membre n'y est pas encore ; bord vert = il y est.", g06: "💬 Un doute sur ce guide ? Demande à l'IA.",
      si06: "📋 Page des officiers — visible seulement pour eux.", si07: "📢 La dernière annonce défile ici. Touche-la pour la lire.",
      site: "🧭 À quoi servent les boutons du site", si01: "🌐 Langue : touche-en une pour lire tout le site dans cette langue. Change-la quand tu veux dans la même liste — ça bascule sur place et tu restes où tu étais.", si02: "🔗 Copie le lien de la page actuelle (affiche ✓) — pratique pour envoyer un guide à quelqu'un. Dans l'appli, 📥 à côté ouvre ici un lien copié (guide, page ou annonce).", si03: "↻ Actualiser : charge la version la plus récente du site.", si04: "Mode clair / sombre : touche pour changer.", si05: "💬 Pose n'importe quelle question sur les guides à l'IA. Le ⏰ de sa barre de titre ouvre tes minuteurs et rappels de jeu.",
      inst1: "Cette page montre comment installer le site en appli. Lis-la bien – sur iPhone, les notifications ne marchent que depuis l'appli installée." },
    pt: {
      tm01: "⏰ no cabeçalho do chat abre Meus timers; toque de novo para voltar ao chat. Deixa eu abrir…",
      tm02: "‹ Chat volta para o chat; seus timers continuam rodando.",
      tm03b: "🔧 Se as notificações pararem de chegar, abra aqui: os problemas mais comuns (bloqueadas para o site, atualização do sistema, modo Foco, app da Tela de Início no iPhone, economia de bateria) e como resolver cada um.", tm03: "Notificações: os timers rodam nesta página, mas seu celular só avisa você quando as notificações estão ativadas. 🔔 Ativar notificações pede permissão uma vez; depois disso, Enviar um teste manda um push em 15 segundos — saia do app para ver o selo vermelho.",
      tm03ios: "No iPhone, as notificações só funcionam a partir do app instalado: Compartilhar → Adicionar à Tela de Início, abra o NXS pelo novo ícone e volte aqui. Enquanto isso, os timers continuam rodando nesta página.",
      tm04: "🔄 Oficiais logados com o Discord têm seus timers e lembretes em todos os dispositivos; sincronizar agora envia na hora.",
      tm05: "⚡ Início rápido: seu último tempo de Treino e seu conjunto de Coleta. Um toque inicia de novo com o mesmo tempo; ✕ esquece.",
      tm06: "＋ Definir um timer abre o formulário. Deixa eu abrir…",
      tm07: "O que é? Escolha a categoria: Coleta, Treino de Tropas, Construção, Pesquisa, Mestre, Recrutar, Pet, Banquete, Cura, Ordem do Governador, Fonte, Tecnologia da Aliança, Conquista, Caravana, Nomeação — ou Outro, com um nome.",
      tm08: "Algumas categorias pedem uma segunda escolha: quais tropas, recurso, ordem ou posição. Vou escolher Treino de Tropas…",
      tm09: "🎖️ Buff de Conselheiro Nobre ativo: o treino é mais rápido com ele, então esse tempo é lembrado separadamente — ele liga sozinho durante seu horário de Conselheiro Nobre.",
      tm10: "Tempo restante no jogo: digite como o jogo mostra — 2:45:12, 45:00 ou 3d 07:51:57. O valor da última vez já vem preenchido para Treino e Coleta; Coleta ganha ＋ Outra marcha, uma linha por marcha. Algumas categorias preenchem o tempo de recarga (Ordens do Governador, Conquista 9 h, Fonte 12 h, tentativas de Tecnologia da Aliança).",
      tm11: "🤝 Contar ajudas da aliança: para Construção, Pesquisa e Cura, as ajudas que você vai receber são descontadas do tempo — defina o nível da sua Embaixada e quantas ajudas. Ative logo depois de iniciar, antes de alguém ajudar.",
      tm12: "Salvar inicia o timer (Enter faz o mesmo); Cancelar fecha o formulário.",
      tm13: "📅 Nomeação: escolha seu horário de Primeiro-Ministro ou Conselheiro Nobre (próximas 24 h, 30 minutos cada) e com quanta antecedência avisar você. Enquanto o horário estiver ativo, uma lista de buffs para acumular aparece no topo do site.",
      tm14: "Seus timers, o mais próximo primeiro: contagem regressiva, hora de término, 📅 horário (em Construção, Pesquisa e Treino) sugere o horário de Nomeação correspondente, ✕ remove. Timers concluídos ficam por uma hora.",
      tm15: "💡 Depois de um timer de Construção, Pesquisa ou Treino, um cartão sugere o horário de Nomeação que encaixa: ＋ Me lembrar deste horário, ou ＋ Me lembrar de reservar quando a reserva ainda não estiver aberta; Agora não esconde o cartão.",
      tm16: "🎮 Lembretes do jogo: uma linha por evento — Caçada ao Urso, Arena, Provação Mística, Suprimentos de Jornada, Missões de Inteligência, Swordland, Tri-Aliança, Viking, Alcance da Eternidade, Fúria de Cesares — cada um com a data do próximo. Desde 07/11 também ⚔️ KvK: ataques às cidades (10:00 UTC) e 🏰 Batalha do Castelo (12:00 UTC) no dia de batalha da KvK — ligados por padrão.",
      tm17: "Toque em um horário para ativar esse lembrete (laranja com ✓); toque de novo para desativar. Os horários são os horários de evento da nossa aliança em UTC, com seu horário local entre parênteses.",
      tm18: "Com quanta antecedência: na hora, ou de 1 a 60 minutos antes.",
      tm19: "🧮 Calculadora BT abre a calculadora de rally da Caçada ao Urso — tocar em um lembrete do Urso também abre.",
      tm20: "🛠️ Lembretes de admin (oficiais): as tarefas da aba Eventos dos oficiais, enviadas no dia em que vencem na hora que você escolher, e 📍 lembretes de Posto Avançado 10 minutos antes de um dos nossos ficar Vulnerável. Vários na mesma hora e minuto chegam como uma só notificação que lista todos.",
      tm22: "⚙️ Por evento: cada oficial escolhe, evento por evento, se quer ser avisado, a que hora (UTC) chega o lembrete da tarefa no dia dela (ou nenhum) e quantos minutos antes de um lembrete ⏱️ com horário. É a sua própria configuração e vale em todo aparelho em que você entrar; a tabela 👥 Oficiais só define o ponto de partida.",
      tm21: "🔔 Lembretes no topo do site lista os pushes recebidos nas últimas 24 horas; toque em um para abrir, ✓ Limpar esvazia a lista.", pick: "O que você quer aprender?", tmr: "⏰ Criar um timer", rem: "🎮 Lembretes do jogo", inst: "📲 Instalar como app", back: "‹ Voltar", next: "Próximo ›", done: "Pronto ✓", stop: "✕ Parar", also: "Quer que eu mostre {x} também?", alsoYes: "Sim, mostra", alsoNo: "Não, obrigado",
      nv01: "‹ 🏠 ›: ‹ volta ao guia aberto antes, › avança de novo, 🏠 Início no meio. Uma seta fica cinza quando não há página para ir.",
      nv02: "⚔️ Planos de batalha: antes do Confronto entre Espadas ou do Confronto Tri-Aliança, o site pergunta uma vez em qual Legião você está e leva você ao plano dessa Legião neste quadro. Ele fica aqui até o evento terminar.",
      nv03: "🐦 A coluninha da Sparrow: uma caixinha na borda direita com uma imagem e um título. Toque para ler um texto curto e divertido sobre um artigo científico, com a fonte. × recolhe para uma aba 🐦 até a próxima edição; em tela larga o texto fica ao lado da página. Abaixo do texto há uma caixa para mandar à Sparrow um artigo que você achou (nome opcional).",
      rs01: "🔬 Relatórios de pesquisa: o que os nossos próprios relatórios de batalha mostram — Vikings, rallies e guarnições, Caça ao Urso, perdas em batalha, rallies de Terror, heróis e mestres. Toque, escolha um relatório; ele abre no idioma em que você está lendo.", h01: "📅 Esta semana: eventos acontecendo agora e os próximos, com nossos horários (no seu horário local). Toque numa linha para abrir o guia. Resumido: eventos que só estão rolando ficam numa linha “Também em andamento”; Em breve é uma linha por dia. 📝 = algo para fazer hoje (Campeonato de Aliança dias 1–2: inscreva-se e atualize suas equipes). O 📆 Calendário não repete hoje.", h02: "✅ Checklist diário: o que ainda falta fazer hoje.", h03k: "👑 Chegando ao nosso reino: novidades que desbloqueiam antes do 3º KvK a partir de agora, para você se planejar uns dois meses antes. A lista avança sozinha.", h03: "📆 Calendário: todos os dias de evento do mês. Toque num dia para ver.", h04: "📢 Anúncios dos oficiais, os mais novos primeiro. Uma tabela de batalha aparece no seu idioma; 🙋 escolha seu nome e só a sua parte fica — cartões cuja nota cita você (como o texto 🔥 Tanques) também ficam. Construções (ou times) sem nenhum nome ficam visíveis para todos. As marcadas “Todos” também; “Igual acima” segue a construção de cima. ⏸ Ficar aqui (ao lado da data) para a troca automática. 🔗 Copiar link dá um link que abre direto neste aviso. 🗺️ Quando o aviso tem uma tabela do Confronto entre Espadas, o mapa mostra em cada construção da primeira fase quem ataca, defende e entra no rally (as fases seguintes ficam na tabela) — toque no mapa para ampliar.", h05: "📚 Todos os guias: guias de eventos e guias de crescimento. Toque num grupo para escolher. 🤝 Regras do NAP têm botão próprio aqui (as alianças que nunca atacamos nem espionamos). Etiqueta “Irregular” = evento sem ciclo fixo.", h06: "🌐 Troque o idioma aqui.", h07: "💬 Pergunte à IA qualquer coisa sobre os guias. O ⏰ na barra dela = seus timers e lembretes do jogo.", g01: "📖 Este é o guia que você está lendo. Leia de cima a baixo ou pule para a parte que precisa.", g02: "Os títulos dividem o guia (quando, preparação, quem mandar…). Passe o olho para achar sua parte.", g03: "Cartas de heróis: pegue a linha da sua geração (Gen 1, 2, 3…) e use esses heróis.", g04: "Caixas assim são regras ou dicas importantes — não pule.", g05: "Troque de guia aqui.", g08: "🔰 Novo aqui? Leia esta página uma vez: como traduzir mensagens, nossas 5 regras principais e depois NAP, Santuários, Armadilha do Urso e o resto do primeiro dia — com links para os guias completos.", g07: "📍 Onde fica meu lugar?: digite seu nome e veja seu novo X:Y da mudança de colmeia (📋 copie) e seu grupo da Armadilha de Urso. O mapa é o plano ao vivo dos oficiais — toque numa cidade para ver quem está lá. Listas acima do mapa: 🤗 no lugar de outro, 🙃 torto, 🫥 ainda não chegou — 📍 acende o lugar certo. Lugares claros = o membro ainda não está lá; borda verde = está.", g06: "💬 Dúvida sobre este guia? Pergunte à IA.",
      si06: "📋 Página dos oficiais — só aparece para oficiais.", si07: "📢 O anúncio mais novo passa aqui. Toque para ler.",
      site: "🧭 O que fazem os botões do site", si01: "🌐 Idioma: toque em um para ler o site inteiro nesse idioma. Troque quando quiser na mesma lista — muda aqui mesmo e você continua onde estava.", si02: "🔗 Copia o link da página atual (mostra ✓) — prático para mandar um guia a alguém. No app, o 📥 ao lado abre aqui um link copiado (guia, página ou anúncio).", si03: "↻ Atualizar: carrega a versão mais nova do site.", si04: "Modo claro / escuro: toque para trocar.", si05: "💬 Pergunte qualquer coisa sobre os guias à IA. O ⏰ na barra de título abre seus timers e lembretes do jogo.",
      inst1: "Esta página mostra como instalar o site como app. Leia com atenção — no iPhone, as notificações só funcionam pelo app instalado." },
    es: {
      tm01: "⏰ en el encabezado del chat abre Mis temporizadores; tócalo de nuevo para volver al chat. Déjame abrirlo…",
      tm02: "‹ Chat vuelve al chat; tus temporizadores siguen corriendo.",
      tm03b: "🔧 Si dejan de llegar las notificaciones, abre esto: los fallos más comunes (bloqueadas para el sitio, actualización del sistema, modo Concentración, app de la pantalla de inicio en iPhone, ahorro de batería) y cómo arreglarlos.", tm03: "Notificaciones: los temporizadores corren en esta página, pero tu teléfono solo te avisa cuando las notificaciones están activadas. 🔔 Activar notificaciones pide permiso una vez; después, Enviar una prueba manda un push en 15 segundos — sal de la app para ver la insignia roja.",
      tm03ios: "En iPhone, las notificaciones solo funcionan desde la app instalada: Compartir → Agregar a pantalla de inicio, abre NXS desde el nuevo ícono y vuelve aquí. Mientras tanto, los temporizadores siguen corriendo en esta página.",
      tm04: "🔄 Los oficiales conectados con Discord tienen sus temporizadores y recordatorios en todos sus dispositivos; sincronizar ahora los envía de inmediato.",
      tm05: "⚡ Inicio rápido: tu último tiempo de Entrenamiento y tu conjunto de Recolección. Un toque lo inicia de nuevo con el mismo tiempo; ✕ lo olvida.",
      tm06: "＋ Crear un temporizador abre el formulario. Déjame abrirlo…",
      tm07: "¿Qué es? Elige la categoría: Recolección, Entrenamiento de Tropas, Construcción, Investigación, Maestro, Reclutar, Mascota, Banquete, Curación, Orden del Gobernador, Fuente, Tecnología de Alianza, Conquista, Caravana, Nombramiento — u Otro, con un nombre.",
      tm08: "Algunas categorías piden una segunda elección: qué tropas, recurso, orden o posición. Voy a elegir Entrenamiento de Tropas…",
      tm09: "🎖️ Buff de Consejero Noble activo: el entrenamiento es más rápido con él, así que ese tiempo se recuerda por separado — se activa solo durante tu turno de Consejero Noble.",
      tm10: "Tiempo restante en el juego: escríbelo como lo muestra el juego — 2:45:12, 45:00 o 3d 07:51:57. El valor de la última vez ya viene puesto para Entrenamiento y Recolección; Recolección tiene ＋ Otra marcha, una fila por marcha. Algunas categorías rellenan el tiempo de espera (Órdenes del Gobernador, Conquista 9 h, Fuente 12 h, intentos de Tecnología de Alianza).",
      tm11: "🤝 Contar ayudas de la alianza: para Construcción, Investigación y Curación, las ayudas que vas a recibir se descuentan del tiempo — pon el nivel de tu Embajada y cuántas ayudas. Actívalo justo después de empezar, antes de que alguien haya ayudado.",
      tm12: "Guardar inicia el temporizador (Enter hace lo mismo); Cancelar cierra el formulario.",
      tm13: "📅 Nombramiento: elige tu turno de Primer Ministro o Consejero Noble (próximas 24 h, 30 minutos cada uno) y con cuánta anticipación avisarte. Mientras el turno está activo, aparece una lista de buffs para acumular en la parte superior del sitio.",
      tm14: "Tus temporizadores, el más próximo primero: cuenta regresiva, hora de fin, 📅 turno (en Construcción, Investigación y Entrenamiento) sugiere el turno de Nombramiento que corresponde, ✕ elimina. Los temporizadores terminados se quedan una hora.",
      tm15: "💡 Después de un temporizador de Construcción, Investigación o Entrenamiento, una tarjeta sugiere el turno de Nombramiento que encaja: ＋ Recordarme este turno, o ＋ Recordarme reservarlo cuando la reserva todavía no esté abierta; Ahora no la oculta.",
      tm16: "🎮 Recordatorios del juego: una fila por evento — Caza del Oso, Arena, Prueba Mística, Suministros de Viaje, Misiones de Inteligencia, Swordland, Tri-Alianza, Vikinga, Alcance de la Eternidad, Furia de Cesares — cada uno con la fecha del próximo. Desde el 07/11 también ⚔️ KvK: ataques a ciudades (10:00 UTC) y 🏰 Batalla del castillo (12:00 UTC) el día de batalla de KvK — activados por defecto.",
      tm17: "Toca una hora para activar ese recordatorio (naranja con ✓); tócala de nuevo para desactivarlo. Las horas son las de los eventos de nuestra alianza en UTC, con tu hora local entre paréntesis.",
      tm18: "Con cuánta anticipación: a la hora, o de 1 a 60 minutos antes.",
      tm19: "🧮 Calculadora BT abre la calculadora de rally de la Caza del Oso — tocar un recordatorio del Oso también la abre.",
      tm20: "🛠️ Recordatorios de admin (oficiales): las tareas de la pestaña Eventos de oficiales, enviadas el día que vencen a la hora que elijas, y 📍 recordatorios de Puesto de Avanzada 10 minutos antes de que uno de los nuestros se vuelva Vulnerable. Varios a la misma hora y minuto llegan como una sola notificación que los enumera todos.",
      tm22: "⚙️ Por evento: cada oficial elige, evento por evento, si quiere aviso, a qué hora (UTC) llega el recordatorio de la tarea en su día (o ninguno) y cuántos minutos antes de un recordatorio ⏱️ con hora. Es tu propio ajuste y vale en cada dispositivo donde inicies sesión; la tabla 👥 Oficiales solo fija el punto de partida.",
      tm21: "🔔 Recordatorios en la parte superior del sitio muestra los pushes recibidos en las últimas 24 horas; toca uno para abrirlo, ✓ Borrar vacía la lista.", pick: "¿Qué quieres aprender?", tmr: "⏰ Poner un temporizador", rem: "🎮 Recordatorios del juego", inst: "📲 Instalar como app", back: "‹ Atrás", next: "Siguiente ›", done: "Listo ✓", stop: "✕ Parar", also: "¿Te muestro también {x}?", alsoYes: "Sí, muéstrame", alsoNo: "No, gracias",
      nv01: "‹ 🏠 ›: ‹ vuelve a la guía que abriste antes, › avanza de nuevo, 🏠 Inicio en el medio. Una flecha se ve gris cuando no hay página a la que ir.",
      nv02: "⚔️ Planes de batalla: antes del Enfrentamiento en Tierra de espadas o del Choque de Tres Alianzas, el sitio te pregunta una vez en qué Legión estás y te lleva al plan de esa Legión en este tablón. Sigue ahí hasta que termine el evento.",
      nv03: "🐦 La columnita de Sparrow: una cajita en el borde derecho con una imagen y un título. Tócala para leer un texto corto y divertido sobre un artículo científico, con la fuente. × la pliega en una pestaña 🐦 hasta la próxima entrega; en pantalla ancha el texto está junto a la página. Bajo el texto hay un cuadro para enviarle a Sparrow un artículo que hayas encontrado (nombre opcional).",
      rs01: "🔬 Informes de investigación: lo que muestran nuestros propios informes de batalla: vikingos, Ataques Conjuntos y guarniciones, Cacería del Oso, bajas en batalla, Ataques Conjuntos de Terror, héroes y maestros. Toca, elige un informe; se abre en tu idioma.", h01: "📅 Esta semana: eventos en curso y próximos, con nuestros horarios (en tu hora local). Toca una fila para abrir su guía. Breve: los eventos que solo están en curso van en una línea “También en curso”; Próximamente es una línea por día. 📝 = algo que hacer hoy (Campeonato de Alianzas días 1–2: inscríbete y actualiza tus equipos). El 📆 Calendario no repite hoy.", h02: "✅ Lista diaria: lo que aún queda por hacer hoy.", h03k: "👑 Próximamente en nuestro reino: novedades que se desbloquean antes del 3.er KvK a partir de ahora, para planificar con unos dos meses de antelación. La lista avanza sola.", h03: "📆 Calendario: todos los días de eventos del mes. Toca un día para verlo.", h04: "📢 Anuncios de los oficiales, los más nuevos primero. Una tabla de batalla se muestra en tu idioma; 🙋 elige tu nombre y solo queda tu parte — también las tarjetas cuya nota te nombra (como el texto 🔥 Tanques). Los edificios (o equipos) sin ningún nombre siguen visibles para todos. Los marcados “Todos” también; “Igual que arriba” sigue al edificio de arriba. ⏸ Quedarse aquí (junto a la fecha) detiene el cambio automático. 🔗 Copiar enlace da un enlace que abre directamente este anuncio. 🗺️ Cuando el anuncio tiene una tabla de Tierra de espadas, el mapa muestra en cada edificio de la primera fase quién ataca, defiende y se une (las fases siguientes están en la tabla) — toca el mapa para ampliar.", h05: "📚 Todas las guías: guías de eventos y de crecimiento. Toca un grupo para elegir. 🤝 Reglas del NAP tienen su propio botón aquí (las alianzas que nunca atacamos ni espiamos). Etiqueta “Irregular” = evento sin ciclo fijo.", h06: "🌐 Cambia el idioma aquí.", h07: "💬 Pregúntale a la IA lo que quieras sobre las guías. El ⏰ de su barra = tus temporizadores y recordatorios.", g01: "📖 Esta es la guía que estás leyendo. Léela de arriba abajo o salta a la parte que necesites.", g02: "Los títulos dividen la guía (cuándo, preparación, a quién enviar…). Échales un vistazo para encontrar tu parte.", g03: "Cartas de héroes: elige la fila de tu generación (Gen 1, 2, 3…) y usa esos héroes.", g04: "Los recuadros así son reglas o consejos importantes — no los saltes.", g05: "Cambia de guía aquí.", g08: "🔰 ¿Eres nuevo? Lee esta página una vez: cómo traducir mensajes, nuestras 5 reglas principales y luego NAP, santuarios, Trampa del oso y el resto del primer día — con enlaces a las guías.", g07: "📍 ¿Dónde está mi lugar?: escribe tu nombre y verás tu nuevo X:Y para la mudanza de colmena (📋 cópialo) y tu grupo de Trampa de Oso. El mapa es el plan en vivo de los oficiales — toca una ciudad para ver quién está ahí. Listas sobre el mapa: 🤗 en el lugar de otro, 🙃 torcido, 🫥 todavía no llega — 📍 ilumina el lugar correcto. Lugares claros = el miembro aún no está ahí; borde verde = ya está.", g06: "💬 ¿Dudas con esta guía? Pregúntale a la IA.",
      si06: "📋 Página de oficiales — solo la ven los oficiales.", si07: "📢 El anuncio más reciente pasa por aquí. Tócalo para leerlo.",
      site: "🧭 Qué hacen los botones del sitio", si01: "🌐 Idioma: toca uno para leer todo el sitio en ese idioma. Cámbialo cuando quieras en la misma lista — cambia aquí mismo y sigues donde estabas.", si02: "🔗 Copia el enlace de la página actual (muestra ✓) — útil para enviar una guía a alguien. En la app, 📥 al lado abre aquí un enlace copiado (guía, página o anuncio).", si03: "↻ Actualizar: carga la versión más nueva del sitio.", si04: "Modo claro / oscuro: toca para cambiar.", si05: "💬 Pregúntale a la IA lo que quieras sobre las guías. El ⏰ de su barra de título abre tus temporizadores y recordatorios del juego.",
      inst1: "Esta página explica cómo instalar el sitio como app. Léela bien: en iPhone, las notificaciones solo funcionan desde la app instalada." },
    tr: {
      tm01: "Sohbet başlığındaki ⏰ Zamanlayıcılarım'ı açar; tekrar dokununca sohbete dönersin. Açıyorum…",
      tm02: "‹ Sohbet seni sohbete geri götürür; zamanlayıcıların çalışmaya devam eder.",
      tm03b: "🔧 Bildirimler gelmezse burayı aç: sık görülen sorunlar (site için engelli, sistem güncellemesi, Odak modu, iPhone Ana Ekran uygulaması, pil tasarrufu) ve çözümleri.", tm03: "Bildirimler: zamanlayıcılar bu sayfada çalışır ama telefonun sana ancak bildirimler açıkken ses verir. 🔔 Bildirimleri aç bir kez izin ister; sonrasında Test gönder 15 saniye içinde bir bildirim yollar — kırmızı rozeti görmek için uygulamadan çık.",
      tm03ios: "iPhone'da bildirimler yalnızca yüklü uygulamadan çalışır: Paylaş → Ana Ekrana Ekle, NXS'i yeni simgeden aç ve buraya geri dön. Bu arada zamanlayıcılar bu sayfada çalışmaya devam eder.",
      tm04: "🔄 Discord ile giriş yapan subaylar zamanlayıcılarını ve hatırlatıcılarını her cihazda görür; şimdi eşitle hemen gönderir.",
      tm05: "⚡ Hızlı başlat: son Birlik Eğitimi süren ve Toplama setin. Tek dokunuşla aynı süreyle yeniden başlar; ✕ unutturur.",
      tm06: "＋ Zamanlayıcı kur formu açar. Açıyorum…",
      tm07: "Bu ne? Kategoriyi seç: Toplama, Birlik Eğitimi, İnşaat, Araştırma, Usta, Askere Alma, Evcil Hayvan, Ziyafet, İyileştirme, Vali Emri, Hayat Çeşmesi, İttifak Teknolojisi, Fetih, Kervan, Atama — ya da bir adla Diğer.",
      tm08: "Bazı kategoriler ikinci bir seçim ister: hangi birlik, kaynak, emir ya da makam. Ben Birlik Eğitimi'ni seçiyorum…",
      tm09: "🎖️ Soylu Danışman buff'ı açık: onunla eğitim daha hızlı olduğundan bu süre ayrı hatırlanır — Soylu Danışman slotun sırasında kendiliğinden açılır.",
      tm10: "Oyunda kalan süre: oyunun gösterdiği gibi yaz — 2:45:12, 45:00 ya da 3d 07:51:57. Birlik Eğitimi ve Toplama için son değer hazır doldurulur; Toplama'da ＋ Başka yürüyüş var, her yürüyüş için bir satır. Bazı kategoriler bekleme süresini önceden doldurur (Vali Emirleri, Fetih 9 h, Hayat Çeşmesi 12 h, İttifak Teknolojisi denemeleri).",
      tm11: "🤝 İttifak yardımını say: İnşaat, Araştırma ve İyileştirme için alacağın yardımlar süreden düşülür — Elçilik seviyeni ve kaç yardım alacağını ayarla. Başlattıktan hemen sonra, kimse yardım etmeden aç.",
      tm12: "Kaydet zamanlayıcıyı başlatır (Enter da aynısını yapar); İptal formu kapatır.",
      tm13: "📅 Atama: Başbakan ya da Soylu Danışman slotunu (sonraki 24 h, her biri 30 dakika) ve ne kadar önce hatırlatılacağını seç. Slot aktifken sitenin en üstünde bir buff yığma kontrol listesi belirir.",
      tm14: "Zamanlayıcıların, en yakın önce: geri sayım, bitiş saati, 📅 slot (İnşaat, Araştırma ve Birlik Eğitimi'nde) uygun Atama slotunu önerir, ✕ kaldırır. Biten zamanlayıcılar bir saat kalır.",
      tm15: "💡 Bir İnşaat, Araştırma ya da Birlik Eğitimi zamanlayıcısından sonra bir kart uygun Atama slotunu önerir: ＋ Bu slotu hatırlat, ya da rezervasyon henüz açık değilse ＋ Rezervasyonu hatırlat; Şimdi değil kartı gizler.",
      tm16: "🎮 Oyun hatırlatıcıları: her etkinlik için bir satır — Ayı Avı, Arena, Mistik Sınav, Yolculuk Erzağı, İstihbarat Görevleri, Swordland Hesaplaşması, Üçlü İttifak Çatışması, Viking İntikamı, Sonsuzluğun Erişimi, Cesares'in Gazabı — her birinde bir sonrakinin tarihi. 07/11'den beri KvK savaş gününde ⚔️ şehir saldırıları (10:00 UTC) ve 🏰 Şato Savaşı (12:00 UTC) da var — ikisi varsayılan olarak açık.",
      tm17: "Bir saate dokununca o hatırlatıcı açılır (turuncu, ✓ ile); tekrar dokununca kapanır. Saatler ittifakımızın etkinlik saatleri, UTC olarak; parantez içinde senin yerel saatin.",
      tm18: "Ne kadar önce: tam zamanında ya da 1–60 dakika önce.",
      tm19: "🧮 BT hesaplayıcı Ayı Avı rally hesaplayıcısını açar — bir Ayı hatırlatıcısına dokunmak da açar.",
      tm20: "🛠️ Yönetici hatırlatıcıları (subaylar): subay Etkinlikler sekmesindeki yapılacaklar, vade gününde seçtiğin saatte gönderilir; ayrıca 📍 Karakol hatırlatıcıları, bizimkilerden biri Savunmasız olmadan 10 dakika önce. Aynı dakikaya denk gelen birkaç tanesi, hepsini listeleyen tek bir bildirim olarak gelir.",
      tm22: "⚙️ Etkinliğe göre: her subay etkinlik etkinlik seçer — bildirim alıp almayacağını, yapılacak hatırlatmasının vade günü saat kaçta (UTC) geleceğini (ya da hiç) ve ⏱️ saatli hatırlatmanın kaç dakika önce geleceğini. Bu senin kendi ayarın, giriş yaptığın her cihazda geçerli; 👥 Subaylar tablosu yalnızca başlangıç ayarını belirler.",
      tm21: "Sitenin en üstündeki 🔔 Hatırlatıcılar son 24 saatte alınan bildirimleri listeler; birine dokununca açılır, ✓ Temizle listeyi boşaltır.", pick: "Neyi öğrenmek istersin?", tmr: "⏰ Zamanlayıcı kur", rem: "🎮 Oyun hatırlatmaları", inst: "📲 Uygulama olarak yükle", back: "‹ Geri", next: "İleri ›", done: "Bitti ✓", stop: "✕ Durdur", also: "{x} de göstereyim mi?", alsoYes: "Evet, göster", alsoNo: "Gerek yok",
      nv01: "‹ 🏠 ›: ‹ önceki açtığın rehbere döner, › yeniden ileri gider, ortada 🏠 Ana Sayfa. Gidilecek sayfa yoksa ok soluk görünür.",
      nv02: "⚔️ Savaş planları: Kılıçdiyarı Hesaplaşması veya Üçlü İttifak Çarpışması öncesinde site bir kez hangi Lejyonda olduğunu sorar ve seni bu panodaki o Lejyonun planına götürür. Etkinlik bitene kadar orada kalır.",
      nv03: "🐦 Sparrow'un küçük köşesi: sağ kenarda resimli ve başlıklı küçük bir kutu. Dokununca bir araştırma makalesi hakkında kısa, eğlenceli bir yazıyı kaynağıyla okursun. × onu bir sonraki yazıya kadar 🐦 sekmesine katlar; geniş ekranda yazı sayfanın yanında durur. Yazının altında, bulduğun bir makaleyi Sparrow'a göndermek için bir kutu var (ad isteğe bağlı).",
      rs01: "🔬 Araştırma Raporları: kendi savaş raporlarımızın gösterdikleri — Vikingler, seferberlik ve garnizon, Ayı Avı, savaş kayıpları, Dehşet seferberlikleri, kahramanlar ve ustalar. Dokun, bir rapor seç; okuduğun dilde açılır.", h01: "📅 Bu hafta: şu an süren ve yaklaşan etkinlikler, bizim saatlerimizle (kendi yerel saatinde). Rehberi açmak için bir satıra dokun. Kısa: sadece süren etkinlikler tek bir “Ayrıca sürüyor” satırında; Yaklaşan her gün için bir satır. 📝 = bugün yapılacak bir şey var (İttifak Şampiyonası 1–2. gün: kayıt ol ve takımlarını güncelle). 📆 Takvim bugünü tekrar göstermez.", h02: "✅ Günlük liste: bugün hâlâ yapılacaklar.", h03k: "👑 Krallığımıza yakında geliyor: şu andan itibaren 3. KvK'dan önce açılacak yenilikler; böylece yaklaşık iki ay önceden plan yapabilirsin. Liste kendiliğinden ilerler.", h03: "📆 Takvim: ayın tüm etkinlik günleri. Görmek için bir güne dokun.", h04: "📢 Subayların duyuruları, en yenisi önce. İçindeki savaş tablosu senin dilinde görünür; 🙋 adını seç, sadece senin kısmın kalsın — notunda adın geçen kartlar da (🔥 Tanklar metni gibi) kalır. Hiç isim yazılmamış binalar (veya takımlar) herkese görünür. “Herkes” yazan binalar da öyle; “Yukarıdakiyle aynı” üstteki binayı izler. Tarihin yanındaki ⏸ Burada kal otomatik geçişi durdurur. 🔗 Bağlantıyı kopyala, doğrudan bu duyuruyu açan bir bağlantı verir. 🗺️ Duyuruda Kılıçdiyarı tablosu varsa harita ilk aşamadaki her binada kimin saldırdığını, savunduğunu ve katıldığını gösterir (sonraki aşamalar tabloda) — büyütmek için haritaya dokun.", h05: "📚 Tüm rehberler: Etkinlik ve Gelişim rehberleri. Seçmek için bir gruba dokun. 🤝 NAP Kuralları'nın burada kendi düğmesi var (asla saldırmadığımız ve gözetlemediğimiz ittifaklar). Küçük “Düzensiz” etiketi = sabit döngüsü olmayan etkinlik.", h06: "🌐 Dili buradan değiştir.", h07: "💬 Rehberlerle ilgili her şeyi yapay zekâya sor. Başlıktaki ⏰ = zamanlayıcıların ve oyun hatırlatıcıların.", g01: "📖 Okuduğun rehber bu. Baştan sona oku ya da ihtiyacın olan kısma atla.", g02: "Başlıklar rehberi bölümlere ayırır (ne zaman, hazırlık, kimi gönder…). Göz gezdirip kendi kısmını bul.", g03: "Kahraman kartları: kendi neslinin satırını (Gen 1, 2, 3…) seç ve o kahramanları kullan.", g04: "Böyle kutular kural ya da önemli ipucudur — atlama.", g05: "Başka bir rehbere buradan geç.", g08: "🔰 Yeni misin? Bu sayfayı bir kez oku: mesaj çevirme, 5 temel kuralımız, sonra NAP, tapınaklar, Ayı Tuzağı ve ilk günün geri kalanı — rehber bağlantılarıyla.", g07: "📍 Yerim nerede?: adını yaz, kovan taşınması için yeni X:Y'ni (📋 kopyala) ve Ayı Tuzağı grubunu gör. Harita subayların canlı planı — kimin orada olduğunu görmek için bir şehre dokun. Haritanın üstünde listeler: 🤗 başkasının yerinde, 🙃 kaymış, 🫥 henüz gelmedi — 📍 doğru yeri gösterir. Açık renkli yerler = üye henüz orada değil; yeşil kenar = yerinde.", g06: "💬 Bu rehberde emin olmadığın bir şey mi var? Yapay zekâya sor.",
      si06: "📋 Subay sayfası — yalnızca subaylar görür.", si07: "📢 En yeni duyuru burada kayar. Okumak için dokun.",
      site: "🧭 Sitedeki düğmeler ne işe yarar", si01: "🌐 Dil: birine dokun, tüm site o dilde açılır. İstediğin zaman aynı listeden değiştir — olduğun yerde değişir, baktığın yer kaybolmaz.", si02: "🔗 Bulunduğun sayfanın bağlantısını kopyalar (✓ gösterir) — birine rehber göndermek için kullanışlı. Uygulamada yanındaki 📥 kopyaladığın bağlantıyı (rehber, sayfa veya duyuru) burada açar.", si03: "↻ Yenile: sitenin en yeni sürümünü yükler.", si04: "Açık / koyu mod: değiştirmek için dokun.", si05: "💬 Rehberlerle ilgili her şeyi yapay zekâya sor. Başlık çubuğundaki ⏰ zamanlayıcılarını ve oyun hatırlatıcılarını açar.",
      inst1: "Bu sayfa siteyi uygulama olarak nasıl yükleyeceğini gösterir. Dikkatle oku — iPhone'da bildirimler yalnızca yüklü uygulamada çalışır." },
    id: {
      tm01: "⏰ di header chat membuka Timer saya; ketuk lagi untuk kembali ke chat. Aku bukakan…",
      tm02: "‹ Chat kembali ke chat; timer kamu tetap berjalan.",
      tm03b: "🔧 Kalau notifikasi berhenti masuk, buka ini: masalah yang biasa terjadi (diblokir untuk situs, pembaruan sistem, mode Fokus, aplikasi Layar Utama iPhone, penghemat baterai) dan cara mengatasinya.", tm03: "Notifikasi: timer berjalan di halaman ini, tapi ponselmu hanya berbunyi kalau notifikasi aktif. 🔔 Aktifkan notifikasi meminta izin sekali; setelah itu Kirim tes mengirim push dalam 15 detik — keluar dari aplikasi untuk melihat badge merahnya.",
      tm03ios: "Di iPhone, notifikasi hanya berfungsi dari aplikasi yang terpasang: Bagikan → Tambah ke Layar Utama, buka NXS dari ikon baru itu dan kembali ke sini. Sementara itu timer tetap berjalan di halaman ini.",
      tm04: "🔄 Perwira yang login dengan Discord mendapat timer dan pengingatnya di setiap perangkat; sinkronkan sekarang langsung mengirimnya.",
      tm05: "⚡ Mulai cepat: waktu Pelatihan Pasukan terakhir dan set Pengumpulan terakhirmu. Satu ketukan memulainya lagi dengan waktu yang sama; ✕ melupakannya.",
      tm06: "＋ Pasang timer membuka formulirnya. Aku bukakan…",
      tm07: "Apa ini? Pilih kategorinya: Pengumpulan, Pelatihan Pasukan, Pembangunan, Penelitian, Master, Rekrut, Hewan Peliharaan, Pesta, Penyembuhan, Perintah Gubernur, Mata Air Kehidupan, Teknologi Aliansi, Penaklukan, Karavan, Penunjukan — atau Lainnya, dengan nama.",
      tm08: "Beberapa kategori meminta pilihan kedua: pasukan, sumber daya, perintah, atau posisi yang mana. Aku pilih Pelatihan Pasukan…",
      tm09: "🎖️ Buff Penasihat Bangsawan aktif: pelatihan lebih cepat dengannya, jadi waktu itu diingat terpisah — ia menyala sendiri selama slot Penasihat Bangsawan kamu.",
      tm10: "Sisa waktu di game: ketik seperti yang ditampilkan game — 2:45:12, 45:00 atau 3d 07:51:57. Nilai terakhir sudah terisi untuk Pelatihan Pasukan dan Pengumpulan; Pengumpulan punya ＋ Pawai lain, satu baris per pawai. Beberapa kategori mengisi cooldown lebih dulu (Perintah Gubernur, Penaklukan 9 h, Mata Air Kehidupan 12 h, percobaan Teknologi Aliansi).",
      tm11: "🤝 Hitung bantuan aliansi: untuk Pembangunan, Penelitian, dan Penyembuhan, bantuan yang akan kamu terima dikurangkan dari waktunya — atur level Kedutaan kamu dan berapa bantuannya. Aktifkan tepat setelah memulai, sebelum ada yang membantu.",
      tm12: "Simpan memulai timer (Enter juga bisa); Batal menutup formulir.",
      tm13: "📅 Penunjukan: pilih slot Perdana Menteri atau Penasihat Bangsawan kamu (24 h ke depan, masing-masing 30 menit) dan seberapa awal pengingatnya. Saat slot berlangsung, daftar periksa tumpukan buff muncul di bagian atas situs.",
      tm14: "Timer kamu, yang paling dekat lebih dulu: hitung mundur, waktu selesai, 📅 slot (pada Pembangunan, Penelitian, dan Pelatihan Pasukan) menyarankan slot Penunjukan yang cocok, ✕ menghapus. Timer yang selesai tetap ada selama satu jam.",
      tm15: "💡 Setelah timer Pembangunan, Penelitian, atau Pelatihan Pasukan, sebuah kartu menyarankan slot Penunjukan yang pas: ＋ Ingatkan slot ini, atau ＋ Ingatkan untuk memesannya kalau pemesanan belum dibuka; Nanti saja menyembunyikannya.",
      tm16: "🎮 Pengingat game: satu baris per event — Perburuan Beruang, Arena, Ujian Mistik, Perbekalan Perjalanan, Misi Intel, Pertarungan Swordland, Bentrokan Tri-Aliansi, Pembalasan Viking, Jangkauan Keabadian, Amukan Cesares — masing-masing dengan tanggal event berikutnya. Sejak 07/11 juga ⚔️ serangan kota KvK (10:00 UTC) dan 🏰 Pertempuran Istana KvK (12:00 UTC) di hari pertempuran KvK — keduanya aktif secara bawaan.",
      tm17: "Ketuk sebuah waktu untuk mengaktifkan pengingat itu (oranye dengan ✓); ketuk lagi untuk mematikannya. Waktunya adalah waktu event aliansi kita dalam UTC, waktu lokalmu dalam tanda kurung.",
      tm18: "Seberapa awal: tepat waktu, atau 1–60 menit sebelumnya.",
      tm19: "🧮 Kalkulator BT membuka kalkulator rally Perburuan Beruang — mengetuk pengingat Beruang juga membukanya.",
      tm20: "🛠️ Pengingat admin (perwira): daftar tugas dari tab Event perwira, dikirim pada hari jatuh temponya pada jam yang kamu pilih, dan 📍 pengingat Pos Terdepan 10 menit sebelum salah satu milik kita menjadi Rentan. Beberapa yang jatuh di menit yang sama dikirim sebagai satu notifikasi yang mencantumkan semuanya.",
      tm22: "⚙️ Per event: setiap perwira memilih, event demi event, mau diberi tahu atau tidak, jam berapa (UTC) pengingat tugas datang di hari jatuh temponya (atau tidak sama sekali), dan berapa menit sebelum pengingat ⏱️ berjam. Ini pengaturanmu sendiri dan berlaku di setiap perangkat tempat kamu masuk; tabel 👥 Perwira hanya menentukan titik awal.",
      tm21: "🔔 Pengingat di bagian atas situs menampilkan push yang diterima dalam 24 jam terakhir; ketuk salah satunya untuk membukanya, ✓ Bersihkan mengosongkan daftarnya.", pick: "Mau belajar yang mana?", tmr: "⏰ Pasang timer", rem: "🎮 Pengingat game", inst: "📲 Pasang sebagai aplikasi", back: "‹ Kembali", next: "Lanjut ›", done: "Selesai ✓", stop: "✕ Berhenti", also: "Mau aku tunjukkan {x} juga?", alsoYes: "Ya, tunjukkan", alsoNo: "Tidak perlu",
      nv01: "‹ 🏠 ›: ‹ kembali ke panduan yang dibuka sebelumnya, › maju lagi, 🏠 Beranda di tengah. Panah menjadi abu-abu jika tidak ada halaman yang bisa dituju.",
      nv02: "⚔️ Rencana pertempuran: sebelum Swordland Showdown atau Clash Tiga Aliansi, situs bertanya sekali kamu di Legiun mana, lalu membawamu ke rencana Legiun itu di papan ini. Rencana itu ada sampai event berakhir.",
      nv03: "🐦 Kolom kecil Sparrow: kotak kecil di tepi kanan dengan gambar dan judul. Ketuk untuk membaca tulisan pendek dan seru tentang sebuah paper penelitian, lengkap dengan sumbernya. × melipatnya jadi tab 🐦 sampai edisi berikutnya; di layar lebar teksnya ada di samping halaman. Di bawah teks ada kotak untuk mengirim paper yang kamu temukan ke Sparrow (nama opsional).",
      rs01: "🔬 Laporan Riset: apa yang ditunjukkan laporan pertempuran kami sendiri — Viking, reli dan garnisun, Bear Hunt, kerugian pertempuran, reli Terror, hero, dan master. Ketuk, pilih satu laporan; terbuka dalam bahasa yang sedang kamu baca.", h01: "📅 Minggu ini: event yang sedang berjalan dan yang akan datang, dengan jam kita (dalam waktu lokalmu). Ketuk satu baris untuk membuka panduannya. Ringkas: event yang hanya berjalan ada di satu baris “Juga berlangsung”; Segera satu baris per hari. 📝 = ada yang harus dilakukan hari ini (Kejuaraan Aliansi hari 1–2: daftar & perbarui tim). 📆 Kalender tidak mengulang hari ini.", h02: "✅ Daftar harian: yang masih belum dikerjakan hari ini.", h03k: "👑 Segera hadir di kerajaan kita: hal baru yang terbuka sebelum KvK ke-3 dari sekarang, supaya kamu bisa merencanakan sekitar dua bulan sebelumnya. Daftarnya maju sendiri.", h03: "📆 Kalender: semua hari event bulan ini. Ketuk satu hari untuk melihat.", h04: "📢 Pengumuman dari officer, yang terbaru di atas. Tabel tempur di dalamnya tampil dalam bahasamu; 🙋 pilih namamu, hanya bagianmu yang tampil — kartu yang catatannya menyebut namamu (seperti teks 🔥 Tank) juga tetap tampil. Bangunan (atau tim) tanpa nama tetap terlihat oleh semua. Yang bertanda “Semua” juga; “Sama seperti di atas” mengikuti bangunan di atasnya. ⏸ Tetap di sini (di samping tanggal) menghentikan pergantian otomatis. 🔗 Salin tautan memberi tautan yang langsung membuka pengumuman ini. 🗺️ Jika pengumuman berisi tabel Swordland, petanya menampilkan di tiap bangunan fase pertama siapa yang menyerang, bertahan, dan ikut (fase berikutnya ada di tabel) — ketuk peta untuk memperbesar.", h05: "📚 Semua panduan: panduan event dan panduan pertumbuhan. Ketuk grup untuk memilih. 🤝 Aturan NAP punya tombol sendiri di sini (aliansi yang tidak boleh kita serang atau intai). Label kecil “Tidak rutin” = event tanpa jadwal tetap.", h06: "🌐 Ganti bahasa di sini.", h07: "💬 Tanyakan apa saja tentang panduan ke AI. ⏰ di bilah judulnya = timer dan pengingat game kamu.", g01: "📖 Ini panduan yang sedang kamu baca. Baca dari atas ke bawah atau langsung ke bagian yang kamu perlukan.", g02: "Judul-judul ini membagi panduan (kapan, persiapan, siapa yang dikirim…). Lihat sekilas untuk menemukan bagianmu.", g03: "Kartu hero: pilih baris generasimu (Gen 1, 2, 3…) dan pakai hero itu.", g04: "Kotak seperti ini adalah aturan atau tips penting — jangan dilewati.", g05: "Ganti ke panduan lain di sini.", g08: "🔰 Baru di sini? Baca halaman ini sekali: cara menerjemahkan pesan, 5 aturan utama, lalu NAP, Sanctuary, Perangkap Beruang, dan hal lain di hari pertama — dengan tautan ke panduan lengkap.", g07: "📍 Di mana tempatku?: ketik namamu, lalu kamu dapat X:Y baru untuk pindahan sarang (📋 salin) dan grup Perangkap Beruangmu. Petanya adalah rencana langsung para officer — ketuk kota untuk melihat siapa di sana. Daftar di atas peta: 🤗 menempati tempat orang, 🙃 miring, 🫥 belum pulang — 📍 menyalakan tempat yang benar. Tempat pucat = anggota itu belum di tempatnya; tepi hijau = sudah.", g06: "💬 Ada yang kurang jelas di panduan ini? Tanya AI.",
      si06: "📋 Halaman officer — hanya muncul untuk officer.", si07: "📢 Pengumuman terbaru berjalan di sini. Ketuk untuk membaca.",
      site: "🧭 Fungsi tombol di situs", si01: "🌐 Bahasa: ketuk salah satu untuk membaca seluruh situs dalam bahasa itu. Ganti kapan saja di daftar yang sama — langsung berganti di tempat dan kamu tetap di posisi yang sama.", si02: "🔗 Menyalin tautan halaman ini (muncul ✓) — praktis untuk mengirim panduan ke orang lain. Di aplikasi, 📥 di sebelahnya membuka tautan yang kamu salin (panduan, halaman, atau pengumuman) di sini.", si03: "↻ Muat ulang: memuat versi terbaru situs.", si04: "Mode terang / gelap: ketuk untuk mengganti.", si05: "💬 Tanyakan apa saja tentang panduan ke AI. ⏰ di bilah judulnya membuka timer dan pengingat game kamu.",
      inst1: "Halaman ini menunjukkan cara memasang situs sebagai aplikasi. Baca baik-baik — di iPhone, notifikasi hanya berfungsi dari aplikasi yang terpasang." },
    ru: {
      tm01: "⏰ в шапке чата открывает Мои таймеры; нажми ещё раз, чтобы вернуться в чат. Сейчас открою…",
      tm02: "‹ Чат возвращает в чат; твои таймеры продолжают идти.",
      tm03b: "🔧 Если уведомления перестали приходить, откройте это: частые причины (заблокированы для сайта, обновление системы, режим «Фокус», приложение на экране «Домой» на iPhone, экономия заряда) и как их исправить.", tm03: "Уведомления: таймеры идут на этой странице, но телефон оповестит тебя только при включённых уведомлениях. 🔔 Включить уведомления спросит один раз; после этого Отправить тест пришлёт пуш через 15 секунд — выйди из приложения, чтобы увидеть красный значок.",
      tm03ios: "На iPhone уведомления работают только из установленного приложения: Поделиться → На экран «Домой», открой NXS с новой иконки и вернись сюда. Таймеры на этой странице тем временем продолжают идти.",
      tm04: "🔄 Офицеры, вошедшие через Discord, получают свои таймеры и напоминания на всех устройствах; Синхронизировать сейчас отправляет их сразу.",
      tm05: "⚡ Быстрый старт: твоё последнее время Обучения войск и набор Сбора. Одно нажатие запускает его снова с тем же временем; ✕ забывает его.",
      tm06: "＋ Поставить таймер открывает форму. Сейчас открою…",
      tm07: "Что это? Выбери категорию: Сбор, Обучение войск, Строительство, Исследование, Мастер, Набор, Питомец, Пир, Лечение, Указ губернатора, Источник жизни, Технологии альянса, Завоевание, Караван, Назначение — или Другое, с названием.",
      tm08: "Некоторые категории просят второй выбор: какие войска, ресурс, указ или должность. Я выберу Обучение войск…",
      tm09: "🎖️ Бафф Благородного советника включён: с ним обучение быстрее, поэтому это время запоминается отдельно — он включается сам во время твоего слота Благородного советника.",
      tm10: "Осталось времени в игре: введи так, как показывает игра — 2:45:12, 45:00 или 3d 07:51:57. Для Обучения войск и Сбора подставляется прошлое значение; у Сбора есть ＋ Ещё марш, по строке на каждый марш. Некоторые категории подставляют кулдаун (Указы губернатора, Завоевание 9 h, Источник жизни 12 h, попытки Технологий альянса).",
      tm11: "🤝 Учесть помощь альянса: для Строительства, Исследования и Лечения помощь, которую ты получишь, вычитается из времени — укажи уровень Посольства и сколько помощей. Включай сразу после запуска, пока никто ещё не помог.",
      tm12: "Сохранить запускает таймер (Enter делает то же самое); Отмена закрывает форму.",
      tm13: "📅 Назначение: выбери свой слот Премьер-министра или Благородного советника (ближайшие 24 h, по 30 минут каждый) и за сколько напомнить. Пока слот активен, вверху сайта появляется чеклист стака баффов.",
      tm14: "Твои таймеры, ближайшие первыми: обратный отсчёт, время окончания, 📅 слот (у Строительства, Исследования и Обучения войск) предлагает подходящий слот Назначения, ✕ удаляет. Завершённые таймеры остаются ещё час.",
      tm15: "💡 После таймера Строительства, Исследования или Обучения войск карточка предлагает подходящий слот Назначения: ＋ Напомнить об этом слоте или ＋ Напомнить забронировать, если бронирование ещё не открыто; Не сейчас скрывает её.",
      tm16: "🎮 Игровые напоминания: по строке на событие — Охота на медведя, Арена, Мистическое испытание, Припасы в дорогу, Разведмиссии, Схватка в Swordland, Столкновение трёх альянсов, Месть викингов, Предел вечности, Ярость Цезаря — у каждого дата следующего. С 07.11 также ⚔️ KvK: атаки на города (10:00 UTC) и 🏰 Битва за замок (12:00 UTC) в день битвы KvK — оба включены по умолчанию.",
      tm17: "Нажми на время, чтобы включить это напоминание (оранжевое с ✓); нажми ещё раз, чтобы выключить. Это время событий нашего альянса в UTC, твоё местное время в скобках.",
      tm18: "За сколько: в момент события или за 1–60 минут до него.",
      tm19: "🧮 BT калькулятор открывает калькулятор ралли для Охоты на медведя — нажатие на напоминание о Медведе тоже его открывает.",
      tm20: "🛠️ Админ-напоминания (офицеры): дела из вкладки События для офицеров, присылаются в день срока в выбранный тобой час, и 📍 напоминания об аванпостах за 10 минут до того, как один из наших станет Уязвимым. Если несколько приходится на одну минуту, они приходят одним уведомлением со списком.",
      tm22: "⚙️ По событиям: каждый офицер сам выбирает для каждого события, получать ли уведомления, в котором часу (UTC) приходит напоминание о деле в его день (или не приходит) и за сколько минут до ⏱️ напоминания по времени. Это твоя собственная настройка, она действует на каждом устройстве, где ты вошёл; таблица 👥 Офицеры задаёт только начальные настройки.",
      tm21: "🔔 Напоминания вверху сайта показывают пуши, полученные за последние 24 часа; нажми на одно, чтобы открыть его, ✓ Очистить очищает список.", pick: "Чему научить?", tmr: "⏰ Поставить таймер", rem: "🎮 Игровые напоминания", inst: "📲 Установить как приложение", back: "‹ Назад", next: "Далее ›", done: "Готово ✓", stop: "✕ Стоп", also: "Показать ещё и {x}?", alsoYes: "Да, покажи", alsoNo: "Не нужно",
      nv01: "‹ 🏠 ›: ‹ возвращает к предыдущему открытому гайду, › — снова вперёд, посередине 🏠 Главная. Стрелка становится серой, когда переходить некуда.",
      nv02: "⚔️ Планы битвы: перед Битвой за Страну мечей или Битвой трех альянсов сайт один раз спросит, в каком вы Легионе, и откроет план этого Легиона на этой доске. Он доступен до конца события.",
      nv03: "🐦 Маленькая колонка Sparrow: небольшой блок у правого края с картинкой и заголовком. Нажми, чтобы прочитать короткий забавный текст о научной статье со ссылкой на источник. × сворачивает его во вкладку 🐦 до следующего выпуска; на широком экране текст стоит рядом со страницей. Под текстом есть поле, чтобы отправить Sparrow найденную статью (имя необязательно).",
      rs01: "🔬 Отчёты исследований: что показывают наши собственные боевые отчёты — викинги, рейды и гарнизоны, Охота на медведя, боевые потери, рейды на Ужас, герои и мастера. Нажмите и выберите отчёт; он откроется на вашем языке.", h01: "📅 Эта неделя: события сейчас и скоро, с нашим временем (в вашем местном времени). Нажмите строку, чтобы открыть гайд. Коротко: события, которые просто идут, — в одной строке «Также идёт»; «Скоро» — одна строка на день. 📝 = сегодня есть дело (Чемпионат альянсов, дни 1–2: запишись и обнови отряды). 📆 Календарь не повторяет сегодняшний день.", h02: "✅ Ежедневный список: что ещё осталось сделать сегодня.", h03k: "👑 Скоро в нашем королевстве: новое, что откроется до 3-го KvK от сегодняшнего дня, чтобы планировать примерно на два месяца вперёд. Список сдвигается сам.", h03: "📆 Календарь: все дни событий за месяц. Нажмите на день.", h04: "📢 Объявления офицеров, сначала новые. Таблица боя в них показана на твоём языке; 🙋 выбери своё имя — останется только твоя часть, а также карточки, в заметке которых ты упомянут (как текст 🔥 Танки). Здания (или команды) без имён остаются видны всем. С пометкой «Все» — тоже; «То же, что выше» следует за зданием выше. ⏸ Остаться здесь (рядом с датой) останавливает автопрокрутку. 🔗 Копировать ссылку даёт ссылку, которая сразу открывает это объявление. 🗺️ Если в объявлении есть таблица Страны мечей, на карте у каждого здания первой фазы указано, кто атакует, защищает и присоединяется (следующие фазы — в таблице) — нажми на карту, чтобы увеличить.", h05: "📚 Все гайды: по событиям и по развитию. Нажмите группу, чтобы выбрать гайд. 🤝 Правила NAP — отдельная кнопка здесь (альянсы, которые мы никогда не атакуем и не разведываем). Метка «Нерегулярно» = событие без постоянного цикла.", h06: "🌐 Здесь меняется язык.", h07: "💬 Спросите ИИ о чём угодно из гайдов. ⏰ в его заголовке = ваши таймеры и игровые напоминания.", g01: "📖 Это гайд, который вы читаете. Читайте сверху вниз или сразу переходите к нужной части.", g02: "Заголовки делят гайд на части (когда, подготовка, кого отправлять…). Пробегитесь по ним, чтобы найти свою.", g03: "Карточки героев: выберите строку своего поколения (Gen 1, 2, 3…) и используйте этих героев.", g04: "Такие блоки — правила или важные советы, не пропускайте их.", g05: "Здесь можно перейти к другому гайду.", g08: "🔰 Ты новенький? Прочитай эту страницу один раз: перевод сообщений, 5 главных правил, затем NAP, святилища, Медвежья ловушка и остальное на первый день — со ссылками на гайды.", g07: "📍 Где моё место?: введите имя — увидите новые X:Y для переезда улья (📋 скопируйте) и свою группу медвежьей ловушки. Карта — живой план офицеров: нажмите на город, чтобы увидеть, чей он. Списки над картой: 🤗 на чужом месте, 🙃 криво, 🫥 ещё не дома — 📍 подсветит правильное место. Светлые места = участник ещё не на месте; зелёная рамка = на месте.", g06: "💬 Что-то непонятно в этом гайде? Спросите ИИ.",
      si06: "📋 Страница офицеров — видна только офицерам.", si07: "📢 Здесь бежит самое новое объявление. Нажмите, чтобы прочитать.",
      site: "🧭 Что делают кнопки сайта", si01: "🌐 Язык: нажмите, чтобы читать весь сайт на этом языке. Меняй когда угодно в том же списке — язык переключится прямо здесь, и ты останешься на том же месте.", si02: "🔗 Копирует ссылку на текущую страницу (появится ✓) — удобно, чтобы отправить кому-то гайд. В приложении 📥 рядом открывает скопированную ссылку (гайд, страницу или объявление) прямо здесь.", si03: "↻ Обновить: загружает самую новую версию сайта.", si04: "Светлая / тёмная тема: нажмите, чтобы переключить.", si05: "💬 Спросите ИИ о чём угодно из гайдов. ⏰ в его заголовке открывает ваши таймеры и игровые напоминания.",
      inst1: "Эта страница показывает, как установить сайт как приложение. Читай внимательно — на iPhone уведомления работают только из установленного приложения." },
    th: {
      tm01: "⏰ ที่หัวแชทจะเปิด ตัวจับเวลาของฉัน แตะอีกครั้งเพื่อกลับไปที่แชท เดี๋ยวฉันเปิดให้…",
      tm02: "‹ แชท จะพากลับไปที่แชท ตัวจับเวลาของคุณยังเดินต่อ",
      tm03b: "🔧 ถ้าการแจ้งเตือนไม่มา เปิดตรงนี้: มีปัญหาที่เจอบ่อย (เว็บถูกบล็อก อัปเดตระบบ โหมดโฟกัส แอปบนหน้าจอโฮม iPhone โหมดประหยัดแบต) และวิธีแก้แต่ละอย่าง", tm03: "การแจ้งเตือน: ตัวจับเวลาเดินอยู่บนหน้านี้ แต่มือถือจะเตือนคุณก็ต่อเมื่อเปิดการแจ้งเตือนไว้ 🔔 เปิดการแจ้งเตือน จะถามแค่ครั้งเดียว หลังจากนั้น ส่งทดสอบ จะส่งพุชใน 15 วินาที — ออกจากแอปเพื่อดูป้ายสีแดง",
      tm03ios: "บน iPhone การแจ้งเตือนใช้ได้จากแอปที่ติดตั้งแล้วเท่านั้น: แชร์ → เพิ่มไปยังหน้าจอโฮม เปิด NXS จากไอคอนใหม่แล้วกลับมาที่นี่ ระหว่างนั้นตัวจับเวลายังเดินอยู่บนหน้านี้",
      tm04: "🔄 นายทหารที่ล็อกอินด้วย Discord จะได้ตัวจับเวลาและการเตือนบนทุกอุปกรณ์ ซิงค์ตอนนี้ จะส่งทันที",
      tm05: "⚡ เริ่มด่วน: เวลา ฝึกทหาร ล่าสุดและชุด เก็บทรัพยากร ของคุณ แตะครั้งเดียวเพื่อเริ่มใหม่ด้วยเวลาเดิม ✕ จะลืมมัน",
      tm06: "＋ ตั้งตัวจับเวลา จะเปิดฟอร์ม เดี๋ยวฉันเปิดให้…",
      tm07: "คืออะไร? เลือกหมวด: เก็บทรัพยากร, ฝึกทหาร, ก่อสร้าง, วิจัย, มาสเตอร์, รับสมัคร, สัตว์เลี้ยง, งานเลี้ยง, รักษา, คำสั่งผู้ว่า, น้ำพุแห่งชีวิต, เทคโนโลยีพันธมิตร, การพิชิต, คาราวาน, การแต่งตั้ง — หรือ อื่นๆ พร้อมตั้งชื่อ",
      tm08: "บางหมวดจะถามตัวเลือกที่สอง: ทหารประเภทไหน ทรัพยากร คำสั่ง หรือตำแหน่งใด ฉันจะเลือก ฝึกทหาร…",
      tm09: "🎖️ บัฟ ที่ปรึกษาผู้สูงศักดิ์ เปิดอยู่: มีบัฟนี้แล้วฝึกเร็วขึ้น เวลานั้นจึงถูกจำแยกไว้ต่างหาก — มันจะเปิดเองในช่วงสล็อต ที่ปรึกษาผู้สูงศักดิ์ ของคุณ",
      tm10: "เวลาที่เหลือในเกม: พิมพ์ตามที่เกมแสดง — 2:45:12, 45:00 หรือ 3d 07:51:57 ค่าครั้งก่อนจะถูกใส่ให้สำหรับ ฝึกทหาร และ เก็บทรัพยากร โดย เก็บทรัพยากร จะมี ＋ เพิ่มเดินทัพ หนึ่งแถวต่อหนึ่งเดินทัพ บางหมวดจะใส่คูลดาวน์ให้ล่วงหน้า (คำสั่งผู้ว่า, การพิชิต 9 h, น้ำพุแห่งชีวิต 12 h, จำนวนครั้ง เทคโนโลยีพันธมิตร)",
      tm11: "🤝 นับความช่วยเหลือพันธมิตร: สำหรับ ก่อสร้าง, วิจัย และ รักษา ความช่วยเหลือที่คุณจะได้รับจะถูกหักออกจากเวลา — ตั้งเลเวล สถานทูต และจำนวนครั้งที่ช่วย เปิดทันทีหลังเริ่ม ก่อนที่จะมีใครมาช่วย",
      tm12: "บันทึก จะเริ่มตัวจับเวลา (กด Enter ก็ได้เหมือนกัน) ยกเลิก จะปิดฟอร์ม",
      tm13: "📅 การแต่งตั้ง: เลือกสล็อต อัครมหาเสนาบดี หรือ ที่ปรึกษาผู้สูงศักดิ์ ของคุณ (ภายใน 24 h ข้างหน้า สล็อตละ 30 นาที) และจะให้เตือนล่วงหน้าเท่าไหร่ ระหว่างที่สล็อตกำลังใช้งาน จะมีเช็กลิสต์ซ้อนบัฟปรากฏที่ด้านบนของเว็บไซต์",
      tm14: "ตัวจับเวลาของคุณ เรียงจากใกล้สุดก่อน: นับถอยหลัง เวลาเสร็จ 📅 สล็อต (ที่ ก่อสร้าง, วิจัย และ ฝึกทหาร) จะแนะนำสล็อต การแต่งตั้ง ที่เข้ากัน ✕ จะลบออก ตัวจับเวลาที่เสร็จแล้วจะยังอยู่อีกหนึ่งชั่วโมง",
      tm15: "💡 หลังตัวจับเวลา ก่อสร้าง, วิจัย หรือ ฝึกทหาร จะมีการ์ดแนะนำสล็อต การแต่งตั้ง ที่เหมาะ: ＋ เตือนฉันเรื่องสล็อตนี้ หรือ ＋ เตือนให้ฉันจอง เมื่อยังเปิดจองไม่ได้ ไม่ใช่ตอนนี้ จะซ่อนการ์ด",
      tm16: "🎮 เตือนกิจกรรมในเกม: หนึ่งแถวต่อกิจกรรม — ล่าหมี, อารีน่า, การทดสอบลึกลับ, เสบียงเดินทาง, ภารกิจข่าวกรอง, ศึก Swordland, ศึกสามพันธมิตร, การแก้แค้นของไวกิ้ง, ขอบเขตแห่งนิรันดร์, ความโกรธของเซซาเรส — แต่ละอันมีวันที่ของรอบถัดไป ตั้งแต่ 07/11 มี ⚔️ KvK เริ่มโจมตีเมือง (10:00 UTC) และ 🏰 การต่อสู้ชิงปราสาท (12:00 UTC) ในวันรบ KvK ด้วย — สองอันนี้เปิดไว้ตั้งแต่แรก",
      tm17: "แตะเวลาเพื่อเปิดการเตือนนั้น (สีส้มพร้อม ✓) แตะอีกครั้งเพื่อปิด เวลาเหล่านี้คือเวลากิจกรรมของพันธมิตรเราใน UTC เวลาท้องถิ่นของคุณอยู่ในวงเล็บ",
      tm18: "เตือนล่วงหน้าเท่าไหร่: ตรงเวลา หรือก่อน 1–60 นาที",
      tm19: "🧮 เครื่องคิด BT จะเปิดเครื่องคำนวณรวมพล ล่าหมี — แตะการเตือน หมี ก็เปิดได้เหมือนกัน",
      tm20: "🛠️ เตือนงานแอดมิน (นายทหาร): สิ่งที่ต้องทำจากแท็บ กิจกรรม ของนายทหาร ส่งในวันครบกำหนดตามชั่วโมงที่คุณเลือก และ 📍 เตือนด่านหน้า 10 นาทีก่อนที่ด่านของเราจะกลายเป็น เปราะบาง หลายรายการที่ตรงกับนาทีเดียวกันจะรวมเป็นการแจ้งเตือนเดียวที่แสดงรายการทั้งหมด",
      tm22: "⚙️ ตั้งตามกิจกรรม: นายทหารแต่ละคนเลือกเองทีละกิจกรรมว่าจะรับแจ้งเตือนไหม แจ้งเตือนงานในวันครบกำหนดตอนกี่โมง (UTC) หรือไม่แจ้งเลย และแจ้งเตือน ⏱️ ตามเวลาล่วงหน้ากี่นาที เป็นการตั้งค่าของคุณเอง ใช้กับทุกอุปกรณ์ที่ล็อกอิน ตาราง 👥 นายทหารแค่กำหนดค่าเริ่มต้น",
      tm21: "🔔 การเตือน ที่ด้านบนของเว็บไซต์จะแสดงพุชที่ได้รับใน 24 ชั่วโมงล่าสุด แตะอันหนึ่งเพื่อเปิด ✓ ล้าง จะล้างรายการ", pick: "อยากเรียนอะไร?", tmr: "⏰ ตั้งตัวจับเวลา", rem: "🎮 แจ้งเตือนในเกม", inst: "📲 ติดตั้งเป็นแอป", back: "‹ กลับ", next: "ถัดไป ›", done: "เสร็จ ✓", stop: "✕ หยุด", also: "ให้ฉันพาดู {x} ด้วยไหม?", alsoYes: "เอาสิ พาดู", alsoNo: "ไม่เป็นไร",
      nv01: "‹ 🏠 ›: ‹ กลับไปคู่มือที่เปิดก่อนหน้า › ไปข้างหน้าอีกครั้ง ตรงกลางคือ 🏠 หน้าหลัก ลูกศรจะเป็นสีเทาเมื่อไม่มีหน้าให้ไป",
      nv02: "⚔️ แผนการรบ: ก่อนศึกดวลดินแดนดาบหรือสงครามสามพันธมิตร เว็บไซต์จะถามหนึ่งครั้งว่าคุณอยู่กองทัพไหน แล้วพาไปที่แผนของกองทัพนั้นบนกระดานนี้ แผนจะอยู่จนกว่ากิจกรรมจะจบ",
      nv03: "🐦 คอลัมน์เล็ก ๆ ของ Sparrow: กล่องเล็กที่ขอบขวา มีรูปและหัวข้อ แตะเพื่ออ่านเรื่องสั้นสนุก ๆ เกี่ยวกับงานวิจัยพร้อมแหล่งที่มา กด × จะพับเป็นแท็บ 🐦 จนกว่าจะมีตอนใหม่ บนจอกว้างข้อความจะอยู่ข้างหน้าเว็บ ใต้ข้อความมีช่องสำหรับส่งเปเปอร์ที่คุณเจอให้ Sparrow (ไม่ใส่ชื่อก็ได้)",
      rs01: "🔬 รายงานวิจัย: สิ่งที่รายงานการต่อสู้ของเราเองแสดงให้เห็น — ไวกิ้ง ทีมระดมพลและทหารคุ้มกัน ล่าหมี ความสูญเสียในการต่อสู้ ทีมระดมพลอสูรร้าย ฮีโร่ และมาสเตอร์ แตะแล้วเลือกรายงาน จะเปิดในภาษาที่คุณกำลังอ่าน", h01: "📅 สัปดาห์นี้: กิจกรรมที่กำลังเล่นและที่กำลังจะมา พร้อมเวลาของเรา (แสดงเป็นเวลาท้องถิ่นของคุณ) แตะแถวเพื่อเปิดไกด์ แบบสั้น: กิจกรรมที่แค่กำลังจัดอยู่รวมไว้บรรทัดเดียว “กำลังจัดด้วย” ส่วนเร็วๆ นี้แสดงวันละบรรทัด 📝 = วันนี้มีเรื่องต้องทำ (ชิงแชมป์พันธมิตรวันที่ 1–2: ลงทะเบียนและอัปเดตทีม) 📆 ปฏิทินจะไม่แสดงวันนี้ซ้ำ", h02: "✅ เช็กลิสต์รายวัน: สิ่งที่ยังเหลือต้องทำวันนี้", h03k: "👑 เร็ว ๆ นี้ในอาณาจักรของเรา: สิ่งใหม่ที่จะปลดล็อกก่อน KvK ครั้งที่ 3 นับจากนี้ จะได้วางแผนล่วงหน้าราวสองเดือน รายการจะเลื่อนไปเอง", h03: "📆 ปฏิทิน: วันกิจกรรมทั้งเดือน แตะวันเพื่อดู", h04: "📢 ประกาศจากเจ้าหน้าที่ ล่าสุดอยู่บนสุด ตารางการรบในประกาศจะแสดงเป็นภาษาของคุณ 🙋 เลือกชื่อของคุณ แล้วจะเหลือแค่ส่วนของคุณ รวมถึงการ์ดที่หมายเหตุมีชื่อคุณ (เช่นข้อความ 🔥 รถถัง) (อาคารหรือทีมที่ไม่มีชื่อใครจะแสดงให้ทุกคนเห็น) (อาคารที่เขียนว่า “ทุกคน” ก็เช่นกัน ส่วน “เหมือนด้านบน” จะตามอาคารด้านบน) ปุ่ม ⏸ อยู่ที่นี่ ข้างวันที่ จะหยุดการเลื่อนอัตโนมัติ 🔗 คัดลอกลิงก์ จะได้ลิงก์ที่เปิดประกาศนี้โดยตรง 🗺️ เมื่อประกาศมีตารางศึกดวลดินแดนดาบ แผนที่จะแสดงที่แต่ละอาคารของช่วงแรกว่าใครโจมตี ป้องกัน และเข้าร่วม (ช่วงถัดไปดูในตาราง) — แตะแผนที่เพื่อขยาย", h05: "📚 ไกด์ทั้งหมด: ไกด์กิจกรรมและไกด์การเติบโต แตะกลุ่มเพื่อเลือกไกด์ 🤝 กฎ NAP มีปุ่มของตัวเองตรงนี้ (พันธมิตรที่เราห้ามโจมตีหรือสอดแนม) ป้าย “ไม่ประจำ” = อีเวนต์ที่ไม่มีรอบแน่นอน", h06: "🌐 เปลี่ยนภาษาที่นี่", h07: "💬 ถาม AI เรื่องไกด์ได้ทุกอย่าง ⏰ ที่แถบหัวเรื่อง = ตัวจับเวลาและการเตือนเกมของคุณ", g01: "📖 นี่คือไกด์ที่คุณกำลังอ่าน อ่านจากบนลงล่างหรือข้ามไปส่วนที่ต้องการได้เลย", g02: "หัวข้อเหล่านี้แบ่งไกด์เป็นส่วน ๆ (เมื่อไร เตรียมตัว ส่งใคร…) กวาดตาดูเพื่อหาส่วนของคุณ", g03: "การ์ดฮีโร่: เลือกแถวของเจนของคุณ (Gen 1, 2, 3…) แล้วใช้ฮีโร่เหล่านั้น", g04: "กล่องแบบนี้คือกฎหรือเคล็ดลับสำคัญ อย่าข้าม", g05: "เปลี่ยนไปไกด์อื่นที่นี่", g08: "🔰 มาใหม่ใช่ไหม? อ่านหน้านี้สักครั้ง: วิธีแปลข้อความ กฎหลัก 5 ข้อ แล้วก็ NAP วิหาร กับดักหมี และเรื่องอื่นของวันแรก พร้อมลิงก์ไปคู่มือเต็ม", g07: "📍 ตำแหน่งของฉันอยู่ไหน?: พิมพ์ชื่อแล้วจะเห็น X:Y ใหม่สำหรับการย้ายรัง (📋 คัดลอกได้) และกลุ่มกับดักหมีของคุณ แผนที่นี้คือแผนสดของเจ้าหน้าที่ — แตะเมืองเพื่อดูว่าเป็นของใคร รายการเหนือแผนที่: 🤗 นั่งทับที่คนอื่น, 🙃 เบี้ยว, 🫥 ยังไม่กลับบ้าน — กด 📍 จะไฮไลต์ที่ที่ถูก ตำแหน่งสีอ่อน = สมาชิกคนนั้นยังไม่ไปอยู่; ขอบเขียว = อยู่แล้ว", g06: "💬 ไม่แน่ใจตรงไหนในไกด์นี้? ถาม AI",
      si06: "📋 หน้าเจ้าหน้าที่ — เห็นเฉพาะเจ้าหน้าที่", si07: "📢 ประกาศล่าสุดจะวิ่งอยู่ตรงนี้ แตะเพื่ออ่าน",
      site: "🧭 ปุ่มต่าง ๆ บนเว็บทำอะไร", si01: "🌐 ภาษา: แตะเพื่ออ่านทั้งเว็บเป็นภาษานั้น เปลี่ยนได้ทุกเมื่อในรายการเดิม — เปลี่ยนตรงนี้เลย และคุณยังอยู่ที่เดิม", si02: "🔗 คัดลอกลิงก์ของหน้านี้ (ขึ้น ✓ เมื่อคัดลอกแล้ว) สะดวกเวลาส่งไกด์ให้คนอื่น ในแอป ปุ่ม 📥 ข้าง ๆ จะเปิดลิงก์ที่คัดลอกไว้ (ไกด์ หน้าเว็บ หรือประกาศ) ได้ทันที", si03: "↻ รีเฟรช: โหลดเว็บเวอร์ชันใหม่ล่าสุด", si04: "โหมดสว่าง / มืด: แตะเพื่อสลับ", si05: "💬 ถาม AI เรื่องไกด์ได้ทุกอย่าง ⏰ ที่แถบหัวเรื่องจะเปิดตัวจับเวลาและการเตือนเกมของคุณ",
      inst1: "หน้านี้สอนวิธีติดตั้งเว็บเป็นแอป อ่านให้ละเอียด — บน iPhone การแจ้งเตือนใช้ได้เฉพาะจากแอปที่ติดตั้งแล้ว" },
    ar: {
      tm01: "⏰ في رأس الدردشة يفتح مؤقتاتي؛ اضغط عليه مرة أخرى للعودة إلى الدردشة. دعني أفتحه…",
      tm02: "‹ الدردشة يعيدك إلى الدردشة؛ وتبقى مؤقتاتك تعمل.",
      tm03b: "🔧 إذا توقفت الإشعارات، افتح هذا: الأسباب الشائعة (محظورة للموقع، تحديث النظام، وضع التركيز، تطبيق الشاشة الرئيسية على iPhone، توفير البطارية) وطريقة حل كل منها.", tm03: "الإشعارات: المؤقتات تعمل على هذه الصفحة، لكن هاتفك لا ينبّهك إلا إذا كانت الإشعارات مفعّلة. 🔔 تفعيل الإشعارات يسأل مرة واحدة؛ وبعدها إرسال تجربة يرسل إشعارًا خلال 15 ثانية — اخرج من التطبيق لترى الشارة الحمراء.",
      tm03ios: "على iPhone، الإشعارات تعمل فقط من التطبيق المثبّت: مشاركة → إضافة إلى الشاشة الرئيسية، افتح NXS من الأيقونة الجديدة ثم عد إلى هنا. وفي هذه الأثناء تبقى المؤقتات تعمل على هذه الصفحة.",
      tm04: "🔄 الضباط الذين سجّلوا الدخول عبر Discord يحصلون على مؤقتاتهم وتذكيراتهم على كل الأجهزة؛ مزامنة الآن يرسلها فورًا.",
      tm05: "⚡ بداية سريعة: آخر وقت تدريب القوات وآخر مجموعة الجمع لديك. ضغطة واحدة تشغّلها من جديد بالوقت نفسه؛ ✕ ينساها.",
      tm06: "＋ ضبط مؤقت يفتح النموذج. دعني أفتحه…",
      tm07: "ما هو؟ اختر الفئة: الجمع، تدريب القوات، البناء، البحث، الخبير، التجنيد، الحيوان الأليف، الوليمة، العلاج، أمر الحاكم، نبع الحياة، تقنية التحالف، الفتح، القافلة، التعيين — أو أخرى، مع اسم.",
      tm08: "بعض الفئات تطلب اختيارًا ثانيًا: أي قوات أو مورد أو أمر أو منصب. سأختار تدريب القوات…",
      tm09: "🎖️ تعزيز المستشار النبيل مفعّل الآن: التدريب أسرع معه، لذا يُحفظ ذلك الوقت بشكل منفصل — ويُفعَّل من تلقاء نفسه خلال فترة المستشار النبيل الخاصة بك.",
      tm10: "الوقت المتبقي في اللعبة: اكتبه كما تعرضه اللعبة — 2:45:12 أو 45:00 أو 3d 07:51:57. القيمة السابقة تُملأ تلقائيًا لتدريب القوات والجمع؛ والجمع له ＋ مسيرة أخرى، صف لكل مسيرة. بعض الفئات تملأ وقت الانتظار مسبقًا (أوامر الحاكم، الفتح 9 h، نبع الحياة 12 h، محاولات تقنية التحالف).",
      tm11: "🤝 احتساب مساعدة التحالف: للبناء والبحث والعلاج تُخصم المساعدات التي ستحصل عليها من الوقت — حدد مستوى السفارة وعدد المساعدات. فعّله مباشرة بعد البدء، قبل أن يساعدك أحد.",
      tm12: "حفظ يشغّل المؤقت (Enter يفعل الشيء نفسه)؛ إلغاء يغلق النموذج.",
      tm13: "📅 التعيين: اختر فترة رئيس الوزراء أو المستشار النبيل الخاصة بك (خلال 24 h القادمة، 30 دقيقة لكل فترة) وموعد التذكير قبلها. وأثناء الفترة تظهر قائمة تحقق لتجميع التعزيزات أعلى الموقع.",
      tm14: "مؤقتاتك، الأقرب أولًا: العد التنازلي، وقت الانتهاء، 📅 فترة (في البناء والبحث وتدريب القوات) يقترح فترة التعيين المناسبة، ✕ يحذف. المؤقتات المنتهية تبقى لساعة.",
      tm15: "💡 بعد مؤقت بناء أو بحث أو تدريب قوات، تقترح بطاقة فترة التعيين المناسبة: ＋ ذكّرني بهذه الفترة، أو ＋ ذكّرني بحجزها عندما لا يكون الحجز مفتوحًا بعد؛ ليس الآن يخفيها.",
      tm16: "🎮 تذكيرات اللعبة: صف لكل حدث — صيد الدب، الساحة، التجربة الغامضة، مؤن الرحلة، مهام الاستخبارات، مواجهة أرض السيوف، صراع التحالفات الثلاثة، انتقام الفايكنج، مدى الأبدية، غضب سيزار — مع تاريخ الحدث القادم لكل منها. منذ 07/11 أيضًا ⚔️ KvK: الهجوم على المدن (10:00 UTC) و🏰 معركة القلعة (12:00 UTC) في يوم معركة KvK — مفعّلان افتراضيًا.",
      tm17: "اضغط على وقت لتفعيل ذلك التذكير (برتقالي مع ✓)؛ اضغط مرة أخرى لإيقافه. الأوقات هي أوقات أحداث تحالفنا بتوقيت UTC، وتوقيتك المحلي بين قوسين.",
      tm18: "موعد التذكير: في الوقت نفسه، أو قبله بـ 1–60 دقيقة.",
      tm19: "🧮 حاسبة BT يفتح حاسبة حشد صيد الدب — والضغط على تذكير الدب يفتحها أيضًا.",
      tm20: "🛠️ تذكيرات الإدارة (للضباط): المهام من تبويب الأحداث الخاص بالضباط، تُرسل في يوم استحقاقها في الساعة التي تختارها، و📍 تذكيرات المواقع الأمامية قبل 10 دقائق من تحوّل أحد مواقعنا إلى ضعيف. إذا حان أكثر من واحد في الدقيقة نفسها يصل إشعار واحد يذكرها كلها.",
      tm22: "⚙️ حسب الفعالية: يختار كل ضابط لكل فعالية: هل يريد التنبيه، وفي أي ساعة (UTC) يصل تذكير المهمة في يومها (أو لا شيء)، وكم دقيقة قبل التذكير ⏱️ بالوقت. هذا إعدادك أنت ويتبعك على كل جهاز تسجّل الدخول فيه؛ جدول 👥 الضباط يحدد نقطة البداية فقط.",
      tm21: "🔔 التذكيرات أعلى الموقع يعرض الإشعارات المستلمة خلال آخر 24 ساعة؛ اضغط على أحدها لفتحه، ✓ مسح يفرغ القائمة.", pick: "ماذا تريد أن تتعلم؟", tmr: "⏰ ضبط مؤقّت", rem: "🎮 تذكيرات اللعبة", inst: "📲 التثبيت كتطبيق", back: "‹ رجوع", next: "التالي ›", done: "تم ✓", stop: "✕ إيقاف", also: "هل أريك {x} أيضًا؟", alsoYes: "نعم، أرني", alsoNo: "لا شكرًا",
      nv01: "‹ 🏠 ›: ‹ يعود إلى الدليل الذي فتحته قبل ذلك، و › يتقدم مرة أخرى، و🏠 الرئيسية في المنتصف. يصبح السهم رماديًا عندما لا توجد صفحة يمكن الانتقال إليها.",
      nv02: "⚔️ خطط المعركة: قبل مواجهة أرض السيوف أو صراع التحالف الثلاثي يسألك الموقع مرة واحدة في أي كتيبة أنت ثم ينقلك إلى خطة تلك الكتيبة في هذه اللوحة. تبقى حتى انتهاء الفعالية.",
      nv03: "🐦 عمود Sparrow الصغير: مربع صغير على الحافة اليمنى فيه صورة وعنوان. اضغط عليه لتقرأ نصًا قصيرًا وممتعًا عن ورقة بحثية مع المصدر. × يطويه إلى علامة 🐦 حتى العدد التالي؛ وعلى الشاشة العريضة يظهر النص بجانب الصفحة. وتحت النص مربع لإرسال ورقة بحثية وجدتها إلى Sparrow (الاسم اختياري).",
      rs01: "🔬 تقارير الأبحاث: ما تُظهره تقارير معاركنا نحن — الفايكنغ، الحشود والحاميات، صيد الدببة، خسائر المعارك، حشود الوحوش العملاقة، الأبطال والمتخصصون. اضغط ثم اختر تقريرًا؛ يُفتح باللغة التي تقرأ بها.", h01: "📅 هذا الأسبوع: الفعاليات الجارية والقادمة بمواعيدنا (بتوقيتك المحلي). اضغط سطرًا لفتح دليله. باختصار: الفعاليات الجارية فقط في سطر واحد «جارٍ أيضًا»؛ والقادمة سطر لكل يوم. 📝 = لديك ما تفعله اليوم (بطولة التحالفات اليوم 1–2: سجّل وحدّث فرقك). 📆 التقويم لا يكرر اليوم.", h02: "✅ القائمة اليومية: ما تبقى لفعله اليوم.", h03k: "👑 قريبًا في مملكتنا: الجديد الذي يُفتح قبل ثالث KvK من الآن، لتخطّط قبل نحو شهرين. القائمة تتقدّم تلقائيًا.", h03: "📆 التقويم: كل أيام الفعاليات في الشهر. اضغط يومًا لترى.", h04: "📢 إعلانات الضباط، الأحدث أولًا. جدول المعركة فيها يظهر بلغتك؛ 🙋 اختر اسمك فيبقى جزؤك فقط، ومعه البطاقات التي يذكر شرحها اسمك (مثل نص 🔥 الدبابات). المباني (أو الفرق) التي لا اسم فيها تبقى ظاهرة للجميع. وكذلك المباني المكتوب فيها «الجميع»؛ و«كما في الأعلى» يتبع المبنى الذي فوقه. زر ⏸ ابقَ هنا بجانب التاريخ يوقف التبديل التلقائي. 🔗 نسخ الرابط يعطيك رابطاً يفتح هذا الإعلان مباشرة. 🗺️ عندما يحتوي الإعلان على جدول أرض السيوف، تُظهر الخريطة عند كل مبنى في المرحلة الأولى من يهاجم ومن يدافع ومن ينضم (المراحل التالية في الجدول) — اضغط على الخريطة للتكبير.", h05: "📚 كل الأدلة: أدلة الفعاليات وأدلة التطور. اضغط مجموعة لاختيار دليل. 🤝 قواعد NAP لها زر خاص هنا (التحالفات التي لا نهاجمها ولا نتجسس عليها). وسم «غير منتظم» = فعالية بلا دورة ثابتة.", h06: "🌐 غيّر اللغة من هنا.", h07: "💬 اسأل الذكاء الاصطناعي أي شيء عن الأدلة. ⏰ في شريط عنوانه = مؤقتاتك وتذكيرات اللعبة.", g01: "📖 هذا هو الدليل الذي تقرؤه. اقرأه من الأعلى إلى الأسفل أو انتقل مباشرة للجزء الذي تحتاجه.", g02: "العناوين تقسّم الدليل إلى أجزاء (متى، التحضير، من نرسل…). ألقِ نظرة لتجد جزءك.", g03: "بطاقات الأبطال: اختر سطر جيلك (Gen 1، 2، 3…) واستخدم هؤلاء الأبطال.", g04: "المربعات مثل هذا قواعد أو نصائح مهمة — لا تتخطّها.", g05: "انتقل إلى دليل آخر من هنا.", g08: "🔰 جديد هنا؟ اقرأ هذه الصفحة مرة واحدة: كيف تترجم الرسائل، قواعدنا الخمس، ثم NAP والمآوي وفخ الدب وباقي يومك الأول — مع روابط للأدلة الكاملة.", g07: "📍 أين مكاني؟: اكتب اسمك لترى X:Y الجديد لنقل الخلية (📋 انسخه) ومجموعة فخ الدب الخاصة بك. الخريطة هي خطة الضباط المباشرة — اضغط أي مدينة لترى من هناك. قوائم فوق الخريطة: 🤗 في مكان غيره، 🙃 مائل، 🫥 لم يعد بعد — 📍 يضيء المكان الصحيح. الأماكن الفاتحة = العضو لم يصل إلى مكانه بعد؛ الحافة الخضراء = وصل.", g06: "💬 شيء غير واضح في هذا الدليل؟ اسأل الذكاء الاصطناعي.",
      si06: "📋 صفحة الضباط — تظهر للضباط فقط.", si07: "📢 أحدث إعلان يمرّ هنا. اضغطه لقراءته.",
      site: "🧭 ماذا تفعل أزرار الموقع", si01: "🌐 اللغة: اضغط لغة لقراءة الموقع كله بها. غيّرها متى شئت من القائمة نفسها — تتبدّل هنا مباشرة وتبقى حيث كنت.", si02: "🔗 ينسخ رابط الصفحة الحالية (تظهر ✓) — مفيد لإرسال دليل لأحد. في التطبيق، يفتح 📥 بجانبه رابطًا نسخته (دليل أو صفحة أو إعلان) هنا مباشرة.", si03: "↻ تحديث: يحمّل أحدث نسخة من الموقع.", si04: "الوضع الفاتح / الداكن: اضغط للتبديل.", si05: "💬 اسأل الذكاء الاصطناعي أي شيء عن الأدلة. زر ⏰ في شريط عنوانه يفتح مؤقتاتك وتذكيرات اللعبة.",
      inst1: "هذه الصفحة تشرح تثبيت الموقع كتطبيق. اقرأها جيدًا — على iPhone لا تعمل الإشعارات إلا من التطبيق المثبّت." },
  };
  const tt = (k) => (TT[lang()] || TT.en)[k] || TT.en[k];
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent), standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;


  /* ---------- officer page tours (zh / en / pt / ar / ko — the officer page languages) ---------- */
  const OT = {
    en: {
      ev04v: "📣 Announcement draft: the game-chat post of the upcoming events with our times — editors build and copy it from here.",
      ev18v: "Each card lists the tasks with their due date ⏰ and 'overdue' in red; the ticks are the editors' progress.",
      ev38: "📋 The ticked events' in-game guides: open one, tick the messages you want and ＋ Add them to the draft — mind the 300-character limit.",
      mp03: "The map. Tap any marker to select it; rings show the plan — green ✅ Protected, red ⚔️ Vulnerable, yellow dashed 🎯 Target. A confession from THAT Sparrow: she doesn't open the map often, so it's updated only now and then 🐦 There are three kinds of markers — let me show each…",
      mp30: "Coloured squares are Outposts: the colour is the type (Arsenal, Armory, Drill Camp…), the number is the level, and each gives a buff while it's ours and Protected. I've selected one — its details are in the box below.",
      mp31: "◆ Fortresses and ● Sanctuaries (F1…, S1…) give no buff: they're the Sanctuary Battle sign-ups, worth season points each phase. A 🎯 ring marks a target, ✅ ours.  Once this week's sign-up is ticked in 🗂️ My workspace, the 🎯 targets here follow it. I've selected one…",
      mp32: "👑 King's Castle in the middle, and 🛡️ our [NXS] Plains and Badland HQs. Banners chain outward from an HQ; the coloured territory lines are the alliances' land.",
      mp08: "📋 Outpost plan: everything we hold and want, worked out from the marks set in the info box. Let me go through it…",
      mp20: "⭐ Priority — for a Fortress or Sanctuary: pick a number (1 = the one we want most; — clears it). 📏 is the distance from our HQ.",
      mp20v: "⭐ Priority: the number the editors gave this Fortress or Sanctuary (1 = wanted most) and its distance from our HQ.",
      mp21: "Rewards and Note: what this one gives (from the in-game info) and anything worth knowing — who held it last week, how contested. Kept with 💾 Save plan.",
      mp22: "Outposts by type and level, with the buff per level; ✅ ⚔️ 🎯 show their plan status. Tap a chip to select it.",
      mp23: "The in-game rules the totals follow: the same type at the same level doesn't stack, it must border our territory, Vulnerable = no buff.",
      mp24: "The buff table: one row per Outpost type — Now (as in game: Protected only) and With targets (held + vulnerable + targets).",
      mp25: "🎯 Targets: the Outposts we want next. Tap a chip to select it on the map.",
      mp26: "✅ Ours · Protected: what we hold with the buff active, each with its ⏱ time until it turns Vulnerable.",
      mp27: "⚔️ Ours · Vulnerable: held but giving no buff right now, with the time until it's Protected again.",
      mp28: "⚠️ Buff conflict: two of ours with the same type and level — only the one Protected longer counts.",
      mp29: "🏛️ Fortresses & Sanctuaries: no buffs, but season points each phase (Sanctuary 1, Fortress 2…) — points Now and With targets, then the 🎯 Targets and ✅ Ours lists. Only one Sanctuary and one Fortress can be signed up per phase. A new season wipes these marks: when a new Sanctuary Battle season starts, every Sanctuary and Fortress goes back to no mark — set this season's targets again.",
      ev01: "📅 The calendar strip. Scroll it sideways: 14 days back, 70 ahead, in UTC. A filled bar is running now. ✅ on a bar = something for officers to do this week — tap it to jump to that to-do. Other bars open the event's entry further down. 🎮 bars and the dates of the big events come from the game's own calendar, read once a day. 🪖 on an Officer Project bar = the Train Troops version (starts on a Wednesday; training troops scores, free). One row per event, always the same row, grouped: 🤝 alliance, 📈 weekly points, 🎁 other, 🎮 game only — events that never meet share a row, so it stays short.",
      ev02: "👑 Crown markers are Kingdom #2189 milestones: things that unlock as the server gets older. Tap one to see the whole list.",
      ev03: "👑 The milestone list: every upcoming unlock with its date and how many days to go.",
      ev04: "📣 Announcement draft: a game-chat post of the upcoming events with our times, ready to paste. Opening it writes the text for you.",
      ev47: "🗂️ When something is waiting for you today, this strip says how many to-dos and messages from Sparrow — tap it to open My workspace. The 🗂️ tab shows the same number in red. Nothing waiting = no strip, no number.",
      ev46: "📅 Day by day: the draft is written like a timetable — one block per UTC day (📅 TUESDAY 12/15 (UTC)), then each ticked event at its time: our ⏰ times (many slots as a range, e.g. 3:00-18:00), 🔔 reminders such as Sanctuary final times, Alliance Championship's sign-up close and rounds, and events with no set time on the day they start. Pick Today, 2 or 3 days. • One line per event is the old list. Sanctuary Battle shows only on Friday, its battle day.",
      ev05: "How far ahead the draft looks: the next 3, 5 or 7 days. Changing it rewrites the text.",
      ev06: "🔄 Make again throws away your edits and rebuilds the text from the event list and ⏰ Our event times.",
      ev07: "Tick which events go in. It pre-ticks as many as fit — the game allows 300 characters.",
      ev08: "The draft itself. Edit it freely; the counter turns red over 300 characters. Nothing here is saved — it's a scratch pad.",
      ev09: "📋 Copy puts the text on your clipboard. Then paste it into game chat.",
      ev10: "⚙️ Troop limits: the numbers used everywhere the guides mention them (all 12 languages) and by the AI assistant. Change them here when the game or the alliance changes the limit.",
      ev10v: "⚙️ Troop limits: the numbers the guides and the AI assistant use. Editors change them here.",
      ev11: "Bear Hunt — the exact troop count for joining a rally.",
      ev12: "Other rallies and Viking HQ — the maximum per member.",
      ev13: "💾 Save writes both numbers to the site. The guides show the new numbers within a few minutes.",
      ev14: "⏰ Our event times (UTC): the times we pick for alliance events, and which day of the event the battle is. The home page's This week and everyone's ⏰ Game reminders follow this.",
      ev14v: "⏰ Our event times (UTC): the times we pick for alliance events. The home page and everyone's ⏰ Game reminders follow them; editors change them here.",
      ev15: "One line per event. Type one or more times, e.g. 13:00, 22:00. Battle day = which day of the event the fight is; 22:00@1, 13:00@3 sets a different day per time. Bear Hunt has Next Bear day instead — change it if the game moves Bear day and the whole site follows. Write the alliance after a time to tag it, e.g. 13:00@1 NXS, 22:00@1 nxs — the day timeline, the 📣 draft and the overview then say which alliance.",
      ev16: "💾 Save checks the times (HH:MM) and writes them to the site. Reminders use the new times within a few minutes.",
      ev45: "🕐 Day timeline: today (or tomorrow) in UTC order — events starting, our ⏰ times and 🔔 reminders, with a ▶ now line, what has passed and how long until the next. Below it, every event running that day, which day of it we are on and when it ends. 🏆 Alliance Championship rounds show as spans: 00:00–11:00 lanes can be changed, battle at 11:00 — while it runs, the ▶ now line says how long is left.",
      ev44: "🎮 Game calendar vs our list: what the game calendar shows next to our event list. 🆕 = in the game but not on our list (only a 🎮 bar on the strip, no times or overview — add it with + New event if we need it); ✅ = on both; 📌 = on our list but the game calendar has never shown it.",
      ev17: "📋 Event overview: every event of the week (Monday–Sunday, UTC), with its dates, our times and, day by day, what it is about and what it uses. This week / Next week switch the week.",
      ev18: "One card per event. Today's line is highlighted. Officer to-dos are not here any more — they are in 🗂️ My workspace, under 🎯 My events. ✏️ Edit on a card opens that event's editor, for its in-game messages and guides.",
      ev19: "✏️ Edit items opens the event editor straight at its action items, so you can change what's on the list.",
      ev20: "📣 Game post writes a one-event reminder into the announcement draft above, ready to copy.",
      ev21: "The other buttons jump to where the task gets done: 📢 Write announcement (Post tab), 📊 Open Ranking, 📖 the guide on the site. Each 📋 button copies one of this event's in-game messages right here — no scrolling down to the list.",
      ev22: "⏱️ Timed admin reminders: one-off times, e.g. a Sanctuary Battle start. A push goes out 10 minutes before to everyone whose 🔔 covers that event. Times are UTC.",
      ev23: "To add one: pick the event, type what it is, the date and the hour, then + Add. Delete removes a row. It's only in the list until you press 💾 Save.",
      ev24: "💾 Save writes the timed reminders to the site for all officers.",
      ev25: "📋 Events & in-game guides. + New event opens the editor for a brand-new event.",
      ev25v: "📋 Events & in-game guides: every event with its schedule and the messages to send in game.",
      ev51: "🗓️ KvK position sign-up: players fill a separate page (the link is here; in the game's 12 languages, no link to this site) with name, ID, alliance, online times and two screenshots. Open or close it, put in the numbers read from the screenshots (or import Claude's list), download every screenshot as a zip, then 📋 Make the schedule: Day 1 and 2 Chief Minister, Day 4 Noble Advisor, 30 minutes each, ranked by what each person will spend that day; ⬇️ downloads the schedule as a CSV (Excel). Truegold only counts for the Day 1 order when the player's Town Center is 30 or more — the level is looked up by ID and shown under it. The \"≈ KvK points\" column is roughly what each backpack is worth: speedups at 30 a minute plus Truegold at 2,000. Under the schedule, 🏆 Savings ranking lists who has saved the most; ⬇️ gives one Excel file with both the schedule and the ranking. ➕ Other items in each row takes the rest that gives KvK points (Mithril, Widgets, Forgehammers, Master Emblems, shards, Taming Marks…).", ev50: "📊 Resource value vs KvK (Strongest Governor, Alliance Brawl, Armament Competition, Officer Project): open it to see, for each day, the free items, the best-value resource and the full table — event points, KvK points and value (event ÷ KvK; higher = more worth spending here). Two-version events show this run's version.", ev48: "📖 In-game guides: tap to open this event's chat messages. Each box is one message (the game limits length) — 📋 Copy and send them one by one. Editing them is in 🗂️ My workspace (✏️ only fixes one message). Someone who sends the form again with no screenshot changes only their answers: screenshots and numbers stay.",
      ev52: "✅ Which buff works in which event: open it to see, for each alliance event, whether City Bonus, Deployment capacity, Pet Skills, Oasis Island, King Skills, Position perks, the Territory buff, the Outpost Bonus and march speedups count there. △ means it works, but not on a rally. It comes from a Korean community chart; we have not tested it ourselves.",
      ev49: "⚙️ Settings: things changed rarely — ⏰ our event times, ⚙️ troop limits in the guides, 🎮 game calendar vs our list, and the export for Claude.",
      ev26: "Other events: the ones not in this week's overview (no fixed dates, or not this week, e.g. Alliance rules). Tap one for its in-game guide.",
      ev27: "📋 Copy copies that one message.",
      ev28: "✏️ next to a message edits just that message, in place.",
      ev29: "✏️ Edit at the bottom changes the whole event: dates, action items, adding or removing messages. Changes are saved on the site for all officers. Let me open it…",
      ev30: "Name and emoji of the event. The name is edited in the language you're using.",
      ev31: "Repeats on a fixed schedule: tick it and give the first day (UTC), the days between runs and how many days it lasts. 📅 opens a date picker.",
      ev32: "Note: shown in the list, e.g. the times.",
      ev33: "Guide on the site: links the event to one of the public guides (the 📖 button).",
      ev34: "Action items for officers: each row is a task with 'days before (−) or after the start', an optional 'until' hour, an optional exact 🔔 reminder time (UTC, e.g. 22:30 — officers who get this event's reminders are told at exactly that time) and the text. The two boxes add a 📢 Announcement or 📊 Ranking button to that task. + Action item adds a row, ✕ removes one. 👤 Only remind: tick officers and only they get that reminder, sent by the server to their phones (no set-up on their side).",
      ev35: "In-game guides: one box = one chat message, with a title. + Message adds one, ✕ removes it.",
      ev36: "Delete event removes it for everyone (it asks first).",
      ev37: "💾 Save writes the event to the site for all officers; Cancel closes without saving.", ev42: "📤 For Claude (only Sparrow sees this): copies the next 4 weeks of events, our times, to-dos (✅ done / ⬜ open) and their in-game messages as plain text, decrypted on this phone, to paste into a Claude chat that helps plan them. No member data goes in.", ev43: "📅 Date codes: write {date:+N} in an in-game guide and it becomes the date of this event's nearest run start + N days, like \"Nov 5\" (UTC; N can be negative, e.g. {date:-1} = the day before). Copy buttons, the event list and 📤 For Claude show the real date; the editor keeps the code, so it stays right every run.", ev39: "⭐ A task due today lights up and its card jumps to the top. If the task has an in-game guide linked, its 📋 button sits right on the task line: tap, copy, paste in game.", ev40: "📥 Paste back from Claude (only Sparrow sees this): paste the NXS-PATCH the Claude chat wrote, tap 🔍 Check to see every change (to-dos, in-game guides), then ✅ Save. Nothing changes before you save.", ev41: "📋 Pick the in-game guide that belongs to this to-do. On its day the task lights up with that guide's copy button. A task can link several guides (ig as a list): one copy button per guide, in order, under one tick box — each copies its own message (the game limits length, so they stay separate). In the editor, picking a guide in the last picker adds another.",
      cg01: "🔎 Changes: pick a Before and an After record (day and fetch time). It starts with the last record before the daily reset and the newest one. Who starts as the whole kingdom; it can be narrowed to NXS + nxs or widened to everyone tracked.", cg02: "Event: pick an event and the list keeps only the players whose record moved in the parts that event's KvK resources go into, biggest change first. Events on the chosen days are listed first; picking one sets Before to the last record before that run started. Show narrows it to one part instead.", cg03: "One line per player with what changed: Town Center or troop level in orange, then each part KvK resources go into with its difference. Troop power and research are left out of the list; buildings and Town Center level only count from Town Center 30, troop level only from T10. Under it, the exact amounts: each part before → after with the difference, and the hero, gear piece or Governor Gear piece that moved. Tap a name for the full before / after card: key numbers, troops, power by part, heroes and hero gear, Governor Gear. Only fetched numbers — no score.", mc01: "📁 Member cases: one table of incidents with members — who it is about, what happened, who handles it, and what came of it. The numbers on top count all cases, those not closed, and warnings sent. Only officers see this; nothing here is given to the AI.", mc02: "➕ New case: type a name or ID and pick the player (or fill in the name and ID by hand), choose a category, write what happened, add screenshots. If that player already has a case that is not closed, it is shown first with who handles it, so nobody does the same thing twice.", mc03: "Filter by status or by who handles it, or search a player. Cases that are not closed stay on top.", mc04: "Tap a row to open it: set the status, who handles it (🙋 I'll handle it), whether the warning was sent, and add updates with screenshots. Every change adds a line to the history — nothing is overwritten. The player's other cases are listed below, and the count of warnings is worked out by itself (a reminder does not count).", mc05: "✍️ Paste translations (Sparrow only): copy the texts that are not in all five languages yet as one block for Claude, paste the block it gives back, and use it. Tick 'Copy every text' to redo translations that came out wrong.",
      bd01: "💬 The board is for planning together, in 中文, English, Português, العربية and 한국어. ↻ reloads.",
      bd02: "📋 Tasks for you: things assigned to you or where you were @'d. Tap one to jump to that post.",
      bd03: "+ New topic starts a discussion. Let me open the form…",
      bd03v: "View-only officers can read every topic. Posting needs edit rights — or being @'d or assigned, if the admins allow replies for that.",
      bd04: "Topic title (what it's about) and your message. Drafts stay on this device until you send.",
      bd05: "@ inserts a mention: pick an officer or @all (the list is the 👥 officer table). The topic shows them a 📣 tag. Your own name (and @all) shows in a different colour, so you spot it among the others. If a post stays on “being translated”, tap 🔁 Translate again under it.",
      bd06: "📋 Assign to turns the message into a task for the people you pick; they get a ✅ Done button.",
      bd07: "🖼️ attaches pictures (up to 4; pasting a picture works too). An [[img]] marker shows where it goes in the text.",
      bd08: "Post sends it at once — only the original, no waiting. Cancel hides the form and keeps the draft.", bd08t: "🌐 Translate for everyone: tick it and the message is translated into all 5 languages in the background (it shows up at once and switches when done). Off by default and remembered on this device. Without it, readers see \"🌐 Translate to …\" under the post and translate just their language — that translation is kept for everyone.", bd08e: "Editing a message: the same 🌐 tick sits next to Save. Ticked, the message is translated again after saving; not ticked, nothing is translated and the translations it had stay as they were, and people reading a translation see a note that the message was edited, with 🔁 Translate again.",
      bd09: "Topics, latest activity first: who started it, how many messages, last update. A red dot = changed since you last opened it; 🔨 Decided = a decision was pinned. Tap to open — let me open one…",
      bd09k: "🗄️ Deleted (admins): a deleted message or topic is kept 400 days — open this card and tap ↩︎ Restore to put it back. The server also copies the whole board once a day. And if sending fails, your text stays in the box; nothing is lost.",
      bd10: "← All topics goes back to the list.",
      bd11: "Each card is one message, in your language. Show original reveals what was actually written; pictures open full-screen when tapped.",
      bd11r: "😀＋ Reactions: tap it to pick an emoji for this message. Reactions show as small chips with a count — tap a chip to add yours or take it off, hold it to see who reacted. No push notification is sent: the next time the author opens this page, a small note pops up for two seconds saying who reacted.",
      bd12: "🔨 Set as decision marks this message as the topic's outcome: it gets a 🔨 frame, and a small 🔨 line under the title jumps to it. Clear decision takes the mark off.",
      bd12p: "📌 Pins: \"📌 Pin topic to top\" keeps this topic at the top of the topic list (a 📌 shows before its title). Every message also has \"📌 Pin\": pinned messages (up to 5) show as small 📌 lines right under the title — for what is being worked on right now. Tap one to jump to it; ✕ unpins it. ⬆️ Make this the description (on every message except the first): that message becomes the topic's description under the title, and the old description stays below as a normal message. A pinned message also moves to the top of the replies, right under the description.",
      bd12s: "🗂️ Sub-topics: a big topic can hold several discussions. They are listed here — open ones first, 🔨 decided ones last — and ➕ New sub-topic adds one. To put an existing topic in here, open it and choose \"Move under…\". The topic list only shows big topics.",
      bd12o: "▲ ▼ set the order by hand: among the pinned topics in the list, and among the sub-topics here (in progress stays first, decided last). \"Move under…\" is something else — it puts a topic inside a big topic.",
      bd12c: "☑️ To decide: the questions this topic has to settle, one line each. Type a line and press ➕ Add. Tick it when it is decided — it shows who ticked it; ✍️ adds a short result. ✏️ changes a line's words. ✕ (twice) removes a line. The list shows the count, like ☑️ 3/9. Anyone who can post can do all of this. 🌐 Translate to … puts every line into your language at once.", bd12a: "🟢 In progress: mark a topic that still needs discussion. It gets a 🟢 badge in the list and comes first among the sub-topics; several can be in progress at once. Setting a 🔨 decision takes the mark off. The first message of a topic is its description and always stays right under the title.",
      bd13: "✏️ Edit and 🗑️ Delete appear on your own messages only. Delete asks twice; deleting the first message deletes the whole topic.",
      bd14: "✅ Done: when a message is a task for you, mark it done here (↩︎ Not done undoes it).",
      bd15: "The reply box, with the same @, 📋 Assign to and 🖼️ tools. Reply sends it.",
      bd15v: "Replying needs edit rights — unless you were @'d or assigned here and the admins allow that.",
      hp03: "🔄 Plan: “🔒 Only on this device” is your own draft. “➕ Share as a plan” gives it a name and every officer with the 🐝 Hive tab can open it from this list; changes save by themselves. ✏️ Rename / 🗑️ Delete. Without the move edit right it is view only.",
      hp01: "📐 Auto plan: load a Kingshot Mapper CSV of a new hive (cities, Bear Traps, HQ, your banners, resources, obstacles). The site works out two roads to the new HQ — from our HQ today and the shortest one (dashed; 🔀 swaps them) — splits your banners into stage 1 (BT2 side) / stage 2, checks mountains, lakes, no-build zones, resources and other alliances, counts the 285 limit and the nearest Fortress, and draws it like the game with a table under it.", hp02: "✏️ Change anything: pick a pen (⚫ road, 🟡 stage 1, 🟠 stage 2, 🧽 remove, 🏯 move HQ) and tap the map — the numbers and the table update at once. ↩️ Undo, 🔄 auto road again, ⬇️ picture (PNG) or blueprint CSV, and ➡️ Use as moving plan puts it into 🧭 Move steps.",
      mv08: "✋ Put members on the plan: tap a dashed spot on the map, then tap a name from “not placed yet” (or type one) — it jumps to the next empty spot nearby, so you can fill a row quickly. “Empty this spot” takes a name out. Then 💾 Save. Placing is by hand for now — for automatic placing, ask Sparrow. Tap a plan banner to move it (X / Y) or remove it from the plan.",
      mv11: "👆 Tap a city on a planned spot: you see who was PLANNED there (the person you change), and who sits there now — “👤 Edit …” opens that person.",
      mv12: "📌 Keep where they are: every member of ours whose castle sits on one of the hive's city spots gets that spot (planned before or not) — only names change, the spots never move. Places that are not a planned spot don't count. BT1 / BT2 follow the side of their spot (ticked-for-both stay). A list asks first, then 💾 save.",
      mv13: "🏠 Tick the HQ step once the HQ has moved: from then on the new HQ is our HQ on 🗺️ Map and here (untick = old HQ back).",
      mv21: "🏰 The faint white squares are the other alliance (nxs while you plan NXS, NXS while you plan nxs): its cities, banners, HQ and Bear Traps. They are only for looking — switch NXS | nxs to plan the other one.",
      mv22: "🤝 Shared Bear Trap: the trap both alliances use (BT3 for NXS, BT1 for nxs). One list with the NXS members ticked BT3 and the nxs members ticked BT1, by Power. 📋 copies it.",
      at20: "🚪 Registered, then left: people who were ticked for an event and left the alliance before it. They no longer drop off silently when the roster updates — they stay on the plan (listed under the registration line on 📊 Roster) and on the list here with a 🚪, and those who had confirmed get a miss. This table keeps them by player ID and says where they are now (nxs / NXS, or the alliance they were last seen in).",
      at21: "🗄️ Backup (admins only): the server copies every attendance list once a day and keeps every deleted list. Open it to see lists that were deleted or changed, and Restore one (tap twice).",
      at22: "🚫 No-show blacklist: everyone who missed 2 or more battles, all events together (Legion 1 and 2 of the same day count once; excused and subs don't count), with the days. They are marked 🚫 Blacklist on 📊 Roster too.",
      rt01: "🧭 Tap an Outpost while planning and this button works out the banners still missing to reach it for the alliance picked at the top: the fewest new banners from territory that is connected today, going around mountains, lakes, no-build zones, resource nodes and other alliances' territory. Banners already standing or planned on the way are used. The route shows on the map in purple, in build order — nothing changes until you press ➕ Add to the plan. The banner check also changed: the order you tap banners in no longer matters, meeting at a corner counts as connected, and a planned banner that is not connected is left out of the resource table.",
      fm21: "🐝 This box appears when banners of nxs's Hive move plan are listed here as standing although the move steps don't have them ticked as built. Unbuilt banners must not be on the standing list: the territory, the resource nodes and the banner check would count them. The button takes them off; a banner ticked as built in 🐝 Hive → move steps counts as standing by itself, the same way as for NXS.",
      fm20: "🚩 Planned banners — check: nxs's planned banners are checked exactly like NXS's. Each one shows the tiles it adds and a warning when it is not connected to nxs's territory (inactive, and later banners can't connect through it), stands inside NXS's or another alliance's land, or is on a mountain, lake, resource node or no-build zone. Banners with a warning are drawn orange on the map; tap the coordinates to go there.",
      wt05: "🏰 The Watchlist is kept per alliance: the members, their history (joined, earlier names, power and kills over time) and the \"Left\" list are those of the alliance in this strip. Other alliances' lists and the notes are the same for both. nxs's history starts on the day its tracking began.",
      wt04: "🏰 The map is the same for both alliances, but who holds what is kept apart: the ✅ / 🎯 marks on Outposts, Fortresses and Sanctuaries, the timers, the ⭐ priorities and the buff totals below are those of the alliance in this strip. Change it with the 🏰 NXS | nxs switch in the top bar.",
      wt03: "🏰 Leader cards are kept per alliance: with NXS picked in the top bar you see NXS's traps, with nxs picked nxs's. The trap the two alliances share is one card shown on both sides (Trap 3 for NXS, Trap 1 for nxs).",
      wt02: "🏰 This page is kept apart for each alliance: the member list, the plans, the battle table and the attendance lists here belong to the alliance in this strip. Change it with the 🏰 NXS | nxs switch in the top bar — the page reloads, so nothing of the two alliances is ever mixed.",
      wt01: "🏰 One switch for the whole officer page: NXS or nxs. 📊 Roster, 📋 Attendance, 🚩 Territory and 🐝 Hive (the tabs with a coloured line) show the alliance picked here. Next to it, a note when a tab still has NXS data only.",
      mv23: "🏰 This strip always says which alliance you are planning: NXS (brown) or nxs (teal). The map has a frame in the same colour, and a save says which alliance it went to.",
      pl03: "🧰 One tool row above the map. The page follows the 🏰 NXS | nxs switch in the top bar (the page calls the two alliances by their tags): the resource card and the lists below are that alliance's, with the same tables for both (now, and what its plan changes). Then choose what a tap places — an NXS banner to build, an Academy item (HQ, banner, Bear Trap, city spot) or another alliance's banner — then tap the map or type X and Y. Whatever you select shows right under the map. Overlap is set banner by banner (⬆ on top / ⬇ underneath); on the same layer NXS keeps the tile. The banner check, the big reshuffle and switching a resource node off (tap it with its layer on) work for whichever alliance is picked — NXS or nxs. Where the two overlap, the tiles are painted over the banners in the colour of whoever keeps them: green = nxs, blue = NXS. To select something, tap its middle (the banner tile or the building); the nearest one to your finger is picked. What is covered is hidden, except the middles of the picked alliance's things; labels always stay on top. 🏠 shows members' cities, Bear Traps and the Hive plan on this map (tap one to see whose it is). Change X or Y in the box under the map and the selected thing moves at once. The selected thing has a yellow ring on the map.",
      pl01: "🚩 Territory: all banner planning lives here, on the same map picture as 🗺️ Map. The 🗺️ Map page shows this plan only while the 📡 switch here is on. Tapping a building here only shows what it is — its status is set on 🗺️ Map. Dark squares = the ground a building takes (Outpost 3×3, Fortress / Sanctuary 6×6); dashed orange = where no banner can stand around it (15×15 / 60×60).", pl02: "🏫 Academy roster (reference): the Academy's members with rank, Power, TC and city — fetched once a day, never mixed with the NXS roster. Tap a coordinate to jump there.",
      mp62: "🎯 Targets to build toward: the Outposts you marked 🎯 Target that our banners do not touch yet, with how many banners are still missing. Tap one to work out the banner route. When the banners get there it turns into 🔗 Can take by itself. You can also set or remove 🎯 on an Outpost's box here.", mp61: "🌾 nXs is our farm now: its banners and HQs stay on the map (olive, dashed) and keep their tiles, so NXS's and nxs's plans go around them. Nothing is planned for it. Tap one of its banners to select and remove it, or add one by X, Y. The list under it shows the Outposts nXs is connected to (🔵 NXS too, 🟢 nxs too). The nxs card has the same list for nxs (⏳ = only after its planned banners are built).", mp40: "🏫 Academy (nxs): our second alliance on the same map, in green. Pick what a tap places — [Plains] HQ or [Badland] HQ, a standing banner, a banner to build, a Bear Trap (now or planned) or a city spot — then tap the map or type the coordinates. Tap an Academy item to select it: fix its coordinates, remove it, note a banner 📌 to take down, or mark a planned banner / Bear Trap as done. Overlap follows the game: the first banner built keeps the tile — choose whose standing land came first and who builds the planned banners first; overlapping tiles turn strong blue (NXS) or strong green (Academy). The card checks that each Bear Trap lies inside the Academy's territory and shows the Academy's resource nodes now and after its plan. 💾 Save the plan to keep it. Anything placed on a mountain, a lake or a resource node turns red with a ✕ and is listed as not buildable. Each Academy HQ or banner — and each NXS banner — can also get its own layer where the two overlap: ⬆ on top (built first) or ⬇ underneath.", mp39: "🌾 Our resource nodes now: how many of each kind we hold and what they give per hour, to check against the Alliance Warehouse in game. If a node is really another alliance's (overlap), turn on its resource layer above and tap the node on the map — it gets a red ✕ and no longer counts anywhere; tap again, or tap it in the list here, to switch it back on. 💾 Save the plan to keep it.", mp38: "🌾 As soon as the plan has banners to build (🚩) or to take down (📌), a small table here shows what it does to our resource nodes: now, after, the change and the change per hour — for 🍞 Bread, 🪵 Wood, 🪨 Stone, ⛏️ Iron and in total. It updates with every change. Under it: the number of banners before and after, the resource nodes per banner, and how many nodes each extra banner brings (one banner alone holds 1 at most).", mp37: "📌 To take down: tap one of our banners on the map and press 📌 To take down — it gets a red dashed frame and a ✕, and joins the list here so nobody forgets. The banner check counts those banners as already gone. When it is really down, press 🗑️ Demolished. 💾 Save the plan to keep the notes.", mp36: "🌾 Resource nodes: tap 🍞 Bread, 🪵 Wood, 🪨 Stone or ⛏️ Iron to show that kind on the whole map (one colour each). Tap again to hide it.", mp35: "🔄 Big reshuffle: keeps only the banners that hold city spots, Bear Traps, Outposts and their links, and lays every other banner out again for the most resource nodes in the kinds we use, close to home. It shows now vs reshuffled, which banners come down and where they go, best first — a plan to adjust by hand (✕ a node, run again).", mp34: "🌾 Banner check for the kingdom as it is now: with our HQs and every standing banner, it lists banners that aren't needed (taking them down loses no city, Bear Trap, resource node, Outpost or link) and where extra banners add the most resource nodes, best first. Red frames and orange numbers appear on the map; the suggested ones can go straight into the 🚩 banner planner. 🔀 It also lists banners that could move up to 6 tiles to take in more resource nodes without losing anything, and 🧹 banners that overlap others a lot and hold no node — stretches of road worth re-laying. The result also shows how many of each kind we hold: 🍞 bread, 🪵 wood, 🪨 stone, ⛏️ iron. With ⚖️ ticked, extra banners go first for the kinds we are shortest of compared with what a banner costs (bread 33 : wood 33 : stone 22 : iron 12) and for spots close to home. 🧵 It also points out far lines of banners that hold nothing of ours, with what they hold now and what the same banners would bring near home (purple on the map). 🔁 It also lists banners that only hold a kind we have plenty of and could be rebuilt on one of the extra spots — same number of banners. You can set how far from home (the middle of our cities) a new banner may be; the card also shows which kinds are still free within that distance. ✕ on a suggestion leaves out a node another alliance already holds and works it out again. “Most wanted now” lets you pick one kind (for example 🪵) to go for first. 🎯 Strict ratio stops adding banners for a kind that already has its share (33 : 33 : 22 : 12).", mv03: "🌾 Banner check: on the moving plan it finds banners the plan doesn't need (taking them out loses no city spot, Bear Trap, resource node, Outpost or link) and shows where extra banners add the most resource nodes, best first, so you can pick “a few more banners for more resources”. The map shows them in red (not needed) and orange (suggested). Editors can apply either with one tap, then 💾 Save. 🔀 It also lists banners that could move up to 6 tiles to take in more resource nodes without losing anything, and 🧹 banners that overlap others a lot and hold no node — stretches of road worth re-laying. The result also shows how many of each kind we hold: 🍞 bread, 🪵 wood, 🪨 stone, ⛏️ iron. With ⚖️ ticked, extra banners go first for the kinds we are shortest of compared with what a banner costs (bread 33 : wood 33 : stone 22 : iron 12) and for spots close to home. 🔁 It also lists banners that only hold a kind we have plenty of and could be rebuilt on one of the extra spots — same number of banners. You can set how far from home (the middle of our cities) a new banner may be; the card also shows which kinds are still free within that distance. ✕ on a suggestion leaves out a node another alliance already holds and works it out again. “Most wanted now” lets you pick one kind (for example 🪵) to go for first. 🎯 Strict ratio stops adding banners for a kind that already has its share (33 : 33 : 22 : 12).",
      mv20: "🐝 NXS / nxs: nxs (2189 nxs) has its own hive plan, planned like ours — positions from the daily nxs roster, their own spots and BT1 / BT2 marks (their BT2 = our BT3). NXS's marks have a BT3 box for the trap we share. A layout with both alliances is split by the tag on each item (NXS / nxs); only a file without tags on its banners is split at Y 704. 📍 Update positions works for nxs too (used right away, nothing to save).", mv00: "📘 Hive rules & tips: where the HQ may go (never on Fertile Land), how banners must connect, limits, and the move order. Tap to open.", mv01: "🖱️ The map opens on the new HQ. 🌾 Resource nodes are drawn too: a green rim = at least 3 of its 4 tiles (75%) inside the plan's territory, so it counts as ours; the count is under the map. 🔍 － / ＋ (or Ctrl + wheel, or pinch) zoom. Drag it with the mouse; it stays where you are after every change, and changes save by themselves a few seconds later. 🐝 Hive: one map for the whole move — members where they are now (👥 positions) with the moving plan drawn on top: dashed spots = planned cities, numbered banners = road (R), early hive banners (P), stage 1 (S1) and stage 2 (S2), dashed HQ / Bear Traps = their new place, ✖ = another alliance's banner to take down. Admins only, or whoever the 👥 table gives this tab.", mv09: "📍 Where everyone is now: after members move, open the {MP} map and press Update Map, then 📍 Update positions — about 10 seconds, only castle positions (not the whole roster). The list shows who moved where (✅ = on their new spot); ✅ Use these positions saves them to 👥 Member positions, and the move table and steps tick themselves. Someone joined or left? 🔄 Update roster now first (about 5 min).", mv02: "🧭 Move steps: the plan in order — road, early banners / take down, move the HQ, stage 1, BT2-side members, stage 2, BT1-side members, Bear Traps last. ▶ marks the step you're on. ✅ comes by itself when the map shows it (our banner there, HQ / trap / member at the new X Y); tap an item to tick it, then 💾 Save. The banner count against 285 is at the bottom. Banners ticked here count as standing on 🗺️ Map too.", mv03b: "🐻 BT1 / BT2: in the moving table, the two boxes next to each name are Bear Trap 1 (left) and Bear Trap 2 (right). Ticked rows and their planned spots on the map turn blue (BT1) or orange (BT2); the two lists above the table have 📋 Copy. The table also shows TC / TG and Power. Same marks as 📊 Roster → 🐻 BT groups. The “Not placed yet” names (tap a planned spot) are grouped BT1 / BT2 too.", mv10: "📤 Export CSV: downloads the plan with every member on their spot as a Kingshot Mapper file (cities labelled with names, Bear Traps, HQ, banners). Open it in ksmapper.pages.dev for the next move, or load it back here. ⇄ Swap BT1 / BT2 turns the plan's two Bear Traps the other way round (members' BT marks stay). 🖼️ Save as image makes a sharp PNG of the plan (names, X,Y, Bear Traps, HQ) to post on Discord. 🌐 Show / 🙈 Hide opens or hides the public “📍 Where's my spot?” page (hidden until you open it). Tip: tap any city or spot on the map to see its name, X:Y and TC / TG right next to it.", mv03: "The moving table: each member's current X:Y → new spot (tap to copy). ✅ appears by itself when their position in 👥 Member positions (below) already equals the new spot. Tick “Only not moved yet” to see who's left.", mv04: "✓ Moved: tick it by hand when someone has moved, then 💾 Save.", mv05: "➕ Add / change a spot: type a name and X Y — their old spot becomes free. Tap a free spot in the list to fill in X Y.", mv06: "Load the moving plan: the CSV exported from Kingshot Mapper (cities labelled with member names; a .json works too). “Remove plan” clears it. A new layout keeps names already placed (same X Y); anyone whose spot is gone goes back to “not placed yet”.", mv07: "💾 Save: type your name and save, so the other officers with this tab see the same plan and ticks.",
      mv27: "🏳️ The shaded land on the map is the territory we really hold now — taken from 🚩 Territory, built-first / built-later layers included. This line lists the planned city spots that are not fully on our territory (real territory + plan banners not built yet). The resource count uses the same territory.",
      mp63: "🗂️ Layer list: every banner and HQ of NXS and nxs that overlaps the other alliance, one row each. Set ⬆ built first / Normal / ⬇ built later right here — no need to find it on the map. The line under each one shows who holds the shared tiles with the layers as they are now.",
      mp64: "🧼 Territory only: hides everything else and paints each tile in one flat colour for who holds it now — blue NXS, green nxs, grey the farm or others — with no frames and no names. Banners are small dark tiles, planned ones a thin dashed square. Tap it again to get the full map back.",
      mp65: "📣 Text for the game chat: one line per 🎯 Sanctuary / Fortress target. Type each one's battle time (UTC) and the box gives the time, the short name (S12, F2) and, in brackets, the distance from our HQ in km and about how long the march takes, as a range: from a member with only the alliance's own March Speed bonus (alliance tech and our Frontier Lodges) to one with a bit more of their own. Copy puts it on the clipboard to paste in the game. The times are for this phase's battle day (shown above the boxes) and are cleared when the next phase starts. The same time box is also on the Sanctuary / Fortress itself: tap it on the map, mark it 🎯 Target, and type the time there. The times are five buttons — 03:00, 09:00, 13:00, 14:00, 17:00 UTC, the hours the game offers — each with the countdown the game shows next to it, so you can match it at a glance; tap one to pick it, tap it again to clear. \"Other\" is for any other time.",
      mp66: "⏰ With ✏️ on 📅 Events, the times you type become ⏱️ timed reminders by themselves, 10 minutes before each — nothing to enter again on Events. This line says when they were saved. 🧭 under it compares, in time order, reaching the next target from the previous one or from home.",
      mv28: "🎯 Fine-tune the spots: tap a planned spot to move it (type X Y), delete it, or — when someone sits one tile off — move it to where they sit now. Tap a member's city that is on no spot to make that place a planned spot. Only people on a planned spot show on the public “Where's my spot?” page, so plan just the places that matter.",
      mv26: "🐻 Changed group? After you change someone's BT1 / BT2 tick, a pink frame on the map (with their new group) marks every member whose spot is still on the other trap's side, and this line lists them — those are the spots to change. Careful: 📌 makes the ticks follow the spots again, so change the spots first. For NXS a spot next to BT3 (the trap shared with nxs) counts as BT3.",
      mp45: "✏️ Renamed: members on the map under an older name (found by player ID and the 🕵️ Watchlist name history). ✏️ Use the new names changes them here and in the moving plan, so their planned spot stays theirs.", mp40: "👥 Member positions: our block like in game — every member's city, the Bear Traps and HQ. Tap a city (or search a name) for its X:Y and a copy button. 📍 jumps back to our HQ now, 🧭 to the new HQ.", mp33: "⬇️ Download banner coordinates: every banner the map shows now (the file plus officers’ edits) and the 🚩 planned ones, as a Kingshot Mapper CSV. Label NXS = checked in game, NXS? = estimated, plan = not built yet. The second button saves the 🏴 other alliances’ banners (label = their tag).", mp41: "📋 Paste positions to add or move people (one per line: name X Y), then 💾 Save. Orange = name not found on the roster.", mp01: "Layers: All, 📋 Plan only (just Outposts with a plan status), 🛰️ Territory (stitched from officers' screenshots — same colour = same alliance), then one chip per building type. The first tap on a type shows only that type; more taps toggle.",
      mp02: "+ and − zoom (pinch or the mouse wheel work too); drag to move around.",
      mp04: "The info box for what's selected: name, level and buff, who can contest it, X/Y coordinates — Copy puts them on your clipboard.",
      mp05: "Status buttons: 🎯 Target, ✅ Ours · Protected, ⚔️ Ours · Vulnerable, ✕ Clear. They change the plan in memory — press 💾 Save plan afterwards.",
      mp05v: "Editors mark the status here (🎯 target, ✅ protected, ⚔️ vulnerable); you see the result in the plan below.",
      mp06: "⏱ Timer: after marking Protected or Vulnerable, type the countdown shown in game (d h m) and Set timer — the page then flips Protected ⇄ Vulnerable by itself. Remove timer clears it. A 🎯 Target or 🔗 Can take Outpost has a timer too: type how long until it turns Vulnerable. NXS and nxs share one clock per Outpost: a time set or cleared on one alliance shows on the other too. A target that is Vulnerable right now gets an orange ring with ⚔ on the map, and a 🎯 Target with a timer is in the 📍 reminders too. 🎮 Since 2026-12-07 you rarely need to type: every 10 minutes the page reads from the game who holds each Outpost and its clock, and that replaces what was typed. Tap an Outpost to see the 🎮 line: holder, Protected or Vulnerable, time left.",
      mp06v: "⏱ The countdown to the next Protected ⇄ Vulnerable switch, when editors have set a timer.",
      mp07: "⭐ Sanctuary & Fortress priority: select a Fortress or Sanctuary on the map and pick a number (1 = best), with its rewards and a note. This list shows them in order; tap a row to select it.",
      mp07v: "⭐ Sanctuary & Fortress priority, as the editors ranked them (1 = best), with rewards and notes. Tap a row to select it.",
      mp09: "Cycle: how many hours an Outpost stays Protected, then Vulnerable (default 72 h / 24 h). The timers follow it.",
      mp09v: "Cycle: the hours an Outpost stays Protected, then Vulnerable — editors set it; the timers follow it.",
      mp10: "💾 Save plan writes everything — statuses, timers, priorities, banners — to the site for all officers; your name goes in Last saved by. Undo changes restores the last saved version.",
      mp11: "🏛️ Sanctuary Battle explainer: how sign-ups stack across phases, with two example strategies.",
      mp12: "🚩 Banner plan: each Alliance Banner claims 7×7 tiles and must touch territory already linked to the HQ, so banners chain one after another. Blue tiles = new territory, red = already someone else's. Dark banners were checked in game; light ones are read from a screenshot and can be a tile or two off.",
      mp13: "🚩 Tap map to place: switch it ON, zoom in and tap a tile to drop a planned banner — or type X / Y and + Add.",
      mp14: "Layer buttons: ⛰️ Obstacles / no-build, 🏳️ Our banners. Other alliances' banners are not shown for now.",
      mp15: "Tapping the map places: our planned banner, or another alliance's 🏴 banner / 🏯 HQ when you've seen it in game.",
      mp16: "Planned banners, in order (tiles are claimed in list order): fix X/Y, Copy the coordinates, ↑ move up, Remove. Tapping a banner on the map lets you mark it ✅ Built or 🗑️ Demolished. Then 💾 Save plan.",
      mp16v: "Planned banners, in order; Copy gives the coordinates. Editors add and move them.",
      mp17: "📍 City map from {MP}: every city in the kingdom with its alliance and shield. Show it here or open it in a new tab — positions are from their last scan, so they can be weeks old.",
      mp18: "🎁 Fortress & Sanctuary rewards: what each gives per phase, the recommended power, and which buildings give which Sanctuary reward.",
      mp18s: "🏛️ Sanctuary split proposal: a page to send to the NAP. A held Sanctuary is signed up again automatically and only one more can be added per phase, so it shows a route: who holds which Sanctuary in each of the 8 phases, who signs up for a new one, and how many rewards are useful (speedups, 12h buffs, Advanced Teleporters). The ticks can be changed and the numbers follow.", mp18e: "✏️ Update rewards: the special reward of each Fortress / Sanctuary can rotate every round. Pick each one's reward and amount from the in-game Battle Rewards screen (✍️ Other for a new one) and save — every officer sees it, with who updated it and when. Fill in the season and phase too (e.g. Season 3 Phase 5/8): every phase has its own rewards. The Phase picker shows any phase — this week's by default; a phase nobody has checked shows the Kingshot Wiki table (📖) until someone saves the in-game list (✅).",
      mp18g: "🎁 What we'd get: which reward each Fortress / Sanctuary we target gives, for the phase picked on the rewards card (this week's by default).",
      mp19: "The building lists by type and level. Every chip selects that building on the map — the same as tapping the marker.",
      rk31: "🔁 People who change alliance: someone ticked on a plan stays on that plan's list after moving between NXS and nxs — their row comes from the other alliance's roster and shows '→ NXS' or '→ nxs' after the name. Plans that did not tick them do not show them. Sorting (by rank, by a column) is one setting for both alliances on this device.",
      rk01: "📋 Plan: 🔒 Only on this device keeps the ticks and the table in this browser. A 🔄 shared plan is the same for every officer — ticks, weights, group sizes and the battle table sync within seconds — and the Attendance tab builds each date's list from it.",
      rk02: "↩️ Undo steps back through the last changes (ticks, weights, table). On a shared plan the undo is shared too.",
      rk02x: "⬇️ Export member data (admins only): saves one file with the stats of NXS and nxs members to this device, for working out rally strength outside the site. Nothing is uploaded.", rk02r: "🗂️ Recover plans (admins only): every plan on the server with every save — deleted plans too. Tap a plan, pick a version (time, who, how many ticked, replies, table rows) and Restore; it becomes the current plan for everyone. Up to 1000 saves per plan are kept. 📜 Old GitHub saves: plans from before 10/30 — pick a save, then Import a plan as a new shared plan.", rk03: "+ New shared plan: give it a name (e.g. Legion 1) and choose whether to start with the people ticked now. Rename and Delete act on the open plan; 🕘 Versions puts the plan back to any earlier save. 📱 there also brings back the battle table last edited on this device, if it never reached the plan.",
      rk03s: "💾 The box at the top of the screen shows the save of a shared plan: ✅ Saved · time, ⏳ Saving, or ⚠️ Not saved yet — then the change is kept on this device and sent again by itself (also after a reload), so don't close the page. Each save sends only what you changed, so two officers editing at once don't undo each other.",
      rk03v: "Shared plans are created by editors; you can open them here and follow along.",
      rk04: "✏️ Who can edit: every officer, or only the people the creator picks (the creator and admins always can).",
      rk05: "① Ranking method: Squad Power fit (the Squad Power the Swordland Legion screens show, estimated from Migrant Score) or Weights, where you tick the stats and give each a weight. The note explains the formula.",
      rk06: "Weights: tick the stats to count and give each a percentage — they don't have to add up to 100.",
      rk07: "② Participants & ranking: tick this event's people here — the same list ranks them. Select all ticks the whole roster; Clear empties it.",
      rk08: "Paste a sign-up list: one name per line or comma-separated, decorations don't matter. Tick these players matches them to the roster and ticks them; names it couldn't find are listed.",
      rk09: "Search a name filters the table; Only ticked shows just the ticked ones; Sort by ranking (on by default) puts the ticked people in ranking order with their place in #, everyone else after them. Tapping a column header sorts by that column instead.",
      rk10: "Everyone ticked is ranked and placed — we no longer ask who will come. The roster. Left box = starter (ranked); right box = substitute (listed as sub, not ranked, imported as sub by Attendance). Tapping anywhere on a row ticks it; a rank row ticks the whole rank; tap a column header to sort. Tapping the name itself opens the 🪪 member card: basics, heroes with gear (enhancement +Mastery Forging, red = Red Gear), KvK points, event results, power over time and kingdom ranks. X1 / X2 / X3 after a name = no-shows counted on the 📋 Attendance tab (orange from 2, red from 3).",
      rk11: "Use only the top N: ③ groups and ④ battle table take only the first N of the ranking; the rows past it fade. Empty = everyone.",
      rk12b: "🐻 BT groups: tap it to show two boxes next to every name — left = Bear Trap 1, right = Bear Trap 2. Ticked rows turn blue (BT1) or orange (BT2), and two lists with 📋 Copy appear. Everyone sees the same marks; tap again to hide them.",
      rk12: "📋 Copy list: choose who (the ranking, the top N, only who can be registered, or only who hasn't replied), which columns (place, name, ID, reply, stats, score, sub) and the format — text, a table to paste into Google Sheets / Excel, or a lined-up Discord table. Preview before copying; your choices are remembered.",
      rk14: "③ Event groups: tap ⚔️ Swordland Showdown and the ranking is split into Attackers, Defenders and Joiners — or 🔱 Tri-Alliance Clash for its 4 teams from the alliance's TAC plan (by Milk's rank table: Team 1 = #1, 3, 6, 8, 11 · Team 2 = #2, 4, 7, 9, 12, 14 · Team 3 = #5, 10, 13, 15, 16 · Team 4 = everyone else; only confirmed people). Tip: a separate 🔄 shared plan (e.g. “Legion 2 – Tri”) keeps its ticks apart from Swordland. The map beside 🔱 is the labelled A / B / C TAC map (same for both versions). On the 🔱 map, pick our corner this time (from the game's Tri-Alliance Clash screen: blue top left, red top right, purple bottom) and the map puts US on our corner and CLOCKWISE / COUNTER-CLOCKWISE on the two enemies; ⬇️ downloads it to post.", rk14t: "🔱 Battle table for Tri-Alliance Clash: “🔱 TAC plan draft” fills all 4 stages from the alliance's TAC plan with Teams 1–D from ③ — one row per team and its task (no leaders; players listed once, in the top stage): A and B go counter-clockwise, C clockwise (19, 28, 30), D the inner hubs 31, 27; in the Temple of Tides D enters first, B second, A last (strongest last), and C stays home to defend Garrison 24. Change anything afterwards.", rk01s: "💾 Save now: writes exactly what is on your screen (ticks, settings and the whole battle table) to the shared plan, over what is saved there. Changes also save by themselves; use this when you want to be sure.", rk01e: "🎯 Event: pick it once for this plan (⚔️ Swordland or 🔱 Tri-Alliance) — ③ groups and ④ battle table switch to it by themselves, and the plan remembers it for everyone.", rk17e: "“Table for:” this table belongs to one event — ⚔️ Swordland or 🔱 Tri-Alliance. An empty table takes the event you pick in ③; a filled one of another event shows a note and asks before switching. 📢 Put this map in the published announcement, under the 🔱 map, changes only the map of a 🔱 announcement that is already up: the text, the table and the link stay.",
      rk15: "Attackers / Defenders: how many of each, taken from the top of the ranking; everyone else is a Joiner. The same numbers drive ④.",
      rk16: "Copy result copies the groups as a Discord post; the small map opens the Swordland map.",
      rk17: "④ Battle table: who attacks or defends which building, per phase. Pick a person from the list, then tap a box to put them there (drag on a computer); × removes.",
      rk17v: "④ Battle table: who attacks or defends which building, per phase. You can read and copy it; edits stay on this device only.",
      rk18: "Table setup: the phases (comma-separated — rename, add or remove them), the building numbers and names offered as suggestions, which columns show and what they're called, and Short names (drops decorations like 亗 and Nexus).",
      rk19r: "⚔️ Battle results (under the Swordland map): the latest battle shows by itself; pick any other from the list. ➕ Add a result: upload the in-game result screen, the numbers are read for you to check, pick the Legion, save. Two views: 🔍 one battle, and 📊 all battles, which counts per row how often we were behind and puts every saved battle side by side: ✅ / ❌ shows whether we had more or less than that opponent in each row, and ⚠️ marks rows where we were behind in more than half of the battles.",
      rk19p: "👤 Special roles: for someone who is in almost every building (like a defender who runs to every rally), write what they do once here instead of in every row. 🧩 puts sentences about such a person here by itself.", rk19n: "🧩 Sort a long note: paste a whole note, and each sentence goes to the Note of the building, person or phase it names (the rest to 📌 reminders). Check and fix the places, then put it into the table.", rk19x: "🔭 Scout & Coordinator (Swordland): pick them here, under the Tanks. Same as Tanks: an extra job, they keep their place in the ranking and their building in the table; shown in the picture, texts, Excel and announcement with what you write below their names.", rk19k: "🔥 Tanks (Swordland): pick them here. They keep their place in the ranking and their job in the table; Tank is an extra job on top (one group roaming the map together), shown in the picture, texts, Excel and announcement with the explanation below their names.", rk19g: "🔗 Keep together: + List, then add the people who should be in the same group. Every draft puts them where the best-ranked of them is (Swordland: same building, 🔱: same team), swapping with someone of a close rank there. Rally leaders stay put.", rk19: "✨ Fill a first draft: ranked #1… one per building as Attacker, the next ones as Defenders, the rest as Joiners, using the Attackers / Defenders numbers.",
      rk20: "⚔️ Swordland rules draft fills all 3 phases by the alliance's rules: Phase 1 ①–④ with attackers and defenders by rank, Phase 2 Swordshrine / Mercenary Camp / Hall of Reformation, then Stay behind. The stronger Sanctum team (Attacker #3) goes near the enemy. Abbey 1–4 always copy their Phase 1 team (1 = Sanctum near home, 2 = Royal Stables, 3 = Sanctum near enemy, 4 = Bell Tower): change people in Phase 1 and the Abbeys follow. Edit it afterwards. Stay behind follows Phase 1 by itself: each building's defenders (the two Sanctums also their joiners) — change them in Phase 1, or press ✏️ Adjust here in a Stay behind cell to give it its own people (↩︎ links it again).",
      rk21: "📥 Paste text → table reads an assignment post written for Discord (① ROYAL STABLES / * ⚔️ Attacker: …) and turns it into the table; names are matched to the roster. 📝 Insert a draft gives you a ready text to edit first.",
      rk22: "Clear table empties every building (phases and setup stay). ↩️ Undo brings it back.",
      rk23: "Attackers / Defenders counts — the same numbers as ③.",
      rk24: "People, grouped by suggested role from the ranking. The last box — 🔁 subs — is never drafted; drag them in by hand when you're short. Tap one to select it — the badge shows how many places they have in the whole table (every phase, Abbeys and Stay behind included); hover it for the count per phase. On a phone, press and hold to drag.",
      rk25: "A building: # and name on top, then the ⚔️ Attacker, 🛡️ Defenders and 👥 Joiners boxes — tap a box with someone selected to add them, × removes, + text adds a free note chip. 📝 Note is for the building; the colour dots set its colour in the picture; 🗑 deletes it. + Building adds one to that phase; Phase: moves it to another phase.",
      rk26: "📌 Reminders are added at the bottom of the picture and the text.",
      rk27: "🖼️ Make image draws the whole table as a picture: save it, or 📢 Use in a new announcement sends it straight to the Post tab — with the table itself, which the site shows in each reader's language (all 12; names stay as they are, words you typed yourself stay as written). Readers pick 🙋 their name to see only their buildings / team. The title comes along too (the plan's name, with the event), so 📢 Post already knows it is a ⚔️ battle announcement and when it ends. 📋 Update the published announcement puts this table into a battle announcement that is already up instead: 📢 Post asks which one, and only the table changes — same link, nothing to delete. 🗺️ Upload a map on a battle announcement in 📢 Post swaps in a map picture of your own (for example a route map) the same way.",
      rk28: "📋 Copy text copies the table as a Discord post.",
      rk29: "🎮 For in-game chat splits it into one message per building, each with its own copy button, because game chat takes one message at a time. Under each box is its length, N / 512 — over 512 is marked in orange: the game refuses it, so shorten it or split it.",
      rk30: "📊 Download Excel saves the same table as a spreadsheet. For 🔱 Tri-Alliance Clash, 📥 Read Excel back takes that file after you changed details in it and puts them into the table (keep the stage rows and team columns as they are).",
      at23: "📜 ＋ Add an old list: for battles before this page kept lists. Only who was put in, no attendance marks, so it never counts as a miss or in the rate. Paste a title like “10/4 SS Legion 2” on the first line, the names below, Match roster, then Save.",
      at01: "📋 Shared plans from the Ranking tab: each list is built from a plan's ticks. Date › opens the most recent attendance list made from it; Create attendance list makes a new one (it's stored when you press Save).",
      at01v: "📋 Shared plans from the Ranking tab: each attendance list is built from a plan's ticks. Date › opens the most recent list made from it.",
      at02: "One card per event sheet (Swordland, Tri-Alliance…), one row per battle day: Legion 1 and Legion 2 of the same day count as one event (a player can only be in one; the day is read from the date in the list title). Attendance % = starters who showed ÷ starters (subs and excused not counted); each Legion button opens that list — let me open one…",
      at03: "Misses add up across dates and across all event lists (Swordland, Tri-Alliance… together): 1st miss yellow, 2nd orange, 3rd red; ⭐ = top 20 by power. Only starters count.",
      at04: "‹ All sheets goes back (unsaved changes are dropped).",
      at05: "Event, date and list name. The event is one of two fixed sheets, Swordland Showdown or Tri-Alliance Clash, shown in your language; a list goes to the sheet its plan name says (SS or TAC in the title). 🔄 Update from the plan re-imports the plan's current ticks and subs, keeping the marks you made. If the plan's title now has another date (the plan was reused for a later battle), it doesn't update — the plan card offers a new list instead, so the old one is kept.",
      at05v: "The event, date and name of this list.",
      at06: "① Confirmed: who said yes. Tap a name to toggle sub (a sub who doesn't show isn't a miss); × removes them.",
      at06v: "① Confirmed: who said yes; dashed = substitute.",
      at06r: "① Registration: each person's reply (✅ confirmed, ❌ can't come, ⏳ no reply) and 🟡 safe players come from the Ranking plan — set them there, then 🔄 Update from the plan. The line on top counts who can be registered; copy buttons for the not-replied names and the registration list.",
      at06rv: "① Registration: ✅ confirmed, ❌ can't come, ⏳ no reply; 🟡 = safe player registered without waiting (set on the Ranking tab).",
      at07: "Adding people: paste names and Match roster, 📷 upload voter screenshots (the names are read for you), or Add a member by hand from the list.",
      at08: "② After the battle: tap a name to cycle ✓ showed up → X no-show → 🛌 excused. Orange (2nd) and red (3rd) mark repeat misses. All showed up marks everyone at once.",
      at08v: "② After the battle: ✓ showed up, X no-show, 🛌 excused; orange and red = repeat misses.",
      at09: "Save stores the list on the server for all officers. Copy for Discord copies only who didn't show up, for the whole battle day, grouped by Legion; Delete this list removes it.",
      at09v: "Copy for Discord copies a summary of this list.",
      po01: "✍️ Write: your name and the language you're writing in — write in your own language, the site translates it into all 12.",
      po01v: "📢 Post: announcements are written here and translated into 12 languages. Loading the list needs edit rights — ask an admin if you need this tab.",
      po02b: "Format like Word: select some text, then tap B / I / U / S, the highlighter, 🎨 for a colour or Aa for a font. H1 / H2 make headings, • ≡ picks a bullet symbol (• ★ ✔ ➤ …) and 1.≡ numbers lines, ⇤ ⇥ (or Tab / Shift+Tab) move a list line in or out, ❝ a quote box, ― a line. Tap again to undo a list or heading. It stays in every language. Pasting from ChatGPT, Word or Google Docs keeps the formatting too. Tap 🐦 Example and I'll fill in a demo of every button — ↩️ brings your text back.", po02: "Title and Message. **text** = bold; links work as normal. 💾 What you write is kept on this device: a reload or closed tab brings the draft back (pictures too); publishing clears it.",
      po03: "🖼️ Add picture shrinks the photo and puts an [[img]] marker where your cursor is; it's uploaded when you publish.",
      po04: "Button to a guide adds a button under the announcement that opens one of the site's guides.",
      po05: "Look: Plain, 📜 Scroll, or a theme like ⛵ Viking Vengeance — the event picture on top, banners in its colour (or pick another colour next to it). The scroll grows with the text in every language.",
      po06: "Auto-delete: when the announcement disappears by itself — when today or tomorrow ends, after 1 / 2 / 3 / 7 days, or a date & time in UTC.",
      po06b: "⏰ Publish at: leave it empty to publish now, or pick a date and time (your own time) — the announcement waits, encrypted, and goes out by itself (on the site within ~10–20 minutes after). Waiting ones are listed under ⏰ Scheduled: Edit, 🚀 Publish now, or Cancel.", po07: "Preview shows it the way members will see it.",
      po08: "📢 Publish asks once, uploads the pictures and saves the text. The translated announcement shows on the site in about 2–3 minutes.",
      po09: "📋 Announcements on the site, newest first: 🖼️ has pictures, ⏳ still translating, 🗑️ auto-delete time, ✏️ Language = fixed by hand. Refresh re-reads the list.",
      po12: "🔒 Link only: tick this for anything that should not be on the site (a battle strategy). It is saved on our server, translated into all 12 languages, and opens only with the link you copy — the list at the bottom gives the link again and deletes it. Deleted = the link is dead. Pictures and battle tables work too (they are uploaded like a normal announcement's). Whoever holds the link can pass it on. Officers logged in to this page also see it on the site's announcement board without the link, with 🔗 Copy link next to the 🔒.",
      po13: "⚔️ Battle announcement: when the title names Swordland Showdown or Tri-Alliance Clash (SS / TAC work too) and a Legion (“Legion 1”, “L2”), a ⚔️ line appears under 🔒. Published like that, it is not kept on the site: everyone who opens the site is asked once which Legion they are in and taken to it, with no link to send, and it disappears when the event ends. Untick the ⚔️ line for an ordinary announcement.",
      po14: "🐦 Column: choose “🐦 Column” under Look and the announcement does not go on the board. It becomes Sparrow's little column on the site: a box on the right with the first picture and the title, opened by a tap. Pictures and translation work as usual; older ones stay and can be paged back. The same box also shows here on the officer page.",
      po10: "Edit opens an announcement for changes; Delete removes it from the site in all languages (it asks first). Let me open Edit… ▲ / ▼ move an announcement up or down — the site shows them in this order.",
      po11: "What to change: All languages (opens the original in the Write form and translates everything again), 🖼️ Add pictures only (no new translation), or one language — fix just that translation by hand; Use the automatic translation again undoes a fix.",
      wa07: "🔄 Update roster now: fetches every member from {MP} again (power, Mystic Trial, castle X:Y…) — the same job as the automatic update 4 times a day (02:10, 08:10, 14:10, 20:10 UTC). About 5 minutes; the table updates by itself. The same button is on 🐝 Hive — one request for both.", wa01: "📋 Copy for Google Sheets copies the members shown below as a table — paste into cell A1. ⬇️ Download CSV saves the same file.",
      wa01v: "🕵️ Watch lists every member with flags for things worth a look. Copy / CSV export is for editors.",
      wa02: "Search a name or ID filters the list. Only show members with flags keeps the suspicious ones; 'New = joined within' sets how long someone counts as new.",
      wa03: "Watched alliances: members seen in these get a red flag. Our farm / sister alliances are ignored for that.",
      wa04: "Tap a column header to sort. Flags: Check Record, New, From kingdom, Was in…, Seen in n alliances, Same name in… Record ↗ opens the player on {MP}.",
      wa05: "✏️ opens the note: earlier alliances and names, 'I've checked the Record', Clear ✅ / Not clear ⚠️, why, your name. Save shares it with all officers.",
      wa05v: "Clear ✅ / Not clear ⚠️ and the comments are the officers' notes on that member.",
      
      ws11: "🏯 NXS / nxs: pick which alliance the sign-up is for. Each alliance keeps its own sign-up, final times and ⏰ reminders, and the 🗺️ map of that alliance marks the signed-up ones by itself (a dashed yellow ring, the final time under it). From Tuesday to Friday this card sits at the top; on the battle day it says so. The final-times text gives each one's distance from our HQ (km, and the march time).",
      ws12: "📋 All event to-dos (only on Sparrow's page): every to-do of every event, when it is due and who is responsible. Tap ✏️ Edit to-dos under an event to change or remove them.",
      ws15: "🐦 Column submissions: what visitors sent from the box under the column on the site — text, name if they gave one, language and date. 🗑 removes one once you have read it. Only you see this card.", ws13: "📋 In-game guides: the same ✏️ editor shows the event's in-game guides under its to-dos — the messages officers paste in game. Change a title or text, add or remove one; a to-do's 📋 picker follows at once. One 💾 Save keeps both. A to-do that has a 📋 guide picked shows that guide's text and a copy button right under it, on Today and on the timeline. Tick it and the text folds away.",
      ws14: "➕ Also remind me about: tick events you don't run but want to follow. Their to-dos show on your page (marked \"following\") and your 🛠️ reminders include them. Only you see this choice.",
      ak16: "⬇️ Download our members' battle data: every member's own fetched record (power by part, troops, heroes, Governor Gear) as one JSON file, to hand to the analysis chat.", ws17: "📌 My responsibilities: the first thing on your page — your standing duties and every event you are responsible for, with your part of it, from the officers' responsibility table.", ws16: "✅ Today: everything that is waiting for you today in one list — your events' officer to-dos and your own notes for today. Tick one when it is done; the red number on the tab counts what is not ticked yet.", ws10: "✏️ Edit to-dos & guides: change, add or remove the officer to-dos of your event right here (day, time, text). Saved for all officers. Same to-do on separate days? Type them together in the day box, e.g. \"0, 2\".", ws09: "🗒️ Event notes & copy texts: pick any event and keep its notes there. Tick the copy box for a text you will send (a mass message, a poll), and it gets a copy button.", wa08: "🏰 Town Center upgrades since KvK: open it to compare the daily rosters since KvK ended (12/05) and see who raised their Town Center, from which level to which, when, with the growth events of the period listed once on top; 📥 downloads it as Excel.", wa06: "Left NXS: who left, when, and where they were seen since.", ak07: "⚡ During KvK week (Prep Day 1 → Battle Day) these boards update every 2 hours. The line under the date says when they were fetched, how old {MP}'s own data is, and whether anything changed.", ak08: "⚡ Opponents now (bottom of 🔭 Scout): during a battle, fetch other kingdoms' players from {MP} right away — top 5 per kingdom first, then the next batch (6–20, 21–50, 51–100); anyone already fetched today is skipped. Shows how long the batch takes and the calls used. ⬇️ download the latest batch (JSON + CSV summary) for the analysis chat, and 🔎 find a player's ID by name (or fetch an alliance's member list).", ak09: "🗡️ Swordland: type the opponent's kingdom + alliance tag and 🔄 Fetch. You get every member's own numbers as fetched: Power, Town Center, kills, troop tier and Truegold level of each type, the five heroes, and their score on each kingdom board. Tap a column to sort; tap a name for the 🪪 member card (hero gear, Governor Gear pieces). The last 5 look-ups stay on this device (💾).", ak02: "📋 Players on the kingdom boards: one row per player, each column is that board's own score from {MP} (— = not in that board's top 100). Tap a column to sort by it, search a name or an alliance tag; \"Only NXS\" shows just us. Nothing here is worked out by us. Tap a name for the 🪪 member card. Our own members also have their power by part (troops, research, Hero Gear, Governor Gear, Governor Charms, pets…) whether or not they are in a board's top 100 — tap a name for 'Power by part'.", rs01: "🔬 Research: our own research reports in one place — small tabs at the top switch between them (Attack vs Defense, Bear Hunt report, Bear analysis, Viking report, Migrant Score, Investment). They are our tests, not official rules, and they keep changing. Each report starts with 💡 Suggestions (and 🔎 What we saw where the page doesn't show it below) — advice you can pass on, not rules; how we worked it out is folded at the bottom.", iv01: "💎 Investment: our research (still testing) on how many gems +1% costs in each upgrade. Three rules on top; 📏 a price ruler with every level of every system as a dot (left = cheap); 🎯 My next step: pick where you are and it lists your cheapest next upgrades and numbers them on the ruler. Folded below: a bar for each (shorter = cheaper, from Governor Charm Lv1 ≈ 1,000 to Hero Gear Mastery Forging ≈ 45,000), why Lethality and Health are worth more, the order rally leaders should spend in, and what joiners should and shouldn't spend on.", bh01: "🐻 Bear Hunt report: our research ledger for members on how Bear Hunt scores work (no leader names) — one running record that grows with every hunt, each point marked ✅ sure or 🟡 likely. Archers count most (×1 / cavalry ×0.63 / infantry ×0.12), more of one type gives less per troop (n^0.58), your best mix 1 : 25 : 74 (never zero of a type) with a small calculator, 🦸 how much the leader's three heroes change a rally (Amadeus / Petra / Marlin best; Zoe with Petra about 20% less), why the rally you join matters most (~3×), sending troops, what makes a leader strong, 📈 our alliance total hunt by hunt (both Bear Traps), luck, Valora, and what we don't know yet.", ms01: "🧳 Migrant Score: a hidden score that counts long-term investment, not troops; ÷ 317 ≈ Swordland Showdown troop power. The page shows what it can tell you (real investment, sorting Swordland legions, an opponent's troop power, transfer applicants), a converter, and what counts. The rest is folded at the bottom.", rg01: "⚔️ Rally & Garrison: our own research (not official, some points still being tested). A rally fights with the leader's stats; a garrison with the defender who has the strongest stats. Joiners bring troops + their FIRST hero's top-right skill (4 slots, higher skill level first, needs 4★). Same skill type adds, different types multiply — so 2 Attack + 2 Lethality for Bear Hunt, and 4 different types (Attack, Lethality, Health, Damage taken −) for PvP. Try 4 joiners in the calculator.", ws01: "🗂️ My workspace: your own private page. Only you can see it — I never read what is written here, and neither does the site AI. Tap a card's title to fold it away; tap again to open it.", ws02: "📣 Everything on the kingdom timeline that arrives before the 3rd KvK from now. Tick one once it has been announced.", ws03: "📨 What Sparrow sent you: tick it when it is done, and type your answer under a question. (On Sparrow's own page this is where she writes to you.)", ws08: "👥 Shared with me: notes and sign-ups other officers shared with you, under each person's name. 📋 copies a text; ✏️ shows when you may edit it. To share your own note: ✏️ edit it, open 👥 Share with, and set each person to 👁️ can see or ✏️ can edit.", ws07: "🏯 Sanctuary Battle sign-up: tap what we signed up for and the hours of each, then 📋 Copy the short message. On Friday tap the final times — the second message appears and the ⏰ reminders are set. The final time can be any of the five hours — faded ones are hours we did not sign up for.", ws06: "🔮 Sneak peek: the official previews of coming events from the Kingshot Wiki, newest first, with links. A new one is marked until you tick it as read.", ws04: "📝 Your own notes: type and press Enter to add one, tick it when done. ✏️ Edit a note to put it under an event (it then shows in 🎯 My events while that event is on) or to mark it 📋 Text to copy (a Copy button appears).", ws05: "🎯 My events: the events you are responsible for that are on now or start within 2 days, with their officer to-dos and times (UTC). ✏️ picks which events are yours. Tick a to-do here and it is ticked on 📅 Events too (the same tick). 👥 under an event shows who else is responsible for it and their part.", gn01: "📺 Guide notes: what well-known guide videos say that differs from (≠) or adds to (+) our public guides — Eternity's Reach, Swordland Showdown, Tri-Alliance Clash, Vikings, Outposts, other events — and other alliances' Bear Hunt ideas. Every point names its channel; ✓ means our own reports agree. Most research pages also have a 📺 From guide videos card.", ma01: "🎓 Masters (our research, still testing): who should raise which master first, what each of the four gives, where it helps, and the gems per 1% of each Relationship Advancement.", ls01: "🩹 Battle losses (our research): where the troops that fall go — lost, injured or lightly injured — in each kind of battle, and when troops are really lost.", tb01: "🦣 Terror rallies: our own research (not official, still being tested). The Terror pop-up's Recommended Power is for the whole rally. Rally power ≈ the leader's march power ÷ march capacity × all troops in the rally. 1.5× the Recommended Power or more = easy; about 1× = win with 20–30% hurt; under 0.5× = lose. Hurt troops are almost all lightly injured. Try your numbers in the calculator.", vv02: "📄 Save as PDF: opens the print window with this report only, in light colours. Choose “Save as PDF” there and you have a file to send to someone who cannot open this tab. The calculator and the “how we worked it out” part are left out, and the file does not show this page’s address. It comes out in the language the page is in.", vv01: "🪓 Viking report: our own research on how Viking Vengeance splits kills and points (not official rules; it changes as we test). Who fights (infantry first, cavalry only on Ambusher, archers almost never), how the points are split (a slider for the wave and a small calculator for your slice), why higher-tier infantry matters, what to send, what doesn't change your points and what we don't know yet.", bp01: "🐻 Bear analysis: the officers' Bear reports, on the same Bear page as 🎯 Scoring. The chips at the top switch between 👑 Leaders, 🦸 Joiners & heroes and 📈 Trend. Each one shows 🔎 what we saw, 💡 suggestions, then its tables. Admins update the data with 📥 Update data (stored encrypted). 🦸 Joiners & heroes has the 🦸 leader hero sets: how hard a rally hits with the same stats (Amadeus / Petra / Marlin = 1; Zoe / Petra / Quinn 0.70) — multiply a leader's K by it.", bp02: "The page shows only the leaders now: per trap, the official A and B teams with their strength K as bars; non-leaders are folded underneath. New numbers arrive by themselves once an admin has pressed 🔑 Turn on (once) under 📥 Update data.", gr01: "🧭 Attack vs Defense: reference for the leaders — what an attack (rally) leader and a defense (garrison) leader each need (heroes, Widgets, capacity, troop ratio), 🦸 a hero comparison with pictures (each troop slot ranked for PvP rally, garrison and Bear, plus head-to-heads), 🛡️ which garrison joiners work best, ⚙️ which stats and gear pay off most, and who fits which side.", gr02: "🎯 Second uses: a joiner only uses the first hero's top-right skill, so heroes that are weak as leaders can still be great joiners. The table sorts them by job (damage joiner, garrison joiner, no use; fixed bonus first, chance-based second), then hero by hero — e.g. Saul is one of the best garrison joiners and his green skill speeds up construction. ⚠️ = not checked with our battle reports yet.", hr02: "📄 Generation 4: the key points, then ❓ To be confirmed — points our numbers have not checked yet, or where two views differ. This page shows Gen 1–4 for now.", hr01: "🦸 Heroes: how strong each Gen 1–4 hero is for 🐻 Bear, ⚔️ rally and 🛡️ garrison lead (🦸 Hero comparison), ⚖️ two heroes side by side, 🛡️ which joiners to bring to a garrison and 🎯 what weaker heroes are still good for. Choosing a direction is on 🧭 Growth.", gr03: "⚖️ Compare two heroes: pick a troop slot, then two heroes and their Widget levels. The bars show who is stronger as 🐻 Bear lead, ⚔️ PvP rally lead and 🛡️ garrison lead, and by how much. Same model as the hero comparison; stars are assumed max.", gr04: "🌳 When to pick a direction: before these milestones (Charms Lv3, research tier V, Governor Gear Epic 3★, pets Lv50, Pan Lv60, Valora Lv30, main heroes' Hero Gear +60) raise a bit of everything. After that it splits: PvP rally leader, garrison lead, Bear leader (a branch of the rally leader), or joiner — with the master and pet skills each one needs.", ak12: "The tab has three small tabs: 👑 KvK first (🎯 opponent intel, 📋 the players on the boards of every kingdom we have, 🔭 Scout), then 🏰 Our kingdom (📋 the boards of #2189 only), 🗡️ Swordland last (the opposing alliance). It opens on the one you used last.", ak14: "🗓️ KvK matchup: the season, who the game matched us with, both kingdoms' score for each preparation day, and a box — type any kingdom number to see who it is matched with this season. The opponent joins 🔭 Scout's daily list by itself, so nobody has to type it.", ak05: "🎯 KvK opponent intel: 🏰 both kingdoms side by side (power, heroes, troops, gear, charms, pets, masters, 7-day growth), 📋 their gear boards in detail, 🦸 their main fighters' heroes (level, stars, Widget level), 🛡️ their alliances (power, members, R4/R5) and 📍 castles and shields. Fill it with 🔭 Scout → Fetch now. Tap any name here, on the ⚔️ tables or on 🎯 Hunt for the 🪪 member card of that person, with whatever we have fetched about them.", tr01: "🧳 Transfer: everyone who wants to move to us. The top line is the transfer group and the Transfer Power Cap; the three boxes count the slots chosen (Ordinary Invite, Transfer Opens, Special Invite). Editors change the numbers under ⚙️ Settings.", tr02: "➕ Paste a list here — one player per line, in any order: name, 9-digit ID, TG3 / TC30, power like 150.4M. Give it a source (e.g. SAQ #2188), Add, then 💾 Save.", tr03: "🏰 Import a whole alliance: kingdom number + alliance tag. The look-up adds every member with their data.", tr04: "🔎 Look up with {MP} fills everyone in (the page updates by itself). Players with an ID: 1 call each. No ID? Put the kingdom in the source (e.g. #2231) and it searches the name in that kingdom: one match is filled in, several show “pick one”.", tr05: "The table shows only what {MP} gives: kingdom, alliance, ID, TC, power, 🔴 red gear, Migrant Score, Mystic Trial — plus the slot and your note. Tap a header to sort, filter by source, or find a name. 🎟️ over cap = only a Special Invite can bring them. ✕ removes a row. What you pasted is kept and shown under the {MP} value when different.", tr06: "🔴 Red gear = how many red hero gear pieces the heroes on their {MP} profile wear (red / all pieces, usually 5 heroes × 4). Power is {MP}'s; the game's Transfer Power also counts injured troops and the Enlistment Office.", tr07: "📋 Copy or ⬇️ CSV takes the rows you see (after filter and search). ⬇️ Excel is a real spreadsheet: each list is its own table side by side (like Milk's sheet) in Milk's layout (Player Name, TC, Mystic Trial, Power, 🔴 red gear of the top 10, Gov ID); small lists go into OTHERS. Add it to a Google Sheet with File → Import → Insert new sheet.", tr08: "↻ on a row = fetch that player again at the next 🔎. “↻ Update all shown” marks every row you see (use the filter first to pick a group). Then press 🔎 — players already filled in are not fetched again otherwise.", tr09: "☑️ Tick the box at the left of rows (or the top box = all shown), then add the same note to all of them (e.g. 🇰🇷 Boo) or set their slot at once. Ticks stay while you search, so you can find names one by one. Then 💾 Save.", cb01: "🏰 Two lists: our kingdom's Castle Battle (one alliance: NXS or nxs, as picked at the top) and the KvK Castle Battle (both alliances + the kingdom's top players from 🔭 Scout).", cb02: "👥 Groups: add a group, pick its leader, ⚔️ attack or 🛡️ garrison, tick the troop levels it takes and how many. Groups fill from the top one down; whoever is left goes to the next. Tap a name to move that player by hand or mark them 🚫 not coming. Changes save by themselves. 📋 Plan at the top keeps several named plans. 📋 Copy gives the text for Discord or the game; 📊 copies a table for Google Sheets, ⬇️ a CSV.", cb03: "📋 By troop level: everyone under the highest of their three troop types. Same on all three = name only; otherwise the lower types are written after the name. Infantry decides the order first, then archers (⚔️) or cavalry (🛡️).", hn01: "🎯 Blacklist: for All Out. Green = All Out is running. The list is looked up on {MP} when it is saved and when someone presses ↻ Reload (no timed polling — {MP} only changes after “Update Map”). Admins only, or whoever the 👥 table gives this tab.", hn02: "Each listed player: in-game name ({MP} ↗ under it opens their page), alliance, kingdom, castle X:Y (tap to copy) and shield (🛡️ until …). ⭐ marks a player for everyone: the row lights up and moves to the top. Every time is \"UTC (local)\" — the data time is {MP}'s, so it can be up to 60 minutes old. ✏️ next to X:Y: type a newer spot by hand (seen in game or on {MP}) — everyone sees it until {MP} catches up. 🧭 Rule: same spot → go by the position here; moved → check {MP} ↗, then ✏️ update it here.", hn03: "➕ Add players by the ID on their profile (paste several at once; a note for one), ✕ removes. It saves by itself — the first look-up arrives in about 2 minutes. The same ID is kept only once (two officers adding the same player = one row).", hn06: "🛡️✏️ {MP} can be hours behind (⚠️ next to the data time = no refresh for over 2 hours). Fix the shield by hand: type the time left on it (hours, minutes) or 🚫 No shield. Everyone sees it, ⏰ timers follow it, and newer {MP} data takes over by itself.", hn05: "⏰ Follow a player: tap ⏰ on their row and their shield end becomes one of your ⏰ timers, with a notification (this phone / browser only). It follows the newest data while this tab is open.", hn04: "↻ Reload fetches the newest data now; the page also reloads it by itself every minute. Under the table a small kingdom map shows everyone (🔴 no shield, 🔵 shield up, ⭐ gold ring = marked); 🗺️ opens them on the full kingdom map. Positions / shields only change after someone presses “Update Map” on the {MP} map (🗺️ button at the top) — press it, then ↻ Reload.", sc01: "Type a kingdom number and Fetch now: a GitHub job reads its top 20 by Migrant Score and top 20 by power from {MP} (2–3 minutes; the page refreshes by itself). The Troops column shows each troop type's level (infantry · cavalry · archers; TG3 = Truegold level 3) and Heroes the five heroes on the profile. 📊 Roster has the same two columns. Days in a row: 2 = the same to-do on two days running, each day its own ✅ and reminder.",
      sc01v: "Scouted kingdoms are fetched by editors; the table below shows them.",
      sc02: "Each kingdom chip: 'in ranking' shows its players in the table below (this device only); 'update daily' refreshes it every day — tick it for the KvK opponent; ⟳ fetches now; ✕ removes it.",
      sc03: "Sort by and ▲/▼ order the table; tapping a column header does the same. The sorted column sits right next to the name.",
      sc04: "The players: power, TC, Mystic Trial, kills, VIP and Migrant Score. Tap a name for the 🪪 member card. The link opens them on {MP}.",
      vw01: "📈 Site views: anonymous visitor counts — no cookies, no names. Pick 7 / 30 / 90 days; ↻ reloads.",
      vw02: "Visitors per day — tap or hover a bar for the number.",
      vw03: "Which guides, languages, countries, referrers and devices people come from. Officers' browsers aren't counted.",
      pm01: "💬 This switch lets view-only officers reply in a topic where they were @'d or assigned.",
      pm02: "One row per officer: 🟢 last login or ⚪ never. Tap the name to change how it's shown. Per tab choose ✏️ Edit, 👁️ View or — Hidden; it saves by itself and applies at once.",
      pm03: "🔔 picks which events this person is reminded of on the day an officer to-do is due (they choose the hour in ⏰). Admins with nothing picked get every event.",
      pm04: "👁️ Preview as shows the whole page with that officer's rights — Their 🗂️ My workspace shows as they see it (read only). Everyone's workspace is their own. Exit preview at the top brings you back. Make admin / Remove admin and Remove are here too.",
      pm05: "+ Add officer: a name and the 18-digit Discord ID. A new officer starts with Events, Board and Map 👁️ only. Reset to defaults goes back to the built-in admins.",
      pm06: "More (site owner): forget the password on this device, redo the setup, 🔐 the officer data encryption key.", msgs: "💌 Message from THAT Sparrow", pick: "Which tab do you want me to show you?", onlyView: "(you can look, not edit)", ro: "You can look here but not change anything.",
      pm07: "🏰 Alliance: NXS + nxs (both), NXS or nxs. An officer set to one alliance opens 🚩 Territory and 🐝 Hive on that alliance, without the NXS | nxs switch. Admins always have both.",
      cases: "📁 Member cases", chg: "🔎 Changes", cb: "🏰 Castle groups", ws: "🗂️ My workspace", events: "📅 Events", board: "💬 Board", map: "🗺️ Map", plan: "🚩 Territory", ranking: "📊 Roster", attend: "📋 Attendance", post: "📢 Post", watch: "🕵️ Watchlist", scout: "🔭 Scout", move: "🐝 Hive", hunt: "🎯 Blacklist", attack: "🧾 Battle data", tr: "🧳 Transfer", growth: "🧭 Growth", hr: "🦸 Heroes", bearplan: "🐻 Bear analysis", vv: "🪓 Viking report", rg: "⚔️ Rally & Garrison", tb: "🦣 Terror rallies", ls: "🩹 Battle losses", ma: "🎓 Masters", gn: "📺 Guide notes", ms: "🧳 Migrant Score", bh: "🐻 Bear Hunt report", iv: "💎 Investment", research: "🔬 Research", views: "📈 Views", perms: "👥 Officers",
      },
    zh: {
      ev04v: "📣 公告草稿：接下來活動和我們時間的遊戲聊天公告——由有編輯權限的人在這裡產生並複製。",
      ev18v: "每張卡片列出任務和到期日 ⏰，逾期會顯示紅色「逾期」；打勾是編輯者的進度。",
      ev38: "📋 已勾選活動的遊戲內指南：打開一個，勾選想用的訊息，＋ 加進草稿——注意 300 字上限。",
      mp03: "地圖。點任何標記就能選取；圓環表示計畫——綠色 ✅ 保護中、紅色 ⚔️ 可爭奪、黃色虛線 🎯 目標。那個麻雀（Sparrow）的告白：她不常開地圖，所以只會偶爾更新一下 🐦 標記有三種，我一種一種示範…",
      mp30: "彩色方塊是據點：顏色是種類（武器庫、防具庫、訓練營…），數字是等級，我方持有且保護中的時候會給加成。我選了一個——詳細資料在下面的框裡。",
      mp31: "◆ 要塞和 ● 遺跡（F1…、S1…）沒有加成：它們是遺跡爭奪的報名對象，每期給賽季積分。🎯 圓環是目標、✅ 是我方的。在 🗂️ 我的工作區勾好這週的報名後，這裡的 🎯 目標會跟著報名走。我選一個…",
      mp32: "中間的 👑 王城，還有 🛡️ 我們 [NXS] 的【平原】與【荒野】總部。旗幟從總部一路往外接；彩色的領地線是各聯盟的地盤。",
      mp08: "📋 據點計畫：我們持有和想要的一切，全部從資訊框裡設定的標記算出來。我一項一項講…",
      mp20: "⭐ 優先順序——要塞或遺跡用的：選一個數字（1 = 最想要的；— 清除）。📏 是離我們總部的距離。",
      mp20v: "⭐ 優先順序：編輯者給這個要塞或遺跡的數字（1 = 最想要），還有離我們總部的距離。",
      mp21: "獎勵和備註：這個據點給什麼（照遊戲裡的資訊寫），以及值得知道的事——上週誰拿、競爭激不激烈。按 💾 儲存計畫一起存。",
      mp22: "據點依種類和等級列出，每級的加成都寫著；✅ ⚔️ 🎯 代表它們在計畫裡的狀態。點標籤就選取它。",
      mp23: "總計依照遊戲規則：同種類同等級不疊加、必須和我們的領地相鄰、可爭奪 = 沒有加成。",
      mp24: "加成表：每種據點一列——目前（照遊戲：只算保護中）和含目標（持有 + 可爭奪 + 目標）。",
      mp25: "🎯 目標：我們接下來想拿的據點。點標籤就在地圖上選取它。",
      mp26: "✅ 我方・保護中：我們持有且加成生效的，各自有 ⏱ 距離變成可爭奪的時間。",
      mp27: "⚔️ 我方・可爭奪：持有中但現在沒有加成，顯示距離再次保護的時間。",
      mp28: "⚠️ 加成衝突：我們有兩個同種類同等級的——只有保護比較久的那個算數。",
      mp29: "🏛️ 要塞與遺跡：沒有加成，但每期給賽季積分（遺跡 1、要塞 2…）——目前和含目標的積分，然後是 🎯 目標和 ✅ 我方的清單。每期只能報名一個遺跡和一個要塞。新的一季會清空這些標記：遺跡爭奪新的一季開始時，所有遺跡和要塞都會回到沒有標記，請重新標這一季的目標。",
      ev01: "📅 日曆列。可以左右滑動：往前 14 天、往後 70 天，都是 UTC。實心的長條是現在正在進行的。長條上有 ✅ = 這週有幹部要做的事，點一下就跳到那個待辦。其他長條會打開下面那個活動的條目。 🎮 的長條和大活動的日期來自遊戲自己的行事曆，每天讀一次。 士官計畫長條上有 🪖 = 訓練士兵版（週三開始，訓練士兵就能得分，免費）。 同一個活動永遠在同一行，分成 🤝 聯盟、📈 積分週、🎁 其他、🎮 遊戲才有；時間不重疊的活動共用一行，所以不會太長。",
      ev02: "👑 皇冠標記是 2189 王國的里程碑：隨著伺服器變老會解鎖的東西。點一下就能看到完整清單。",
      ev03: "👑 里程碑清單：每一個即將解鎖的項目，附日期和還剩幾天。",
      ev04: "📣 公告草稿：一則寫給遊戲聊天的即將到來的活動和我們的時間，可以直接貼上。打開它就會幫你把文字寫好。",
      ev47: "🗂️ 今天有事等你處理時，這一條會寫有幾件待辦、幾則 Sparrow 的訊息，點一下就打開我的工作區。🗂️ 分頁上也會有同樣的紅色數字。沒事就不會出現。",
      ev46: "📅 每日時間表：草稿寫成時間表——每個 UTC 日一段（📅 TUESDAY 12/15 (UTC)），下面是勾選活動的時間：我們的 ⏰ 時間（很多場的寫成區間，例如 3:00-18:00）、🔔 提醒（例如遺跡最終時間）、聯盟爭霸賽的報名截止和各輪，沒固定時間的活動寫在開始那天。可以選今天、2 天或 3 天。「• 一個活動一行」是原本的清單。 遺跡爭奪只在週五戰鬥日出現。",
      ev05: "草稿要看多遠：接下來的 3、5 或 7 天。改了之後文字會重寫。",
      ev06: "🔄 重新產生會丟掉你的修改，根據活動清單和 ⏰ 我們的活動時間重建文字。",
      ev07: "勾選要放進去的活動。它會先勾選塞得下的數量——遊戲限制 300 個字元。",
      ev08: "草稿本身。隨便改；超過 300 個字元計數器會變紅。這裡什麼都不會儲存——它只是一張草稿紙。",
      ev09: "📋 複製會把文字放到你的剪貼簿。然後貼到遊戲聊天裡。",
      ev10: "⚙️ 出兵上限：指南裡（全部 12 種語言）和 AI 助手提到的數字都用這裡的。遊戲或聯盟改了上限，就在這裡改。",
      ev10v: "⚙️ 出兵上限：指南和 AI 助手用的數字。有編輯權限的人在這裡改。",
      ev11: "狩獵巨熊——參加集結的確切部隊數。",
      ev12: "其他集結和維京人的掠奪聯盟總部——每個成員的上限。",
      ev13: "💾 儲存會把兩個數字寫到網站。幾分鐘內指南就會顯示新的數字。",
      ev14: "⏰ 我們的活動時間（UTC）：我們幫聯盟活動選的時間，以及戰鬥是活動的第幾天。首頁的「本週」和大家的 ⏰ 遊戲提醒都跟著這裡走。",
      ev14v: "⏰ 我們的活動時間（UTC）：我們幫聯盟活動選的時間。首頁和大家的 ⏰ 遊戲提醒都跟著這裡走；有編輯權限的人在這裡改。",
      ev15: "一個活動一行。輸入一個或多個時間，例如 13:00, 22:00。戰鬥日 = 打仗是活動的第幾天；22:00@1, 13:00@3 可以讓每個時間用不同的日子。狩獵巨熊則是「下一次巨熊日」——遊戲把巨熊日移了就在這裡改，整個網站會跟著變。 時間後面寫聯盟名就會標上去，例如 13:00@1 NXS, 22:00@1 nxs——當日時間表、📣 公告草稿和總覽就會寫出是哪個聯盟。",
      ev16: "💾 儲存會檢查時間（HH:MM）並寫到網站。幾分鐘內提醒就會改用新時間。",
      ev45: "🕐 當日時間表：今天（或明天）照 UTC 時間排好——哪些活動開始、我們的 ⏰ 時間和 🔔 提醒，中間有一條 ▶ 現在，看得出哪些已過、下一件還有多久。下面列出這天進行中的每個活動、現在是第幾天、到哪天結束。 🏆 聯盟爭霸賽每輪寫成時段：00:00–11:00 可調整分路，11:00 開打，進行中時「▶ 現在」那一行會寫還剩多久。",
      ev44: "🎮 遊戲行事曆對照：把遊戲行事曆和我們的活動列表擺在一起比。🆕 = 遊戲有、我們沒有（行事曆上只有 🎮 長條，沒有我們的時間和總覽，需要的話用 + 新增活動加進來）；✅ = 兩邊都有；📌 = 我們有，但遊戲行事曆從沒出現過。",
      ev17: "📋 活動總覽：這週（週一到週日，UTC）的每個活動，列出日期、我們的時間，以及每天大概在做什麼、會用到什麼。本週／下週切換週次。",
      ev18: "每個活動一張卡片，今天那一行會標出來。幹部待辦不在這裡了，都在 🗂️ 我的工作區的 🎯 我負責的活動。卡片上的 ✏️ 編輯會打開那個活動的編輯器，可以改遊戲內訊息和攻略。",
      ev19: "✏️ 編輯項目會直接打開活動編輯器並跳到它的待辦事項，讓你改清單上的內容。",
      ev20: "📣 遊戲貼文會把一則單一活動的提醒寫進上面的公告草稿，可以直接複製。",
      ev21: "其他按鈕會跳到做這件事的地方：📢 寫公告（公告分頁）、📊 打開排名、📖 網站上的指南。每個 📋 按鈕直接複製這個活動的一則遊戲內公告，不用再往下翻。",
      ev22: "⏱️ 定時管理員提醒：一次性的時間，例如遺跡爭奪開始。會在 10 分鐘前推播給每個 🔔 有包含那個活動的人。時間是 UTC。",
      ev23: "要新增：選活動、輸入是什麼、日期和小時，然後 + 新增。刪除會移掉一列。在你按 💾 儲存之前，它只存在清單裡。",
      ev24: "💾 儲存會把定時提醒寫到網站，所有幹部都看得到。",
      ev25: "📋 活動與遊戲內指南。+ 新活動會打開編輯器建立一個全新的活動。",
      ev25v: "📋 活動與遊戲內指南：每個活動的時程和要在遊戲裡發的訊息。",
      ev51: "🗓️ KvK 職位報名：玩家在另一個頁面（連結在這裡；有遊戲的 12 種語言，沒有連到本站）填名字、ID、聯盟、上線時間和兩張截圖。這裡可以開放或關閉、填入截圖讀到的數字（或匯入 Claude 的清單）、把全部截圖下載成 zip，再按 📋 排班：第 1、2 天總理大臣、第 4 天參謀長，每格 30 分鐘，照每個人當天要花的資源排序；⬇️ 可以把班表下載成 CSV（Excel 能開）。黃金只有在城鎮中心 30 以上才會算進第 1 天的排序——等級會用 ID 自動查，顯示在 ID 下面。「≈ KvK 積分」那一欄是每個人背包大概值多少分：加速每分鐘 30 分，加上黃金每個 2,000 分。班表下面的 🏆 資源儲蓄排行列出誰存的最多；⬇️ 會下載一個 Excel 檔，裡面有班表和排行兩個分頁。每一列的「➕ 其他道具」可以填其他能換 KvK 積分的東西（秘銀、零件、鍛造錘、大師徽記、碎片、馴化印記…）。", ev50: "📊 資源比值（至高領主、聯盟對決、軍備競演、士官計畫）：點開看每一天的免費項目、最划算的資源和完整的表——活動分、KvK 分、比值（活動分 ÷ KvK 分，越高越值得在這裡花）。有兩種版本的活動會顯示這次是哪一版。", ev48: "📖 遊戲內小攻略：點開就是這個活動要貼的聊天訊息。一格一則（遊戲有字數限制），按 📋 複製再一則一則貼。要改內容到 🗂️ 我的工作區（✏️ 只改一則）。 有人不附截圖再送一次，只會改答案：截圖和數字都留著。",
      ev52: "✅ 哪個增益在哪個活動有效：打開就能看每個聯盟活動裡，城鎮增益、出征容量、寵物技能、綠洲島、國王技能、官職增益、聯盟領地增益、據點增益和行軍加速有沒有效。△ 表示有效，但集結時無效。資料整理自韓國社群的對照表，我們自己沒有測過。",
      ev49: "⚙️ 設定：很少動的東西都在這裡——⏰ 我們的活動時間、⚙️ 攻略裡的部隊上限、🎮 遊戲行事曆對照、給 Claude 的匯出。",
      ev26: "其他活動：不在這週總覽裡的活動（沒有固定日期、或不是這週的，例如聯盟規則）。點一下看它的遊戲內小攻略。",
      ev27: "📋 複製只複製那一則訊息。",
      ev28: "訊息旁邊的 ✏️ 只編輯那一則訊息，就地修改。",
      ev29: "最下面的 ✏️ 編輯會改整個活動：日期、待辦事項、新增或移除訊息。修改會儲存在網站上，所有幹部都看得到。我來打開它…",
      ev30: "活動的名稱和表情符號。名稱是用你目前使用的語言編輯的。",
      ev31: "固定週期重複：勾起來，然後給第一天（UTC）、每次間隔幾天、持續幾天。📅 會打開日期選擇器。",
      ev32: "備註：會顯示在清單裡，例如時間。",
      ev33: "網站上的指南：把活動連到其中一篇公開指南（📖 按鈕）。",
      ev34: "幹部的待辦事項：每一列是一個任務，有「開始前（−）或開始後幾天」、可選的「截止」小時、可選的準時 🔔 提醒時間（UTC，例如 22:30——收這個活動提醒的幹部會在那個時間準時收到）和文字。兩個勾選框會幫那個任務加上 📢 公告或 📊 排名按鈕。+ 待辦事項新增一列，✕ 移除一列。 👤 只提醒：勾選幹部，就只有他們收到這個提醒，由伺服器直接推到他們的手機（他們不用設定）。",
      ev35: "遊戲內指南：一個方框 = 一則聊天訊息，附標題。+ 訊息新增一則，✕ 移除它。",
      ev36: "刪除活動會把它對所有人移除（會先問你）。",
      ev37: "💾 儲存會把活動寫到網站，所有幹部都看得到；取消會直接關閉不儲存。", ev42: "📤 給 Claude（只有 Sparrow 看得到）：把接下來 4 週的活動、我們的時間、待辦（✅ 已完成／⬜ 未完成）和遊戲內公告變成純文字複製起來，在這支手機上解密，貼給幫忙規劃待辦的 Claude 聊天。不含任何成員資料。", ev43: "📅 日期代號：在遊戲內小攻略裡寫 {date:+N}，會換成這個活動最近一輪的開始日再加 N 天，例如「Nov 5」（UTC；N 可以是負數，{date:-1} 就是前一天）。複製按鈕、活動列表和 📤 給 Claude 都會顯示真正的日期；編輯畫面保留代號，所以每一輪都會自動對。", ev39: "⭐ 今天要做的事會亮起來，它的卡片也會跑到最上面。如果這件事有連到遊戲內小攻略，📋 按鈕就在那一行上：點一下複製，貼到遊戲裡。", ev40: "📥 從 Claude 貼回來（只有 Sparrow 看得到）：貼上 Claude 聊天寫的 NXS-PATCH，按 🔍 檢查就會列出每一處改動（待辦、遊戲內小攻略），再按 ✅ 儲存。沒按儲存之前什麼都不會改。", ev41: "📋 選這個待辦要貼的遊戲內小攻略。到了那天，這件事會亮起來，旁邊就是那則小攻略的複製按鈕。 一個待辦可以連好幾則小攻略（ig 寫成清單）：依序顯示好幾個複製按鈕、只有一個勾勾，每個按鈕各複製一則（遊戲有字數限制，所以不合併）。在編輯畫面，最後一個選單選好後會自動多一個。",
      cg01: "🔎 資料變化：選「之前」和「之後」兩筆紀錄（日期和抓取時間）。一開始是每日重置前的最後一筆和最新一筆。對象預設是整個王國，可以改成只看 NXS + nxs，或所有追蹤到的人。", cg02: "活動：選一個活動，列表只留下那個活動會計分的 KvK 資源所對應的項目有變動的玩家，變化大的排前面。所選日期有的活動排最前；選了之後，「之前」會自動改成那場活動開始前的最後一筆。「顯示」則是只看單一項目。", cg03: "每位玩家一行，寫出變了什麼：城鎮中心或部隊等級是橘色，後面是 KvK 資源會用到的各項的差。部隊戰力和研究不列在列表裡；建築和城鎮中心等級只看城鎮中心 30 以上的人，部隊等級只看 T10 以後的變化。下面是明細：每一項的之前 → 之後和實際增加多少，還有是哪個英雄、哪件裝備變了。點名字看完整的前後對照：主要數字、部隊、各項戰力、英雄與英雄裝備、領主裝備。只有抓到的數字，沒有評分。", mc01: "📁 成員案件：成員事件的總表，是誰、發生什麼、誰在處理、結果如何。上面的數字是全部案件、未結案、已發警告。只有幹部看得到，這裡的內容不會給 AI。", mc02: "➕ 新增案件：輸入名字或 ID 選玩家（也可以自己填名字和 ID），選類別，寫發生了什麼，加上截圖。如果這個玩家已經有未結案的案件，會先顯示那一筆和處理人，避免重複處理。", mc03: "可以依狀態、處理人篩選，或搜尋玩家。未結案的排在上面。", mc04: "點一列打開：設定狀態、處理人（🙋 我來處理）、警告發了沒，還可以新增後續和截圖。每次修改都會在紀錄加一行，不會覆蓋舊內容。下面列出這個玩家的其他案件，第幾次警告會自動算（只是提醒不算）。", mc05: "✍️ 貼上翻譯（只有 Sparrow 有）：把還沒有五種語言的文字一次複製給 Claude，再把它回的那一整段貼回來使用。勾「全部文字都複製」可以重翻翻錯的。",
      bd01: "💬 討論板是用來一起規劃的，可以用 中文、English、Português、العربية 和 한국어。↻ 重新載入。",
      bd02: "📋 你的任務：指派給你或 @ 到你的東西。點一下就跳到那則貼文。",
      bd03: "+ 新主題會開一個討論。我來打開表單…",
      bd03v: "只能查看的幹部可以讀所有主題。發文需要編輯權限——或者被 @ 到或被指派，如果管理員有開放那種情況的回覆。",
      bd04: "主題標題（在講什麼）和你的訊息。送出前草稿會留在這台裝置上。",
      bd05: "@ 會插入提及：選一位幹部或 @all（名單就是 👥 幹部權限表）。主題會對他們顯示 📣 標籤。你自己的名字（和 @all）會用不同的顏色顯示，在一堆名字裡一眼就找得到。留言一直停在「翻譯中」的話，按它下面的 🔁 重新翻譯。",
      bd06: "📋 指派給會把訊息變成你選的人的任務；他們會看到一個 ✅ 完成按鈕。",
      bd07: "🖼️ 附加圖片（最多 4 張；直接貼上圖片也行）。[[img]] 標記表示它在文字裡的位置。",
      bd08: "按送出會馬上發出去，只存原文，不用等。取消會隱藏表單並保留草稿。", bd08t: "🌐 翻譯給所有人：勾起來的話，訊息會在背景翻成 5 種語言（先出現原文，翻好自動換上）。預設不勾，這台裝置會記住。沒勾的話，看的人會在貼文下面看到「🌐 翻成…」，只翻他自己的語言，翻好會存下來給其他人用。", bd08e: "編輯訊息時：儲存旁邊也有同一個 🌐 勾選。勾了，儲存後會重新翻譯；沒勾就不翻譯，原本的翻譯保持原樣，看翻譯的人會看到「留言編輯過」的提示和 🔁 重新翻譯。",
      bd09: "主題，最近有動靜的排在前面：誰開的、幾則訊息、最後更新。紅點 = 你上次打開之後有變動；🔨 已決定 = 有釘選一個決定。點一下打開——我來打開一個…",
      bd09k: "🗄️ 已刪除（管理員）：刪掉的留言或主題會保留 400 天——打開這張卡片按 ↩︎ 還原就會放回去。伺服器另外每天會存一份整個留言板。還有，送出失敗時文字會留在輸入框裡，不會不見。",
      bd10: "← 所有主題會回到清單。",
      bd11: "每張卡片是一則訊息，用你的語言顯示。顯示原文會露出實際寫的內容；圖片點一下會全螢幕打開。",
      bd11r: "😀＋ 表情：按一下，幫這則留言選一個表情符號。表情會變成小小的一顆顆、後面有數字——點一顆就加上你的或拿掉你的，長按可以看是誰按的。不會發推播通知：留言的人下次打開這個頁面時，會跳出一個小小的提示說誰按了，兩秒後自己收掉。",
      bd12: "🔨 設為定案會把這則留言標成這個主題的結論：它會有 🔨 的外框，標題下面也會有一小行 🔨 可以跳到它。取消定案就拿掉標記。",
      bd12p: "📌 釘選：「📌 把主題釘選到最上面」會讓這個主題一直排在主題列表最上面（標題前面有 📌）。每則留言也有「📌 釘選」：釘選的留言（最多 5 則）會用小小的一行 📌 顯示在標題正下方——用來放現在主要在進行的事。點一下就跳到那則留言；按 ✕ 就取消釘選。 ⬆️ 設為主題說明（第一則以外的每則留言都有）：那則留言會變成標題下面的主題說明，原本的說明留在下面變成一般留言。 釘選的留言也會移到所有回覆的最上面，就在主題說明的下面。",
      bd12s: "🗂️ 小主題：一個大主題底下可以放好幾個討論。都列在這裡——還在討論的在前面，🔨 已定案的在後面——按 ➕ 新增小主題就能加一個。要把原本的主題放進來，打開那個主題選「移到…底下」。主題列表只會列大主題。",
      bd12o: "▲ ▼ 可以自己排順序：列表上釘選的主題之間，還有這裡的小主題之間（進行中的還是在最前面，已定案的在最後）。「移到…底下」是另一回事——那是把主題放進某個大主題裡。",
      bd12c: "☑️ 待決定事項：這個主題要定下來的事，一行一項。打一行字按 ➕ 新增。決定了就打勾，會顯示是誰勾的；✍️ 可以補一句結論。✏️ 可以改一項的文字。✕（按兩次）移除一項。列表上會顯示數量，例如 ☑️ 3/9。能發言的人都可以做這些事。🌐 翻成… 會把所有項目一次翻成你的語言。", bd12a: "🟢 進行中：把還需要討論的主題標起來。它在列表上會有 🟢 標記，在小主題裡排最前面；可以同時有好幾個進行中。設了 🔨 定案，標記就會自動拿掉。主題的第一則留言就是它的說明，會一直放在標題正下方。",
      bd13: "✏️ 編輯和 🗑️ 刪除只會出現在你自己的訊息上。刪除會問兩次；刪掉第一則訊息就會刪掉整個主題。",
      bd14: "✅ 完成：當一則訊息是給你的任務，在這裡標記完成（↩︎ 未完成可以撤銷）。",
      bd15: "回覆框，有一樣的 @、📋 指派給和 🖼️ 工具。回覆就送出了。",
      bd15v: "回覆需要編輯權限——除非你在這裡被 @ 到或被指派，而且管理員有開放。",
      hp03: "🔄 計畫：「🔒 只在這台裝置」是你自己的草稿。按「➕ 存成共用計畫」取個名字，有 🚚 搬家分頁的幹部都能從這個清單打開，修改會自動儲存。✏️ 改名／🗑️ 刪除。沒有搬家編輯權限的人只能看。",
      hp01: "📐 自動規劃：載入新蜂巢的 Kingshot Mapper CSV（城、熊陷阱、總部、你畫的旗子、資源點、障礙物）。網站會算出兩條連到新總部的路——從現在總部出發的，和最短的（虛線，🔀 可以互換）——把旗子分成第 1 階段（BT2 那側）／第 2 階段、檢查山、湖、禁建區、資源點和別的聯盟、算 285 上限和最近的要塞，照遊戲方向畫出來，下面附表格。", hp02: "✏️ 想改就改：選一支筆（⚫ 路、🟡 第 1 階段、🟠 第 2 階段、🧽 移除、🏯 移動總部）再點地圖，編號和表格馬上更新。↩️ 復原、🔄 重新自動算路、⬇️ 下載圖片 (PNG) 或藍圖 CSV，➡️ 設成搬家計畫會放進 🧭 搬家步驟。",
      mv08: "✋ 把成員放進計畫：點地圖上虛線的位置，再點「還沒分配的人」裡的名字（或自己打），會自動跳到旁邊下一個空位，一排可以很快填完。「清空這個位置」可以把名字拿掉。最後按 💾 儲存。目前是手動放；想要自動分配請找 Sparrow。點計畫裡的旗子可以移動它（X／Y）或從計畫移除。",
      mv11: "👆 點地圖上坐在規劃位置的城：會顯示原本規劃在這裡的人（就是你要改的那個），也會寫現在坐在這裡的是誰——按「👤 改…」可以改那個人的現在位置。",
      mv12: "📌 將錯就錯：只要是我們聯盟的人，城坐在 Hive 的城堡格子上，那一格就換成他的名字（不管原本有沒有被安排）——只換名字，格子不會動。不是計畫城堡格子的地方不算。BT1／BT2 照那一格靠近哪個熊陷阱改（兩個都勾的不動）。會先列名單確認，再 💾 儲存。",
      mv13: "🏠 總部搬好後勾選總部那一步：之後新的總部就是我們在 🗺️ 地圖和這裡的總部（取消勾選 = 回到舊的）。",
      mv21: "🏰 淡淡的白色方塊是另一個聯盟（規劃 NXS 時是 nxs，規劃 nxs 時是 NXS）：城、旗幟、總部和熊陷阱。只是給你看位置，要規劃另一邊請切換 NXS｜nxs。",
      mv22: "🤝 共用熊陷阱：兩個聯盟一起用的那個陷阱（NXS 的 BT3、nxs 的 BT1）。這裡把 NXS 勾 BT3 的人和 nxs 勾 BT1 的人放在同一份名單，依戰力排。📋 可以整份複製。",
      at20: "🚪 報名後離開：被勾進名單、活動前就離開聯盟的人。名冊更新時他們不會再默默消失——會留在方案裡（📊 名冊的報名確認那行下面會列出來），這裡的名單上也會有 🚪，有回覆確認的照常算缺席。這張表照玩家 ID 記，還會寫他們現在在哪（nxs／NXS，或最後出現的聯盟）。",
      at21: "🗄️ 備份（只有管理員）：伺服器每天備份一次所有出席名單，刪掉的名單也會留一份。打開就能看到被刪掉或改過的名單，按還原（點兩下）放回去。",
      at22: "🚫 出席黑名單：所有活動一起算，沒到 2 次以上的人和沒到的日期（同一天的 Legion 1、2 算一次；請假、替補不算）。📊 名單上這些人也會標 🚫 黑名單。",
      rt01: "🧭 規劃時點一個據點，這顆按鈕會幫上面選的聯盟算出還缺哪些旗才能接到它：從現在已經連上的領地出發，用最少的新旗，繞開山、湖、禁建區、資源點和別的聯盟領地。路上已經蓋好或已規劃的旗會直接用。路線在地圖上用紫色標出，數字是建造順序——按「➕ 加入規劃」之前什麼都不會改。旗幟檢查也改了：點旗的先後順序不再影響結果、碰角就算相連、沒連上的規劃旗不會算進資源表。",
      fm21: "🐝 當 nxs 蜂巢搬家計畫裡的旗被列成「已經蓋好」、但搬家步驟還沒勾已蓋時，會出現這一塊。還沒蓋的旗不該在已蓋清單裡，不然領地、資源點和旗幟檢查都會把它們算進去。按鈕會把它們移出去；之後在 🐝 蜂巢的搬家步驟勾「已蓋」的旗，會自動算成已經蓋好，跟 NXS 的做法一樣。",
      fm20: "🚩 規劃的旗子：檢查。nxs 規劃的旗子跟 NXS 用同一套檢查。每面旗會寫新增幾格，並在這些情況提醒：沒接到 nxs 的領地（失效，後面的旗也不能靠它接上）、旗子位置在 NXS 或別的聯盟的領地內、在山、湖、資源點或禁建區上。有問題的旗在地圖上會畫成橘色，點座標就會跳過去。",
      wt05: "🏰 觀察名單兩個聯盟分開：成員、他們的紀錄（加入時間、之前的名字、戰力和擊殺的變化）和「已離開」名單，都是這一條寫的那個聯盟的。其他聯盟的名單和備註兩邊共用。nxs 的紀錄從開始追蹤那天算起。",
      wt04: "🏰 地圖本身兩個聯盟共用，但誰佔了什麼是分開的：據點、要塞、遺跡上的 ✅／🎯 標記、倒數、⭐ 優先順序，還有下面的增益合計，都是這一條寫的那個聯盟的。要換就按最上面的 🏰 NXS｜nxs。",
      wt03: "🏰 隊長名單兩個聯盟分開：最上面選 NXS 就看到 NXS 的陷阱，選 nxs 就看到 nxs 的。兩邊共用的那個陷阱只有一張卡，兩邊都看得到（NXS 這邊叫陷阱 3，nxs 這邊叫陷阱 1）。",
      wt02: "🏰 這一頁兩個聯盟是分開的：這裡的成員名單、方案、戰鬥分工表和出席名單，都是這一條寫的那個聯盟的。要換就按最上面的 🏰 NXS｜nxs，頁面會重新載入，兩邊的東西不會混在一起。",
      wt01: "🏰 整個幹部頁面只有這一個切換：NXS 或 nxs。📊 名冊、📋 出席、🚩 領地規劃和 🐝 蜂巢（分頁下面有顏色線的）會顯示這裡選的聯盟。如果這個分頁目前還只有 NXS 的資料，旁邊會提醒。",
      mv23: "🏰 這一條永遠寫著你現在規劃的是哪一邊：NXS（棕色）或 nxs（藍綠色）。地圖外框是同一個顏色，儲存時也會寫明存到哪一邊。",
      pl03: "🧰 地圖上方只有一排工具。這一頁跟著最上面的 🏰 NXS｜nxs 切換（這一頁直接用縮寫稱呼兩個聯盟）：下面的資源點卡片和清單都是那個聯盟的，兩邊看到的表格一樣（現在的，以及規劃後的變化）。再選點地圖要放什麼——主盟要蓋的旗、學院的東西（總部、旗、熊陷阱、城位）或其他聯盟的旗——再點地圖或輸入 X、Y。選到的東西會顯示在地圖正下方。重疊由每面旗自己設定（⬆ 上層／⬇ 下層）；同一層時格子算 NXS 的。旗幟檢查、大洗牌、關掉不算的資源點（開著圖層點它）都跟著選到的聯盟——NXS 或 nxs 都能用。兩邊重疊的格子會蓋在旗子上面，用拿到那一格的聯盟的顏色：綠＝nxs，藍＝NXS。要選取東西，請點它的中心（旗子那一格或建築本身）；離手指最近的那個會被選到。被蓋住的部分不顯示，只有目前選的聯盟的東西會保留中心點；文字永遠在最上層。🏠 會把成員的城、熊陷阱和蜂巢規劃也畫在這張地圖上（點一下看是誰的）。在地圖下方的框裡改 X 或 Y，選到的東西會馬上跟著移動。選到的東西在地圖上會有黃色圈圈。",
      pl01: "🚩 領地規劃：所有旗幟規劃都在這一頁，用的是和 🗺️ 地圖同一張圖。只有打開這裡的 📡 開關，🗺️ 地圖頁才會顯示這份規劃。在這裡點建築只會顯示它是什麼——狀態要到 🗺️ 地圖頁設定。深色方塊＝建築本身佔的格子（據點 3×3，要塞／遺跡 6×6）；橘色虛線＝它周圍不能插旗的範圍（15×15／60×60）。", pl02: "🏫 學院名單（參考）：學院成員的階級、戰力、主城和城位——每天抓一次，不會和主盟名冊混在一起。點座標會跳到那裡。",
      mp62: "🎯 要蓋過去的目標：你標成 🎯 目標、但我們的旗還沒接到的據點，旁邊寫還差幾面旗。點一個就會算出旗幟路線。旗接到之後會自動變成 🔗 可佔領。在這裡點據點也可以設定或取消 🎯。", mp61: "🌾 nXs 現在是我們的農場：它的旗幟和總部留在地圖上（橄欖色、虛線），照樣佔格子，所以 NXS 和 nxs 的規劃會避開。不替它做規劃。點它的旗幟可以選取、移除，也可以輸入 X、Y 新增。下面列出 nXs 相連的據點（🔵 NXS 也相連、🟢 nxs 也相連）。nxs 卡片也有同樣的清單（⏳ = 要蓋的旗蓋好後才相連）。", mp40: "🏫 學院（nxs）：同一張地圖上我們的第二個聯盟，用綠色顯示。先選點地圖要放什麼——【平原】總部或【荒野】總部、已蓋好的旗、要蓋的旗、熊陷阱（現在或規劃）、城位——再點地圖，或直接輸入座標。點學院的東西會選取它：可以修正座標、移除、把旗標成 📌 想拆，或把規劃的旗／熊陷阱標成已完成。重疊照遊戲的規則：先蓋的旗擁有那一格——選現在重疊的領地算誰的、規劃的旗誰先蓋；重疊的格子會變成深藍（主盟）或深綠（學院）。卡片會檢查每個熊陷阱是不是在學院領地內，並列出學院現在和規劃後的資源點。要按 💾 儲存規劃才會留下來。 放在山、湖或資源點上的東西會變成紅色加 ✕，並列在「放不了的位置」。 每個學院總部或旗、每面主盟的旗，都可以單獨設定兩邊重疊時的圖層：⬆ 上層（先蓋）或 ⬇ 下層。", mp39: "🌾 我們現在的資源點：每一種有幾個、每小時產多少，可以跟遊戲裡聯盟倉庫的數字對照。如果某個資源點其實是別的聯盟的（重疊），打開上面那一種的資源點圖層，在地圖上點它——它會出現紅色 ✕，之後所有計算都不算它；再點一次，或在這裡的清單點它，就會重新打開。要按 💾 儲存規劃才會留下來。", mp38: "🌾 只要規劃裡有要蓋的旗（🚩）或想拆的旗（📌），這裡就會出現一張小表：資源點現在幾個、規劃後幾個、增減多少、每小時增減多少——🍞 麵包、🪵 木材、🪨 石材、⛏️ 鐵礦和合計都有。每改一次就會更新。 表格下面還有：旗數前後、每面旗拿到的資源點，以及這次每多一面旗多拿幾個（一面旗單獨最多 1 個）。", mp37: "📌 想拆：在地圖上點我們的一面旗，按「📌 想拆」——它會變成紅色虛線框加 ✕，並列進這裡的清單，不怕忘記。旗幟檢查會把這些旗當成已經不在。真的拆掉後再按「🗑️ 已拆除」。要按 💾 儲存規劃才會留下來。", mp36: "🌾 資源點：點 🍞 麵包、🪵 木材、🪨 石材、⛏️ 鐵礦，就會在整張地圖上顯示那一種（各一個顏色）。再點一次關掉。", mp35: "🔄 大洗牌：只保留拿著城位、熊陷阱、據點和連接的旗，其他的旗全部重新擺，照我們的消耗比例、離家近的優先去拿最多資源點。會列出現在和洗牌後的比較、要拆哪些旗、改蓋到哪裡（效果好的排前面）——這是可以手動調整的規劃（按 ✕ 排除後重新計算）。", mp34: "🌾 旗幟檢查（現在的王國）：用我們現在的總部和所有已蓋好的旗，列出用不到的旗（拆掉不會少城、熊陷阱、資源點、據點，也不會斷線），以及加在哪裡能多拿最多資源點、效果好的排前面。地圖上會出現紅框和橘色數字；建議的位置可以直接加進 🚩 插旗規劃。 🔀 也會列出挪 6 格以內就能多拿資源點、又不會少任何東西的旗，以及 🧹 跟別的旗重疊很多、又沒拿到資源點的旗——值得重排的路段。 結果也會列出我們各種資源點有幾個：🍞 麵包、🪵 木材、🪨 石材、⛏️ 鐵礦。 勾選 ⚖️ 時，額外的旗會照蓋旗的消耗比例（麵包 33：木材 33：石材 22：鐵礦 12）先補最缺的種類，並且先挑離家近的位置。 🧵 還會找出走很遠、沒拿著我們東西的旗線，列出它現在拿著什麼、同樣的旗改蓋在家附近能拿到什麼（地圖上紫色）。 🔁 也會列出只拿著我們夠多的那種資源點、可以拆掉改蓋到額外位置的旗——旗數不變。 可以設定新旗離家（我們城的中心）最遠幾格；卡片也會列出這個距離內還有哪幾種資源點沒拿。 建議旁的 ✕ 可以排除已被別的聯盟拿走的資源點，然後重新計算。 「現在最想補」可以指定一種（例如 🪵）優先去拿。 🎯 嚴格照比例：已經達到比例（33：33：22：12）的種類，不再為它加旗。", mv03: "🌾 旗幟檢查：在搬家計畫上找出用不到的旗（拿掉不會少城位、熊陷阱、資源點、據點，也不會斷線），再列出加在哪裡能多拿最多資源點、效果好的排前面，方便選「多幾面旗換更多資源」。地圖上紅圈＝用不到，橘色＝建議。有編輯權限的人可以一鍵套用，再按 💾 儲存。 🔀 也會列出挪 6 格以內就能多拿資源點、又不會少任何東西的旗，以及 🧹 跟別的旗重疊很多、又沒拿到資源點的旗——值得重排的路段。 結果也會列出我們各種資源點有幾個：🍞 麵包、🪵 木材、🪨 石材、⛏️ 鐵礦。 勾選 ⚖️ 時，額外的旗會照蓋旗的消耗比例（麵包 33：木材 33：石材 22：鐵礦 12）先補最缺的種類，並且先挑離家近的位置。 🔁 也會列出只拿著我們夠多的那種資源點、可以拆掉改蓋到額外位置的旗——旗數不變。 可以設定新旗離家（我們城的中心）最遠幾格；卡片也會列出這個距離內還有哪幾種資源點沒拿。 建議旁的 ✕ 可以排除已被別的聯盟拿走的資源點，然後重新計算。 「現在最想補」可以指定一種（例如 🪵）優先去拿。 🎯 嚴格照比例：已經達到比例（33：33：22：12）的種類，不再為它加旗。",
      mv20: "🐝 NXS / nxs：nxs（2189 nxs）有自己的蜂巢計畫，規劃方式跟我們一樣——位置來自每天的 nxs 名冊，位置分配和 BT1／BT2 勾選都是她們自己的（她們的 BT2 = 我們的 BT3）。NXS 這邊多了 BT3 那格，給共用的熊陷阱。兩個聯盟在同一份布局的話，依每個物件上的標籤（NXS／nxs）分開；旗幟沒有標籤的檔案才以 Y 704 為界。 nxs 那邊也有 📍 更新位置（抓完直接套用，不用儲存）。", mv00: "📘 蜂巢規則與技巧：總部能蓋在哪（不能蓋在沃土）、旗幟要怎麼連、上限，還有搬家順序。點一下就打開。", mv01: "🖱️ 打開時地圖會定位在新 HQ；🌾 資源點也畫在上面：綠框 = 4 格裡至少 3 格（75%）在計畫的領地內，算我們的，數量寫在地圖下面；🔍 － / ＋（或 Ctrl + 滾輪、兩指縮放）可以放大縮小；可以用滑鼠拖著地圖移動；每次改動後地圖會停在原地，改動幾秒後會自動儲存。🐝 蜂巢：整個搬家只用一張地圖——成員現在的位置（👥 成員位置）上面疊著搬家藍圖：虛線格 = 規劃的城位，有編號的旗子 = 路（R）、提早蓋的蜂巢旗子（P）、第 1 階段（S1）、第 2 階段（S2），虛線的總部／熊陷阱 = 新位置，✖ = 要拆的別聯盟旗子。只有管理員，或 👥 表格有給這個分頁的人看得到。", mv09: "📍 大家現在的位置：成員搬完後，打開 {MP} 地圖按 Update Map，再按 📍 更新位置——大約 10 秒，只抓城堡座標（不更新整份名單）。清單會列出誰搬到哪（✅ = 已到新位置）；按 ✅ 套用這些座標會存進 👥 成員位置，搬家對照表和步驟就會自己打勾。 有人加入或退出？先按 🔄 立即更新名單（約 5 分鐘）。", mv02: "🧭 搬家步驟：照順序排好——鋪路、提早蓋的旗子／拆旗、搬總部、第 1 階段、BT2 那側的成員、第 2 階段、BT1 那側的成員、熊陷阱最後。▶ 是現在這一步。地圖上已經看得到的會自動打 ✅（那裡有我們的旗子、總部／陷阱／成員在新座標），其他的點一下就能勾，再按 💾 儲存。最下面有旗子總數對 285 的計算。這裡勾的旗子在 🗺️ 地圖上也會算成已蓋好。", mv03b: "🐻 BT1 / BT2：搬家表裡每個名字旁邊的兩個框，左邊是熊陷阱 1、右邊是熊陷阱 2。勾了的列和地圖上他的新位置會變藍（BT1）或橘（BT2）；表格上面兩份名單可以 📋 複製。表格也有主城 / TG 和戰力。跟 📊 名冊 → 🐻 BT 分組是同一份。點地圖空位時「還沒分配的人」也會照 BT1 / BT2 分組。", mv10: "📤 匯出 CSV：把計畫連同每個人分到的位置，下載成 Kingshot Mapper 的檔案（城的標籤是名字，還有熊陷阱、HQ、旗子）。下次搬家丟回 ksmapper.pages.dev 改，或再匯入這裡。⇄ 對調 BT1 / BT2 會把計畫裡兩個熊陷阱的編號互換（成員的 BT 勾選不動）。🖼️ 存成圖片會做一張清楚的計畫 PNG（名字、座標、熊陷阱、HQ），可以貼到 Discord。🌐 公開 / 🙈 隱藏可以打開或藏起公開網站的「📍 我的新位置在哪？」（沒打開前是藏起來的）。小提示：點地圖上的城或空位，旁邊就會跳出名字、座標和主城 / TG。", mv03: "搬家對照表：每個人現在的 X:Y → 新位置（點一下複製）。如果下面 👥 成員位置裡的位置已經等於新位置，會自動打 ✅。勾「只看還沒搬的」就知道還剩誰。", mv04: "✓ 已搬：有人搬好了可以手動勾，再按 💾 儲存。", mv05: "➕ 新增／更改位置：輸入名字和 X Y，他原本的位置就會空出來。點清單裡的空位會自動填好 X Y。", mv06: "載入搬家規劃：從 Kingshot Mapper 匯出的 CSV（城的標籤要是成員名字；.json 也可以）。「移除規劃」會清掉。 匯入新布局時，已經排好的人只要位置（同一個 X Y）還在就會留著；位置不見的人回到「還沒分配」。", mv07: "💾 儲存：輸入你的名字再儲存，其他有這個分頁的幹部就會看到同一份規劃和勾選。",
      mv27: "🏳️ 地圖上有底色的範圍是我們現在實際的領地——直接取自 🚩 領地規劃，包含先蓋／後蓋的圖層。這一行列出沒有完全在我們領地上的規劃城市位置（實際領地＋計畫裡還沒蓋的旗）。資源數量也用同一個領地來算。",
      mp63: "🗂️ 圖層清單：NXS 和 nxs 所有跟對方重疊的旗和總部，一項一行。直接在這裡選 ⬆ 先蓋／一般／⬇ 後蓋，不用在地圖上找。每一項下面那行是照現在的圖層，重疊的格子算誰的。",
      mp64: "🧼 只看領地：把其他東西都藏起來，每一格用單一顏色表示現在是誰的——藍色 NXS、綠色 nxs、灰色是農場或其他聯盟——沒有邊框、沒有名字。旗子是小小的深色格子，規劃中的是細虛線方框。再按一次就回到完整地圖。",
      mp65: "📣 貼到遊戲裡的文字：每個 🎯 遺跡／要塞目標一行。輸入各自的爭奪時間（UTC），下面的框就會列出時間、簡稱（S12、F2），括號裡是離我們總部幾 km，還有大約要走多久的範圍：慢的一端只算全盟都有的部隊出征速度（聯盟科技和我們佔領的遠征營），快的一端是自己還有一點加成的人。按「複製」就能貼到遊戲裡。時間是這一期爭奪日的（寫在時間欄上面），下一期開始就會清掉。 同一個時間欄也在遺跡／要塞自己的資訊框裡：在地圖上點它、標成 🎯 目標，就可以直接在那裡輸入。 時間是五個按鈕：03:00、09:00、13:00、14:00、17:00（UTC），也就是遊戲提供的時段。每個旁邊有倒數，和遊戲裡顯示的一樣，可以直接對照；點一下選取，再點一下取消。「其他」可以輸入別的時間。",
      mp66: "⏰ 有 📅 活動編輯權的人，輸入的時間會自動變成 ⏱️ 定時提醒，各提前 10 分鐘，不用再到活動頁重打一次。這一行會告訴你存好了沒。下面的 🧭 照時間順序，比較從上一個目標過去和從家裡出發，哪個比較近。",
      mv28: "🎯 位置微調：點一個規劃位置，可以移動它（輸入 X Y）、刪除它，或是有人坐歪一格時，直接把位置對齊到他現在坐的地方。點一個不在任何位置上的成員的城，可以把那裡設成規劃位置。只有在規劃位置上的人才會出現在公開的「我的位置在哪」頁面，所以只要規劃真正需要的位置就好。",
      mv26: "🐻 換組了嗎？改了某人的 BT1／BT2 勾選之後，位置還在另一個熊陷阱那一側的人，地圖上會有粉紅色外框（寫著新的組別），這一行也會列出名字——就是要換位置的人。注意：📌 會讓勾選重新跟著位置走，所以先把位置換好。NXS 的位置如果最靠近 BT3（跟 nxs 共用的那座），就算 BT3。",
      mp45: "✏️ 改名了：地圖上還是舊名字的成員（用玩家 ID 和 🕵️ 觀察名單的改名紀錄找到）。按「✏️ 換成新名字」會把這裡和搬家計畫一起改成新名字，排好的位置不會跑掉。", mp40: "👥 成員位置：像遊戲裡一樣的我們這一塊，每個人的城、熊陷阱和總部都在上面。點城或搜尋名字，就看得到 X:Y 和複製按鈕。按 📍 回到我們的總部，🧭 跳到新總部。", mp33: "⬇️ 下載旗子座標：地圖上現在所有的旗子（資料檔加上幹部改過的）和 🚩 規劃中的旗子，存成 Kingshot Mapper 的 CSV。標籤 NXS = 遊戲裡確認過，NXS? = 推算的，plan = 還沒蓋。第二個按鈕是 🏴 其他聯盟的旗子（標籤 = 聯盟名稱）。", mp41: "📋 貼上位置可以新增或移動成員（一行一個：名字 X Y），再按 💾 儲存。橘色 = 名單上找不到這個名字。", mp01: "圖層：全部、📋 只看計畫（只有有計畫狀態的據點）、🛰️ 領地（用幹部的截圖拼起來的——同顏色 = 同聯盟），然後是每種建築類型各一個小標籤。第一次點某個類型只顯示那個類型；再點就是切換開關。",
      mp02: "+ 和 − 縮放（兩指縮放或滑鼠滾輪也可以）；拖曳移動。",
      mp04: "選取項目的資訊框：名稱、等級和加成、誰可以爭奪、X/Y 座標——複製會把座標放到你的剪貼簿。",
      mp05: "狀態按鈕：🎯 目標、✅ 我們的 · 保護中、⚔️ 我們的 · 可爭奪、✕ 清除。它們改的是記憶體裡的計畫——之後要按 💾 儲存計畫。",
      mp05v: "有編輯權限的人在這裡標記狀態（🎯 目標、✅ 保護中、⚔️ 可爭奪）；你會在下面的計畫裡看到結果。",
      mp06: "⏱ 計時器：標記保護中或可爭奪之後，輸入遊戲裡顯示的倒數（天 時 分）然後設定計時器——頁面就會自己在保護中 ⇄ 可爭奪之間切換。移除計時器會清掉它。 🎯 目標和 🔗 可佔領的據點也能設計時：輸入還有多久變成可爭奪狀態。NXS 和 nxs 同一座據點共用一個時間：在一邊設定或清除，另一邊也會跟著顯示。現在正處於可爭奪狀態的目標，地圖上會多一圈橘色外框和 ⚔；有設計時的 🎯 目標也會進 📍 提醒。 🎮 2026-12-07 起幾乎不用自己填了：頁面每 10 分鐘從遊戲讀一次每個據點的佔領者和倒數，會蓋過手動填的。點據點看 🎮 那一行：誰佔領、保護或可爭奪、還剩多久。",
      mp06v: "⏱ 到下一次保護中 ⇄ 可爭奪切換的倒數，當有編輯權限的人設了計時器時。",
      mp07: "⭐ 遺跡與要塞優先順序：在地圖上選一個要塞或遺跡，然後選一個數字（1 = 最好），附上獎勵和備註。這個清單會依順序顯示；點一列就選取它。",
      mp07v: "⭐ 遺跡與要塞優先順序，由有編輯權限的人排的（1 = 最好），附獎勵和備註。點一列就選取它。",
      mp09: "週期：據點保護中幾小時、然後可爭奪幾小時（預設 72 h / 24 h）。計時器跟著它走。",
      mp09v: "週期：據點保護中、然後可爭奪的小時數——由有編輯權限的人設定；計時器跟著它走。",
      mp10: "💾 儲存計畫會把所有東西——狀態、計時器、優先順序、旗幟——寫到網站，所有幹部都看得到；你的名字會出現在「最後儲存者」。復原變更會回到最後儲存的版本。",
      mp11: "🏛️ 遺跡爭奪說明：報名怎麼在各期之間累積，附兩個策略範例。",
      mp12: "🚩 旗幟計畫：每面聯盟旗幟佔 7×7 格，而且必須碰到已經連到總部的領地，所以旗幟是一面接一面串起來的。藍色格子 = 新領地，紅色 = 已經是別人的。深色旗幟是在遊戲裡確認過的；淺色的是從截圖讀出來的，可能差一兩格。",
      mp13: "🚩 點地圖放置：切到開啟，放大後點一格就放下一面計畫中的旗幟——或是輸入 X / Y 然後 + 新增。",
      mp14: "圖層按鈕：⛰️ 障礙／不可建造、🏳️ 我們的旗幟。其他聯盟的旗子目前不顯示。",
      mp15: "點地圖會放置：我們計畫中的旗幟，或是你在遊戲裡看到的其他聯盟的 🏴 旗幟／🏯 總部。",
      mp16: "計畫中的旗幟，依順序（格子是照清單順序佔的）：修正 X/Y、複製座標、↑ 上移、移除。點地圖上的旗幟可以標記為 ✅ 已建造或 🗑️ 已拆除。然後 💾 儲存計畫。",
      mp16v: "計畫中的旗幟，依順序；複製會給你座標。有編輯權限的人負責新增和移動。",
      mp17: "📍 來自 {MP} 的城市地圖：王國裡每座城市和它的聯盟與防護罩。可以在這裡顯示或在新分頁打開——位置是他們上次掃描的，所以可能是幾週前的。",
      mp18: "🎁 要塞與遺跡獎勵：每期各給什麼、建議實力，以及哪些建築給哪個遺跡獎勵。",
      mp18s: "🏛️ 遺跡分配提案：可以傳給 NAP 的頁面。上一期拿到的遺跡會自動報名，每期只能再多報一座，所以頁面排的是一條路線：8 期裡每一期誰拿哪一座、誰要新報名、其中有幾個是有用的獎勵（加速、12 小時增益、高級遷城）。勾選可以改，數字會跟著變。", mp18e: "✏️ 更新獎勵：每座要塞 / 遺跡的獎勵每一輪都可能輪換。照遊戲裡「爭奪獎勵」的畫面替每一座選獎品和數量（新的獎品選 ✍️ 其他），存了所有幹部都看得到，也會顯示是誰、什麼時候更新的。也要填第幾賽季、第幾期（例如第3賽季 5/8期）：每一期的獎品都不同。「看第幾期」可以切換任一期，預設是這週；還沒人對過遊戲的期數會先顯示 Kingshot Wiki 的表（📖），有人照遊戲存過就變成 ✅。",
      mp18g: "🎁 拿到的話可以得到：我們目標的每座要塞 / 遺跡各給什麼，用的是獎勵卡片選的那一期（預設這週）。",
      mp19: "依類型和等級的建築清單。每個小標籤都會在地圖上選取那個建築——跟點標記一樣。",
      rk31: "🔁 換聯盟的人：被勾進計畫的人，之後在 NXS 和 nxs 之間移動，還是會留在那個計畫的名單裡——那一列用另一個聯盟名冊的資料，名字後面有「→ NXS」或「→ nxs」。沒有勾他的計畫不會出現他。排序方式（依排名、依欄位）在這台裝置上兩個聯盟共用同一個設定。",
      rk01: "📋 計畫：🔒 只在這台裝置會把勾選和表格留在這個瀏覽器裡。🔄 共用計畫則是每位幹部看到的都一樣——勾選、權重、分組人數和戰鬥表格幾秒內就會同步——出席分頁也會用它來建立每個日期的名單。",
      rk02: "↩️ 復原會一步步退回最近的變更（勾選、權重、表格）。共用計畫的復原也是共用的。",
      rk02x: "⬇️ 匯出成員資料（只有管理員）：把 NXS 和 nxs 成員的數據存成一個檔案放在這台裝置，用來在網站外面算集結強度。不會上傳任何東西。", rk02r: "🗂️ 找回計畫（只有管理員）：伺服器上每個計畫的每一次存檔，包括已刪除的計畫。點計畫、選一版（時間、誰存的、名單幾人、回覆、對戰表行數）再按還原，就會變成所有人看到的現在版本。每個計畫保留最近 1000 次存檔。📜 舊的 GitHub 存檔：10/30 以前的計畫——選一次存檔，再把計畫匯入成新的共用計畫。", rk03: "+ 新共用計畫：取個名字（例如 Legion 1），然後選要不要用現在勾選的人開始。重新命名和刪除作用在打開的那個計畫上；🕘 版本可以把計畫退回任何一次之前的儲存。 那裡的 📱 也能把這台裝置最後編輯的作戰表放回計畫（如果它沒存進去）。",
      rk03s: "💾 畫面上方的小框顯示共用計畫有沒有存好：✅ 已存 · 時間、⏳ 儲存中，或 ⚠️ 還沒存上去——這時變更會先留在這台裝置，自己再送一次（重新整理後也會），所以先不要關掉頁面。每次只送你改的部分，兩個幹部同時改也不會互相蓋掉。",
      rk03v: "共用計畫是由有編輯權限的人建立的；你可以在這裡打開並跟著看。",
      rk04: "✏️ 誰可以編輯：所有幹部，或只有建立者選的人（建立者和管理員一定可以）。",
      rk05: "① 排名方式：部隊戰力適配（聖劍軍團畫面顯示的部隊戰力，從移民分數估算）或權重，由你勾選數據並給每項一個權重。說明會解釋公式。",
      rk06: "權重：勾選要計算的數據，各給一個百分比——不需要加起來等於 100。",
      rk07: "② 勾選參戰的人和排名：在這裡勾這次的人——同一張表也會幫他們排名。全選會勾整個名冊；全部取消會清空。",
      rk08: "貼上報名名單：一行一個名字或用逗號分隔，裝飾符號沒關係。勾選這些玩家會把他們對應到名單並勾起來；找不到的名字會列出來。",
      rk09: "搜尋名字會篩選表格；「只顯示勾選的人」只列勾選的；「依排名排序」（預設開著）把勾選的人照排名排好、# 欄是名次，沒勾的接在後面。點欄位標題就改成照那一欄排。",
      rk10: "勾選的人全部都會排名、排位置——我們不再問誰會來。名單。左邊的框 = 正選（會排名）；右邊的框 = 替補（列為替補，不排名，出席分頁會以替補匯入）。點一列的任何地方就勾選它；階級列會勾選整個階級；點欄位標題可以排序。點名字本身會打開 🪪 成員卡：基本資料、英雄與裝備（強化＋專精鍛造，紅色 = 紅裝）、KvK 積分、活動成績、戰力變化和王國排名。 名字後面的 X1／X2／X3 = 在 📋 出席分頁記到的缺席次數（2 次橘色，3 次以上紅色）。",
      rk11: "只取前幾名：③ 分組和 ④ 戰鬥表只用排名前 N 名；排在後面的那幾列會變淡。空白 = 全部。",
      rk12b: "🐻 BT 分組：按一下，每個名字旁邊會出現兩個框——左邊是熊陷阱 1，右邊是熊陷阱 2。勾了的列會變藍（BT1）或橘（BT2），上面出現兩份名單和 📋 複製。所有幹部看到的都一樣；再按一次就收起來。",
      rk12: "📋 複製名單：選要複製誰（照排名的全部、前 N 名、只有可報名的、只有還沒回覆的）、哪些欄位（名次、名字、ID、回覆、各項數值、分數、替補）和格式——文字、可貼到 Google 試算表 / Excel 的表格，或對齊好的 Discord 表格。複製前可以預覽；選擇會記住。",
      rk14: "③ 活動分組：點 ⚔️ 聖劍爭奪，排名就會分成進攻者、防守者和加入者；點 🔱 三盟爭霸就照聯盟的三盟計畫分成 4 隊（照 Milk 的名次表：1 隊 #1、3、6、8、11；2 隊 #2、4、7、9、12、14；3 隊 #5、10、13、15、16；4 隊其他所有人；只算確認的人）。小技巧：另外開一個 🔄 共用方案（例如「Legion 2 – 三盟」），勾選就不會跟聖劍混在一起。🔱 旁邊的地圖是標好 A／B／C 編號的三盟地圖（兩個版本都用這張）。在 🔱 地圖上選這次我們在哪一角（看遊戲裡三盟爭霸的畫面：藍在左上、紅在右上、紫在下面），地圖就會在我們那角標 US，兩個敵人標 CLOCKWISE（順時針）/ COUNTER-CLOCKWISE（逆時針）；按 ⬇️ 可以下載去貼。", rk14t: "🔱 三盟爭霸的戰鬥分工表：「🔱 三盟計畫草稿」用 ③ 的 A–4 隊，照聯盟的三盟計畫把 4 個階段一次排好——每隊一列和它的任務（沒有隊長；人只列在最上面的階段）：A、2 隊逆時針，3 隊順時針（19、28、30），4 隊負責內部 31、27；潮汐神殿 D 先進、B 第二、A 最後（最強的最後一個），3 隊留守戍衛兵營 24。排好後全部都可以改。", rk01s: "💾 立即儲存：把你畫面上現在的樣子（勾選、設定和整張戰鬥分工表）直接存進共用計畫，蓋過原本存的。平常改了也會自動存；想確定有存到就按這個。", rk01e: "🎯 活動：每個計畫選一次（⚔️ 聖劍或 🔱 三盟）——③ 分組和 ④ 戰鬥分工表會自動換過去，計畫也會幫大家記住。", rk17e: "「這張表是：」每張表屬於一個活動——⚔️ 聖劍或 🔱 三盟。空白的表會跟著 ③ 選的活動變；已經排好的表遇到別的活動只會提醒，要換會先問你。 🔱 地圖下面的「📢 把這張地圖換到已發布的公告」只會換掉已上線 🔱 公告的地圖：文字、表格和連結都不變。",
      rk15: "進攻者／防守者：各要幾個，從排名最上面取；其他人都是加入者。同樣的數字也會用在 ④。",
      rk16: "複製結果會把分組複製成 Discord 貼文；小地圖會打開聖劍地圖。",
      rk17: "④ 戰鬥表格：每個階段誰攻、誰守哪棟建築。從清單選一個人，然後點一個框把他放進去（電腦上可以拖曳）；× 移除。",
      rk17v: "④ 戰鬥表格：每個階段誰攻、誰守哪棟建築。你可以讀和複製；修改只會留在這台裝置上。",
      rk18: "表格設定：階段（逗號分隔——可以重新命名、新增或移除）、當作建議的建築編號和名稱、哪些欄位要顯示和叫什麼，還有短名稱（去掉 亗 和 Nexus 之類的裝飾）。",
      rk19r: "⚔️ 戰績（聖劍地圖下面）：自動顯示最近一場，下拉選單可以叫出其他場。➕ 加一場：上傳遊戲結算畫面，數字會自動讀出來給你核對，選軍團後儲存。分兩個畫面：🔍 單一場次，和 📊 統整（每一項輸了幾場，下面可以展開每一場的數字並排）：每一項用 ✅／❌ 表示我們比那場的對手多或少，超過一半場次都輸的項目會標 ⚠️。",
      rk19p: "👤 特殊任務：幾乎每棟建築都有出現的人（例如到處跑去守集結的防守），在這裡寫一次就好，不用每一列都寫。🧩 分類時會自動把講這種人的句子放到這裡。", rk19n: "🧩 把長筆記分到表格裡：貼上整段筆記，每一句會放到它提到的建築、人或階段的備註（其他放重要提醒）。確認、調整位置後再放進表格。", rk19x: "🔭 偵察兼協調（聖劍）：在坦克下面選。跟坦克一樣是額外的任務，他們照樣排名、保留表格裡原本的建築；會和名字下方寫的內容一起出現在圖片、文字、Excel 和公告裡。", rk19k: "🔥 坦克（聖劍）：在這裡選。他們照樣排名、保留表格裡原本的任務；坦克是額外加的任務（一組一起到處跑的人），會和名字下方的說明一起出現在圖片、文字、Excel 和公告裡。", rk19g: "🔗 排在一起：按「+ 新增一串」，加入要排在同一組的人。每次自動草稿都會把他們排到其中排名最高的人那邊（聖劍：同一個建築；🔱：同一隊），和那邊排名最接近的人交換。集結隊長不會被換走。", rk19: "✨ 填一份草稿：排名 #1… 每棟建築一個人當進攻者，接下來的當防守者，其他的當加入者，用的是進攻者／防守者的數字。",
      rk20: "⚔️ 聖劍規則草稿會照聯盟的規則填滿全部 3 個階段：階段 1 ①–④ 依排名放進攻者和防守者，階段 2 聖劍祭壇／傭兵駐地／教化大廳，然後是留守。比較強的聖所隊（攻擊手 #3）放靠敵方。修道院 1–4 一律跟著第一階段的隊伍（1 = 靠我方聖所、2 = 皇家馬廄、3 = 靠敵方聖所、4 = 鐘樓）：在第一階段換人，修道院就跟著換。之後再修改。「留守」會自動跟著第一階段：每棟建築的防守者（兩個聖所連加入者），要改就到第一階段改；或在留守的格子按「✏️ 在這裡調整」，那一格就可以放自己的人（↩︎ 可改回一樣）。",
      rk21: "📥 貼上文字 → 表格會讀一則寫給 Discord 的分配貼文（① ROYAL STABLES / * ⚔️ Attacker: …）並轉成表格；名字會對應到名單。📝 插入草稿會先給你一份現成的文字讓你修改。",
      rk22: "清除表格會清空每棟建築（階段和設定會留著）。↩️ 復原會把它找回來。",
      rk23: "進攻者／防守者人數——跟 ③ 是同樣的數字。",
      rk24: "人員，依排名建議的角色分組。最後一區是 🔁 替補：不會自動排入，人不夠時手動拖進去。點一個就選取它——徽章顯示他在整張表裡出現幾次（所有階段，修道院和留守也算）；滑鼠移上去會顯示每個階段各幾次。手機上長按可以拖曳。",
      rk25: "一棟建築：最上面是 # 和名稱，然後是 ⚔️ 進攻者、🛡️ 防守者和 👥 加入者的框——選了人之後點框就加進去，× 移除，+ 文字可以加一個自由備註小標籤。📝 備註是給這棟建築的；顏色點會設定它在圖片裡的顏色；🗑 刪除它。+ 建築會在那個階段新增一棟；階段：會把它移到另一個階段。",
      rk26: "📌 提醒會加在圖片和文字的最下面。",
      rk27: "🖼️ 產生圖片會把整張表格畫成一張圖：可以儲存，或用 📢 用在新公告直接送到公告分頁——連表格本身一起，網站會用每個讀者的語言顯示（12 種語言；名字不變，自己打的字照原樣）。讀者選 🙋 自己的名字，就只看到自己的建築／隊伍。標題也會一起帶過去（計畫名稱加上活動名），所以 📢 發公告一打開就知道這是 ⚔️ 作戰公告、什麼時候結束。 📋 更新已發布的公告：把這張表格換進已經上線的戰鬥公告。到 📢 發布頁選是哪一則，只換表格，連結不變，不用刪舊的。 在 📢 發布頁的戰鬥公告上按 🗺️ 上傳地圖，可以換成自己的地圖圖片（例如畫了路線的地圖），做法一樣。",
      rk28: "📋 複製文字會把表格複製成 Discord 貼文。",
      rk29: "🎮 遊戲內聊天用會把它拆成每棟建築一則訊息，各有自己的複製按鈕，因為遊戲聊天一次只能發一則。每則下面有字數 N / 512，超過 512 會用橘色標出來：遊戲不收，要縮短或拆成兩則。",
      rk30: "📊 下載 Excel 會把同一張表格存成試算表。🔱 三盟爭霸的表格還有 📥 讀回 Excel：在檔案裡改完細節後選那個檔案，內容就會放回表格（階段那幾列和隊伍那幾欄要保持原樣）。",
      at23: "📜 ＋ 補舊名單：給網頁開始存名單以前的場次用。只記錄排了誰、沒有出席勾選，所以不算缺席也不算出席率。第一行貼「10/4 SS Legion 2」這種標題，下面貼名字，按比對成員表再儲存。",
      at01: "📋 來自排名分頁的共用計畫：每份名單都是從某個計畫的勾選建立的。日期 › 會打開從它建立的最新一份出席名單；建立出席名單會做一份新的（按儲存時才會存起來）。",
      at01v: "📋 來自排名分頁的共用計畫：每份出席名單都是從某個計畫的勾選建立的。日期 › 會打開從它建立的最新一份名單。",
      at02: "每個活動表一張卡片（聖劍、三盟…），每個作戰日一列：同一天的 Legion 1 和 Legion 2 算同一場（一個人只能參加一個；日期從名單標題讀）。出席 % = 有到的正選 ÷ 正選（替補和請假不算）；點 Legion 按鈕打開那份名單——我來打開一個…",
      at03: "缺席會跨日期、跨所有活動名單一起累計（聖劍、三盟…合起來算）：第 1 次缺席黃色，第 2 次橘色，第 3 次紅色；⭐ = 戰力前 20。只算正選。",
      at04: "‹ 所有表格會回到上一頁（未儲存的變更會丟掉）。",
      at05: "活動、日期和名單名稱。活動固定兩個表：聖劍爭奪、三盟爭霸，會跟著語言顯示；名單會依計畫名稱放進對應的表（標題裡的 SS 或 TAC）。🔄 從計畫更新會重新匯入計畫目前的勾選和替補，保留你做的標記。如果計畫標題已經換成別的日期（計畫拿去下一場用了），就不會更新——計畫卡會改成讓你建立新名單，舊的會留著。",
      at05v: "這份名單的活動、日期和名稱。",
      at06: "① 已確認：說會來的人。點名字切換替補（替補沒到不算缺席）；× 移除他們。",
      at06v: "① 已確認：說會來的人；虛線 = 替補。",
      at06r: "① 報名確認：每個人的回覆（✅ 確認、❌ 不能來、⏳ 還沒回）和 🟡 放心成員都來自排名分頁的計畫——在那邊設定，再按 🔄 依計畫更新名單。上面那行是可報名的人數；也有複製沒回覆的人和報名名單的按鈕。",
      at06rv: "① 報名確認：✅ 確認、❌ 不能來、⏳ 還沒回；🟡 = 不用等回覆就報名的放心成員（在排名分頁設定）。",
      at07: "新增人員：貼上名字然後比對名單、📷 上傳投票截圖（名字會幫你讀出來），或從清單手動新增成員。",
      at08: "② 戰鬥之後：點名字會循環 ✓ 有到 → X 沒到 → 🛌 請假。橘色（第 2 次）和紅色（第 3 次）標記重複缺席。全部有到會一次標記所有人。",
      at08v: "② 戰鬥之後：✓ 有到、X 沒到、🛌 請假；橘色和紅色 = 重複缺席。",
      at09: "儲存會把名單存到伺服器，所有幹部都看得到。複製到 Discord 只複製沒到的人（整個作戰日，按 Legion 分）；刪除這份名單會移除它。",
      at09v: "複製到 Discord 會複製這份名單的摘要。",
      po01: "✍️ 撰寫：你的名字和你寫作用的語言——用你自己的語言寫，網站會翻成全部 12 種。",
      po01v: "📢 公告：公告在這裡撰寫並翻譯成 12 種語言。載入清單需要編輯權限——需要這個分頁的話請找管理員。",
      po02b: "像 Word 一樣排版：先選取文字，再按 B／I／U／S、螢光筆、用 🎨 選顏色，或用 Aa 選字體。H1／H2 是標題，• ≡ 可以選列點符號（• ★ ✔ ➤ …），1.≡ 是編號，⇤ ⇥（或 Tab／Shift+Tab）調整列點的縮排，❝ 是引言框，― 是分隔線。條列和標題再按一次就取消。翻譯後格式也會保留。從 ChatGPT、Word 或 Google 文件貼上來，格式也會跟著過來。按「🐦 示範」我會填一份每個按鈕的範例給你看，按 ↩️ 就還原你的文字。", po02: "標題和訊息。**text** = 粗體；連結照常可用。 💾 寫到一半的內容會存在這台裝置：重新整理或關掉分頁，草稿（含圖片）都會回來；發布後就清掉。",
      po03: "🖼️ 加圖片會縮小照片，並在游標位置放一個 [[img]] 標記；發布時才會上傳。",
      po04: "指南按鈕會在公告下方加一個按鈕，打開網站的其中一篇指南。",
      po05: "外觀：一般、📜 捲軸，或選主題（例如 ⛵ 維京人的掠奪）：上面放活動圖片，旗子換成主題色（旁邊也能自己選旗子顏色）。捲軸會跟著每種語言的文字長度拉長。",
      po06: "自動刪除：公告什麼時候自己消失——今天或明天結束時、1 / 2 / 3 / 7 天後，或指定一個 UTC 的日期和時間。",
      po06b: "⏰ 發布時間：留空就是馬上發；選了日期和時間（你自己的時間）的話，公告會先加密存著，時間到自己發出去（之後 10–20 分鐘內上線）。還在等的列在「⏰ 排程中」：可以編輯、🚀 立刻發，或取消。", po07: "預覽會用成員看到的樣子顯示。",
      po08: "📢 發布會問一次，上傳圖片並儲存文字。翻譯好的公告大約 2–3 分鐘後會出現在網站上。",
      po09: "📋 網站上的公告，最新的在前面：🖼️ 有圖片、⏳ 還在翻譯、🗑️ 自動刪除時間、✏️ 語言 = 手動修正過。重新整理會重新讀取清單。",
      po12: "🔒 機密：不該出現在網站上的東西（例如戰略）勾這個。它存在我們的伺服器、翻成 12 種語言，只有用你複製的連結才打得開——最下面的清單可以再複製連結或刪除，刪掉連結就失效。圖片和戰鬥分工表也可以放（照一般公告的方式上傳）；拿到連結的人可以轉給別人。登入過幹部頁的幹部，不用連結也會在網站公告欄看到，🔒 旁邊還有 🔗 複製連結。",
      po13: "⚔️ 作戰公告：標題裡有聖劍爭奪或三盟爭霸（SS / TAC 也可以）和軍團（「軍團1」「L2」）時，🔒 下面會出現一行 ⚔️。這樣發布的公告不會留在網站上：每個打開網站的人會被問一次是哪個軍團，然後直接帶過去，不用傳連結；活動結束就消失。一般公告把 ⚔️ 那行取消勾選就好。",
      po14: "🐦 專欄：在「樣式」選「🐦 專欄」，這則公告就不會出現在公告區，而是變成網站上的麻雀小專欄：右邊的框會顯示第一張圖片和標題，點一下打開。圖片和翻譯跟平常一樣；舊的會留著，可以往回翻。幹部頁上也會出現同一個專欄框。",
      po10: "編輯會打開一則公告來修改；刪除會把它從網站的所有語言移除（會先問你）。我來打開編輯… ▲／▼ 可以把公告往上或往下移——網站會照這個順序顯示。",
      po11: "要改什麼：所有語言（在撰寫表單裡打開原文並重新翻譯全部）、🖼️ 只加圖片（不重新翻譯），或單一語言——只手動修正那一個翻譯；重新使用自動翻譯會撤銷修正。",
      wa07: "🔄 立即更新名單：重新從 {MP} 抓全部成員（戰力、秘境試煉、城堡座標⋯），跟每天 4 次（UTC 02:10、08:10、14:10、20:10）的自動更新是同一個工作。大約 5 分鐘，表格會自己更新。🚚 搬家頁也有同一個按鈕，按哪個都一樣。", wa01: "📋 複製到 Google 試算表會把下面顯示的成員複製成表格——貼到 A1 儲存格。⬇️ 下載 CSV 會存成同樣的檔案。",
      wa01v: "🕵️ 觀察列出每位成員，並標記值得看一下的事。複製／CSV 匯出是給有編輯權限的人用的。",
      wa02: "搜尋名字或 ID 會篩選清單。只顯示有標記的成員會留下可疑的；「新 = 加入在…之內」設定多久以內算新人。",
      wa03: "觀察中的聯盟：在這些聯盟出現過的成員會有紅色標記。我們的農場／姊妹聯盟不算在內。",
      wa04: "點欄位標題排序。標記：查看紀錄、新、來自王國、曾在…、在 n 個聯盟出現過、同名在… 紀錄 ↗ 會在 {MP} 打開這位玩家。",
      wa05: "✏️ 會打開備註：之前的聯盟和名字、「我已經查過紀錄」、沒問題 ✅／有疑慮 ⚠️、原因、你的名字。儲存會分享給所有幹部。",
      wa05v: "沒問題 ✅／有疑慮 ⚠️ 和留言是幹部對那位成員的備註。",
      
      ws11: "🏯 NXS / nxs：先選這份報名是哪個聯盟的。兩個聯盟各有自己的報名、最終時間和 ⏰ 提醒，那個聯盟的 🗺️ 地圖會自己標出報名的遺跡（黃色虛線圈，下面寫最終時間）。週二到週五這張卡會排在最上面；戰鬥日當天會有提示。確定時間訊息會寫出每一座離我們總部的距離（公里和行軍時間）。",
      ws12: "📋 全部待辦總覽（只在 Sparrow 的頁面）：每個活動的每條待辦、什麼時候要做、誰負責。點活動下面的 ✏️ 編輯待辦就能修改或刪掉。",
      ws15: "🐦 專欄投稿：大家從網站專欄底下的輸入框送來的內容——文字、有留的名字、語言和日期。看完按 🗑 刪掉。這張卡只有你看得到。", ws13: "📋 小攻略：同一個 ✏️ 編輯框裡，待辦下面就是這個活動的小攻略——幹部要貼到遊戲裡的訊息。改標題、改內容、新增或移除，待辦的 📋 選項會馬上跟著變。按一次 💾 儲存，兩個一起存。待辦有選 📋 小攻略的話，那則小攻略的文字和複製按鈕會直接出現在這條待辦下面（今天要做的和時間軸都有）。勾起來之後，底下的文字會收起來。",
      ws14: "➕ 也要提醒我的活動：勾選不是你負責、但想跟著的活動。它們的待辦會出現在你的頁面（標「跟著」），🛠️ 提醒也會算進去。這個選擇只有你看得到。",
      ak16: "⬇️ 下載我們成員的作戰資料：每個成員抓到的原始資料（分項戰力、兵種兵等、英雄、領主裝備）存成一個 JSON 檔，交給分析的聊天用。", ws17: "📌 我的職責：這一頁最上面的第一張卡片——你的固定職責，還有你負責的每個活動和你負責的部分，來自幹部分工表。", ws16: "✅ 今天：今天等你處理的事都在這一張——你負責的活動今天的幹部待辦，還有你自己今天的筆記。做完就打勾；分頁上的紅色數字就是還沒打勾的數量。", ws10: "✏️ 編輯待辦和小攻略：在這裡直接修改、新增或刪除你負責的活動的幹部待辦（哪一天、幾點、內容）。存了所有幹部都會更新。 兩天要做的事一樣？在天數欄一次打多天，例如「0, 2」。", ws09: "🗒️ 活動筆記與複製區：選任何一個活動，把它的筆記放在那裡。要傳出去的文字（群發訊息、投票）勾複製那一格，旁邊就會有複製按鈕。", wa08: "🏰 KvK 後升城堡的人：打開後會比對 KvK 結束（12/05）以來的每日名冊，列出誰升了城堡、從幾級到幾級、哪一天升的，最上面列出這段期間的活動；📥 可以下載成 Excel。", wa06: "離開 NXS：誰離開了、什麼時候，以及之後在哪裡出現過。", ak07: "⚡ KvK 週（備戰第 1 天到戰鬥日）這些榜每 2 小時更新一次。日期下面那行會寫抓取時間、{MP} 自己的資料時間，以及跟上一次比有沒有變。", ak08: "⚡ 戰時抓對手（🔭 偵察最下面）：戰鬥中馬上從 {MP} 抓其他王國的玩家——每個王國先抓前 5 名，再抓下一批（6–20、21–50、51–100），今天抓過的會跳過。會顯示這一批要多久、用了幾次查詢。⬇️ 下載最新一批（JSON＋CSV 摘要）給分析聊天，🔎 用名字找玩家 ID（或抓整個聯盟的成員名單）。", ak09: "🗡️ 聖劍爭奪：輸入對手的王國和聯盟縮寫，按 🔄 抓取。會列出每個成員自己的數字，抓到什麼就顯示什麼：戰力、主城、擊殺、每個兵種的兵階和黃金等級、五個英雄，以及他在各個王國排行榜的分數。點欄位排序；點名字打開 🪪 成員卡（英雄裝備、領主裝備每一件）。最近 5 次查的會存在這台裝置（💾）。", ak02: "📋 王國排行榜上的玩家：一人一列，每一欄是 {MP} 那個排行榜自己的分數（— = 不在那個榜的前 100 名）。點欄位就照那一欄排，可以搜尋名字或聯盟縮寫；按「只看 NXS」只列我們。這裡沒有我們自己算的數字。點名字會打開 🪪 成員卡。我們自己的成員不管有沒有進榜前 100，也都有各項戰力（部隊、研究、英雄裝備、領主裝備、領主寶石、寵物…）；點名字可以看「各項戰力」。", rs01: "🔬 研究報告：我們自己的研究都放在這裡——上面的小分頁切換（進攻 vs 防守、狩獵巨熊研究、熊獵實測、維京研究、遷城分數、投資效率）。這些是我們的測試結果，不是官方規則，會一直更新。每份報告最上面是「💡 建議」（下面沒寫到的才另外列在「🔎 我們觀察到」）——可以轉給別人的建議，不是規定；怎麼算的收在最下面。", iv01: "💎 投資效率：我們自己研究（還在測試）的「每 +1% 要多少鑽石」。最上面三句規則；📏 價格尺：每個系統的每一級都是尺上的一個點（左邊便宜）；🎯 我的下一步：選你現在的進度，就列出最划算的下一步，並在尺上標號。下面收起來的是：每種升級一條長條（越短越划算，從領主寶石 Lv1 約 1,000 到英雄裝備專精鍛造約 45,000）、為什麼殺傷力和生命值比較值錢、集結隊長該照什麼順序花、加入者該花和不該花在哪。", bh01: "🐻 狩獵巨熊研究：給成員看的分數原理「研究帳本」（不點名任何隊長）——每次熊獵後累積更新，每一條標 ✅ 確定 或 🟡 推測。弓兵最重要（弓 ×1／騎 ×0.63／步 ×0.12）、同一種兵帶越多每隻越不值（n 的 0.58 次方）、最佳比例 1：25：74（不要有兵種派 0）和小計算器、🦸 隊長帶的三位英雄影響多大（阿瑪迪斯／小佩拉／馬林最好；佐伊跟小佩拉一起約少兩成）、進哪團最重要（約 3 倍）、派兵、隊長強在哪、📈 每場聯盟總傷害（兩個陷阱）、運氣、維拉，還有還不知道的。", ms01: "🧳 遷城分數：隱藏分數，只算長期投資、不算兵；÷ 317 ≈ 聖劍爭奪部隊戰力。這頁寫它可以用來判斷什麼（實際投資、排聖劍軍團、對手的部隊戰力、移民申請人）、一個換算、哪些東西算進去。其他收在最下面。", rg01: "⚔️ 集結與駐防：我們自己的研究（不是官方，有些還在測）。集結用隊長的屬性打；駐防用守軍裡屬性最強的人。加入者帶兵＋「第一位」英雄右上角的技能（4 格、技能等級高的先、要 4★）。同類相加、不同類相乘——熊獵帶 2 攻擊力＋2 殺傷力，PvP 帶 4 種不同類（攻擊力、殺傷力、生命值、受到傷害 −）。下面可以試算 4 個加入者。", ws01: "🗂️ 我的工作區：只屬於你的頁面。只有你看得到——寫在這裡的東西我不會讀，網站 AI 也不會。點卡片的標題可以把它收起來，再點一次打開。", ws02: "📣 王國時間表上，從現在算起第 3 次 KvK 之前會開放的所有內容。公告過就打勾。", ws03: "📨 Sparrow 給你的事：做完就打勾，問題下面可以直接回答。（在 Sparrow 自己的頁面上，這裡是她寫給你的地方。）", ws08: "👥 分享給我的：其他幹部分享給你的筆記和報名，照人分開列。📋 可以複製文字；可以改的會有 ✏️。要分享自己的筆記：按 ✏️ 編輯，打開 👥 分享給，把每個人設成 👁️ 只能看或 ✏️ 可以改。", ws07: "🏯 遺跡爭奪報名：點我們報名的遺跡和要塞，再點每一座的時段，底下的短訊息按 📋 複製就能貼。星期五點確定時間，就會出現第二則訊息，⏰ 提醒也會自動設好。確定時間可以是五個時段的任何一個，顏色淡的是我們沒報名的時段。", ws06: "🔮 活動搶先看：Kingshot Wiki 上官方的活動預告，最新的在最上面，附連結。新的一篇會有標記，看過打勾就消失。", ws04: "📝 你自己的筆記：打字按 Enter 就新增，做完打勾。✏️ 編輯筆記可以把它放在某個活動下面（活動進行時會出現在 🎯 我負責的活動裡），或標成 📋 要複製的文字（旁邊會有複製按鈕）。", ws05: "🎯 我負責的活動：你負責、而且正在進行或 2 天內開始的活動，附上幹部待辦和時間（UTC）。✏️ 可以選哪些活動是你的。在這裡打勾待辦，📅 活動排程也會一起打勾（同一個勾）。活動下面的 👥 會列出還有誰負責、各負責哪一塊。", gn01: "📺 攻略補充：知名攻略影片跟公開攻略不一樣（≠）或可以補充（＋）的地方——失落的遺跡、聖劍爭奪、三盟爭霸、維京、據點、其他活動——還有別的聯盟的熊獵做法。每一條都寫了出處頻道；✓ 表示跟我們自己的戰報一致。大部分研究報告也多了「📺 影片攻略補充」卡片。", ma01: "🎓 大師（我們的研究，研究中）：誰先練哪位大師、四位大師各給什麼、哪裡用得到，以及每次關係進階每 1% 要多少鑽石。", ls01: "🩹 戰鬥與損兵（我們的研究）：每種戰鬥裡倒下的兵去哪裡——損失、受傷還是輕傷，什麼時候才會真的損兵。", tb01: "🦣 巨獸集結：我們自己的研究（不是官方，還在測）。巨獸彈窗的推薦實力比的是整團。集結戰力 ≈ 隊長出征戰力 ÷ 出征容量 × 整團總兵數。推薦實力的 1.5 倍以上＝輕鬆；約 1 倍＝會贏、傷 20–30%；不到 0.5 倍＝會輸。受傷的幾乎都是輕傷。用計算機算算你的數字。", vv02: "📄 存成 PDF：開啟列印視窗，只印這份報告（淺色底）。在那裡選「另存為 PDF」，就有檔案可以傳給看不到這個分頁的人。計算器和「怎麼算的」那一段不會印進去，檔案上也不會出現這個頁面的網址。輸出的語言就是頁面現在的語言。", vv01: "🪓 維京研究：我們自己研究的維京人的掠奪擊殺和分數怎麼分（不是官方規則，會隨測試更新）。誰在打（步兵先打、騎兵只有奇襲才出手、弓兵幾乎不打）、分數怎麼分（可以拉第幾波，還有小計算器算你那一塊）、為什麼兵等高的步兵重要、該怎麼派、哪些事不影響分數、還不知道的事。", bp01: "🐻 熊獵實測：給幹部的熊獵報告，跟「🎯 怎麼拿分」在同一個熊獵頁面。最上面的小按鈕切換 👑 隊長、🦸 加入者與英雄、📈 趨勢。每一份都是：🔎 我們觀察到、💡 建議，然後是表格。資料由管理員用 📥 更新資料 貼上（加密儲存）。 🦸 加入者與英雄裡有 🦸 隊長英雄組合：同樣屬性下整團打多痛（阿瑪迪斯／小佩拉／馬林 = 1；佐伊／小佩拉／奎恩 0.70），隊長的 K 再乘這個數字。", bp02: "這頁現在只顯示隊長：每個陷阱的正式 A、B 隊和他們的強度 K（長條）；非隊長收在下面。管理員在 📥 更新資料 底下按過一次 🔑 開啟 之後，新的數字會自己進來，不用再貼上。", gr01: "🧭 進攻 vs 防守：給隊長參考——進攻（集結隊長）和防守（駐防帶頭）各自需要什麼（英雄、零件、容量、兵種比例）、🦸 附英雄照片的比較（每個兵種位置在 PvP 集結、駐防、熊獵的排名和一對一比較）、🛡️ 駐防加入者怎麼配、⚙️ 哪些屬性和裝備最划算，還有誰適合哪邊。", gr02: "🎯 英雄的第二用途：加入者只看第一位英雄的右上技能，所以當隊長偏弱的英雄也可能是很好的加入者。表格依工作分（輸出加入、駐防加入、沒用；先固定加成、再機率型），下面再一位一位講，例如薩洛是駐防加入首選之一，綠色技能還能加快建造。⚠️ = 還沒用戰報驗證。", hr02: "📄 第 4 代重點：先列重點，後面的「❓ 有待商榷」是我們的數字還沒確認、或有兩種說法的地方。這頁目前先顯示第 1–4 代。", hr01: "🦸 英雄：第 1–4 代每位英雄當 🐻 熊獵、⚔️ 集結、🛡️ 駐防隊長有多強（🦸 英雄比較）、⚖️ 兩個英雄比一比、🛡️ 駐防加入者帶誰、🎯 弱一點的英雄還能做什麼。要選發展方向請看 🧭 發展方向。", gr03: "⚖️ 兩位英雄比一比：先選兵種位置，再選兩位英雄和他們的零件等級。橫條會顯示當 🐻 熊獵隊長、⚔️ PvP 集結隊長、🛡️ 駐防帶頭時誰比較強、強多少。跟英雄比較同一個模型，星級當作滿星。", gr04: "🌳 什麼時候該選方向：這些里程碑之前（寶石 Lv3、研究 V 階、領主裝備史詩 3★、寵物 Lv50、潘 Lv60、維拉 Lv30、主力英雄裝備 +60）全部輪流升。之後分成：PvP 集結隊長、駐防帶頭、熊獵隊長（集結隊長的一支）、加入者——還有各自需要的大師和寵物技能。", ak12: "這個分頁上面有三個小分頁：👑 KvK 在最前面（🎯 對手情報、📋 我們有資料的所有王國的排行榜玩家、🔭 偵察），再來是 🏰 我們王國（📋 只有 #2189 的排行榜），🗡️ 聖劍爭奪在最後（對手聯盟）。打開時會停在你上次看的那一個。", ak14: "🗓️ KvK 配對：第幾季、遊戲把我們配給誰、兩個王國每個備戰日的分數，還有一個輸入框——輸入任何王國編號，就會顯示它這一季對上誰。對手會自己加進 🔭 偵察的每天更新名單，不用再手動輸入。", ak05: "🎯 KvK 對手情報：🏰 兩個王國並排比較（戰力、英雄、部隊、裝備、寶石、寵物、大師、7 天成長）、📋 對方裝備排行明細、🦸 對方主力的英雄（等級、星級、零件等級）、🛡️ 對方聯盟（戰力、人數、R4/R5）和 📍 城堡位置與防護罩。用 🔭 偵察 → 立即抓取 補資料。在這裡、⚔️ 的表格或 🎯 追蹤名單點任何名字，都會打開那個人的 🪪 成員卡，顯示我們抓到的所有資料。", tr01: "🧳 移民名單：想移民到我們這裡的人。最上面是移民組別和移民實力限制；三個框框算已經選了幾個名額（普通邀請、自由移民、特殊邀請）。編輯者可以在 ⚙️ 設定改數字。", tr02: "➕ 在這裡貼名單——一行一個人，順序不拘：名字、9 位數 ID、TG3／TC30、戰力像 150.4M。填來源（例如 SAQ #2188），按加入，再按 💾 儲存。", tr03: "🏰 匯入整個聯盟：王國編號＋聯盟簡稱。查詢時會把每個成員和資料加進來。", tr04: "🔎 用 {MP} 查會把每個人的資料補上（頁面會自己更新）。有 ID 的人每人 1 次。沒有 ID？在來源寫王國號（例如 #2231），就會在那個王國用名字找：只對到一個就補上，對到好幾個會讓你選。", tr05: "表格只顯示 {MP} 抓得到的東西：王國、聯盟、ID、TC、戰力、🔴 紅裝、遷城分數、秘境試煉，再加上名額和你寫的備註。點標題排序、用來源篩選，或搜尋名字。🎟️ 超過上限 = 只能用特殊邀請。✕ 移除這一列。貼進來的原版會保留，跟 {MP} 不同時顯示在下面。", tr06: "🔴 紅裝 = 他 {MP} 個人頁上的英雄身上有幾件紅色英雄裝備（紅裝／全部件數，通常是 5 位英雄 × 4 件）。戰力是 {MP} 的；遊戲的移民實力還會加上傷兵和預備營。", tr07: "📋 複製或 ⬇️ CSV 會拿你現在看到的列（篩選和搜尋之後）。 ⬇️ Excel 是真正的試算表：每份名單各自一個表、左右並排（跟 Milk 的表一樣），照 Milk 的格式（名字、TC、秘境試煉、戰力、前 10 名的 🔴 紅裝、ID）；人少的名單會併到 OTHERS。要加進 Google 試算表：檔案 → 匯入 → 插入新工作表。", tr08: "每一列的 ↻ = 下次按 🔎 時重新抓這個人。「↻ 全部更新」會標記你現在看到的所有列（可以先用篩選挑一群）。標好後按 🔎；沒標的、已經有資料的人不會重抓。", tr09: "☑️ 勾每一列左邊的方框（最上面的方框 = 全部顯示的人），就能一次幫他們加同一個備註（例如 🇰🇷 Boo 確認）或設定名額。搜尋時勾選會保留，可以一個一個找名字來勾。改完按 💾 儲存。", cb01: "🏰 兩份名單：我們王國的城堡戰（一次一個聯盟：最上面選的 NXS 或 nxs），和 KvK 城堡戰（兩個聯盟＋🔭 偵察抓到的王國前段玩家）。", cb02: "👥 分組：新增一組，選隊長、⚔️ 攻擊或 🛡️ 駐防，勾它要收的兵種等級和人數。由上到下依序填，剩下的人給下一組。點名字可以手動把人移到別組，或標成 🚫 不參加。改動會自動儲存。最上面的 📋 計畫可以存好幾份有名字的計畫。📋 複製可以貼到 Discord 或遊戲；📊 複製成表格可以貼到 Google 試算表，⬇️ 是 CSV。", cb03: "📋 照兵種等級：每個人放在三個兵種裡最高的那一級。三種都一樣只寫名字，不一樣的會在名字後面寫出比較低的那幾種。排序先看步兵，再看弓兵（⚔️）或騎兵（🛡️）。", hn01: "🎯 黑名單：全軍出擊用。綠色 = 活動進行中。儲存名單或有人按 ↻ 重新整理時才會去 {MP} 查（不定時查，因為 {MP} 要按「Update Map」才會變）。只有管理員，或 👥 表格有給這個分頁的人看得到。", hn02: "名單上每個人：遊戲名字（下面的 {MP} ↗ 可以打開他的頁面）、聯盟、王國、城堡 X:Y（點一下複製）和防護罩（🛡️ 到 …）。⭐ 是特別標記：所有幹部都會看到那一列亮起來、排在最上面。時間都是「UTC（當地時間）」——資料時間是 {MP} 的，最多可能晚 60 分鐘。 X:Y 旁邊的 ✏️：{MP} 太慢時可以手動輸入更新的位置（遊戲裡或 {MP} 上看到的），大家都會看到，直到 {MP} 有更新的資料。 🧭 原則：位置沒變就照這裡找；變了就看 {MP} ↗，再用 ✏️ 更新到網站上。", hn03: "➕ 用個人資料上的 ID 加人（可以一次貼好幾個；單一個人可以寫備註），✕ 移除。會自動儲存——大約 2 分鐘後會有第一次結果。同一個 ID 只會留一筆（兩個幹部加了同一個人也會合成一筆）。", hn06: "🛡️✏️ {MP} 可能會落後好幾個小時（資料時間旁邊有 ⚠️ = 超過 2 小時沒更新）。這時可以手動修正防護罩：輸入防護罩還剩多久（小時、分鐘），或按 🚫 沒有防護罩。大家都會看到，⏰ 計時器也會跟著改，等 {MP} 有更新的資料就會自動換回來。", hn05: "⏰ 追蹤某個人：點他那一列的 ⏰，他的防護罩結束時間就會變成你的 ⏰ 計時器，時間到會通知（只在這支手機／這個瀏覽器）。開著這個分頁時會跟著最新資料調整。", hn04: "↻ 重新整理會馬上抓最新的資料；頁面本身也會每分鐘自己更新。表格下面有小王國地圖標出每個人（🔴 沒開防護罩、🔵 開著防護罩、⭐ 金圈 = 特別標記），🗺️ 會在完整的王國地圖上標出來。 位置／防護罩要有人在 {MP} 地圖按「Update Map」才會更新（上面的 🗺️ 按鈕），按完再按 ↻ 重新整理。", sc01: "輸入王國編號然後立即抓取：一個 GitHub 工作會從 {MP} 讀取它遷城分數前 20 名和戰力前 20 名的玩家（2–3 分鐘；頁面會自己重新整理）。「兵種」欄是步兵·騎兵·弓兵各自的等級（TG3 = 黃金 3 級），「英雄」欄是個人檔案上的五位英雄。📊 名冊也有這兩欄。 連續幾天：填 2 = 同一條待辦連續兩天都要做，每天各自打勾、各自提醒。",
      sc01v: "偵查的王國是由有編輯權限的人抓取的；下面的表格會顯示它們。",
      sc02: "每個王國小標籤：「在排名中」會在下面的表格顯示它的玩家（只在這台裝置）；「每日更新」會每天重新抓取——王國對決的對手要勾這個；⟳ 立即抓取；✕ 移除它。",
      sc03: "排序依據和 ▲/▼ 會排列表格；點欄位標題也一樣。排序的那一欄會緊接在名字旁邊。",
      sc04: "玩家：戰力、城鎮中心、秘境試煉、擊殺、VIP和移民分數。點名字會打開 🪪 成員卡。連結會在 {MP} 打開他們。",
      vw01: "📈 網站瀏覽：匿名的訪客數——沒有 cookie、沒有名字。選 7 / 30 / 90 天；↻ 重新載入。",
      vw02: "每天的訪客數——點一下或滑過長條看數字。",
      vw03: "大家是從哪些指南、語言、國家、來源網站和裝置來的。幹部的瀏覽器不會被計算。",
      pm01: "💬 這個開關讓只能查看的幹部可以在被 @ 到或被指派的主題裡回覆。",
      pm02: "每位幹部一列：🟢 最後登入或 ⚪ 從未登入。點名字可以改顯示方式。每個分頁選 ✏️ 編輯、👁️ 查看或 — 隱藏；會自動儲存並立即生效。",
      pm03: "🔔 選這個人在幹部待辦到期那天會被提醒哪些活動（小時由他們在 ⏰ 自己選）。什麼都沒選的管理員會收到所有活動。",
      pm04: "👁️ 以某人身分預覽會用那位幹部的權限顯示整個頁面——他的 🗂️ 我的工作區也會照他看到的樣子顯示（唯讀）。每個人的工作區都不一樣。最上面的離開預覽會帶你回來。設為管理員／移除管理員和移除也在這裡。",
      pm05: "+ 新增幹部：一個名字和 18 位數的 Discord ID。新幹部一開始只有活動、討論板和地圖的 👁️。重設為預設值會回到內建的管理員。",
      pm06: "更多（網站擁有者）：忘記這台裝置上的密碼、重做設定、🔐 幹部資料的加密金鑰。", msgs: "💌 那個麻雀的留言", pick: "想看哪個分頁？", onlyView: "（你只能看，不能改）", ro: "這裡你只能看，不能改。",
      pm07: "🏰 聯盟：NXS + nxs（兩邊）、NXS 或 nxs。設成其中一邊的幹部，🚩 領地規劃和 🐝 蜂巢會直接開在那個聯盟，沒有 NXS｜nxs 切換。管理員固定兩邊都有。",
      cases: "📁 成員案件", chg: "🔎 資料變化", cb: "🏰 城堡戰分組", ws: "🗂️ 我的工作區", events: "📅 活動", board: "💬 留言板", map: "🗺️ 地圖", plan: "🚩 領地規劃", ranking: "📊 名冊", attend: "📋 出席", post: "📢 公告", watch: "🕵️ 觀察名單", scout: "🔭 偵查", move: "🐝 蜂巢", hunt: "🎯 黑名單", attack: "🧾 作戰資料", tr: "🧳 移民名單", growth: "🧭 發展方向", hr: "🦸 英雄", bearplan: "🐻 熊獵實測", vv: "🪓 維京研究", rg: "⚔️ 集結與駐防", tb: "🦣 巨獸集結", ls: "🩹 戰鬥與損兵", ma: "🎓 大師", gn: "📺 攻略補充", ms: "🧳 遷城分數", bh: "🐻 狩獵巨熊研究", iv: "💎 投資效率", research: "🔬 研究報告", views: "📈 瀏覽", perms: "👥 幹部",
      },
    pt: {
      ev04v: "📣 Rascunho de anúncio: o post de chat do jogo com os próximos eventos e nossos horários — os editores montam e copiam aqui.",
      ev18v: "Cada card lista as tarefas com o prazo ⏰ e 'atrasado' em vermelho; as marcações são o progresso dos editores.",
      ev38: "📋 Guias in-game dos eventos marcados: abra um, marque as mensagens que quer e ＋ adicione ao rascunho — atenção ao limite de 300 caracteres.",
      mp03: "O mapa. Toque em qualquer marcador para selecioná-lo; os anéis mostram o plano — verde ✅ Protegido, vermelho ⚔️ Vulnerável, amarelo tracejado 🎯 Alvo. Confissão dAQUELA Sparrow: ela não abre o mapa com frequência, então ele é atualizado só de vez em quando 🐦 Há três tipos de marcador — deixa eu mostrar cada um…",
      mp30: "Os quadrados coloridos são Postos Avançados: a cor é o tipo (Arsenal, Acampamento de Treinamento…), o número é o nível, e cada um dá um bônus enquanto é nosso e Protegido. Selecionei um — os detalhes estão na caixa abaixo.",
      mp31: "◆ Fortalezas e ● Santuários (F1…, S1…) não dão bônus: são as inscrições da Batalha do Santuário, que valem pontos de temporada a cada fase. Um anel 🎯 marca um alvo, ✅ é nosso. Depois de marcar a inscrição da semana em 🗂️ Meu espaço, os alvos 🎯 daqui seguem a inscrição. Selecionei um…",
      mp32: "👑 Castelo da Realeza no meio, e 🛡️ nossos QGs [NXS] das [Planícies] e da [Terra Maligna]. Os estandartes encadeiam a partir de um QG; as linhas coloridas de território são as terras das alianças.",
      mp08: "📋 Plano de postos: tudo o que temos e queremos, calculado a partir das marcas feitas na caixa de informações. Deixa eu passar por ele…",
      mp20: "⭐ Prioridade — para uma Fortaleza ou Santuário: escolha um número (1 = o que mais queremos; — limpa). 📏 é a distância até nosso QG.",
      mp20v: "⭐ Prioridade: o número que os editores deram a esta Fortaleza ou Santuário (1 = mais desejado) e a distância até nosso QG.",
      mp21: "Recompensas e Nota: o que este dá (da informação do jogo) e o que vale saber — quem o teve na semana passada, quão disputado. Fica salvo com 💾 Salvar plano.",
      mp22: "Postos Avançados por tipo e nível, com o bônus por nível; ✅ ⚔️ 🎯 mostram o status no plano. Toque num chip para selecioná-lo.",
      mp23: "As regras do jogo que os totais seguem: o mesmo tipo no mesmo nível não acumula, precisa fazer fronteira com nosso território, Vulnerável = sem bônus.",
      mp24: "A tabela de bônus: uma linha por tipo de Posto — Agora (como no jogo: só Protegidos) e Com alvos (nossos + vulneráveis + alvos).",
      mp25: "🎯 Alvos: os Postos que queremos a seguir. Toque num chip para selecioná-lo no mapa.",
      mp26: "✅ Nossos · Protegidos: o que temos com o bônus ativo, cada um com o tempo ⏱ até virar Vulnerável.",
      mp27: "⚔️ Nossos · Vulneráveis: nossos mas sem bônus agora, com o tempo até ficar Protegido de novo.",
      mp28: "⚠️ Conflito de bônus: dois nossos do mesmo tipo e nível — só conta o que está Protegido há mais tempo.",
      mp29: "🏛️ Fortalezas e Santuários: sem bônus, mas pontos de temporada a cada fase (Santuário 1, Fortaleza 2…) — pontos Agora e Com alvos, depois as listas 🎯 Alvos e ✅ Nossos. Só um Santuário e uma Fortaleza podem ser inscritos por fase. Uma nova temporada limpa estas marcas: quando começa uma nova temporada da Batalha do Santuário, todos os Santuários e Fortalezas voltam a ficar sem marca — marque de novo os alvos desta temporada.",
      ev01: "📅 A faixa do calendário. Role de lado: 14 dias para trás, 70 para a frente, em UTC. Uma barra preenchida está rolando agora. ✅ numa barra = algo para os oficiais fazerem nesta semana — toque nela para ir até essa tarefa. As outras barras abrem a entrada do evento mais abaixo. As barras 🎮 e as datas dos grandes eventos vêm do calendário do próprio jogo, lido uma vez por dia. 🪖 numa barra de Officer Project = a versão de treinar tropas (começa numa quarta; treinar tropas pontua, de graça). Cada evento fica sempre na mesma linha, em grupos: 🤝 aliança, 📈 pontos semanais, 🎁 outros, 🎮 só no jogo — eventos que nunca se cruzam dividem a linha.",
      ev02: "👑 Marcadores de coroa são marcos do Reino #2189: coisas que desbloqueiam conforme o servidor envelhece. Toque num deles para ver a lista inteira.",
      ev03: "👑 A lista de marcos: cada desbloqueio futuro com sua data e quantos dias faltam.",
      ev04: "📣 Rascunho de anúncio: um post para o chat do jogo com os próximos eventos e nossos horários, pronto para colar. Abrir escreve o texto para você.",
      ev47: "🗂️ Quando algo espera por você hoje, esta faixa mostra quantas tarefas e mensagens da Sparrow — toque para abrir Meu espaço. A aba 🗂️ mostra o mesmo número em vermelho. Nada esperando = sem faixa, sem número.",
      ev46: "📅 Dia a dia: o rascunho vira uma agenda — um bloco por dia UTC (📅 TUESDAY 12/15 (UTC)) e cada evento marcado no seu horário: nossos horários ⏰ (muitos horários viram um intervalo, ex. 3:00-18:00), lembretes 🔔 como os horários finais do Santuário, o fim das inscrições e as rodadas do Campeonato de Alianças, e eventos sem horário no dia em que começam. Escolha Hoje, 2 ou 3 dias. • Uma linha por evento é a lista antiga. A Batalha do Santuário só aparece na sexta, o dia da batalha.",
      ev05: "Até onde o rascunho olha à frente: os próximos 3, 5 ou 7 dias. Mudar isso reescreve o texto.",
      ev06: "🔄 Gerar de novo descarta suas edições e reconstrói o texto a partir da lista de eventos e de ⏰ Nossos horários de eventos.",
      ev07: "Marque quais eventos entram. Ele pré-marca tantos quantos couberem — o jogo permite 300 caracteres.",
      ev08: "O rascunho em si. Edite à vontade; o contador fica vermelho acima de 300 caracteres. Nada aqui é salvo — é um bloco de rascunho.",
      ev09: "📋 Copiar põe o texto na sua área de transferência. Depois cole no chat do jogo.",
      ev10: "⚙️ Limites de tropas: os números usados em todo lugar onde os guias os mencionam (nos 12 idiomas) e pelo assistente de IA. Mude aqui quando o jogo ou a aliança mudar o limite.",
      ev10v: "⚙️ Limites de tropas: os números que os guias e o assistente de IA usam. Os editores mudam aqui.",
      ev11: "Caça ao Urso — a quantidade exata de tropas para entrar num rally.",
      ev12: "Outros rallies e QG da Aliança da Vingança Viking — o máximo por membro.",
      ev13: "💾 Salvar grava os dois números no site. Os guias mostram os novos números em alguns minutos.",
      ev14: "⏰ Nossos horários de eventos (UTC): os horários que escolhemos para os eventos da aliança, e em qual dia do evento é a batalha. O Esta semana da página inicial e os ⏰ Lembretes do jogo de todo mundo seguem isso.",
      ev14v: "⏰ Nossos horários de eventos (UTC): os horários que escolhemos para os eventos da aliança. A página inicial e os ⏰ Lembretes do jogo de todo mundo seguem esses horários; os editores mudam aqui.",
      ev15: "Uma linha por evento. Digite um ou mais horários, ex.: 13:00, 22:00. Dia da batalha = em qual dia do evento é a luta; 22:00@1, 13:00@3 define um dia diferente por horário. A Caça ao Urso tem Próximo dia do Urso no lugar — mude se o jogo mover o dia do Urso e o site inteiro acompanha. Escreva a aliança depois do horário para marcá-lo, ex.: 13:00@1 NXS, 22:00@1 nxs — a linha do tempo do dia, o rascunho 📣 e a visão geral mostram de qual aliança é.",
      ev16: "💾 Salvar verifica os horários (HH:MM) e grava no site. Os lembretes passam a usar os novos horários em alguns minutos.",
      ev45: "🕐 Linha do tempo do dia: hoje (ou amanhã) em ordem de horário UTC — eventos que começam, nossos horários ⏰ e lembretes 🔔, com uma linha ▶ agora, o que já passou e quanto falta para o próximo. Abaixo, cada evento em andamento nesse dia, em que dia dele estamos e quando termina. 🏆 As rodadas do Campeonato da Aliança aparecem como períodos: 00:00–11:00 dá para ajustar as rotas, batalha às 11:00 — enquanto acontece, a linha ▶ agora mostra quanto falta.",
      ev44: "🎮 Calendário do jogo × nossa lista: o que o calendário do jogo mostra ao lado da nossa lista. 🆕 = no jogo, fora da nossa lista (só uma barra 🎮 na faixa, sem nossos horários nem visão geral — adicione com + Novo evento se precisarmos); ✅ = nos dois; 📌 = na nossa lista, mas o calendário do jogo nunca mostrou.",
      ev17: "📋 Visão geral dos eventos: cada evento da semana (segunda a domingo, UTC), com as datas, nossos horários e, dia a dia, do que se trata e o que usa. Esta semana / Próxima semana trocam a semana.",
      ev18: "Um cartão por evento. A linha de hoje fica destacada. As tarefas dos oficiais não ficam mais aqui — estão em 🗂️ Meu espaço, em 🎯 Meus eventos. ✏️ Editar num cartão abre o editor do evento, para as mensagens e guias do jogo.",
      ev19: "✏️ Editar itens abre o editor do evento direto nos itens de ação, para você mudar o que está na lista.",
      ev20: "📣 Post do jogo escreve um lembrete de um único evento no rascunho de anúncio acima, pronto para copiar.",
      ev21: "Os outros botões levam para onde a tarefa é feita: 📢 Escrever anúncio (aba Postar), 📊 Abrir Ranking, 📖 o guia no site. Cada botão 📋 copia ali mesmo uma mensagem deste evento para o jogo — sem rolar até a lista.",
      ev22: "⏱️ Lembretes cronometrados do admin: horários avulsos, ex.: o início de uma Batalha do Santuário. Uma notificação sai 10 minutos antes para todo mundo cujo 🔔 cobre esse evento. Os horários são em UTC.",
      ev23: "Para adicionar um: escolha o evento, digite o que é, a data e a hora, e depois + Adicionar. Excluir remove uma linha. Só fica na lista até você apertar 💾 Salvar.",
      ev24: "💾 Salvar grava os lembretes cronometrados no site para todos os oficiais.",
      ev25: "📋 Eventos e guias do jogo. + Novo evento abre o editor para um evento novo em folha.",
      ev25v: "📋 Eventos e guias do jogo: cada evento com seu cronograma e as mensagens para enviar no jogo.",
      ev51: "🗓️ Inscrição para cargos do KvK: os jogadores preenchem uma página separada (o link está aqui; nos 12 idiomas do jogo, sem link para este site) com nome, ID, aliança, horários online e dois prints. Abra ou feche, coloque os números lidos dos prints (ou importe a lista do Claude), baixe todos os prints em zip e depois 📋 Monte a escala: Dia 1 e 2 Chief Minister, Dia 4 Noble Advisor, 30 minutos cada, por ordem do que cada um vai gastar no dia; ⬇️ baixa a escala em CSV (Excel). O Adamante só conta para a ordem do Dia 1 quando o Centro da Cidade é 30 ou mais — o nível é buscado pelo ID e aparece embaixo dele. A coluna \"≈ Pontos de KvK\" é mais ou menos quanto vale cada mochila: acelerações a 30 por minuto mais Adamante a 2.000. Abaixo da escala, 🏆 Ranking de reservas mostra quem guardou mais; ⬇️ baixa um arquivo Excel com a escala e o ranking. ➕ Outros itens em cada linha recebe o resto que dá pontos de KvK (Mithril, Widgets, Martelos de Forja, Emblemas de Mestre, fragmentos, Marcas de Domesticação…).", ev50: "📊 Valor dos recursos vs KvK (Strongest Governor, Alliance Brawl, Armament Competition, Officer Project): abra para ver, por dia, os itens grátis, o recurso de melhor valor e a tabela completa — pontos do evento, pontos do KvK e valor (evento ÷ KvK; quanto maior, mais vale gastar aqui). Eventos com duas versões mostram a versão desta vez.", ev48: "📖 Guias para o jogo: toque para abrir as mensagens deste evento. Cada caixa é uma mensagem (o jogo limita o tamanho) — 📋 Copie e envie uma por uma. Para editar, use 🗂️ Meu espaço (✏️ só corrige uma mensagem). Quem envia de novo sem nenhum print muda só as respostas: os prints e os números ficam.",
      ev52: "✅ Qual bônus vale em qual evento: abra para ver, em cada evento da aliança, se Bônus da Cidade, capacidade de implantação, habilidades dos mascotes, Ilha Oásis, Habilidades de Rei, vantagens de posição, o Bônus do Território, o Bônus de Posto Avançado e as acelerações de marcha valem ali. △ quer dizer que vale, mas não em rally. Vem de uma tabela da comunidade coreana; nós não testamos.",
      ev49: "⚙️ Configurações: o que muda pouco — ⏰ nossos horários, ⚙️ limites de tropas nos guias, 🎮 calendário do jogo × nossa lista e a exportação para o Claude.",
      ev26: "Outros eventos: os que não estão na visão geral desta semana (sem datas fixas ou não são desta semana, ex. Regras da aliança). Toque num para ver o guia.",
      ev27: "📋 Copiar copia só aquela mensagem.",
      ev28: "✏️ ao lado de uma mensagem edita só aquela mensagem, no lugar.",
      ev29: "✏️ Editar, embaixo, muda o evento inteiro: datas, itens de ação, adicionar ou remover mensagens. As mudanças são salvas no site para todos os oficiais. Deixa eu abrir…",
      ev30: "Nome e emoji do evento. O nome é editado no idioma que você está usando.",
      ev31: "Repete num cronograma fixo: marque e informe o primeiro dia (UTC), os dias entre as rodadas e quantos dias dura. 📅 abre um seletor de data.",
      ev32: "Nota: aparece na lista, ex.: os horários.",
      ev33: "Guia no site: liga o evento a um dos guias públicos (o botão 📖).",
      ev34: "Itens de ação para os oficiais: cada linha é uma tarefa com 'dias antes (−) ou depois do início', uma hora 'até' opcional, um horário exato 🔔 de lembrete opcional (UTC, ex. 22:30 — os oficiais que recebem os lembretes desse evento são avisados exatamente nessa hora) e o texto. As duas caixas adicionam um botão 📢 Anúncio ou 📊 Ranking a essa tarefa. + Item de ação adiciona uma linha, ✕ remove uma. 👤 Só avisar: marque oficiais e só eles recebem esse lembrete, enviado pelo servidor aos celulares deles (sem configurar nada).",
      ev35: "Guias do jogo: uma caixa = uma mensagem de chat, com um título. + Mensagem adiciona uma, ✕ remove.",
      ev36: "Excluir evento remove para todo mundo (ele pergunta antes).",
      ev37: "💾 Salvar grava o evento no site para todos os oficiais; Cancelar fecha sem salvar.", ev42: "📤 Para o Claude (só a Sparrow vê): copia os eventos, nossos horários, tarefas (✅ feita / ⬜ aberta) e as mensagens do jogo das próximas 4 semanas em texto, descriptografado neste aparelho, para colar num chat do Claude. Sem dados de membros.", ev43: "📅 Códigos de data: escreva {date:+N} num guia do jogo e ele vira a data de início da rodada mais próxima deste evento + N dias, como \"Nov 5\" (UTC; N pode ser negativo, {date:-1} = o dia anterior). Os botões de copiar, a lista de eventos e o 📤 Para o Claude mostram a data real; o editor guarda o código, então fica certo em toda rodada.", ev39: "⭐ Uma tarefa de hoje fica destacada e o cartão sobe para o topo. Se ela tem um guia do jogo ligado, o botão 📋 fica na própria linha: toque, copie e cole no jogo.", ev40: "📥 Colar de volta do Claude (só a Sparrow vê): cole o NXS-PATCH do chat do Claude, toque em 🔍 Verificar para ver cada mudança (tarefas, guias do jogo) e depois ✅ Salvar. Nada muda antes de salvar.", ev41: "📋 Escolha o guia do jogo desta tarefa. No dia dela, a tarefa fica destacada com o botão de copiar desse guia. Uma tarefa pode ligar vários guias (ig como lista): um botão de copiar por guia, em ordem, com uma só caixa de marcar — cada um copia a sua mensagem (o jogo limita o tamanho, então ficam separadas). No editor, escolher um guia no último seletor adiciona outro.",
      cg01: "🔎 Mudanças: escolha um registro Antes e um Depois (dia e hora da leitura). Começa com o último registro antes do reset diário e o mais novo. Quem começa no reino inteiro; dá para limitar a NXS + nxs ou ampliar para todos os acompanhados.", cg02: "Evento: escolha um evento e a lista mantém só os jogadores cujo registro mudou nas partes em que os recursos de KvK desse evento entram, maior mudança primeiro. Os eventos dos dias escolhidos vêm primeiro; ao escolher um, Antes passa a ser o último registro antes de ele começar. Mostrar limita a uma parte só.", cg03: "Uma linha por jogador com o que mudou: Centro da Cidade ou nível das tropas em laranja, depois cada parte em que entram recursos de KvK, com a diferença. O poder das tropas e a pesquisa ficam fora da lista; construções e nível do Centro da Cidade só contam a partir do Centro da Cidade 30, e o nível das tropas só a partir de T10. Embaixo, os valores exatos: cada parte antes → depois com a diferença, e o herói ou a peça que mudou. Toque em um nome para o cartão completo de antes / depois: números principais, tropas, poder por parte, heróis e equipamento, Equipamento do Governador. Só números lidos — sem nota.", mc01: "📁 Casos de membros: uma tabela das ocorrências com membros — quem, o que aconteceu, quem está cuidando e no que deu. Os números no topo contam todos os casos, os não fechados e os avisos enviados. Só os oficiais veem; nada daqui vai para a IA.", mc02: "➕ Novo caso: digite um nome ou ID e escolha o jogador (ou preencha nome e ID à mão), escolha a categoria, escreva o que aconteceu e adicione prints. Se o jogador já tem um caso não fechado, ele aparece primeiro com o responsável, para ninguém fazer a mesma coisa duas vezes.", mc03: "Filtre por status ou por responsável, ou busque um jogador. Os casos não fechados ficam no topo.", mc04: "Toque em uma linha para abrir: defina o status, o responsável (🙋 Eu cuido disso), se o aviso foi enviado, e adicione atualizações com prints. Cada mudança acrescenta uma linha ao histórico — nada é apagado. Os outros casos do jogador aparecem embaixo, e a contagem de avisos é feita sozinha (lembrete não conta).", mc05: "✍️ Colar traduções (só a Sparrow): copie de uma vez os textos que ainda não estão nos cinco idiomas para o Claude, cole o bloco que ele devolver e use. Marque 'Copiar todos os textos' para refazer traduções erradas.",
      bd01: "💬 O quadro é para planejar juntos, em 中文, English, Português, العربية e 한국어. ↻ recarrega.",
      bd02: "📋 Tarefas para você: coisas atribuídas a você ou onde você foi marcado com @. Toque numa delas para ir até aquele post.",
      bd03: "+ Novo tópico começa uma discussão. Deixa eu abrir o formulário…",
      bd03v: "Oficiais com acesso só leitura podem ler todos os tópicos. Postar exige direitos de edição — ou ter sido marcado com @ ou atribuído, se os admins permitirem respostas nesse caso.",
      bd04: "Título do tópico (sobre o que é) e sua mensagem. Os rascunhos ficam neste dispositivo até você enviar.",
      bd05: "@ insere uma menção: escolha um oficial ou @all (a lista é a tabela 👥 de oficiais). O tópico mostra a eles uma etiqueta 📣. O seu próprio nome (e @all) aparece em outra cor, para achar fácil entre os outros. Se uma mensagem ficar em “sendo traduzido”, toque em 🔁 Traduzir de novo embaixo dela.",
      bd06: "📋 Atribuir a transforma a mensagem numa tarefa para as pessoas que você escolher; elas recebem um botão ✅ Feito.",
      bd07: "🖼️ anexa imagens (até 4; colar uma imagem também funciona). Um marcador [[img]] mostra onde ela entra no texto.",
      bd08: "Postar envia na hora — só o original, sem esperar. Cancelar esconde o formulário e mantém o rascunho.", bd08t: "🌐 Traduzir para todos: marque e a mensagem é traduzida para os 5 idiomas em segundo plano (aparece na hora e muda quando terminar). Desmarcado por padrão e lembrado neste aparelho. Sem ele, quem lê vê \"🌐 Traduzir para …\" embaixo do post e traduz só o seu idioma — a tradução fica salva para todos.", bd08e: "Ao editar uma mensagem: a mesma caixa 🌐 fica ao lado de Salvar. Marcada, a mensagem é traduzida de novo depois de salvar; desmarcada, nada é traduzido e as traduções que ela tinha ficam como estavam, e quem lê uma tradução vê um aviso de que a mensagem foi editada, com 🔁 Traduzir de novo.",
      bd09: "Tópicos, atividade mais recente primeiro: quem começou, quantas mensagens, última atualização. Um ponto vermelho = mudou desde que você abriu pela última vez; 🔨 Decidido = uma decisão foi fixada. Toque para abrir — deixa eu abrir um…",
      bd09k: "🗄️ Apagados (admins): uma mensagem ou tópico apagado fica guardado 400 dias — abra este cartão e toque em ↩︎ Restaurar para devolver. O servidor também copia o quadro inteiro uma vez por dia. E se o envio falhar, seu texto fica na caixa; nada se perde.",
      bd10: "← Todos os tópicos volta para a lista.",
      bd11: "Cada cartão é uma mensagem, no seu idioma. Mostrar original revela o que foi escrito de fato; as imagens abrem em tela cheia quando tocadas.",
      bd11r: "😀＋ Reações: toque para escolher um emoji para esta mensagem. As reações aparecem como botõezinhos com um número — toque num para pôr a sua ou tirar, segure para ver quem reagiu. Não é enviada notificação push: na próxima vez que o autor abrir esta página, aparece um avisinho por dois segundos dizendo quem reagiu.",
      bd12: "🔨 Definir como decisão marca esta mensagem como o resultado do tópico: ela ganha uma moldura 🔨 e uma linha pequena 🔨 abaixo do título leva até ela. Limpar decisão tira a marca.",
      bd12p: "📌 Fixar: \"📌 Fixar tópico no topo\" mantém este tópico no alto da lista (aparece um 📌 antes do título). Cada mensagem também tem \"📌 Fixar\": as mensagens fixadas (até 5) aparecem como linhas pequenas 📌 logo abaixo do título — para o que está em andamento agora. Toque numa para ir até ela; ✕ desafixa. ⬆️ Usar como descrição (em toda mensagem menos a primeira): essa mensagem vira a descrição do tópico sob o título, e a descrição antiga fica abaixo como mensagem normal. Uma mensagem fixada também sobe para o topo das respostas, logo abaixo da descrição.",
      bd12s: "🗂️ Subtópicos: um tópico grande pode ter várias discussões. Elas ficam listadas aqui — as abertas primeiro, as 🔨 decididas por último — e ➕ Novo subtópico cria mais uma. Para colocar um tópico que já existe aqui dentro, abra-o e escolha \"Mover para dentro de…\". A lista de tópicos mostra só os grandes.",
      bd12o: "▲ ▼ definem a ordem à mão: entre os tópicos fixados da lista e entre os subtópicos aqui (em andamento continua primeiro, decididos por último). \"Mover para dentro de…\" é outra coisa — coloca um tópico dentro de um tópico grande.",
      bd12c: "☑️ A decidir: o que este tópico precisa resolver, um por linha. Escreva uma linha e toque em ➕ Adicionar. Marque quando estiver decidido — mostra quem marcou; ✍️ acrescenta um resultado curto. ✏️ muda o texto de uma linha. ✕ (duas vezes) remove a linha. A lista mostra a contagem, como ☑️ 3/9. Quem pode postar pode fazer tudo isso. 🌐 Traduzir para … passa todas as linhas para o seu idioma de uma vez.", bd12a: "🟢 Em andamento: marque um tópico que ainda precisa de discussão. Ele ganha um selo 🟢 na lista e aparece primeiro entre os subtópicos; vários podem estar em andamento ao mesmo tempo. Definir uma 🔨 decisão tira a marca. A primeira mensagem de um tópico é a descrição dele e fica sempre logo abaixo do título.",
      bd13: "✏️ Editar e 🗑️ Excluir aparecem só nas suas próprias mensagens. Excluir pergunta duas vezes; excluir a primeira mensagem exclui o tópico inteiro.",
      bd14: "✅ Feito: quando uma mensagem é uma tarefa para você, marque como feita aqui (↩︎ Não feito desfaz).",
      bd15: "A caixa de resposta, com as mesmas ferramentas @, 📋 Atribuir a e 🖼️. Responder envia.",
      bd15v: "Responder exige direitos de edição — a menos que você tenha sido marcado com @ ou atribuído aqui e os admins permitam isso.",
      hp03: "🔄 Plano: “🔒 Só neste aparelho” é o seu rascunho. “➕ Compartilhar como plano” dá um nome e todo oficial com a aba 🚚 Mudança abre nesta lista; as mudanças se salvam sozinhas. ✏️ Renomear / 🗑️ Excluir. Sem o direito de edição é só leitura.",
      hp01: "📐 Plano automático: carregue um CSV do Kingshot Mapper da nova colmeia (cidades, Armadilhas, QG, seus estandartes, recursos, obstáculos). O site calcula dois caminhos até o QG novo — do nosso QG atual e o mais curto (tracejado; 🔀 troca) — divide seus estandartes em etapa 1 (lado BT2) / etapa 2, confere montanhas, lagos, zonas proibidas, recursos e outras alianças, conta o limite de 285 e a Fortaleza mais perto, e desenha como no jogo com uma tabela embaixo.", hp02: "✏️ Mude o que quiser: escolha uma caneta (⚫ caminho, 🟡 etapa 1, 🟠 etapa 2, 🧽 remover, 🏯 mover QG) e toque no mapa — números e tabela mudam na hora. ↩️ Desfazer, 🔄 caminho de novo, ⬇️ imagem (PNG) ou CSV, e ➡️ Usar como plano da mudança coloca nas 🧭 Etapas.",
      mv08: "✋ Colocar membros no plano: toque num lugar tracejado no mapa e depois num nome de “ainda sem lugar” (ou digite) — pula para o próximo lugar vazio perto, para encher uma fileira rápido. “Esvaziar este lugar” tira o nome. Depois 💾 Salvar. Por enquanto é à mão — para distribuição automática, fale com a Sparrow. Toque num estandarte do plano para mover (X / Y) ou remover do plano.",
      mv11: "👆 Toque numa cidade sobre um lugar planejado: aparece quem foi PLANEJADO ali (quem você muda) e quem está ali agora — “👤 Editar …” abre essa pessoa.",
      mv12: "📌 Ficar onde estão: todo membro nosso com a cidade num lugar da colmeia fica com esse lugar (planejado antes ou não) — só os nomes mudam, os lugares nunca. Fora dos lugares planejados não conta. BT1 / BT2 seguem o lado do lugar (quem tem os dois fica). Uma lista pergunta antes, depois 💾 salve.",
      mv13: "🏠 Marque o passo do QG quando o QG mudar: a partir daí o novo QG é o nosso QG no 🗺️ Mapa e aqui (desmarcar = QG antigo de volta).",
      mv21: "🏰 Os quadrados brancos fracos são a outra aliança (nxs quando você planeja a NXS, NXS quando planeja a nxs): cidades, bandeiras, QG e Armadilhas de Urso. São só para ver — troque NXS | nxs para planejar a outra.",
      mv22: "🤝 Armadilha de Urso compartilhada: a que as duas alianças usam (BT3 da NXS, BT1 da nxs). Uma lista com os membros da NXS marcados BT3 e os da nxs marcados BT1, por Poder. 📋 copia tudo.",
      at20: "🚪 Inscreveu-se e saiu: quem foi marcado para um evento e saiu da aliança antes dele. Eles não somem mais em silêncio quando a lista atualiza — ficam no plano (listados abaixo da linha de inscrição em 📊 Roster) e na lista daqui com 🚪, e quem tinha confirmado leva falta. Esta tabela guarda pelo ID do jogador e diz onde estão agora (nxs / NXS, ou a aliança onde foram vistos por último).",
      at21: "🗄️ Backup (só admins): o servidor copia todas as listas de presença uma vez por dia e guarda toda lista excluída. Abra para ver listas excluídas ou alteradas e Restaurar uma (toque duas vezes).",
      at22: "🚫 Lista negra de faltas: quem faltou 2 ou mais batalhas, todos os eventos juntos (Legion 1 e 2 do mesmo dia contam uma vez; justificados e reservas não contam), com os dias. No 📊 Roster aparecem com 🚫 Lista negra também.",
      rt01: "🧭 Toque num Posto Avançado durante o planejamento e este botão calcula os estandartes que faltam para chegar até ele, para a aliança escolhida no topo: o menor número de estandartes novos a partir do território ligado hoje, contornando montanhas, lagos, zonas sem construção, nós de recurso e território de outras alianças. Estandartes já de pé ou planejados no caminho são usados. A rota aparece no mapa em roxo, na ordem de construção — nada muda até apertar ➕ Adicionar ao plano. A verificação também mudou: a ordem em que você toca os estandartes não importa mais, tocar num canto conta como ligado, e um estandarte planejado sem ligação fica fora da tabela de recursos.",
      fm21: "🐝 Esta caixa aparece quando estandartes do plano de mudança da Colmeia da nxs estão aqui como construídos, mas os passos da mudança não os têm marcados. Estandartes não construídos não podem ficar na lista de construídos: o território, os nós de recurso e a verificação os contariam. O botão os tira; um estandarte marcado como construído em 🐝 Colmeia → passos da mudança passa a contar sozinho, como na NXS.",
      fm20: "🚩 Estandartes planejados — verificação: os estandartes planejados da nxs são verificados exatamente como os da NXS. Cada um mostra as casas que adiciona e um aviso quando não está ligado ao território da nxs (inativo, e os próximos não se ligam por ele), fica em terra da NXS ou de outra aliança, ou está sobre montanha, lago, nó de recurso ou área proibida. Os com aviso aparecem em laranja no mapa; toque nas coordenadas para ir até lá.",
      wt05: "🏰 A Vigilância é separada por aliança: os membros, o histórico deles (entrada, nomes anteriores, poder e abates ao longo do tempo) e a lista de quem saiu são da aliança desta faixa. As listas das outras alianças e as notas são as mesmas para as duas. O histórico da nxs começa no dia em que o acompanhamento começou.",
      wt04: "🏰 O mapa é o mesmo para as duas alianças, mas quem tem o quê é separado: as marcas ✅ / 🎯 nos Postos, Fortalezas e Santuários, os contadores, as prioridades ⭐ e os totais de bônus abaixo são da aliança desta faixa. Troque com o botão 🏰 NXS | nxs da barra do topo.",
      wt03: "🏰 Os cartões de líderes são separados por aliança: com NXS escolhida na barra do topo você vê as armadilhas da NXS; com nxs, as da nxs. A armadilha que as duas dividem é um só cartão, mostrado nos dois lados (Armadilha 3 para a NXS, Armadilha 1 para a nxs).",
      wt02: "🏰 Esta página é separada por aliança: a lista de membros, os planos, a tabela de batalha e as listas de presença daqui são da aliança desta faixa. Troque com o botão 🏰 NXS | nxs da barra do topo — a página recarrega, então nada das duas alianças se mistura.",
      wt01: "🏰 Um só botão para a página inteira dos oficiais: NXS ou nxs. 📊 Roster, 📋 Presença, 🚩 Território e 🐝 Colmeia (as abas com a linha colorida) mostram a aliança escolhida aqui. Ao lado, um aviso quando a aba ainda só tem dados da NXS.",
      mv23: "🏰 Esta faixa sempre diz qual aliança você está planejando: NXS (marrom) ou nxs (azul-petróleo). O mapa tem moldura da mesma cor, e ao salvar aparece para qual aliança foi.",
      pl03: "🧰 Uma só linha de ferramentas acima do mapa. A página segue o botão 🏰 NXS | nxs da barra do topo (a página chama as duas alianças pelas siglas): o cartão de recursos e as listas abaixo são dessa aliança, com as mesmas tabelas para as duas (agora e o que o plano muda). Depois escolha o que o toque coloca — um estandarte da NXS a construir, um item da Academia (QG, estandarte, Armadilha de Urso, cidade) ou o estandarte de outra aliança — e toque no mapa ou digite X e Y. O que você seleciona aparece logo abaixo do mapa. A sobreposição é definida estandarte a estandarte (⬆ por cima / ⬇ por baixo); na mesma camada a casa fica com a NXS. A verificação de estandartes, a grande reorganização e desligar um nó de recurso (toque nele com a camada ligada) valem para a aliança escolhida — NXS ou nxs. Onde as duas se sobrepõem, as casas são pintadas por cima dos estandartes na cor de quem fica com elas: verde = nxs, azul = NXS. Para selecionar algo, toque no meio dele (a casa do estandarte ou a construção); o mais próximo do dedo é escolhido. O que fica coberto não aparece, exceto o meio das coisas da aliança escolhida; os rótulos ficam sempre por cima. 🏠 mostra neste mapa as cidades dos membros, as Armadilhas de Urso e o plano da Colmeia (toque para ver de quem é). Mude X ou Y na caixa abaixo do mapa e o item selecionado se move na hora. O item selecionado fica com um anel amarelo no mapa.",
      pl01: "🚩 Território: todo o planejamento de estandartes fica aqui, no mesmo mapa do 🗺️ Mapa. A página 🗺️ Mapa só mostra este plano enquanto o botão 📡 daqui estiver ligado. Tocar numa construção aqui só mostra o que ela é — o estado é definido no 🗺️ Mapa. Quadrados escuros = o chão que a construção ocupa (Posto 3×3, Fortaleza / Santuário 6×6); tracejado laranja = onde não se pode pôr estandarte em volta (15×15 / 60×60).", pl02: "🏫 Lista da Academia (referência): os membros da Academia com posto, Poder, CC e cidade — buscada uma vez por dia, nunca misturada com a lista da NXS. Toque numa coordenada para ir até lá.",
      mp62: "🎯 Alvos para alcançar: os Postos Avançados que você marcou como 🎯 Alvo e que nossos estandartes ainda não tocam, com quantos estandartes faltam. Toque num deles para calcular a rota. Quando os estandartes chegam, vira 🔗 Pode tomar sozinho. Aqui também dá para marcar ou tirar o 🎯 na caixa do Posto Avançado.", mp61: "🌾 A nXs agora é a nossa fazenda: os estandartes e os QGs dela ficam no mapa (oliva, tracejado) e continuam ocupando as casas, então os planos da NXS e da nxs desviam deles. Nada é planejado para ela. Toque num estandarte dela para selecionar e remover, ou adicione um por X, Y. A lista abaixo mostra os postos avançados ligados à nXs (🔵 NXS também, 🟢 nxs também). O cartão da nxs tem a mesma lista para a nxs (⏳ = só depois de construir os estandartes planejados).", mp40: "🏫 Academia (nxs): a nossa segunda aliança no mesmo mapa, em verde. Escolha o que o toque coloca — QG das [Planícies] ou QG da [Terra Maligna], estandarte de pé, estandarte a construir, Armadilha de Urso (agora ou planejada) ou lugar de cidade — e toque no mapa ou digite as coordenadas. Toque num item da Academia para selecionar: corrigir as coordenadas, remover, anotar um estandarte 📌 a derrubar, ou marcar um estandarte / Armadilha planejados como feitos. A sobreposição segue o jogo: o primeiro estandarte construído fica com a casa — escolha de quem é a terra de pé que veio primeiro e quem constrói primeiro os planejados; as casas sobrepostas ficam azul forte (NXS) ou verde forte (Academia). O cartão verifica se cada Armadilha de Urso está dentro do território da Academia e mostra os nós de recurso da Academia agora e depois do plano. 💾 Salve o plano para guardar. Qualquer coisa colocada numa montanha, num lago ou num nó de recurso fica vermelha com ✕ e aparece na lista do que não dá para construir. Cada QG ou estandarte da Academia — e cada estandarte da NXS — também pode ter a sua própria camada onde os dois se sobrepõem: ⬆ por cima (construído primeiro) ou ⬇ por baixo.", mp39: "🌾 Os nossos nós de recurso agora: quantos de cada tipo temos e quanto rendem por hora, para conferir com o Armazém da Aliança no jogo. Se um nó é na verdade de outra aliança (sobreposição), ligue a camada desse recurso acima e toque no nó no mapa — ele ganha um ✕ vermelho e deixa de contar em tudo; toque de novo, ou toque nele na lista aqui, para religar. 💾 Salve o plano para guardar.", mp38: "🌾 Assim que o plano tiver estandartes a construir (🚩) ou a derrubar (📌), uma tabelinha aqui mostra o efeito nos nossos nós de recurso: agora, depois, a diferença e a diferença por hora — para 🍞 Pão, 🪵 Madeira, 🪨 Pedra, ⛏️ Ferro e no total. Atualiza a cada mudança. Embaixo: o número de estandartes antes e depois, os nós de recurso por estandarte e quantos nós cada estandarte a mais traz (um sozinho segura no máximo 1).", mp37: "📌 A derrubar: toque num estandarte nosso no mapa e aperte 📌 Quero derrubar — ele ganha moldura vermelha tracejada e um ✕, e entra na lista aqui para ninguém esquecer. A checagem de estandartes conta esses como se já não existissem. Quando cair de verdade, aperte 🗑️ Demolido. 💾 Salve o plano para guardar.", mp36: "🌾 Nós de recurso: toque em 🍞 Pão, 🪵 Madeira, 🪨 Pedra ou ⛏️ Ferro para mostrar esse tipo no mapa inteiro (uma cor cada). Toque de novo para esconder.", mp35: "🔄 Grande rearranjo: mantém só os estandartes que seguram lugares de cidade, Armadilhas de Urso, Postos Avançados e as ligações, e refaz todos os outros para o máximo de nós de recurso nos tipos que gastamos, perto de casa. Mostra agora vs rearranjado, quais estandartes saem e para onde vão, os melhores primeiro — um plano para ajustar à mão (✕ num nó e calcular de novo).", mp34: "🌾 Checagem de estandartes para o reino como está agora: com os nossos QGs e todos os estandartes de pé, lista os que não são necessários (derrubar não perde cidade, Armadilha de Urso, nó de recurso, Posto Avançado nem ligação) e onde estandartes extras somam mais nós de recurso, os melhores primeiro. Molduras vermelhas e números laranja aparecem no mapa; os sugeridos podem ir direto para o 🚩 planejador de estandartes. 🔀 Também lista estandartes que, movidos até 6 casas, pegam mais nós de recurso sem perder nada, e 🧹 estandartes que se sobrepõem muito a outros e não seguram nó — trechos de estrada que vale refazer. O resultado também mostra quantos de cada tipo temos: 🍞 pão, 🪵 madeira, 🪨 pedra, ⛏️ ferro. Com ⚖️ marcado, os estandartes extras vão primeiro para os tipos que mais faltam em relação ao custo de um estandarte (pão 33 : madeira 33 : pedra 22 : ferro 12) e para lugares perto de casa. 🧵 Também aponta linhas distantes de estandartes que não seguram nada nosso, com o que seguram agora e o que os mesmos estandartes trariam perto de casa (roxo no mapa). 🔁 Também lista estandartes que só seguram um tipo que temos de sobra e poderiam ser reconstruídos num dos lugares extras — mesmo número de estandartes. Você pode definir a distância máxima de casa (o meio das nossas cidades) para um estandarte novo; o cartão também mostra quais tipos ainda estão livres nessa distância. O ✕ numa sugestão tira um nó que outra aliança já tem e calcula de novo. “Mais desejado agora” deixa escolher um tipo (por exemplo 🪵) para buscar primeiro. 🎯 Proporção estrita deixa de pôr estandartes para um tipo que já tem a sua parte (33 : 33 : 22 : 12).", mv03: "🌾 Checagem de estandartes: no plano de mudança, acha os estandartes de que o plano não precisa (tirar não perde lugar de cidade, Armadilha, nó de recurso, Posto Avançado nem ligação) e mostra onde estandartes extras somam mais nós de recurso, os melhores primeiro — para escolher “alguns a mais por mais recursos”. No mapa: vermelho = não precisa, laranja = sugerido. Editores aplicam com um toque e depois 💾 Salvar. 🔀 Também lista estandartes que, movidos até 6 casas, pegam mais nós de recurso sem perder nada, e 🧹 estandartes que se sobrepõem muito a outros e não seguram nó — trechos de estrada que vale refazer. O resultado também mostra quantos de cada tipo temos: 🍞 pão, 🪵 madeira, 🪨 pedra, ⛏️ ferro. Com ⚖️ marcado, os estandartes extras vão primeiro para os tipos que mais faltam em relação ao custo de um estandarte (pão 33 : madeira 33 : pedra 22 : ferro 12) e para lugares perto de casa. 🔁 Também lista estandartes que só seguram um tipo que temos de sobra e poderiam ser reconstruídos num dos lugares extras — mesmo número de estandartes. Você pode definir a distância máxima de casa (o meio das nossas cidades) para um estandarte novo; o cartão também mostra quais tipos ainda estão livres nessa distância. O ✕ numa sugestão tira um nó que outra aliança já tem e calcula de novo. “Mais desejado agora” deixa escolher um tipo (por exemplo 🪵) para buscar primeiro. 🎯 Proporção estrita deixa de pôr estandartes para um tipo que já tem a sua parte (33 : 33 : 22 : 12).",
      mv20: "🐝 NXS / nxs: a nxs (2189 nxs) tem o próprio plano de colmeia, planejado como o nosso — posições do roster diário da nxs, lugares e marcas BT1 / BT2 delas (o BT2 delas = nosso BT3). As marcas da NXS têm a caixa BT3 para a armadilha dividida. Um layout com as duas alianças é dividido pela etiqueta de cada item (NXS / nxs); só um arquivo sem etiquetas nos estandartes é dividido em Y 704. 📍 Atualizar posições funciona para a nxs também (usado na hora, nada para salvar).", mv00: "📘 Regras e dicas da colmeia: onde o QG pode ficar (nunca em Terra Fértil), como ligar os estandartes, limites e a ordem da mudança. Toque para abrir.", mv01: "🖱️ O mapa abre no novo QG. 🌾 Os nós de recurso também aparecem: borda verde = pelo menos 3 das 4 casas (75%) no território do plano, então conta como nosso; o total fica embaixo do mapa. 🔍 － / ＋ (ou Ctrl + roda, ou pinça) dão zoom. Arraste-o com o mouse; ele fica onde você está depois de cada mudança, e as mudanças salvam sozinhas alguns segundos depois. 🐝 Colmeia: um mapa só para a mudança inteira — os membros onde estão agora (👥 posições) com o plano desenhado por cima: casas tracejadas = cidades planejadas, estandartes numerados = caminho (R), colmeia antecipada (P), etapa 1 (S1) e etapa 2 (S2), QG / Armadilhas tracejados = novo lugar, ✖ = estandarte de outra aliança a derrubar. Só admins, ou quem a tabela 👥 der esta aba.", mv09: "📍 Onde cada um está agora: depois que os membros mudarem, abra o mapa do {MP} e aperte Update Map, depois 📍 Atualizar posições — uns 10 segundos, só as posições dos castelos (não o roster todo). A lista mostra quem foi para onde (✅ = no lugar novo); ✅ Usar estas posições salva em 👥 Posições dos membros, e a tabela e os passos se marcam sozinhos. Alguém entrou ou saiu? Primeiro 🔄 Atualizar o roster agora (uns 5 min).", mv02: "🧭 Etapas da mudança: o plano em ordem — caminho, estandartes antecipados / derrubar, mudar o QG, etapa 1, membros do lado BT2, etapa 2, membros do lado BT1, Armadilhas por último. ▶ marca a etapa atual. ✅ aparece sozinho quando o mapa mostra (nosso estandarte lá, QG / armadilha / membro no novo X Y); toque num item para marcar e 💾 Salve. A conta de estandartes contra 285 fica no fim. Estandartes marcados aqui contam como de pé no 🗺️ Mapa também.", mv03b: "🐻 BT1 / BT2: na tabela da mudança, as duas caixas ao lado de cada nome são a Armadilha de Urso 1 (esquerda) e a 2 (direita). As linhas marcadas e os lugares no mapa ficam azuis (BT1) ou laranja (BT2); as duas listas acima da tabela têm 📋 Copiar. A tabela também mostra CC / TG e Poder. As mesmas marcas de 📊 Lista de membros → 🐻 Grupos BT. Os nomes “Ainda sem lugar” (ao tocar num lugar) também ficam agrupados por BT1 / BT2.", mv10: "📤 Exportar CSV: baixa o plano com cada membro no seu lugar como arquivo do Kingshot Mapper (cidades com nomes, Armadilhas de Urso, QG, estandartes). Abra no ksmapper.pages.dev na próxima mudança ou carregue aqui de novo. ⇄ Trocar BT1 / BT2 inverte as duas Armadilhas de Urso do plano (as marcas BT dos membros ficam). 🖼️ Salvar como imagem gera um PNG nítido do plano (nomes, X,Y, Armadilhas, QG) para postar no Discord. 🌐 Mostrar / 🙈 Esconder abre ou esconde a página pública “📍 Onde fica meu lugar?” (escondida até você abrir). Dica: toque numa cidade ou lugar do mapa para ver nome, X:Y e CC / TG ao lado.", mv03: "A tabela da mudança: X:Y atual de cada membro → novo lugar (toque para copiar). ✅ aparece sozinho quando a posição em 👥 Posições dos membros (abaixo) já é o novo lugar. Marque “Só quem ainda não mudou” para ver quem falta.", mv04: "✓ Mudou: marque à mão quando alguém mudou e 💾 Salve.", mv05: "➕ Adicionar / mudar um lugar: digite o nome e X Y — o lugar antigo fica livre. Toque num lugar livre da lista para preencher X Y.", mv06: "Carregar o plano: o CSV exportado do Kingshot Mapper (cidades com o nome dos membros; .json também serve). “Remover plano” apaga. Um layout novo mantém os nomes já colocados (mesmo X Y); quem perdeu o lugar volta para “ainda sem lugar”.", mv07: "💾 Salvar: digite seu nome e salve, para os outros oficiais com esta aba verem o mesmo plano.",
      mv27: "🏳️ A área sombreada no mapa é o território que temos de verdade agora — vem de 🚩 Território, com as camadas de construído primeiro / depois. Esta linha lista os lugares de cidade do plano que não estão totalmente no nosso território (território real + estandartes do plano ainda não construídos). A contagem de recursos usa o mesmo território.",
      mp63: "🗂️ Lista de camadas: cada estandarte e QG da NXS e da nxs que se sobrepõe à outra aliança, um por linha. Escolha ⬆ construído primeiro / Normal / ⬇ construído depois aqui mesmo — sem procurar no mapa. A linha abaixo de cada um mostra quem fica com as casas em comum com as camadas de agora.",
      mp64: "🧼 Só território: esconde todo o resto e pinta cada casa numa cor lisa de quem a tem agora — azul NXS, verde nxs, cinza a fazenda ou outros — sem molduras e sem nomes. Os estandartes são casas pequenas escuras, os planejados um quadrado fino tracejado. Toque de novo para voltar ao mapa completo.",
      mp65: "📣 Texto para o chat do jogo: uma linha por alvo 🎯 (Santuário / Fortaleza). Digite a hora da batalha de cada um (UTC) e a caixa mostra a hora, o nome curto (S12, F2) e, entre parênteses, a distância do nosso QG em km e mais ou menos quanto dura a marcha, em faixa: de quem só tem o bônus de velocidade da aliança (tecnologia da aliança e nossos Alojamentos Fronteiriços) até quem tem um pouco mais por conta própria. Copiar deixa pronto para colar no jogo. As horas valem para o dia da batalha desta fase (mostrado acima das caixas) e são apagadas quando a próxima fase começa. A mesma caixa de hora também fica no próprio Santuário / Fortaleza: toque nele no mapa, marque como 🎯 Alvo e digite a hora ali. As horas são cinco botões — 03:00, 09:00, 13:00, 14:00, 17:00 UTC, as que o jogo oferece — cada um com a contagem regressiva que o jogo mostra, para conferir de relance; toque para escolher, toque de novo para limpar. \"Outra\" serve para qualquer outra hora.",
      mp66: "⏰ Com ✏️ em 📅 Eventos, as horas que você digita viram lembretes ⏱️ sozinhas, 10 minutos antes de cada uma — sem digitar de novo em Eventos. Esta linha diz quando foram salvas. O 🧭 abaixo compara, em ordem de hora, chegar ao próximo alvo saindo do anterior ou de casa.",
      mv28: "🎯 Ajuste fino dos lugares: toque num lugar planejado para movê-lo (digite X Y), apagá-lo ou — quando alguém está uma casa fora — movê-lo para onde a pessoa está agora. Toque na cidade de um membro que não está em nenhum lugar para tornar aquele ponto um lugar planejado. Só quem está num lugar planejado aparece na página pública “Onde é o meu lugar?”, então planeje só os lugares que importam.",
      mv26: "🐻 Mudou de grupo? Depois de mudar a marca BT1 / BT2 de alguém, uma moldura rosa no mapa (com o novo grupo) marca cada membro cujo lugar ainda está do lado da outra armadilha, e esta linha lista os nomes — são os lugares a trocar. Atenção: 📌 faz as marcas seguirem os lugares de novo, então troque os lugares primeiro. Na NXS, um lugar ao lado da BT3 (a armadilha dividida com a nxs) conta como BT3.",
      mp45: "✏️ Mudaram de nome: membros no mapa com um nome antigo (achados pelo ID do jogador e pelo histórico de nomes da 🕵️ Lista de vigilância). ✏️ Usar os nomes novos troca aqui e no plano de mudança, então o lugar planejado continua deles.", mp40: "👥 Posições dos membros: nosso bloco como no jogo — a cidade de cada membro, as Armadilhas de Urso e o QG. Toque numa cidade (ou busque um nome) para ver X:Y e copiar. 📍 volta para o nosso QG agora, 🧭 vai ao QG novo.", mp33: "⬇️ Baixar coordenadas: todos os estandartes que o mapa mostra agora (arquivo + edições dos oficiais) e os 🚩 planejados, num CSV do Kingshot Mapper. NXS = conferido no jogo, NXS? = estimado, plan = ainda não construído. O segundo botão salva os estandartes 🏴 das outras alianças (rótulo = a tag).", mp41: "📋 Cole posições para adicionar ou mover pessoas (uma por linha: nome X Y) e 💾 Salve. Laranja = nome não encontrado no roster.", mp01: "Camadas: Todos, 📋 Só o plano (apenas Postos Avançados com um status no plano), 🛰️ Território (montado a partir das capturas de tela dos oficiais — mesma cor = mesma aliança), e depois um chip por tipo de construção. O primeiro toque num tipo mostra só aquele tipo; os toques seguintes alternam.",
      mp02: "+ e − dão zoom (pinça ou a roda do mouse também funcionam); arraste para se mover.",
      mp04: "A caixa de informações do que está selecionado: nome, nível e bônus, quem pode disputar, coordenadas X/Y — Copiar põe na sua área de transferência.",
      mp05: "Botões de status: 🎯 Alvo, ✅ Nosso · Protegido, ⚔️ Nosso · Vulnerável, ✕ Limpar. Eles mudam o plano na memória — aperte 💾 Salvar plano depois.",
      mp05v: "Os editores marcam o status aqui (🎯 alvo, ✅ protegido, ⚔️ vulnerável); você vê o resultado no plano abaixo.",
      mp06: "⏱ Timer: depois de marcar Protegido ou Vulnerável, digite a contagem regressiva mostrada no jogo (d h m) e Definir timer — a página então alterna Protegido ⇄ Vulnerável sozinha. Remover timer limpa. Um Posto 🎯 Alvo ou 🔗 Pode tomar também tem timer: digite quanto falta para ficar Vulnerável. NXS e nxs usam um só relógio por Posto: a hora definida ou apagada em uma aliança aparece na outra também. Um alvo que está Vulnerável agora ganha um anel laranja com ⚔ no mapa, e um 🎯 Alvo com timer também entra nos lembretes 📍. 🎮 Desde 2026-12-07 quase não precisa digitar: a cada 10 minutos a página lê do jogo quem ocupa cada Posto Avançado e o relógio, e isso substitui o que foi digitado. Toque num Posto Avançado para ver a linha 🎮: dono, Protegido ou Vulnerável, tempo restante.",
      mp06v: "⏱ A contagem regressiva até a próxima troca Protegido ⇄ Vulnerável, quando os editores definiram um timer.",
      mp07: "⭐ Prioridade de Santuário e Fortaleza: selecione uma Fortaleza ou um Santuário no mapa e escolha um número (1 = melhor), com suas recompensas e uma nota. Esta lista mostra em ordem; toque numa linha para selecionar.",
      mp07v: "⭐ Prioridade de Santuário e Fortaleza, como os editores classificaram (1 = melhor), com recompensas e notas. Toque numa linha para selecionar.",
      mp09: "Ciclo: quantas horas um Posto Avançado fica Protegido, e depois Vulnerável (padrão 72 h / 24 h). Os timers seguem isso.",
      mp09v: "Ciclo: as horas que um Posto Avançado fica Protegido, e depois Vulnerável — os editores definem; os timers seguem isso.",
      mp10: "💾 Salvar plano grava tudo — status, timers, prioridades, estandartes — no site para todos os oficiais; seu nome vai em Salvo por último por. Desfazer mudanças restaura a última versão salva.",
      mp11: "🏛️ Explicação da Batalha do Santuário: como as inscrições se acumulam entre as fases, com duas estratégias de exemplo.",
      mp12: "🚩 Plano de Estandartes: cada Estandarte da Aliança reivindica 7×7 casas e precisa encostar em território já ligado ao QG, então os estandartes se encadeiam um após o outro. Casas azuis = território novo, vermelhas = já é de outra pessoa. Estandartes escuros foram conferidos no jogo; os claros foram lidos de uma captura de tela e podem estar uma ou duas casas fora.",
      mp13: "🚩 Tocar no mapa para posicionar: ligue (ON), dê zoom e toque numa casa para soltar um estandarte planejado — ou digite X / Y e + Adicionar.",
      mp14: "Botões de camada: ⛰️ Obstáculos / sem construção, 🏳️ Nossos estandartes. Os estandartes de outras alianças não aparecem por enquanto.",
      mp15: "Tocar no mapa posiciona: nosso estandarte planejado, ou o 🏴 estandarte / 🏯 QG de outra aliança quando você viu no jogo.",
      mp16: "Estandartes planejados, em ordem (as casas são reivindicadas na ordem da lista): corrija X/Y, Copiar as coordenadas, ↑ mover para cima, Remover. Tocar num estandarte no mapa permite marcá-lo como ✅ Construído ou 🗑️ Demolido. Depois 💾 Salvar plano.",
      mp16v: "Estandartes planejados, em ordem; Copiar dá as coordenadas. Os editores adicionam e movem.",
      mp17: "📍 Mapa de cidades do {MP}: cada cidade do reino com sua aliança e escudo. Mostre aqui ou abra numa nova aba — as posições vêm da última varredura deles, então podem ter semanas.",
      mp18: "🎁 Recompensas de Fortaleza e Santuário: o que cada uma dá por fase, o poder recomendado, e quais construções dão qual recompensa de Santuário.",
      mp18s: "🏛️ Proposta de divisão dos Santuários: uma página para enviar ao NAP. Um Santuário que o grupo já tem é inscrito de novo sozinho e só dá para somar mais um por fase, então a página mostra uma rota: quem fica com qual Santuário em cada uma das 8 fases, quem se inscreve em um novo e quantas recompensas são úteis (acelerações, bônus de 12h, Teletransportadores Avançados). Dá para mudar as marcações e os números mudam junto.", mp18e: "✏️ Atualizar recompensas: a recompensa especial de cada Fortaleza / Santuário pode mudar a cada rodada. Escolha a recompensa e a quantidade de cada um pela tela Recompensas da Batalha do jogo (✍️ Outro para uma nova) e salve — todos os oficiais veem, com quem atualizou e quando. Preencha também a temporada e a fase (ex.: Temporada 3 Fase 5/8): cada fase tem recompensas próprias. O seletor de Fase mostra qualquer fase — a desta semana por padrão; uma fase que ninguém conferiu mostra a tabela da Kingshot Wiki (📖) até alguém salvar a lista do jogo (✅).",
      mp18g: "🎁 O que ganharíamos: a recompensa de cada Fortaleza / Santuário que é alvo, na fase escolhida no cartão de recompensas (a desta semana por padrão).",
      mp19: "As listas de construções por tipo e nível. Cada chip seleciona aquela construção no mapa — o mesmo que tocar no marcador.",
      rk31: "🔁 Quem muda de aliança: quem foi marcado em um plano continua na lista desse plano depois de ir de NXS para nxs ou o contrário — a linha vem da lista da outra aliança e mostra '→ NXS' ou '→ nxs' depois do nome. Planos que não o marcaram não o mostram. A ordenação é uma só para as duas alianças neste aparelho.",
      rk01: "📋 Plano: 🔒 Só neste dispositivo mantém as marcações e a tabela neste navegador. Um 🔄 plano compartilhado é o mesmo para todos os oficiais — marcações, pesos, tamanhos de grupo e a tabela de batalha sincronizam em segundos — e a aba Presença monta a lista de cada data a partir dele.",
      rk02: "↩️ Desfazer volta pelas últimas mudanças (marcações, pesos, tabela). Num plano compartilhado o desfazer também é compartilhado.",
      rk02x: "⬇️ Exportar dados dos membros (só admins): salva neste aparelho um arquivo com os dados dos membros da NXS e da nxs, para calcular a força de rally fora do site. Nada é enviado.", rk02r: "🗂️ Recuperar planos (só admins): cada plano no servidor com cada salvamento — até os apagados. Toque num plano, escolha uma versão (hora, quem, quantos marcados, respostas, linhas da tabela) e Restaurar; ela vira o plano atual para todos. Ficam até 1000 salvamentos por plano. 📜 Salvamentos antigos no GitHub: planos de antes de 10/30 — escolha um salvamento e Importe um plano como novo plano compartilhado.", rk03: "+ Novo plano compartilhado: dê um nome (ex.: Legião 1) e escolha se começa com as pessoas marcadas agora. Renomear e Excluir agem no plano aberto; 🕘 Versões volta o plano para qualquer salvamento anterior. Lá, 📱 também traz de volta a tabela de batalha editada por último neste aparelho, se ela nunca chegou ao plano.",
      rk03s: "💾 A caixa no topo da tela mostra o salvamento do plano compartilhado: ✅ Salvo · hora, ⏳ Salvando, ou ⚠️ Ainda não salvo — aí a mudança fica guardada neste aparelho e é enviada de novo sozinha (também depois de recarregar), então não feche a página. Cada salvamento envia só o que você mudou, então dois oficiais editando ao mesmo tempo não desfazem um ao outro.",
      rk03v: "Os planos compartilhados são criados pelos editores; você pode abri-los aqui e acompanhar.",
      rk04: "✏️ Quem pode editar: todos os oficiais, ou só as pessoas que o criador escolher (o criador e os admins sempre podem).",
      rk05: "① Método de ranking: Ajuste por Poder do Esquadrão (o Poder do Esquadrão que as telas da Legião da Terra das Espadas mostram, estimado a partir da Pontuação de Migrante) ou Pesos, onde você marca as estatísticas e dá um peso a cada uma. A nota explica a fórmula.",
      rk06: "Pesos: marque as estatísticas que contam e dê uma porcentagem a cada uma — não precisam somar 100.",
      rk07: "② Participantes e ranking: marque aqui as pessoas deste evento — a mesma lista as ranqueia. Selecionar tudo marca a lista inteira; Limpar esvazia.",
      rk08: "Cole uma lista de inscrição: um nome por linha ou separados por vírgula, decorações não importam. Marcar estes jogadores casa os nomes com a lista de membros e marca; os nomes que não encontrou são listados.",
      rk09: "Buscar um nome filtra a tabela; Só marcados mostra só os marcados; Ordenar pelo ranking (ligado por padrão) põe os marcados na ordem do ranking com a posição em #, os outros depois. Tocar no título de uma coluna ordena por ela.",
      rk10: "Todos os marcados entram no ranking e na distribuição — não perguntamos mais quem vem. A lista de membros. Caixa da esquerda = titular (ranqueado); caixa da direita = reserva (listado como reserva, não ranqueado, importado como reserva pela Presença). Tocar em qualquer lugar de uma linha marca; uma linha de rank marca o rank inteiro; toque no cabeçalho de uma coluna para ordenar. Tocar no próprio nome abre o 🪪 cartão do membro: dados básicos, heróis com equipamento (aprimoramento + M. em Forja, vermelho = equipamento vermelho), pontos de KvK, resultados de eventos, poder ao longo do tempo e rankings do reino. X1 / X2 / X3 depois do nome = faltas registradas na aba 📋 Presença (laranja a partir de 2, vermelho a partir de 3).",
      rk11: "Usar só os primeiros N: os grupos ③ e a tabela ④ usam só os N primeiros do ranking; as linhas depois ficam apagadas. Vazio = todos.",
      rk12b: "🐻 Grupos BT: toque para mostrar duas caixas ao lado de cada nome — esquerda = Armadilha de Urso 1, direita = Armadilha de Urso 2. As linhas marcadas ficam azuis (BT1) ou laranja (BT2) e aparecem duas listas com 📋 Copiar. Todos veem as mesmas marcas; toque de novo para esconder.",
      rk12: "📋 Copiar lista: escolha quem (o ranking, os N primeiros, só quem pode ser inscrito ou só quem não respondeu), quais colunas (posição, nome, ID, resposta, números, pontuação, reserva) e o formato — texto, tabela para colar no Google Planilhas / Excel, ou tabela alinhada para o Discord. Veja a prévia antes de copiar; as escolhas ficam salvas.",
      rk14: "③ Grupos do evento: toque em ⚔️ Confronto entre Espadas e o ranking é dividido em Atacantes, Defensores e Participantes — ou 🔱 Confronto Tri-Aliança para os 4 times do plano TAC da aliança (pela tabela da Milk: Time 1 = #1, 3, 6, 8, 11 · Time 2 = #2, 4, 7, 9, 12, 14 · Time 3 = #5, 10, 13, 15, 16 · Time 4 = todos os outros; só confirmados). Dica: um 🔄 plano compartilhado separado mantém as marcações à parte. O mapa ao lado de 🔱 é o mapa do Confronto com A / B / C numerados (o mesmo nas duas versões). No mapa 🔱, escolha nosso canto desta vez (pela tela do Confronto Tri-Aliança no jogo: azul em cima à esquerda, vermelho em cima à direita, roxo embaixo) e o mapa marca US no nosso canto e CLOCKWISE / COUNTER-CLOCKWISE nos dois inimigos; ⬇️ baixa para postar.", rk14t: "🔱 Tabela do Confronto Tri-Aliança: “🔱 Rascunho do plano TAC” preenche as 4 fases pelo plano da aliança com os Times 1–D do ③ — uma linha por time e a sua tarefa (sem líderes; jogadores só na fase de cima): A e B no sentido anti-horário, C no horário (19, 28, 30), D os centros internos 31, 27; no Templo das Marés D entra primeiro, B em segundo, A por último (o mais forte no fim), e C fica defendendo a Guarnição 24. Depois dá para mudar tudo.", rk01s: "💾 Salvar agora: grava exatamente o que está na sua tela (marcações, ajustes e toda a tabela de batalha) no plano compartilhado, por cima do que estava salvo. As mudanças também salvam sozinhas; use quando quiser ter certeza.", rk01e: "🎯 Evento: escolha uma vez por plano (⚔️ Terra das Espadas ou 🔱 Tri-Aliança) — os grupos ③ e a tabela ④ mudam sozinhos, e o plano lembra para todos.", rk17e: "“Tabela para:” cada tabela é de um evento — ⚔️ Terra das Espadas ou 🔱 Tri-Aliança. Uma tabela vazia segue o evento escolhido no ③; uma preenchida de outro evento só avisa e pergunta antes de trocar. 📢 Colocar este mapa no anúncio publicado, abaixo do mapa 🔱, troca só o mapa de um anúncio 🔱 que já está no ar: o texto, a tabela e o link ficam.",
      rk15: "Atacantes / Defensores: quantos de cada, tirados do topo do ranking; todos os outros são Participantes. Os mesmos números comandam o ④.",
      rk16: "Copiar resultado copia os grupos como um post para o Discord; o mapinha abre o mapa da Terra das Espadas.",
      rk17: "④ Tabela de batalha: quem ataca ou defende qual construção, por fase. Escolha uma pessoa na lista e depois toque numa caixa para colocá-la ali (arraste no computador); × remove.",
      rk17v: "④ Tabela de batalha: quem ataca ou defende qual construção, por fase. Você pode ler e copiar; as edições ficam só neste dispositivo.",
      rk18: "Configuração da tabela: as fases (separadas por vírgula — renomeie, adicione ou remova), os números e nomes das construções oferecidos como sugestões, quais colunas aparecem e como se chamam, e Nomes curtos (tira decorações como 亗 e Nexus).",
      rk19r: "⚔️ Resultados (embaixo do mapa de Swordland): a última batalha aparece sozinha; escolha outra na lista. ➕ Adicionar resultado: envie a tela de resultado do jogo, os números são lidos para você conferir, escolha a Legião e salve. Duas telas: 🔍 uma batalha, e 📊 todas, que conta por linha quantas vezes ficamos atrás e põe as batalhas lado a lado: ✅ / ❌ mostra se tivemos mais ou menos que aquele adversário em cada linha, e ⚠️ marca as linhas em que ficamos atrás em mais da metade das batalhas.",
      rk19p: "👤 Funções especiais: para quem está em quase todos os prédios (como um defensor que corre para cada rally), escreva aqui uma vez em vez de em cada linha. O 🧩 coloca aqui sozinho as frases sobre essa pessoa.", rk19n: "🧩 Distribuir uma nota longa: cole a nota inteira e cada frase vai para a nota do prédio, pessoa ou fase que ela cita (o resto para 📌 lembretes). Confira os lugares e coloque na tabela.", rk19x: "🔭 Batedor e Coordenador (Swordland): escolha aqui, abaixo dos Tanques. Como os Tanques, é uma tarefa extra: mantêm a posição no ranking e a construção na tabela; aparecem na imagem, textos, Excel e anúncio com o que você escrever abaixo dos nomes.", rk19k: "🔥 Tanques (Terra das Espadas): escolha-os aqui. Continuam no ranking e com sua função na tabela; Tanque é uma tarefa extra (um grupo que circula junto), e aparecem na imagem, textos, Excel e anúncio com a explicação abaixo dos nomes.", rk19g: "🔗 Manter juntos: + Lista e adicione quem deve ficar no mesmo grupo. Todo rascunho os coloca onde está o de melhor ranking (Terra das Espadas: mesmo prédio; 🔱: mesmo time), trocando com alguém de ranking próximo. Líderes de rally ficam no lugar.", rk19: "✨ Preencher um primeiro rascunho: ranqueado #1… um por construção como Atacante, os seguintes como Defensores, o resto como Participantes, usando os números de Atacantes / Defensores.",
      rk20: "⚔️ Rascunho pelas regras da Terra das Espadas preenche as 3 fases pelas regras da aliança: Fase 1 ①–④ com atacantes e defensores por rank, Fase 2 Templo da Espada / Acampamento Mercenário / Salão da Reforma, e depois Ficar atrás. O time de Santuário mais forte (Atacante #3) vai perto do inimigo. Abadia 1–4 sempre copia o seu time da Fase 1 (1 = Santuário perto de casa, 2 = Estábulos Reais, 3 = Santuário perto do inimigo, 4 = Torre do Sino): troque as pessoas na Fase 1 e as Abadias seguem. Edite depois. Ficar para trás segue a Fase 1 sozinho: os defensores de cada prédio (nos dois Santuários também os participantes) — mude na Fase 1, ou toque em ✏️ Ajustar aqui numa célula de Ficar para trás para ela ter as próprias pessoas (↩︎ liga de novo).",
      rk21: "📥 Colar texto → tabela lê um post de atribuição escrito para o Discord (① ROYAL STABLES / * ⚔️ Attacker: …) e transforma na tabela; os nomes são casados com a lista de membros. 📝 Inserir um rascunho dá um texto pronto para você editar antes.",
      rk22: "Limpar tabela esvazia todas as construções (fases e configuração ficam). ↩️ Desfazer traz de volta.",
      rk23: "Contagens de Atacantes / Defensores — os mesmos números do ③.",
      rk24: "Pessoas, agrupadas pelo papel sugerido a partir do ranking. A última caixa — 🔁 reservas — nunca entra no rascunho; arraste à mão se faltar gente. Toque numa para selecionar — o selo mostra quantos lugares ela tem na tabela inteira (todas as fases, Abadias e Ficar para trás incluídos); passe o mouse para ver por fase. No celular, pressione e segure para arrastar.",
      rk25: "Uma construção: # e nome em cima, depois as caixas ⚔️ Atacante, 🛡️ Defensores e 👥 Participantes — toque numa caixa com alguém selecionado para adicionar, × remove, + texto adiciona um chip de nota livre. 📝 Nota é da construção; os pontos coloridos definem sua cor na imagem; 🗑 exclui. + Construção adiciona uma a essa fase; Fase: move para outra fase.",
      rk26: "📌 Os lembretes são adicionados no fim da imagem e do texto.",
      rk27: "🖼️ Gerar imagem desenha a tabela inteira como uma imagem: salve, ou 📢 Usar num novo anúncio manda direto para a aba Postar — junto com a própria tabela, que o site mostra no idioma de cada leitor (12 idiomas; nomes ficam iguais, o que você digitou fica como escreveu). Quem lê escolhe 🙋 o próprio nome e vê só seus prédios / time. O título vai junto (o nome do plano, com o evento), então 📢 Publicar já sabe que é um ⚔️ anúncio de batalha e quando termina. 📋 Atualizar a tabela do anúncio publicado coloca esta tabela num anúncio de batalha que já está no ar: Postar pergunta qual, e só a tabela muda — mesmo link, nada para apagar. 🗺️ Enviar um mapa num anúncio de batalha em Postar troca por uma imagem de mapa sua (por exemplo um mapa de rotas), do mesmo jeito.",
      rk28: "📋 Copiar texto copia a tabela como um post para o Discord.",
      rk29: "🎮 Para o chat do jogo divide em uma mensagem por construção, cada uma com seu próprio botão de copiar, porque o chat do jogo aceita uma mensagem de cada vez. Embaixo de cada caixa está o tamanho, N / 512 — acima de 512 fica em laranja: o jogo recusa, então encurte ou divida.",
      rk30: "📊 Baixar Excel salva a mesma tabela como planilha. No 🔱 Tri-Alliance Clash, 📥 Ler o Excel de volta pega esse arquivo depois que você mudou os detalhes e coloca tudo na tabela (mantenha as linhas das fases e as colunas das equipes como estão).",
      at23: "📜 ＋ Adicionar lista antiga: para batalhas de antes de esta página guardar listas. Só quem foi escalado, sem marcação de presença, então nunca conta como falta nem na taxa. Cole um título como “10/4 SS Legion 2” na primeira linha, os nomes abaixo, Comparar com a lista e Salvar.",
      at01: "📋 Planos compartilhados da aba Ranking: cada lista é montada a partir das marcações de um plano. Data › abre a lista de presença mais recente feita a partir dele; Criar lista de presença faz uma nova (ela é armazenada quando você aperta Salvar).",
      at01v: "📋 Planos compartilhados da aba Ranking: cada lista de presença é montada a partir das marcações de um plano. Data › abre a lista mais recente feita a partir dele.",
      at02: "Um cartão por planilha de evento (Terra das Espadas, Tri-Aliança…), uma linha por dia de batalha: Legion 1 e Legion 2 do mesmo dia contam como um evento (cada jogador só pode estar em uma; o dia vem da data no título da lista). % de presença = titulares que apareceram ÷ titulares (reservas e justificados não contam); cada botão de Legion abre aquela lista — deixa eu abrir uma…",
      at03: "As faltas se acumulam entre as datas e entre todas as listas de eventos (Terra das Espadas, Tri-Aliança… juntas): 1ª falta amarela, 2ª laranja, 3ª vermelha; ⭐ = top 20 por poder. Só titulares contam.",
      at04: "‹ Todas as planilhas volta (mudanças não salvas são descartadas).",
      at05: "Evento, data e nome da lista. O evento é uma de duas planilhas fixas, Confronto entre Espadas ou Confronto Tri-Aliança, no seu idioma; a lista vai para a planilha que o nome do plano indica (SS ou TAC no título). 🔄 Atualizar a partir do plano reimporta as marcações e reservas atuais do plano, mantendo as marcas que você fez. Se o título do plano agora tem outra data (o plano foi reusado numa batalha seguinte), não atualiza — o cartão do plano oferece uma lista nova, e a antiga fica.",
      at05v: "O evento, a data e o nome desta lista.",
      at06: "① Confirmados: quem disse sim. Toque num nome para alternar reserva (um reserva que não aparece não é falta); × remove.",
      at06v: "① Confirmados: quem disse sim; tracejado = reserva.",
      at06r: "① Inscrição: a resposta de cada pessoa (✅ confirmou, ❌ não pode, ⏳ sem resposta) e 🟡 jogadores de confiança vêm do plano da aba Ranking — marque lá e depois 🔄 Atualizar pelo plano. A linha de cima conta quem pode ser inscrito; botões para copiar quem não respondeu e a lista de inscrição.",
      at06rv: "① Inscrição: ✅ confirmou, ❌ não pode, ⏳ sem resposta; 🟡 = de confiança, inscrito sem esperar (marcado na aba Ranking).",
      at07: "Para adicionar pessoas: cole nomes e Casar com a lista de membros, 📷 envie capturas de tela dos votantes (os nomes são lidos para você), ou Adicionar um membro à mão a partir da lista.",
      at08: "② Depois da batalha: toque num nome para alternar ✓ apareceu → X não apareceu → 🛌 justificado. Laranja (2ª) e vermelho (3ª) marcam faltas repetidas. Todos apareceram marca todo mundo de uma vez.",
      at08v: "② Depois da batalha: ✓ apareceu, X não apareceu, 🛌 justificado; laranja e vermelho = faltas repetidas.",
      at09: "Salvar armazena a lista no servidor para todos os oficiais. Copiar para o Discord copia só quem não apareceu, do dia de batalha inteiro, por Legion; Excluir esta lista remove.",
      at09v: "Copiar para o Discord copia um resumo desta lista.",
      po01: "✍️ Escrever: seu nome e o idioma em que você está escrevendo — escreva no seu próprio idioma, o site traduz para todos os 12.",
      po01v: "📢 Postar: os anúncios são escritos aqui e traduzidos para 12 idiomas. Carregar a lista exige direitos de edição — peça a um admin se você precisar desta aba.",
      po02b: "Formate como no Word: selecione o texto e toque em B / I / U / S, no marca-texto, em 🎨 para uma cor ou em Aa para uma fonte. H1 / H2 fazem títulos, • ≡ escolhe o símbolo do marcador (• ★ ✔ ➤ …) e 1.≡ numera, ⇤ ⇥ (ou Tab / Shift+Tab) mudam o recuo, ❝ uma caixa de citação, ― uma linha. Toque de novo para desfazer lista ou título. Fica em todos os idiomas. Colar do ChatGPT, Word ou Google Docs também mantém a formatação. Toque em 🐦 Exemplo e eu preencho uma demonstração de cada botão — ↩️ traz seu texto de volta.", po02: "Título e Mensagem. **texto** = negrito; links funcionam normalmente. 💾 O que você escreve fica salvo neste aparelho: recarregar ou fechar a aba traz o rascunho de volta (imagens também); publicar apaga.",
      po03: "🖼️ Adicionar imagem reduz a foto e põe um marcador [[img]] onde está o cursor; ela é enviada quando você publica.",
      po04: "Botão para um guia adiciona um botão embaixo do anúncio que abre um dos guias do site.",
      po05: "Aparência: Simples, 📜 Pergaminho, ou um tema como ⛵ Vingança Viking — a imagem do evento em cima, estandartes na cor dele (ou escolha outra cor ao lado). O pergaminho cresce com o texto em todos os idiomas.",
      po06: "Exclusão automática: quando o anúncio some sozinho — no fim de hoje ou de amanhã, depois de 1 / 2 / 3 / 7 dias, ou numa data e hora em UTC.",
      po06b: "⏰ Publicar em: vazio = publicar agora; ou escolha data e hora (seu horário) — o anúncio espera, criptografado, e sai sozinho (no site em ~10–20 minutos depois). Os que esperam ficam em ⏰ Agendados: Editar, 🚀 Publicar agora ou Cancelar.", po07: "Pré-visualizar mostra do jeito que os membros vão ver.",
      po08: "📢 Publicar pergunta uma vez, envia as imagens e salva o texto. O anúncio traduzido aparece no site em uns 2–3 minutos.",
      po09: "📋 Anúncios no site, mais novos primeiro: 🖼️ tem imagens, ⏳ ainda traduzindo, 🗑️ hora da exclusão automática, ✏️ Idioma = corrigido à mão. Atualizar relê a lista.",
      po12: "🔒 Só pelo link: marque para o que não deve ficar no site (uma estratégia de batalha). Fica salvo no nosso servidor, traduzido para os 12 idiomas, e só abre com o link que você copiar — a lista lá embaixo dá o link de novo e apaga. Apagou = o link morre. Imagens e tabelas de batalha também funcionam (enviadas como num anúncio normal). Quem tem o link pode repassá-lo. Oficiais logados nesta página também o veem no quadro de anúncios do site, sem o link, com 🔗 Copiar link ao lado do 🔒.",
      po13: "⚔️ Anúncio de batalha: quando o título cita Confronto entre Espadas ou Confronto Tri-Aliança (SS / TAC também servem) e uma Legião (“Legião 1”, “L2”), aparece uma linha ⚔️ abaixo de 🔒. Publicado assim, não fica no site: quem abrir o site recebe uma pergunta, uma vez, sobre a sua Legião e é levado ao anúncio, sem link para enviar, e ele desaparece quando o evento termina. Desmarque a linha ⚔️ para um anúncio comum.",
      po14: "🐦 Coluna: escolha “🐦 Coluna” em Aparência e o anúncio não vai para o mural. Ele vira a coluninha da Sparrow no site: uma caixa à direita com a primeira imagem e o título, aberta com um toque. Imagens e tradução funcionam como sempre; as antigas ficam e dá para voltar. A mesma caixa também aparece aqui na página dos oficiais.",
      po10: "Editar abre um anúncio para mudanças; Excluir remove do site em todos os idiomas (ele pergunta antes). Deixa eu abrir Editar… ▲ / ▼ movem um anúncio para cima ou para baixo — o site mostra nessa ordem.",
      po11: "O que mudar: Todos os idiomas (abre o original no formulário Escrever e traduz tudo de novo), 🖼️ Só adicionar imagens (sem nova tradução), ou um idioma — corrija só aquela tradução à mão; Usar a tradução automática de novo desfaz uma correção.",
      wa07: "🔄 Atualizar o roster agora: busca todos os membros de novo no {MP} (poder, Prova Mística, X:Y do castelo…) — o mesmo trabalho da atualização automática 4 vezes por dia (02:10, 08:10, 14:10, 20:10 UTC). Uns 5 minutos; a tabela se atualiza sozinha. O mesmo botão está no 🚚 Mudança — um pedido para os dois.", wa01: "📋 Copiar para o Google Sheets copia os membros mostrados abaixo como uma tabela — cole na célula A1. ⬇️ Baixar CSV salva o mesmo arquivo.",
      wa01v: "🕵️ Vigilância lista cada membro com sinalizações de coisas que valem uma olhada. Copiar / exportar CSV é para editores.",
      wa02: "Buscar um nome ou ID filtra a lista. Só mostrar membros com sinalizações mantém os suspeitos; 'Novo = entrou há' define por quanto tempo alguém conta como novo.",
      wa03: "Alianças vigiadas: membros vistos nelas recebem uma sinalização vermelha. Nossas alianças de farm / irmãs são ignoradas nisso.",
      wa04: "Toque no cabeçalho de uma coluna para ordenar. Sinalizações: Conferir Registro, Novo, Do reino, Esteve em…, Visto em n alianças, Mesmo nome em… Registro ↗ abre o jogador no {MP}.",
      wa05: "✏️ abre a nota: alianças e nomes anteriores, 'Eu conferi o Registro', Limpo ✅ / Não limpo ⚠️, o motivo, seu nome. Salvar compartilha com todos os oficiais.",
      wa05v: "Limpo ✅ / Não limpo ⚠️ e os comentários são as notas dos oficiais sobre aquele membro.",
      
      ws11: "🏯 NXS / nxs: escolha de qual aliança é a inscrição. Cada aliança tem sua inscrição, horários finais e lembretes ⏰, e o 🗺️ mapa dessa aliança marca sozinho os inscritos (anel amarelo tracejado, com o horário final embaixo). De terça a sexta este cartão fica no topo; no dia da batalha ele avisa. O texto dos horários finais traz a distância de cada um até o nosso QG (km e tempo de marcha).",
      ws12: "📋 Todas as tarefas dos eventos (só na página da Sparrow): cada tarefa de cada evento, quando vence e quem é o responsável. Toque em ✏️ Editar tarefas sob um evento para mudar ou remover.",
      ws15: "🐦 Envios para a coluna: o que os visitantes mandaram pela caixa abaixo da coluna no site — texto, nome se deixaram, idioma e data. 🗑 remove depois de ler. Só você vê este cartão.", ws13: "📋 Guias do jogo: o mesmo editor ✏️ mostra os guias do jogo do evento abaixo das tarefas — as mensagens que os oficiais colam no jogo. Mude um título ou texto, adicione ou remova; o 📋 de cada tarefa acompanha na hora. Um 💾 Salvar guarda os dois. Uma tarefa com um guia 📋 escolhido mostra o texto desse guia e um botão de copiar logo abaixo, em Hoje e na linha do tempo. Ao marcar, o texto se recolhe.",
      ws14: "➕ Também me lembrar de: marque eventos que você não comanda mas quer acompanhar. As tarefas deles aparecem na sua página (marcadas \"acompanhando\") e entram nos seus lembretes 🛠️. Só você vê essa escolha.",
      ak16: "⬇️ Baixar os dados de batalha dos membros: o registro de cada membro (poder por parte, tropas, heróis, Equipamento do Governador) em um arquivo JSON, para a conversa de análise.", ws17: "📌 Minhas responsabilidades: a primeira coisa na sua página — suas funções fixas e cada evento pelo qual você responde, com a sua parte, da tabela de responsabilidades dos oficiais.", ws16: "✅ Hoje: tudo o que espera por você hoje em uma lista — as tarefas de oficial dos seus eventos e as suas notas de hoje. Marque quando terminar; o número vermelho na aba conta o que ainda não foi marcado.", ws10: "✏️ Editar tarefas e guias: mude, adicione ou remova aqui mesmo as tarefas dos oficiais do seu evento (dia, horário, texto). Fica salvo para todos os oficiais. A mesma tarefa em dias separados? Digite os dias juntos, ex. \"0, 2\".", ws09: "🗒️ Notas e textos por evento: escolha qualquer evento e guarde as notas dele ali. Marque a caixa de copiar para um texto que vai enviar (mensagem em massa, enquete) e ele ganha um botão de copiar.", wa08: "🏰 Centro da Cidade melhorado depois do KvK: abra para comparar as listas diárias desde o fim do KvK (12/05) e ver quem subiu o Centro da Cidade, de que nível para qual, quando, com os eventos do período listados no topo; 📥 baixa em Excel.", wa06: "Saíram da NXS: quem saiu, quando, e onde foram vistos desde então.", ak07: "⚡ Na semana de KvK (1º dia de preparação → dia da batalha) esses rankings atualizam a cada 2 horas. A linha abaixo da data mostra quando foram buscados, de quando são os dados do {MP} e se algo mudou.", ak08: "⚡ Oponentes agora (no fim do 🔭 Reconhecimento): durante a batalha, busca na hora os jogadores de outros reinos no {MP} — primeiro o top 5 de cada reino, depois o próximo lote (6–20, 21–50, 51–100); quem já foi buscado hoje é pulado. Mostra quanto tempo o lote leva e as consultas usadas. ⬇️ baixe o último lote (JSON + resumo CSV) e 🔎 ache o ID de um jogador pelo nome (ou busque a lista de membros de uma aliança).", ak09: "🗡️ Swordland: digite o reino + a tag da aliança adversária e 🔄 Buscar. Você recebe os números de cada membro como vieram: Poder, Centro da Cidade, abates, nível das tropas e nível de Adamante de cada tipo, os cinco heróis e a pontuação em cada ranking do reino. Toque numa coluna para ordenar; toque num nome para o 🪪 cartão do membro (equipamento dos heróis, peças do Equipamento do Chefe). As últimas 5 buscas ficam neste aparelho (💾).", ak02: "📋 Jogadores nos rankings do reino: uma linha por jogador, cada coluna é a pontuação daquele ranking no {MP} (— = fora do top 100 daquele ranking). Toque numa coluna para ordenar, procure um nome ou uma tag de aliança; \"Só NXS\" mostra só a gente. Nada aqui é calculado por nós. Toque num nome para o 🪪 cartão do membro. Os nossos membros também têm o poder por parte (tropas, pesquisa, Equipamento do Herói, Equipamento do Chefe, Amuleto do Governador, mascotes…), no top 100 ou não — toque num nome para ver 'Poder por parte'.", rs01: "🔬 Pesquisas: nossos relatórios de pesquisa num só lugar — as abas pequenas no topo alternam entre eles. São nossos testes, não regras oficiais, e mudam com o tempo. Cada relatório começa com 💡 Sugestões (e 🔎 O que observamos só quando a página não mostra isso abaixo) — conselhos que você pode repassar, não regras; como calculamos fica recolhido no fim.", iv01: "💎 Eficiência de Investimento: nossa pesquisa (ainda em teste) sobre quantas gemas custa +1% em cada melhoria — uma barra para cada (menor = mais barato), por que Letalidade e Vida valem mais, a ordem de gasto para líderes de rally e onde quem entra em rallies deve ou não gastar.", bh01: "🐻 Estudo da Caça ao Urso: nosso registro de pesquisa para membros sobre a pontuação (sem nomes de líderes) — cresce a cada caçada, cada ponto marcado ✅ certo ou 🟡 provável. Arquearia ×1 / cavalaria ×0,63 / infantaria ×0,12, mais de um tipo rende menos por tropa (n^0,58), melhor mistura 1 : 25 : 74 (nunca zero de um tipo) com calculadora, 🦸 quanto os três heróis do líder mudam o rally (Amadeus / Petra / Peixe Marlin no topo; Zoe com Petra cerca de 20% menos), o rally importa mais (~3×), envio de tropas, o que torna um líder forte, 📈 total da aliança por caçada (as duas armadilhas), sorte, Valora e o que ainda não sabemos.", ms01: "🧳 Pontuação de Migrante: uma pontuação oculta que conta investimento de longo prazo, não tropas; ÷ 317 ≈ poder das tropas no Confronto entre Espadas. A página mostra o que ela pode indicar (investimento real, montar legiões, o poder das tropas de um oponente, candidatos à migração), um conversor e o que conta. O resto fica recolhido no fim.", rg01: "⚔️ Rally e Guarnição: nossa própria pesquisa (não é oficial, alguns pontos ainda em teste). O rally luta com os atributos do líder; a guarnição com o defensor de atributos mais fortes. Participantes levam tropas + a habilidade do canto superior direito do PRIMEIRO herói (4 vagas, nível de habilidade maior primeiro, precisa de 4★). Mesmo tipo soma, tipos diferentes multiplicam — Caça ao Urso: 2 Ataque + 2 Letalidade; PvP: 4 tipos diferentes (Ataque, Letalidade, Vida, Dano recebido −). Teste 4 participantes na calculadora.", ws01: "🗂️ Meu espaço: sua página particular. Só você vê — eu nunca leio o que está escrito aqui, nem a IA do site. Toque no título de um cartão para recolhê-lo; toque de novo para abrir.", ws02: "📣 Tudo na linha do tempo do reino que chega antes do 3º KvK a partir de agora. Marque quando já foi anunciado.", ws03: "📨 O que Sparrow enviou para você: marque quando terminar e escreva a resposta embaixo de uma pergunta. (Na página da Sparrow é aqui que ela escreve para você.)", ws08: "👥 Compartilhado comigo: notas e inscrições que outros oficiais compartilharam com você, por pessoa. 📋 copia o texto; ✏️ aparece quando você pode editar. Para compartilhar uma nota sua: ✏️ edite, abra 👥 Compartilhar com e escolha 👁️ pode ver ou ✏️ pode editar para cada pessoa.", ws07: "🏯 Inscrição na Batalha do Santuário: toque no que inscrevemos e nos horários de cada um, depois 📋 Copiar a mensagem curta. Na sexta-feira toque nos horários finais — aparece a segunda mensagem e os ⏰ lembretes são criados. O horário final pode ser qualquer um dos cinco — os apagados são os que não escolhemos.", ws06: "🔮 Prévia de eventos: as prévias oficiais dos próximos eventos na Kingshot Wiki, da mais nova para a mais antiga, com links. Uma nova fica marcada até você marcar como lida.", ws04: "📝 Suas notas: digite e aperte Enter para adicionar, marque quando terminar. ✏️ Editando uma nota, você pode colocá-la em um evento (ela aparece em 🎯 Meus eventos enquanto ele acontece) ou marcá-la como 📋 Texto para copiar (aparece um botão Copiar).", ws05: "🎯 Meus eventos: os eventos pelos quais você é responsável e que estão ativos ou começam em até 2 dias, com as tarefas dos oficiais e os horários (UTC). ✏️ escolhe quais eventos são seus. Marcar uma tarefa aqui também marca em 📅 Eventos (é a mesma marcação). 👥 embaixo de um evento mostra quem mais é responsável e a parte de cada um.", gn01: "📺 Notas de guias: o que vídeos de guias conhecidos dizem de diferente (≠) ou a mais (+) que nossos guias públicos — Alcance da Eternidade, Confronto entre Espadas, Confronto Tri-Aliança, vikings, Postos Avançados, outros eventos — e ideias de outras alianças para a Caça ao Urso. Cada ponto cita o canal; ✓ = nossos relatórios concordam. A maioria das pesquisas também tem um cartão 📺 Dos vídeos de guias.", ma01: "🎓 Mestres (nossa pesquisa, em teste): quem deve evoluir qual mestre primeiro, o que cada um dos quatro dá, onde ajuda, e as gemas por 1% de cada Avanço no Relacionamento.", ls01: "🩹 Perdas em batalha (nossa pesquisa): para onde vão as tropas que caem — perdidas, feridas ou levemente feridas — em cada tipo de batalha, e quando se perde tropa de verdade.", tb01: "🦣 Rallies de Terror: nossa própria pesquisa (não é oficial, ainda em teste). O Poder Recomendado do pop-up do Terror vale para o rally inteiro. Poder do rally ≈ poder de marcha do líder ÷ capacidade de marcha × todas as tropas do rally. 1.5× o Poder Recomendado ou mais = fácil; cerca de 1× = ganha com 20–30% feridos; abaixo de 0.5× = perde. Quase todos os feridos são leves. Teste seus números na calculadora.", vv02: "📄 Salvar em PDF: abre a janela de impressão só com este relatório, em cores claras. Escolha “Salvar como PDF” e você tem um arquivo para mandar a quem não consegue abrir esta aba. A calculadora e a parte “como calculamos” ficam de fora, e o arquivo não mostra o endereço desta página. Sai no idioma em que a página está.", vv01: "🪓 Estudo Viking: nossa própria pesquisa sobre como a Vingança Viking divide abates e pontos (não são regras oficiais; muda conforme testamos). Quem luta (infantaria primeiro, cavalaria só com Emboscador, arquearia quase nunca), como os pontos são divididos (um controle da onda e uma calculadora da sua parte), por que infantaria de nível alto importa, o que enviar, o que não muda seus pontos e o que ainda não sabemos.", bp01: "🐻 Análise do Urso: os relatórios do Urso para oficiais, na mesma página do Urso que 🎯 Pontuação. Os botões no topo alternam entre 👑 Líderes, 🦸 Participantes e heróis e 📈 Tendência. Cada um mostra 🔎 o que observamos, 💡 sugestões e depois as tabelas. Os administradores atualizam os dados com 📥 Atualizar dados (guardado criptografado). 🦸 Participantes e heróis tem os 🦸 conjuntos de heróis do líder: quanto o rally causa com os mesmos atributos (Amadeus / Petra / Peixe Marlin = 1; Zoe / Petra / Quinn 0,70) — multiplique o K do líder por esse número.", bp02: "A página agora mostra só os líderes: por armadilha, os times oficiais A e B com a força K em barras; os não líderes ficam recolhidos embaixo. Os novos números chegam sozinhos depois que um admin apertar 🔑 Ativar (uma vez) em 📥 Atualizar dados.", gr01: "🧭 Ataque vs Defesa: consulta para os líderes — do que um líder de ataque (rally) e um de defesa (guarnição) precisam (heróis, Ferramentas, capacidade, proporção), 🦸 uma comparação de heróis com fotos (cada posição ranqueada para rally PvP, guarnição e Urso, e frente a frente), 🛡️ quais participantes da guarnição rendem mais, ⚙️ quais atributos e equipamentos rendem mais e quem combina com cada lado.", gr02: "🎯 Segundo uso: um participante só usa a habilidade superior direita do primeiro herói, então heróis fracos como líderes podem ser ótimos participantes. A tabela separa por função (dano, guarnição, sem uso; bônus fixo primeiro, por chance depois) e depois herói por herói — ex.: Saul é um dos melhores participantes de guarnição e a habilidade verde dele acelera a construção. ⚠️ = ainda não conferido.", hr02: "📄 Geração 4: os pontos principais e depois ❓ A confirmar — o que os nossos números ainda não checaram, ou onde há duas visões. Por enquanto esta página mostra as Gen 1–4.", hr01: "🦸 Heróis: quão forte é cada herói Gen 1–4 como líder de 🐻 Urso, ⚔️ rally e 🛡️ guarnição (🦸 Comparação), ⚖️ dois heróis lado a lado, 🛡️ quem levar como participante na guarnição e 🎯 para que servem os heróis mais fracos. A direção fica em 🧭 Crescimento.", gr03: "⚖️ Compare dois heróis: escolha a posição de tropa, depois dois heróis e o nível da Ferramenta. As barras mostram quem é mais forte como 🐻 líder do Urso, ⚔️ líder de rally PvP e 🛡️ líder de guarnição, e por quanto. Mesmo modelo da comparação; estrelas no máximo.", gr04: "🌳 Quando escolher uma direção: antes destes marcos (Talismã Nv3, pesquisa fase V, Equipamento do Chefe Épico 3★, mascotes Nv50, Pan Nv60, Valora Nv30, Equipamento do Herói +60 nos principais) suba um pouco de tudo. Depois divide: líder de rally PvP, líder de guarnição, líder do Urso (ramo do líder de rally) ou participante — com as habilidades de mestre e mascote de cada um.", ak12: "A aba tem três abas pequenas: 👑 KvK primeiro (🎯 informações do adversário, 📋 os jogadores nos rankings de todos os reinos que temos, 🔭 Espiar), depois 🏰 Nosso reino (📋 só os rankings do #2189) e 🗡️ Swordland por último (a aliança adversária). Ela abre na que você usou por último.", ak14: "🗓️ Confronto do KvK: a temporada, com quem o jogo nos colocou, a pontuação dos dois reinos em cada dia de preparação e uma caixa — digite qualquer número de reino para ver contra quem ele joga nesta temporada. O adversário entra sozinho na lista diária do 🔭 Espiar, ninguém precisa digitar.", ak05: "🎯 Informações do adversário: 🏰 os dois reinos lado a lado (poder, heróis, tropas, equipamentos, talismãs, mascotes, mestres, crescimento em 7 dias), 📋 os rankings de equipamento em detalhe, 🦸 os heróis deles (nível, estrelas, nível da Ferramenta), 🛡️ as alianças (poder, membros, R4/R5) e 📍 castelos e escudos. Preencha com 🔭 Espiar → Buscar agora. Toque em qualquer nome aqui, nas tabelas de ⚔️ ou na 🎯 Caça para abrir o 🪪 cartão do membro dessa pessoa, com tudo o que já buscamos sobre ela.", tr01: "🧳 Transferência: todos que querem vir para cá. A linha de cima mostra o grupo e o Limite de Poder de Transferência; as três caixas contam as vagas escolhidas (Convite Comum, Abertura das Transferências, Convite Especial). Editores mudam os números em ⚙️ Configurações.", tr02: "➕ Cole uma lista aqui — um jogador por linha, em qualquer ordem: nome, ID de 9 dígitos, TG3 / TC30, poder como 150.4M. Dê uma origem (ex.: SAQ #2188), Adicionar e depois 💾 Salvar.", tr03: "🏰 Importar uma aliança inteira: número do reino + tag da aliança. A consulta adiciona todos os membros com os dados.", tr04: "🔎 Buscar na {MP} preenche todos (a página se atualiza sozinha). Com ID: 1 chamada cada. Sem ID? Ponha o reino na origem (ex.: #2231) e ele procura o nome nesse reino: um achado é preenchido, vários mostram “escolha um”.", tr05: "A tabela mostra só o que a {MP} dá: reino, aliança, ID, TC, poder, 🔴 equip. vermelho, Pontuação de Migração, Prova Mística — mais a vaga e sua nota. Toque no cabeçalho para ordenar, filtre pela origem ou ache um nome. 🎟️ acima do limite = só um Convite Especial traz. ✕ tira a linha. O que foi colado fica guardado e aparece embaixo quando difere.", tr06: "🔴 Equip. vermelho = quantas peças vermelhas de equipamento os heróis do perfil na {MP} usam (vermelhas / todas, em geral 5 heróis × 4). O poder é o da {MP}; o Poder de Transferência do jogo também conta feridos e o Centro de Alistamento.", tr07: "📋 Copiar ou ⬇️ CSV pega as linhas que você vê (depois do filtro e da busca). ⬇️ Excel é uma planilha de verdade: cada lista é uma tabela lado a lado (como a planilha da Milk) no formato da Milk (nome, TC, Prova Mística, poder, 🔴 equip. vermelho dos 10 mais fortes, ID); listas pequenas vão para OTHERS. Para pôr numa Planilha Google: Arquivo → Importar → Inserir nova(s) página(s).", tr08: "↻ numa linha = buscar esse jogador de novo no próximo 🔎. “↻ Atualizar todos os mostrados” marca todas as linhas que você vê (use o filtro antes para escolher um grupo). Depois aperte 🔎 — quem já tem dados não é buscado de novo sem marca.", tr09: "☑️ Marque a caixa à esquerda das linhas (a de cima = todos os mostrados) e coloque a mesma nota em todos (ex.: 🇰🇷 Boo) ou defina a vaga de uma vez. As marcas ficam enquanto você busca, então dá para achar nomes um por um. Depois 💾 Salvar.", cb01: "🏰 Duas listas: a Batalha do Castelo do nosso reino (uma aliança: NXS ou nxs, a escolhida no topo) e a do KvK (as duas alianças + os melhores do reino no 🔭 Scout).", cb02: "👥 Grupos: adicione um grupo, escolha o líder, ⚔️ ataque ou 🛡️ guarnição, marque os níveis de tropa que ele recebe e quantos. Os grupos enchem de cima para baixo; quem sobra vai para o seguinte. Toque num nome para mover o jogador à mão ou marcar 🚫 não vem. As mudanças salvam sozinhas. 📋 Plano, no topo, guarda vários planos com nome. 📋 Copiar dá o texto para o Discord ou o jogo; 📊 copia uma tabela para o Google Sheets, ⬇️ um CSV.", cb03: "📋 Por nível de tropa: cada um no nível mais alto dos seus três tipos. Iguais nos três = só o nome; senão os tipos mais baixos vêm depois do nome. A infantaria decide a ordem primeiro, depois arqueiros (⚔️) ou cavalaria (🛡️).", hn01: "🎯 Lista negra: para o All Out. Verde = o All Out está rolando. A lista é consultada na {MP} quando é salva e quando alguém aperta ↻ Recarregar (sem consulta automática — a {MP} só muda depois de “Update Map”). Só admins, ou quem a tabela 👥 der esta aba.", hn02: "Cada jogador da lista: nome no jogo, aliança, reino, castelo X:Y (toque para copiar) e escudo (🛡️ até …). Todo horário é \"UTC (local)\" — o horário dos dados é o da {MP}, pode ter até 60 minutos. ✏️ ao lado do X:Y: digite um local mais novo à mão — todos veem até a {MP} alcançar. 🧭 Regra: mesmo lugar → use a posição daqui; mudou → veja a {MP} ↗ e ✏️ atualize aqui.", hn03: "➕ Adicione um jogador pelo ID do perfil (e uma nota), ✕ remove. Salva sozinho — a primeira consulta chega em uns 2 minutos.", hn06: "🛡️✏️ A {MP} pode estar horas atrasada (⚠️ ao lado do horário = sem atualização há mais de 2 horas). Corrija o escudo à mão: tempo restante (horas, minutos) ou 🚫 Sem escudo. Todos veem, os ⏰ timers seguem, e dados mais novos da {MP} voltam sozinhos.", hn05: "⏰ Seguir um jogador: toque em ⏰ na linha dele e o fim do escudo vira um dos seus ⏰ timers, com notificação (só neste celular / navegador). Segue os dados mais novos enquanto esta aba está aberta.", hn04: "↻ Recarregar busca os dados mais novos agora; a página também recarrega sozinha a cada minuto. Posições / escudos só mudam depois que alguém aperta “Update Map” no mapa da {MP} (botão 🗺️ em cima) — aperte e depois ↻ Recarregar.", sc01: "Digite o número de um reino e Buscar agora: um job do GitHub lê no {MP} os 20 melhores dele por Pontuação de Migração e os 20 melhores por poder (2–3 minutos; a página atualiza sozinha). A coluna Tropas mostra o nível de cada tipo de tropa (infantaria · cavalaria · arqueiros; TG3 = nível 3 de Adamante) e Heróis mostra os cinco heróis do perfil. A 📊 Lista de membros tem as mesmas duas colunas. Dias seguidos: 2 = a mesma tarefa em dois dias seguidos, cada dia com seu ✅ e lembrete.",
      sc01v: "Os reinos explorados são buscados pelos editores; a tabela abaixo mostra eles.",
      sc02: "Cada chip de reino: 'no ranking' mostra os jogadores dele na tabela abaixo (só neste dispositivo); 'atualizar diariamente' atualiza todo dia — marque para o adversário do KvK; ⟳ busca agora; ✕ remove.",
      sc03: "Ordenar por e ▲/▼ ordenam a tabela; tocar no cabeçalho de uma coluna faz o mesmo. A coluna ordenada fica logo ao lado do nome.",
      sc04: "Os jogadores: poder, TC, Prova Mística, abates, VIP e Pontuação de Migrante. Toque em um nome para abrir o 🪪 cartão do membro. O link abre eles no {MP}.",
      vw01: "📈 Visualizações do site: contagens anônimas de visitantes — sem cookies, sem nomes. Escolha 7 / 30 / 90 dias; ↻ recarrega.",
      vw02: "Visitantes por dia — toque ou passe o mouse numa barra para ver o número.",
      vw03: "De quais guias, idiomas, países, referenciadores e dispositivos as pessoas vêm. Os navegadores dos oficiais não são contados.",
      pm01: "💬 Esta chave permite que oficiais com acesso só leitura respondam num tópico onde foram marcados com @ ou atribuídos.",
      pm02: "Uma linha por oficial: 🟢 último login ou ⚪ nunca. Toque no nome para mudar como ele aparece. Por aba escolha ✏️ Editar, 👁️ Ver ou — Oculta; salva sozinho e vale na hora.",
      pm03: "🔔 escolhe de quais eventos esta pessoa é lembrada no dia em que uma tarefa de oficial vence (ela escolhe a hora em ⏰). Admins sem nada escolhido recebem todos os eventos.",
      pm04: "👁️ Pré-visualizar como mostra a página inteira com os direitos daquele oficial — O 🗂️ Meu espaço dele aparece como ele vê (só leitura). Cada pessoa tem o seu próprio espaço. Sair da pré-visualização no topo traz você de volta. Tornar admin / Remover admin e Remover também ficam aqui.",
      pm05: "+ Adicionar oficial: um nome e o ID do Discord de 18 dígitos. Um oficial novo começa só com Eventos, Quadro e Mapa em 👁️. Restaurar padrões volta para os admins embutidos.",
      pm06: "Mais (dono do site): esquecer a senha neste dispositivo, refazer a configuração, 🔐 a chave de criptografia dos dados dos oficiais.", msgs: "💌 Mensagem dAQUELA Sparrow", pick: "Qual aba você quer que eu mostre?", onlyView: "(você pode ver, não editar)", ro: "Aqui você pode ver, mas não mudar nada.",
      pm07: "🏰 Aliança: NXS + nxs (as duas), NXS ou nxs. Um oficial de uma só aliança abre 🚩 Território e 🐝 Colmeia nessa aliança, sem o botão NXS | nxs. Admins sempre têm as duas.",
      cases: "📁 Casos de membros", chg: "🔎 Mudanças", cb: "🏰 Grupos do Castelo", ws: "🗂️ Meu espaço", events: "📅 Eventos", board: "💬 Quadro", map: "🗺️ Mapa", plan: "🚩 Território", ranking: "📊 Lista de membros", attend: "📋 Presença", post: "📢 Postar", watch: "🕵️ Lista de vigilância", scout: "🔭 Espiar", move: "🐝 Colmeia", hunt: "🎯 Lista negra", attack: "🧾 Dados de batalha", tr: "🧳 Transferência", growth: "🧭 Crescimento", hr: "🦸 Heróis", bearplan: "🐻 Análise do Urso", vv: "🪓 Estudo Viking", rg: "⚔️ Rally e Guarnição", tb: "🦣 Rallies de Terror", ls: "🩹 Perdas em batalha", ma: "🎓 Mestres", gn: "📺 Notas de guias", ms: "🧳 Pontuação de Migração", bh: "🐻 Estudo da Caça ao Urso", iv: "💎 Eficiência de Investimento", research: "🔬 Pesquisas", views: "📈 Visitas", perms: "👥 Oficiais",
      },
    ar: {
      ev04v: "📣 مسودة الإعلان: منشور دردشة اللعبة بالأحداث القادمة وأوقاتنا — المحررون ينشئونه وينسخونه من هنا.",
      ev18v: "كل بطاقة تسرد المهام مع موعدها ⏰ وكلمة «متأخر» بالأحمر؛ العلامات هي تقدم المحررين.",
      ev38: "📋 أدلة اللعبة للأحداث المحددة: افتح واحدًا، حدد الرسائل التي تريدها ثم ＋ أضفها إلى المسودة — انتبه لحد 300 حرف.",
      mp03: "الخريطة. اضغط أي علامة لتحديدها؛ الحلقات تبيّن الخطة — أخضر ✅ محمي، أحمر ⚔️ معرّض، أصفر متقطع 🎯 هدف. اعتراف من ذلك Sparrow: لا تفتح الخريطة كثيرًا، لذا تُحدَّث بين حين وآخر فقط 🐦 هناك ثلاثة أنواع من العلامات — دعني أعرض كل نوع…",
      mp30: "المربعات الملونة هي المستوطنات: اللون هو النوع (ترسانة أسلحة، مخزن الدروع، معسكر التدريبات…)، والرقم هو المستوى، وكل منها يعطي تعزيزًا ما دامت لنا ومحمية. حددت واحدًا — تفاصيله في المربع أدناه.",
      mp31: "◆ القلاع و ● المآوي (F1…، S1…) بلا تعزيز: إنها ما نسجّل فيه لمعركة المأوى، وتعطي نقاط موسم في كل مرحلة. الحلقة 🎯 هدف، و ✅ لنا. بعد تحديد تسجيل هذا الأسبوع في 🗂️ مساحتي، أهداف 🎯 هنا تتبع التسجيل. سأحدد واحدًا…",
      mp32: "👑 قلعة الملك في الوسط، و 🛡️ مقرا [NXS]: مقر [السهول] ومقر [أرض الشر]. اللافتات تتسلسل من مقر إلى الخارج؛ خطوط الأراضي الملونة هي أراضي التحالفات.",
      mp08: "📋 خطة المستوطنات: كل ما نملكه ونريده، محسوب من العلامات التي وُضعت في مربع المعلومات. دعني أمرّ عليها…",
      mp20: "⭐ الأولوية — لقلعة أو مأوى: اختر رقمًا (1 = الأكثر رغبة؛ — يمسحه). 📏 هي المسافة من مقرنا.",
      mp20v: "⭐ الأولوية: الرقم الذي أعطاه المحررون لهذه القلعة أو المأوى (1 = الأكثر رغبة) ومسافته من مقرنا.",
      mp21: "المكافآت والملاحظة: ما يعطيه هذا (من معلومات اللعبة) وما يستحق المعرفة — من امتلكه الأسبوع الماضي، وكم هو متنازع عليه. يُحفظ مع 💾 حفظ الخطة.",
      mp22: "المستوطنات حسب النوع والمستوى، مع التعزيز لكل مستوى؛ ✅ ⚔️ 🎯 تبيّن حالتها في الخطة. اضغط شريحة لتحديدها.",
      mp23: "قواعد اللعبة التي تتبعها المجاميع: النوع نفسه بالمستوى نفسه لا يتراكم، يجب أن يحدّ أراضينا، مستضعف = بلا تعزيز.",
      mp24: "جدول التعزيزات: صف لكل نوع مستوطنة — الآن (كما في اللعبة: المحمي فقط) ومع الأهداف (المملوك + المستضعف + الأهداف).",
      mp25: "🎯 الأهداف: المستوطنات التي نريدها تاليًا. اضغط شريحة لتحديدها على الخريطة.",
      mp26: "✅ لنا · محمي: ما نملكه والتعزيز فعّال، لكل منها ⏱ الوقت حتى يصبح مستضعفًا.",
      mp27: "⚔️ لنا · مستضعف: مملوك لكننا لا نحصل على تعزيز الآن، مع الوقت حتى يصبح محميًا من جديد.",
      mp28: "⚠️ تعارض تعزيز: اثنان لنا بالنوع والمستوى نفسه — يُحتسب فقط المحمي لمدة أطول.",
      mp29: "🏛️ القلاع والمآوي: بلا تعزيزات، لكنها تعطي نقاط موسم في كل مرحلة (مأوى 1، قلعة 2…) — النقاط الآن ومع الأهداف، ثم قائمتا 🎯 الأهداف و ✅ لنا. يمكن تسجيل مأوى واحد وقلعة واحدة فقط في كل مرحلة. الموسم الجديد يمسح هذه العلامات: عند بدء موسم جديد من معركة الملاذ يعود كل ملاذ وحصن بلا علامة — ضع أهداف هذا الموسم من جديد.",
      ev01: "📅 شريط التقويم. مرّره جانبياً: 14 يوماً إلى الخلف و70 يوماً إلى الأمام، بتوقيت UTC. الشريط الممتلئ يعني حدثاً جارياً الآن. ✅ على شريط = شيء على الضباط فعله هذا الأسبوع — اضغط عليه للانتقال إلى تلك المهمة. بقية الأشرطة تفتح مدخل الحدث في الأسفل. أشرطة 🎮 وتواريخ الفعاليات الكبيرة تأتي من تقويم اللعبة نفسه، ويُقرأ مرة كل يوم. 🪖 على شريط Officer Project = نسخة تدريب الجنود (تبدأ يوم الأربعاء؛ تدريب الجنود يمنح نقاطاً مجاناً). كل فعالية في السطر نفسه دائمًا، في مجموعات: 🤝 التحالف، 📈 نقاط أسبوعية، 🎁 أخرى، 🎮 في اللعبة فقط — الفعاليات التي لا تتقاطع تتشارك سطرًا.",
      ev02: "👑 علامات التاج هي مراحل المملكة #2189: أشياء تُفتح كلما تقدّم عمر السيرفر. اضغط على واحدة لرؤية القائمة كاملة.",
      ev03: "👑 قائمة المراحل: كل فتح قادم مع تاريخه وعدد الأيام المتبقية.",
      ev04: "📣 مسودة الإعلان: منشور لدردشة اللعبة بالأحداث القادمة مع أوقاتنا، جاهز للصق. فتحها يكتب النص لك.",
      ev47: "🗂️ عندما ينتظرك شيء اليوم، يعرض هذا الشريط عدد المهام ورسائل Sparrow — اضغط لفتح مساحتي. يعرض تبويب 🗂️ الرقم نفسه باللون الأحمر. لا شيء ينتظر = لا شريط ولا رقم.",
      ev46: "📅 جدول يومي: تُكتب المسودة كجدول — قسم لكل يوم UTC (📅 TUESDAY 12/15 (UTC)) ثم كل فعالية محددة في وقتها: أوقاتنا ⏰ (الأوقات الكثيرة كمدى، مثل 3:00-18:00)، وتذكيرات 🔔 مثل الأوقات النهائية للمعبد، وإغلاق تسجيل بطولة التحالفات وجولاتها، والفعاليات بلا وقت محدد في يوم بدايتها. اختر اليوم أو يومين أو 3 أيام. • سطر لكل فعالية هو القائمة القديمة. معركة المعبد تظهر يوم الجمعة فقط، يوم المعركة.",
      ev05: "إلى أي مدى تنظر المسودة: الأيام الـ3 أو 5 أو 7 القادمة. تغييره يعيد كتابة النص.",
      ev06: "🔄 إنشاء من جديد يتجاهل تعديلاتك ويعيد بناء النص من قائمة الأحداث ومن ⏰ أوقات أحداثنا.",
      ev07: "حدّد الأحداث التي تدخل في النص. يحدّد مسبقاً أكبر عدد يتسع — اللعبة تسمح بـ300 حرف.",
      ev08: "المسودة نفسها. عدّلها بحرية؛ يتحول العداد إلى الأحمر فوق 300 حرف. لا شيء هنا يُحفظ — إنها مساحة مؤقتة.",
      ev09: "📋 نسخ يضع النص في الحافظة. ثم ألصقه في دردشة اللعبة.",
      ev10: "⚙️ حدود القوات: الأرقام المستخدمة في كل مكان تذكرها فيه الأدلة (في اللغات الـ12 كلها) وفي المساعد الذكي. غيّرها هنا عندما تغيّر اللعبة أو التحالف الحد.",
      ev10v: "⚙️ حدود القوات: الأرقام التي تستخدمها الأدلة والمساعد الذكي. المحررون يغيّرونها هنا.",
      ev11: "صيد الدببة — عدد القوات بالضبط للانضمام إلى حشد.",
      ev12: "الحشود الأخرى ومقر التحالف في انتقام الفايكنغ — الحد الأقصى لكل عضو.",
      ev13: "💾 حفظ يكتب الرقمين في الموقع. تعرض الأدلة الأرقام الجديدة خلال دقائق قليلة.",
      ev14: "⏰ أوقات أحداثنا (UTC): الأوقات التي نختارها لأحداث التحالف، وفي أي يوم من الحدث تكون المعركة. قسم هذا الأسبوع في الصفحة الرئيسية و⏰ تذكيرات اللعبة عند الجميع تتبع هذا.",
      ev14v: "⏰ أوقات أحداثنا (UTC): الأوقات التي نختارها لأحداث التحالف. الصفحة الرئيسية و⏰ تذكيرات اللعبة عند الجميع تتبعها؛ المحررون يغيّرونها هنا.",
      ev15: "سطر واحد لكل حدث. اكتب وقتاً أو أكثر، مثل 13:00, 22:00. يوم المعركة = في أي يوم من الحدث يكون القتال؛ 22:00@1, 13:00@3 يحدد يوماً مختلفاً لكل وقت. صيد الدببة له يوم الدب القادم بدلاً من ذلك — غيّره إذا نقلت اللعبة يوم الدب فيتبعه الموقع كله. اكتب اسم التحالف بعد الوقت لتمييزه، مثل 13:00@1 NXS, 22:00@1 nxs — فيذكر جدول اليوم ومسودة 📣 والنظرة العامة لأي تحالف هو.",
      ev16: "💾 حفظ يتحقق من الأوقات (HH:MM) ويكتبها في الموقع. تستخدم التذكيرات الأوقات الجديدة خلال دقائق قليلة.",
      ev45: "🕐 جدول اليوم: اليوم (أو غدًا) مرتبًا حسب توقيت UTC — الفعاليات التي تبدأ، وأوقاتنا ⏰ والتذكيرات 🔔، مع خط ▶ الآن، وما مضى وكم بقي على التالي. وفي الأسفل كل فعالية جارية في ذلك اليوم، وفي أي يوم منها نحن ومتى تنتهي. 🏆 جولات بطولة التحالف تظهر كفترات: 00:00–11:00 يمكن تعديل المسارات، المعركة 11:00 — أثناءها يبيّن سطر ▶ الآن كم بقي.",
      ev44: "🎮 تقويم اللعبة مقابل قائمتنا: ما يعرضه تقويم اللعبة بجانب قائمة أحداثنا. 🆕 = في اللعبة وليست في قائمتنا (شريط 🎮 فقط، بلا أوقاتنا ولا نظرة عامة — أضفه بزر + حدث جديد إن احتجناه)؛ ✅ = في الاثنين؛ 📌 = في قائمتنا لكن تقويم اللعبة لم يعرضه أبدًا.",
      ev17: "📋 نظرة عامة على الفعاليات: كل فعالية في الأسبوع (من الإثنين إلى الأحد، UTC)، مع تواريخها وأوقاتنا، ويومًا بيوم: عمّ هي وماذا تستخدم. هذا الأسبوع / الأسبوع القادم يبدّلان الأسبوع.",
      ev18: "بطاقة لكل فعالية. سطر اليوم مميَّز. مهام الضباط لم تعد هنا — أصبحت في 🗂️ مساحة عملي، تحت 🎯 أحداثي. زر ✏️ تعديل على البطاقة يفتح محرر الفعالية لتعديل رسائل اللعبة والأدلة.",
      ev19: "✏️ تعديل البنود يفتح محرر الحدث مباشرة عند بنود عمله، لتغيّر ما في القائمة.",
      ev20: "📣 منشور اللعبة يكتب تذكيراً بحدث واحد في مسودة الإعلان أعلاه، جاهزاً للنسخ.",
      ev21: "الأزرار الأخرى تنقلك إلى حيث تُنجز المهمة: 📢 كتابة إعلان (تبويب المنشورات)، 📊 فتح الترتيب، 📖 الدليل على الموقع. كل زر 📋 ينسخ هنا مباشرة رسالة من رسائل هذا الحدث داخل اللعبة — دون التمرير إلى القائمة.",
      ev22: "⏱️ تذكيرات المشرفين المؤقتة: أوقات لمرة واحدة، مثل بداية معركة المأوى. يُرسل إشعار قبل 10 دقائق إلى كل من يشمل 🔔 لديه ذلك الحدث. الأوقات بتوقيت UTC.",
      ev23: "للإضافة: اختر الحدث، اكتب ما هو، التاريخ والساعة، ثم + إضافة. حذف يزيل صفاً. يبقى في القائمة فقط حتى تضغط 💾 حفظ.",
      ev24: "💾 حفظ يكتب التذكيرات المؤقتة في الموقع لكل الضباط.",
      ev25: "📋 الأحداث والأدلة داخل اللعبة. + حدث جديد يفتح المحرر لحدث جديد تماماً.",
      ev25v: "📋 الأحداث والأدلة داخل اللعبة: كل حدث مع جدوله والرسائل التي تُرسل في اللعبة.",
      ev51: "🗓️ التسجيل لمناصب KvK: يملأ اللاعبون صفحة منفصلة (الرابط هنا؛ بلغات اللعبة الـ 12، بلا رابط إلى هذا الموقع) بالاسم والمعرّف والتحالف وأوقات الاتصال ولقطتين. افتحها أو أغلقها، أدخل الأرقام المقروءة من اللقطات (أو استورد قائمة Claude)، نزّل كل اللقطات في ملف zip، ثم 📋 إعداد الجدول: اليوم 1 و2 Chief Minister، اليوم 4 Noble Advisor، 30 دقيقة لكل خانة، بترتيب ما سينفقه كل شخص في ذلك اليوم؛ ⬇️ ينزّل الجدول بصيغة CSV (Excel). الذهب الخالص يُحتسب في ترتيب اليوم 1 فقط إذا كان مركز المدينة 30 أو أكثر — يُبحث عن المستوى بالمعرّف ويظهر تحته. عمود «≈ نقاط KvK» هو تقريبًا قيمة كل حقيبة: التسريعات بـ 30 للدقيقة والذهب الخالص بـ 2,000. تحت الجدول، 🏆 ترتيب المدّخرات يعرض من ادّخر أكثر؛ ⬇️ ينزّل ملف Excel واحدًا فيه الجدول والترتيب. «➕ عناصر أخرى» في كل صف لبقية ما يمنح نقاط KvK (ميثريل، قطع العتاد، مطارق الحدادة، شعارات المتخصص، الشظايا، علامات الترويض…).", ev50: "📊 قيمة الموارد مقارنة بـ KvK (Strongest Governor، Alliance Brawl، Armament Competition، Officer Project): افتحها لترى لكل يوم العناصر المجانية والمورد الأفضل قيمة والجدول الكامل — نقاط الفعالية ونقاط KvK والقيمة (الفعالية ÷ KvK؛ كلما زادت كان الإنفاق هنا أفضل). الفعاليات ذات النسختين تعرض نسخة هذه المرة.", ev48: "📖 أدلة اللعبة: اضغط لفتح رسائل هذه الفعالية. كل مربع رسالة واحدة (اللعبة تحدّ الطول) — 📋 انسخها وأرسلها واحدة تلو الأخرى. التعديل في 🗂️ مساحتي (✏️ يصلح رسالة واحدة فقط). من يرسل النموذج مرة أخرى بلا لقطات يغيّر إجاباته فقط: اللقطات والأرقام تبقى.",
      ev52: "✅ أي تعزيز يعمل في أي فعالية: افتحه لترى في كل فعالية للتحالف هل تعمل مكافأة المدينة وسعة الانتشار ومهارات الحيوان الأليف وجزيرة الواحة ومهارات الملك وامتيازات المنصب ومكافأة الإقليم ومكافآت المستوطنة وتسريع الزحف. △ تعني أنه يعمل لكن ليس في الحشد. المصدر جدول للمجتمع الكوري ولم نختبره بأنفسنا.",
      ev49: "⚙️ الإعدادات: ما يتغير نادرًا — ⏰ أوقات فعالياتنا، ⚙️ حدود القوات في الأدلة، 🎮 تقويم اللعبة مقابل قائمتنا، والتصدير لـ Claude.",
      ev26: "فعاليات أخرى: التي ليست في نظرة هذا الأسبوع (بلا تواريخ ثابتة أو ليست هذا الأسبوع، مثل قواعد التحالف). اضغط على واحدة لرؤية دليلها.",
      ev27: "📋 نسخ ينسخ تلك الرسالة وحدها.",
      ev28: "✏️ بجانب رسالة يعدّل تلك الرسالة فقط، في مكانها.",
      ev29: "✏️ تعديل في الأسفل يغيّر الحدث كله: التواريخ، بنود العمل، إضافة الرسائل أو إزالتها. التغييرات تُحفظ في الموقع لكل الضباط. دعني أفتحه…",
      ev30: "اسم الحدث ورمزه التعبيري. يُعدَّل الاسم باللغة التي تستخدمها.",
      ev31: "يتكرر بجدول ثابت: حدّده وأدخل اليوم الأول (UTC)، عدد الأيام بين كل تكرار، وكم يوماً يستمر. 📅 يفتح منتقي التاريخ.",
      ev32: "ملاحظة: تظهر في القائمة، مثل الأوقات.",
      ev33: "دليل على الموقع: يربط الحدث بأحد الأدلة العامة (زر 📖).",
      ev34: "بنود العمل للضباط: كل صف مهمة فيها 'الأيام قبل (−) أو بعد البداية'، ساعة 'حتى' اختيارية، ووقت تذكير 🔔 دقيق اختياري (UTC، مثل 22:30 — يُنبَّه الضباط الذين يتلقون تذكيرات هذه الفعالية في ذلك الوقت بالضبط) والنص. المربعان يضيفان زر 📢 إعلان أو 📊 الترتيب إلى تلك المهمة. + بند عمل يضيف صفاً، ✕ يزيل واحداً. 👤 التذكير فقط لـ: حدّد مسؤولين ولن يتلقى التذكير غيرهم، يرسله الخادم إلى هواتفهم (بلا إعداد من جهتهم).",
      ev35: "الأدلة داخل اللعبة: مربع واحد = رسالة دردشة واحدة، مع عنوان. + رسالة يضيف واحدة، ✕ يزيلها.",
      ev36: "حذف الحدث يزيله للجميع (يسألك أولاً).",
      ev37: "💾 حفظ يكتب الحدث في الموقع لكل الضباط؛ إلغاء يغلق دون حفظ.", ev42: "📤 لـ Claude (تراه Sparrow فقط): ينسخ فعاليات الأسابيع الأربعة القادمة وأوقاتنا والمهام (✅ منجزة / ⬜ مفتوحة) ورسائل اللعبة كنص، بعد فك التشفير على هذا الجهاز، لتلصقه في محادثة Claude. بلا بيانات أعضاء.", ev43: "📅 رموز التاريخ: اكتب {date:+N} في دليل اللعبة فيتحول إلى تاريخ بداية أقرب جولة لهذه الفعالية + N يوم، مثل \"Nov 5\" (UTC؛ يمكن أن يكون N سالبًا، {date:-1} = اليوم السابق). أزرار النسخ وقائمة الفعاليات و📤 لـ Claude تعرض التاريخ الحقيقي؛ ويحتفظ المحرر بالرمز فيبقى صحيحًا في كل جولة.", ev39: "⭐ المهمة المستحقة اليوم تُضاء وتنتقل بطاقتها إلى الأعلى. إذا كان لها دليل لعبة مرتبط، فزر 📋 في سطرها نفسه: اضغط وانسخ والصق في اللعبة.", ev40: "📥 لصق من Claude (تراه Sparrow فقط): الصق NXS-PATCH الذي كتبته محادثة Claude، واضغط 🔍 فحص لترى كل تغيير (المهام وأدلة اللعبة)، ثم ✅ حفظ. لا يتغير شيء قبل الحفظ.", ev41: "📋 اختر دليل اللعبة الخاص بهذه المهمة. في يومها تُضاء المهمة ومعها زر نسخ ذلك الدليل. يمكن ربط المهمة بعدة أدلة (ig كقائمة): زر نسخ لكل دليل بالترتيب تحت مربع اختيار واحد، وكل زر ينسخ رسالته (اللعبة تحد الطول فتبقى منفصلة). في المحرر، اختيار دليل في آخر قائمة يضيف قائمة أخرى.",
      cg01: "🔎 التغييرات: اختر سجل «قبل» وسجل «بعد» (اليوم ووقت القراءة). يبدأ بآخر سجل قبل إعادة الضبط اليومية وأحدث سجل. «مَن» يبدأ بالمملكة كلها، ويمكن قصره على NXS + nxs أو توسيعه إلى كل المتابَعين.", cg02: "الحدث: اختر حدثًا فتبقى في القائمة فقط اللاعبون الذين تغيّر سجلهم في الأجزاء التي تدخل فيها موارد KvK لذلك الحدث، والأكبر تغيّرًا أولًا. أحداث الأيام المختارة تظهر أولًا؛ وعند اختيار أحدها يصبح «قبل» آخر سجل قبل بدايته. «عرض» يقصرها على جزء واحد.", cg03: "سطر لكل لاعب بما تغيّر: مركز المدينة أو مستوى القوات بالبرتقالي، ثم كل جزء تدخل فيه موارد KvK مع الفرق. قوة القوات والأبحاث لا تظهر في القائمة؛ المباني ومستوى مركز المدينة يُحتسبان فقط من مركز المدينة 30، ومستوى القوات فقط من T10. وتحته المقادير الدقيقة: كل جزء قبل ← بعد مع الفرق، والبطل أو القطعة التي تغيّرت. اضغط على اسم لبطاقة قبل / بعد كاملة: الأرقام الرئيسية، القوات، القوة حسب الجزء، الأبطال وعتادهم، عتاد الحاكم. أرقام مقروءة فقط — بلا تقييم.", mc01: "📁 حالات الأعضاء: جدول واحد للوقائع التي تخصّ الأعضاء — مَن، ماذا حدث، مَن يتابعها، وما النتيجة. الأرقام في الأعلى تعدّ كل الحالات، غير المغلقة، والتحذيرات المرسلة. يراها المسؤولون فقط، ولا يُعطى شيء منها للذكاء الاصطناعي.", mc02: "➕ حالة جديدة: اكتب اسمًا أو معرّفًا واختر اللاعب (أو اكتب الاسم والمعرّف يدويًا)، اختر الفئة، اكتب ما حدث، وأضف لقطات الشاشة. إذا كان للاعب حالة لم تُغلق بعد فستظهر أولًا مع مَن يتابعها، حتى لا يكرّر أحد العمل نفسه.", mc03: "صفِّ حسب الوضع أو المتابِع، أو ابحث عن لاعب. الحالات غير المغلقة تبقى في الأعلى.", mc04: "اضغط على صف لفتحه: حدّد الوضع، المتابِع (🙋 سأتابعها أنا)، هل أُرسل التحذير، وأضف تحديثات مع لقطات. كل تغيير يضيف سطرًا إلى السجل — لا شيء يُمحى. تظهر حالات اللاعب الأخرى في الأسفل، وعدد التحذيرات يُحسب تلقائيًا (التذكير لا يُحسب).", mc05: "✍️ لصق الترجمات (Sparrow فقط): انسخي النصوص التي لم تُترجم بعد إلى اللغات الخمس دفعة واحدة لـ Claude، ثم الصقي الكتلة التي يعيدها واستخدميها. علّمي «انسخ كل النصوص» لإعادة الترجمات الخاطئة.",
      bd01: "💬 اللوحة مخصصة للتخطيط معاً، بـ 中文 وEnglish وPortuguês والعربية و한국어. ↻ يعيد التحميل.",
      bd02: "📋 مهام لك: الأشياء المسندة إليك أو التي ذُكرت فيها بـ@. اضغط على واحدة للانتقال إلى ذلك المنشور.",
      bd03: "+ موضوع جديد يبدأ نقاشاً. دعني أفتح النموذج…",
      bd03v: "الضباط للعرض فقط يمكنهم قراءة كل موضوع. النشر يحتاج إلى حقوق التعديل — أو أن تُذكر بـ@ أو تُسند إليك مهمة، إذا سمح المشرفون بالرد في هذه الحالة.",
      bd04: "عنوان الموضوع (عمّا يدور) ورسالتك. تبقى المسودات على هذا الجهاز حتى ترسل.",
      bd05: "@ يدرج إشارة: اختر ضابطاً أو @all (القائمة هي جدول 👥 الضباط). يعرض الموضوع لهم وسم 📣. اسمك أنت (و @all) يظهر بلون مختلف لتجده بسهولة بين الأسماء. إذا بقيت رسالة على «قيد الترجمة»، اضغط 🔁 ترجم مرة أخرى تحتها.",
      bd06: "📋 إسناد إلى يحوّل الرسالة إلى مهمة للأشخاص الذين تختارهم؛ يحصلون على زر ✅ تم.",
      bd07: "🖼️ يرفق صوراً (حتى 4؛ لصق صورة يعمل أيضاً). علامة [[img]] تبيّن مكانها في النص.",
      bd08: "نشر يرسلها فوراً — النص الأصلي فقط، بلا انتظار. إلغاء يخفي النموذج ويحتفظ بالمسودة.", bd08t: "🌐 ترجمة للجميع: فعّلها فتُترجم الرسالة إلى اللغات الخمس في الخلفية (تظهر فوراً وتتغير عند الانتهاء). غير مفعّلة افتراضياً وتُحفظ على هذا الجهاز. بدونها يرى القارئ «🌐 ترجمة إلى …» تحت المنشور ويترجم لغته فقط — وتُحفظ الترجمة للجميع.", bd08e: "عند تعديل رسالة: نفس خانة 🌐 بجانب زر الحفظ. إذا فُعّلت تُترجم الرسالة من جديد بعد الحفظ؛ وإذا لم تُفعّل لا يُترجم شيء وتبقى الترجمات السابقة كما هي، ومن يقرأ ترجمة يرى تنبيهاً بأن الرسالة عُدّلت مع زر 🔁 لإعادة الترجمة.",
      bd09: "المواضيع، الأحدث نشاطاً أولاً: من بدأه، عدد الرسائل، آخر تحديث. نقطة حمراء = تغيّر منذ آخر مرة فتحته؛ 🔨 تم القرار = قرار مثبّت. اضغط للفتح — دعني أفتح واحداً…",
      bd09k: "🗄️ المحذوفات (للمشرفين): الرسالة أو الموضوع المحذوف يُحفظ 400 يوم — افتح هذه البطاقة واضغط ↩︎ استعادة لإرجاعه. ويحفظ الخادم نسخة من اللوحة كلها مرة يوميًا. وإذا فشل الإرسال يبقى نصك في الخانة؛ لا يضيع شيء.",
      bd10: "← كل المواضيع يعود إلى القائمة.",
      bd11: "كل بطاقة هي رسالة واحدة، بلغتك. عرض الأصل يكشف ما كُتب فعلاً؛ الصور تُفتح بملء الشاشة عند الضغط عليها.",
      bd11r: "😀＋ التفاعلات: اضغط لاختيار رمز لهذه الرسالة. تظهر التفاعلات كأزرار صغيرة مع عدد — اضغط واحدًا لإضافة تفاعلك أو إزالته، واضغط مطولًا لترى من تفاعل. لا يُرسل إشعار: عندما يفتح صاحب الرسالة هذه الصفحة في المرة التالية يظهر تنبيه صغير لثانيتين يقول من تفاعل.",
      bd12: "🔨 تعيين كقرار يجعل هذه الرسالة نتيجة الموضوع: تحصل على إطار 🔨، وسطر صغير 🔨 تحت العنوان ينقلك إليها. مسح القرار يزيل العلامة.",
      bd12p: "📌 التثبيت: \"📌 تثبيت الموضوع في الأعلى\" يُبقي هذا الموضوع أعلى قائمة المواضيع (يظهر 📌 قبل عنوانه). ولكل رسالة أيضًا \"📌 تثبيت\": الرسائل المثبّتة (حتى 5) تظهر كسطور صغيرة 📌 تحت العنوان مباشرة — لما يجري العمل عليه الآن. اضغط واحدة للانتقال إليها؛ و✕ يلغي تثبيتها. ⬆️ اجعلها وصف الموضوع (في كل رسالة عدا الأولى): تصبح تلك الرسالة وصف الموضوع تحت العنوان، ويبقى الوصف القديم في الأسفل كرسالة عادية. الرسالة المثبّتة تنتقل أيضًا إلى أعلى الردود، تحت وصف الموضوع مباشرة.",
      bd12s: "🗂️ المواضيع الفرعية: الموضوع الكبير يمكن أن يضم عدة نقاشات. تظهر هنا — المفتوحة أولًا و🔨 المحسومة أخيرًا — و➕ موضوع فرعي جديد يضيف واحدًا. لوضع موضوع موجود هنا، افتحه واختر \"نقل إلى داخل…\". قائمة المواضيع تعرض المواضيع الكبيرة فقط.",
      bd12o: "▲ ▼ لترتيب يدوي: بين المواضيع المثبّتة في القائمة، وبين المواضيع الفرعية هنا (قيد النقاش يبقى أولًا والمحسومة أخيرًا). أما \"نقل إلى داخل…\" فشيء آخر — يضع موضوعًا داخل موضوع كبير.",
      bd12c: "☑️ بانتظار القرار: ما يجب أن يحسمه هذا الموضوع، كل بند في سطر. اكتب سطراً واضغط ➕ إضافة. ضع علامة عند حسمه — يظهر من علّمه؛ و✍️ يضيف نتيجة قصيرة. ✏️ يغيّر نص السطر. ✕ (مرتين) يزيل السطر. القائمة تعرض العدد مثل ☑️ 3/9. كل من يستطيع النشر يستطيع فعل ذلك. 🌐 ترجمة إلى … تحوّل كل البنود إلى لغتك دفعة واحدة.", bd12a: "🟢 قيد النقاش: ضع علامة على الموضوع الذي ما زال يحتاج نقاشًا. تظهر له شارة 🟢 في القائمة ويأتي أولًا بين المواضيع الفرعية؛ ويمكن أن يكون أكثر من موضوع قيد النقاش معًا. تحديد 🔨 قرار يزيل العلامة. الرسالة الأولى في الموضوع هي وصفه وتبقى دائمًا تحت العنوان مباشرة.",
      bd13: "✏️ تعديل و🗑️ حذف يظهران على رسائلك أنت فقط. الحذف يسأل مرتين؛ حذف الرسالة الأولى يحذف الموضوع كله.",
      bd14: "✅ تم: عندما تكون رسالة مهمة لك، علّمها كمنجزة هنا (↩︎ لم يتم يتراجع عن ذلك).",
      bd15: "مربع الرد، مع نفس أدوات @ و📋 إسناد إلى و🖼️. رد يرسله.",
      bd15v: "الرد يحتاج إلى حقوق التعديل — إلا إذا ذُكرت بـ@ أو أُسندت إليك مهمة هنا وسمح المشرفون بذلك.",
      hp03: "🔄 الخطة: «🔒 على هذا الجهاز فقط» مسودتك. «➕ مشاركة كخطة» تعطيها اسمًا ويفتحها كل ضابط لديه صفحة 🚚 الانتقال من هذه القائمة؛ التغييرات تُحفظ تلقائيًا. ✏️ إعادة تسمية / 🗑️ حذف. بدون حق التعديل تكون للعرض فقط.",
      hp01: "📐 خطة تلقائية: حمّل CSV من Kingshot Mapper للخلية الجديدة (المدن، الفخاخ، المقر، لافتاتك، الموارد، العوائق). يحسب الموقع طريقين إلى المقر الجديد — من مقرنا الحالي والأقصر (متقطع؛ 🔀 للتبديل) — ويقسم اللافتات إلى المرحلة 1 (جهة BT2) / المرحلة 2، ويفحص الجبال والبحيرات ومناطق منع البناء والموارد والتحالفات الأخرى، ويحسب حد 285 وأقرب حصن، ويرسمها كما في اللعبة مع جدول تحتها.", hp02: "✏️ غيّر ما تشاء: اختر قلمًا (⚫ طريق، 🟡 المرحلة 1، 🟠 المرحلة 2، 🧽 إزالة، 🏯 نقل المقر) واضغط الخريطة — تتحدث الأرقام والجدول فورًا. ↩️ تراجع، 🔄 الطريق مجددًا، ⬇️ صورة (PNG) أو CSV، و➡️ استخدمها كخطة الانتقال تضعها في 🧭 خطوات الانتقال.",
      mv08: "✋ ضع الأعضاء في الخطة: اضغط مكانًا متقطعًا على الخريطة ثم اسمًا من «بلا مكان بعد» (أو اكتبه) — ينتقل إلى أقرب مكان فارغ تالٍ لتملأ الصف بسرعة. «أفرغ هذا المكان» يزيل الاسم. ثم 💾 احفظ. اضغط على راية من الخطة لتحريكها (X / Y) أو إزالتها من الخطة. حاليًا يدويًا — للتوزيع التلقائي اسأل Sparrow.",
      mv11: "👆 اضغط مدينة فوق مكان مخطط: ترى من كان مخططًا هناك (الشخص الذي تغيّره) ومن يجلس هناك الآن — “👤 تعديل …” يفتح ذلك الشخص.",
      mv12: "📌 ابقوا حيث أنتم: كل عضو منا مدينته على أحد أماكن الخلية يأخذ ذلك المكان (مخططًا له أم لا) — تتغير الأسماء فقط ولا تتحرك الأماكن. خارج الأماكن المخططة لا يُحسب. يتبع BT1 / BT2 جهة المكان (من لديه الاثنان يبقى). تظهر قائمة للتأكيد، ثم 💾 احفظ.",
      mv13: "🏠 علّم خطوة المقر بعد نقله: من بعدها يصبح المقر الجديد مقرنا في 🗺️ الخريطة وهنا (إلغاء العلامة = عودة المقر القديم).",
      mv21: "🏰 المربعات البيضاء الباهتة هي التحالف الآخر (nxs عند تخطيط NXS، و NXS عند تخطيط nxs): المدن والرايات والمقر وفخاخ الدب. هي للعرض فقط — بدّل NXS | nxs لتخطيط الآخر.",
      mv22: "🤝 فخ الدب المشترك: الفخ الذي يستخدمه التحالفان (BT3 لـ NXS و BT1 لـ nxs). قائمة واحدة بأعضاء NXS المحددين BT3 وأعضاء nxs المحددين BT1 حسب القوة. 📋 ينسخها.",
      at20: "🚪 سجّل ثم غادر: من تم اختيارهم لفعالية ثم غادروا التحالف قبلها. لم يعودوا يختفون بصمت عند تحديث القائمة — يبقون في الخطة (يظهرون تحت سطر التسجيل في 📊 القائمة) وفي القائمة هنا مع 🚪، ومن أكّد حضوره يُحسب عليه غياب. هذا الجدول يحفظهم برقم اللاعب ويذكر أين هم الآن (nxs / NXS أو آخر تحالف شوهدوا فيه).",
      at21: "🗄️ نسخة احتياطية (للمشرفين فقط): ينسخ الخادم كل قوائم الحضور مرة يوميًا ويحتفظ بكل قائمة محذوفة. افتحها لترى القوائم المحذوفة أو المتغيرة واضغط استعادة (مرتين).",
      at22: "🚫 القائمة السوداء للغياب: كل من غاب عن معركتين أو أكثر، كل الفعاليات معًا (Legion 1 و2 في اليوم نفسه مرة واحدة؛ المعذورون والبدلاء لا يُحسبون)، مع الأيام. ويظهرون بعلامة 🚫 قائمة سوداء في 📊 القائمة أيضًا.",
      rt01: "🧭 اضغط على مستوطنة أثناء التخطيط وهذا الزر يحسب الرايات الناقصة للوصول إليها للتحالف المختار في الأعلى: أقل عدد من الرايات الجديدة انطلاقًا من الإقليم المتصل اليوم، مع الالتفاف حول الجبال والبحيرات ومناطق منع البناء ونقاط الموارد وأقاليم التحالفات الأخرى. الرايات القائمة أو المخططة على الطريق تُستخدم. يظهر الطريق على الخريطة بالبنفسجي بترتيب البناء — لا يتغير شيء حتى تضغط ➕ أضف إلى الخطة. وتغيّر فحص الرايات أيضًا: ترتيب الضغط على الرايات لم يعد مهمًا، والتلامس عند الزاوية يُعدّ اتصالًا، والراية المخططة غير المتصلة لا تُحسب في جدول الموارد.",
      fm21: "🐝 يظهر هذا المربع عندما تكون رايات من خطة نقل خلية nxs مدرجة هنا كقائمة مع أن خطوات النقل لم تُعلَّم فيها كمبنية. الرايات غير المبنية يجب ألا تكون في قائمة القائمة: وإلا حسبها الإقليم ونقاط الموارد وفحص الرايات. الزر يزيلها؛ والراية التي تُعلَّم كمبنية في 🐝 الخلية ← خطوات النقل تُحسب قائمة تلقائيًا، كما في NXS.",
      fm20: "🚩 الرايات المخططة — فحص: رايات nxs المخططة تُفحص تمامًا مثل رايات NXS. كل راية تعرض عدد المربعات التي تضيفها وتحذيرًا إذا لم تكن متصلة بإقليم nxs (غير فعالة، ولا تتصل بها الرايات التالية)، أو كانت داخل أرض NXS أو تحالف آخر، أو فوق جبل أو بحيرة أو نقطة موارد أو منطقة محظورة. الرايات ذات التحذير تُرسم بالبرتقالي على الخريطة؛ اضغط الإحداثيات للذهاب إليها.",
      wt05: "🏰 قائمة المراقبة منفصلة لكل تحالف: الأعضاء وسجلّهم (تاريخ الانضمام، الأسماء السابقة، القوة والقتلى عبر الوقت) وقائمة المغادرين تخص التحالف المكتوب في هذا الشريط. قوائم التحالفات الأخرى والملاحظات مشتركة بين الاثنين. سجلّ nxs يبدأ من يوم بدء التتبع.",
      wt04: "🏰 الخريطة نفسها للتحالفين، لكن من يملك ماذا منفصل: علامات ✅ / 🎯 على المواقع والحصون والمعابد، والمؤقتات، وأولويات ⭐، ومجموع التعزيزات بالأسفل تخص التحالف المكتوب في هذا الشريط. للتبديل استخدم مفتاح 🏰 NXS | nxs في الشريط العلوي.",
      wt03: "🏰 بطاقات القادة منفصلة لكل تحالف: عند اختيار NXS في الشريط العلوي ترى مصائد NXS، وعند اختيار nxs ترى مصائد nxs. المصيدة المشتركة بين التحالفين بطاقة واحدة تظهر للطرفين (المصيدة 3 عند NXS والمصيدة 1 عند nxs).",
      wt02: "🏰 هذه الصفحة منفصلة لكل تحالف: قائمة الأعضاء والخطط وجدول المعركة وقوائم الحضور هنا تخص التحالف المكتوب في هذا الشريط. للتبديل استخدم مفتاح 🏰 NXS | nxs في الشريط العلوي — يُعاد تحميل الصفحة فلا يختلط شيء بين التحالفين.",
      wt01: "🏰 مفتاح واحد لصفحة الضباط كلها: NXS أو nxs. تبويبات 📊 القائمة و📋 الحضور و🚩 الأراضي و🐝 الخلية (التي تحتها خط ملوّن) تعرض التحالف المختار هنا. وبجانبه تنبيه حين يكون التبويب ببيانات NXS فقط.",
      mv23: "🏰 هذا الشريط يوضّح دائماً أي تحالف تخطّط له: NXS (بنّي) أو nxs (أزرق مخضرّ). للخريطة إطار باللون نفسه، وعند الحفظ يُذكر التحالف الذي حُفظت له الخطة.",
      pl03: "🧰 صف أدوات واحد فوق الخريطة. الصفحة تتبع مفتاح 🏰 NXS | nxs في الشريط العلوي (الصفحة تسمّي التحالفين برمزيهما): بطاقة الموارد والقوائم بالأسفل تخص ذلك التحالف، بالجداول نفسها للطرفين (الآن وما تغيّره الخطة). ثم اختر ما يضعه الضغط — لافتة NXS للبناء، أو عنصراً للأكاديمية (مقر، لافتة، فخ الدب، مدينة)، أو لافتة تحالف آخر — ثم اضغط على الخريطة أو اكتب X و Y. ما تحدده يظهر مباشرة تحت الخريطة. التداخل يُضبط لكل لافتة على حدة (⬆ في الأعلى / ⬇ في الأسفل)؛ وفي الطبقة نفسها يبقى المربع لـ NXS. فحص اللافتات وإعادة الترتيب الكبرى وإيقاف عقدة موارد (اضغط عليها وطبقتها ظاهرة) تعمل للتحالف المختار — NXS أو nxs. حيث يتداخل التحالفان تُلوَّن المربعات فوق اللافتات بلون من يملكها: أخضر = nxs، أزرق = NXS. لتحديد شيء اضغط على وسطه (مربع اللافتة أو المبنى)؛ يُختار الأقرب إلى إصبعك. ما يُغطّى لا يظهر، ما عدا وسط عناصر التحالف المختار؛ والتسميات تبقى دائماً في الأعلى. 🏠 يعرض على هذه الخريطة مدن الأعضاء وفخاخ الدب وخطة الخلية (اضغط لمعرفة صاحبها). غيّر X أو Y في المربع تحت الخريطة فيتحرك العنصر المحدد فوراً. العنصر المحدد تحيط به حلقة صفراء على الخريطة.",
      pl01: "🚩 الأراضي: كل تخطيط اللافتات هنا، على نفس خريطة 🗺️ الخريطة. صفحة 🗺️ الخريطة تعرض هذه الخطة فقط عندما يكون مفتاح 📡 هنا مفعّلاً. الضغط على مبنى هنا يعرض ماهيته فقط — حالته تُضبط في 🗺️ الخريطة. المربعات الداكنة = الأرض التي يشغلها المبنى (المستوطنة 3×3، الحصن / المعبد 6×6)؛ الخط البرتقالي المتقطع = المنطقة حوله التي لا تُوضع فيها لافتة (15×15 / 60×60).", pl02: "🏫 قائمة الأكاديمية (للمرجع): أعضاء الأكاديمية مع الرتبة والقوة والمركز والمدينة — تُجلب مرة يومياً ولا تُخلط بقائمة NXS. اضغط على إحداثية للانتقال إليها.",
      mp62: "🎯 أهداف نبني نحوها: المستوطنات التي وضعت عليها 🎯 هدف ولم تلمسها راياتنا بعد، مع عدد الرايات الناقصة. اضغط على واحدة لحساب مسار الرايات. عندما تصل الرايات تتحول تلقائيًا إلى 🔗 يمكن أخذها. يمكنك هنا أيضًا وضع 🎯 أو إزالته من مربع المستوطنة.", mp61: "🌾 nXs صارت مزرعتنا: راياتها ومقراتها تبقى على الخريطة (زيتوني، متقطع) وتحتفظ بمربعاتها، فخطط NXS و nxs تتجنبها. لا يُخطَّط لها شيء. اضغط على إحدى راياتها لتحديدها وإزالتها، أو أضف واحدة بإحداثيات X و Y. القائمة تحتها تعرض المستوطنات المتصلة بـ nXs (🔵 NXS أيضًا، 🟢 nxs أيضًا). بطاقة nxs فيها القائمة نفسها لـ nxs (⏳ = فقط بعد بناء الرايات المخططة).", mp40: "🏫 الأكاديمية (nxs): تحالفنا الثاني على الخريطة نفسها باللون الأخضر. اختر ما يضعه الضغط — مقر [السهول] أو مقر [أرض الشر]، راية قائمة، راية للبناء، فخ الدب (الآن أو مخطط) أو مكان مدينة — ثم اضغط على الخريطة أو اكتب الإحداثيات. اضغط على عنصر للأكاديمية لتحديده: تصحيح إحداثياته، إزالته، تسجيل راية 📌 للإزالة، أو تعليم راية / فخ مخطط كمنجز. التداخل كما في اللعبة: الراية الأسبق بناءً تملك المربع — اختر لمن الأرض القائمة الأسبق ومن يبني الرايات المخططة أولًا؛ المربعات المتداخلة تصبح زرقاء قوية (NXS) أو خضراء قوية (الأكاديمية). تتحقق البطاقة من أن كل فخ دب داخل أرض الأكاديمية وتعرض عقد موارد الأكاديمية الآن وبعد خطته. 💾 احفظ الخطة لتبقى. أي شيء يوضع على جبل أو بحيرة أو عقدة موارد يصبح أحمر مع ✕ ويُدرج ضمن ما لا يمكن بناؤه. ويمكن إعطاء كل مقر أو لافتة للأكاديمية — وكل لافتة لـ NXS — طبقة خاصة عند تداخل الطرفين: ⬆ في الأعلى (بُني أولاً) أو ⬇ في الأسفل.", mp39: "🌾 عقد مواردنا الآن: كم نملك من كل نوع وكم تعطي في الساعة، للمقارنة مع مستودع التحالف في اللعبة. إن كانت عقدة في الحقيقة لتحالف آخر (تداخل)، فعّل طبقة ذلك المورد أعلاه واضغط على العقدة في الخريطة — تظهر عليها ✕ حمراء ولا تُحسب بعدها في أي مكان؛ اضغط مرة أخرى أو اضغطها في القائمة هنا لإعادتها. 💾 احفظ الخطة لتبقى.", mp38: "🌾 ما إن تحتوي الخطة على رايات للبناء (🚩) أو للإزالة (📌) حتى يظهر هنا جدول صغير يبيّن أثرها على عقد مواردنا: الآن، بعدها، الفرق، والفرق في الساعة — لـ🍞 الخبز و🪵 الخشب و🪨 الحجر و⛏️ الحديد وللمجموع. يتحدّث مع كل تغيير. وتحته: عدد الرايات قبل وبعد، وعقد الموارد لكل راية، وكم عقدة تجلبها كل راية إضافية (الراية وحدها تمسك 1 على الأكثر).", mp37: "📌 للإزالة: اضغط إحدى راياتنا على الخريطة ثم 📌 أريد إزالتها — تأخذ إطارًا أحمر متقطعًا و✕ وتنضم إلى القائمة هنا كي لا تُنسى. فحص الرايات يحسبها كأنها غير موجودة. عند إزالتها فعلًا اضغط 🗑️ تمت الإزالة. 💾 احفظ الخطة لتبقى الملاحظات.", mp36: "🌾 عقد الموارد: اضغط 🍞 خبز أو 🪵 خشب أو 🪨 حجر أو ⛏️ حديد لإظهار ذلك النوع على الخريطة كلها (لون لكل نوع). اضغط مرة أخرى للإخفاء.", mp35: "🔄 إعادة ترتيب شاملة: تُبقي فقط الرايات التي تمسك أماكن المدن وفخاخ الدب والمستوطنات والوصلات، وتعيد ترتيب كل الرايات الأخرى لأكبر عدد من عقد الموارد بالأنواع التي نستهلكها وقرب مقرنا. تعرض الوضع الحالي مقابل الجديد، وأي الرايات تُزال وأين تذهب، الأفضل أولًا — خطة تُعدَّل يدويًا (✕ على عقدة ثم أعد الحساب).", mp34: "🌾 فحص الرايات للمملكة كما هي الآن: بمقراتنا وكل الرايات القائمة، يسرد الرايات غير اللازمة (إزالتها لا تُفقد مدينة أو فخ دب أو عقدة موارد أو مستوطنة أو اتصالًا) وأين تضيف الرايات الإضافية أكثر عقد الموارد، الأفضل أولًا. تظهر إطارات حمراء وأرقام برتقالية على الخريطة، ويمكن إضافة المقترحة مباشرة إلى 🚩 مخطط الرايات. 🔀 ويسرد أيضًا الرايات التي يمكن تحريكها حتى 6 مربعات لتضم عقد موارد أكثر دون فقدان شيء، و🧹 الرايات التي تتداخل كثيرًا مع غيرها ولا تمسك عقدة — مقاطع طريق تستحق إعادة الترتيب. وتعرض النتيجة أيضًا عدد كل نوع لدينا: 🍞 خبز، 🪵 خشب، 🪨 حجر، ⛏️ حديد. عند تفعيل ⚖️ تذهب الرايات الإضافية أولًا للأنواع الأكثر نقصًا مقارنةً بتكلفة الراية (خبز 33 : خشب 33 : حجر 22 : حديد 12) وللأماكن الأقرب إلينا. 🧵 ويشير أيضًا إلى خطوط الرايات البعيدة التي لا تمسك شيئًا لنا، مع ما تمسكه الآن وما تجلبه الرايات نفسها قرب مقرنا (بنفسجي على الخريطة). 🔁 ويسرد أيضًا الرايات التي تمسك فقط نوعًا لدينا منه الكثير ويمكن إعادة بنائها في أحد المواضع الإضافية — بالعدد نفسه من الرايات. يمكنك تحديد أبعد مسافة عن مقرنا (وسط مدننا) لراية جديدة؛ وتعرض البطاقة أيضًا الأنواع التي ما زالت متاحة ضمن هذه المسافة. زر ✕ بجانب الاقتراح يستبعد عقدة يملكها تحالف آخر ويعيد الحساب. «الأكثر طلبًا الآن» يتيح اختيار نوع واحد (مثل 🪵) ليُطلب أولًا. 🎯 النسبة الصارمة توقف إضافة رايات لنوع بلغ حصته (33 : 33 : 22 : 12).", mv03: "🌾 فحص الرايات: يجد في خطة الانتقال الرايات التي لا تحتاجها الخطة (إزالتها لا تُفقد مكان مدينة أو فخ دب أو عقدة موارد أو مستوطنة أو اتصالًا) ويعرض أين تضيف الرايات الإضافية أكثر عقد الموارد، الأفضل أولًا، لتختار «رايات قليلة إضافية مقابل موارد أكثر». على الخريطة: الأحمر = غير لازمة، البرتقالي = مقترحة. المحررون يطبّقون بضغطة ثم 💾 حفظ. 🔀 ويسرد أيضًا الرايات التي يمكن تحريكها حتى 6 مربعات لتضم عقد موارد أكثر دون فقدان شيء، و🧹 الرايات التي تتداخل كثيرًا مع غيرها ولا تمسك عقدة — مقاطع طريق تستحق إعادة الترتيب. وتعرض النتيجة أيضًا عدد كل نوع لدينا: 🍞 خبز، 🪵 خشب، 🪨 حجر، ⛏️ حديد. عند تفعيل ⚖️ تذهب الرايات الإضافية أولًا للأنواع الأكثر نقصًا مقارنةً بتكلفة الراية (خبز 33 : خشب 33 : حجر 22 : حديد 12) وللأماكن الأقرب إلينا. 🔁 ويسرد أيضًا الرايات التي تمسك فقط نوعًا لدينا منه الكثير ويمكن إعادة بنائها في أحد المواضع الإضافية — بالعدد نفسه من الرايات. يمكنك تحديد أبعد مسافة عن مقرنا (وسط مدننا) لراية جديدة؛ وتعرض البطاقة أيضًا الأنواع التي ما زالت متاحة ضمن هذه المسافة. زر ✕ بجانب الاقتراح يستبعد عقدة يملكها تحالف آخر ويعيد الحساب. «الأكثر طلبًا الآن» يتيح اختيار نوع واحد (مثل 🪵) ليُطلب أولًا. 🎯 النسبة الصارمة توقف إضافة رايات لنوع بلغ حصته (33 : 33 : 22 : 12).",
      mv20: "🐝 NXS / nxs: لدى nxs (2189 nxs) خطة خلية خاصة بها مثل خطتنا — المواقع من قائمة nxs اليومية، وأماكنها وعلامات BT1 / BT2 خاصة بها (BT2 لديهم = BT3 لدينا). علامات NXS فيها مربع BT3 للمصيدة المشتركة. المخطط الذي يضم التحالفين يُقسم حسب الوسم على كل عنصر (NXS / nxs)؛ والملف الذي لا تحمل راياته وسمًا فقط يُقسم عند Y 704. 📍 تحديث المواقع يعمل لـ nxs أيضًا (يُستخدم فورًا، لا حاجة للحفظ).", mv00: "📘 قواعد ونصائح الخلية: أين يمكن وضع المقر (ليس على الأرض الخصبة)، وكيف تتصل اللافتات، والحدود، وترتيب الانتقال. اضغط للفتح.", mv01: "🖱️ تفتح الخريطة على المقر الجديد. 🌾 تظهر عقد الموارد أيضًا: الإطار الأخضر = 3 من 4 مربعات على الأقل (75%) داخل إقليم الخطة فتُحسب لنا؛ العدد أسفل الخريطة. 🔍 － / ＋ (أو Ctrl + العجلة، أو القرص بإصبعين) للتكبير والتصغير. اسحبها بالفأرة؛ تبقى في مكانها بعد كل تغيير، وتُحفظ التغييرات تلقائيًا بعد ثوانٍ. 🐝 الخلية: خريطة واحدة للانتقال كله — الأعضاء في أماكنهم الآن (👥 المواقع) والخطة مرسومة فوقها: المربعات المتقطعة = المدن المخططة، اللافتات المرقّمة = الطريق (R)، لافتات الخلية المبكرة (P)، المرحلة 1 (S1) والمرحلة 2 (S2)، المقر / فخاخ الدب المتقطعة = المكان الجديد، ✖ = لافتة تحالف آخر يجب إزالتها. للمشرفين فقط، أو لمن يمنحه جدول 👥 هذه الصفحة.", mv09: "📍 أين الجميع الآن: بعد انتقال الأعضاء افتح خريطة {MP} واضغط Update Map، ثم 📍 تحديث المواقع — نحو 10 ثوانٍ، مواقع القلاع فقط (لا القائمة كلها). تُظهر القائمة من انتقل وإلى أين (✅ = في مكانه الجديد)؛ ✅ استخدم هذه المواقع يحفظها في 👥 مواقع الأعضاء، فتُعلَّم الجدول والخطوات وحدها. انضم أحد أو غادر؟ أولًا 🔄 حدّث القائمة الآن (نحو 5 دقائق).", mv02: "🧭 خطوات الانتقال: الخطة بالترتيب — الطريق، اللافتات المبكرة / الإزالة، نقل المقر، المرحلة 1، أعضاء جهة BT2، المرحلة 2، أعضاء جهة BT1، فخاخ الدب في النهاية. ▶ يعلّم الخطوة الحالية. تظهر ✅ تلقائيًا عندما تُظهرها الخريطة؛ اضغط عنصرًا لتعليمه ثم 💾 احفظ. عدد اللافتات مقابل 285 في الأسفل. اللافتات المعلّمة هنا تُحتسب قائمة في 🗺️ الخريطة أيضًا.", mv03b: "🐻 BT1 / BT2: في جدول الانتقال، المربعان بجانب كل اسم هما فخ الدب 1 (يسار) وفخ الدب 2 (يمين). تتحول الصفوف المحددة وأماكنها على الخريطة إلى الأزرق (BT1) أو البرتقالي (BT2)؛ والقائمتان فوق الجدول فيهما 📋 نسخ. يعرض الجدول أيضًا المركز / TG والقوة. نفس علامات 📊 قائمة الأعضاء → 🐻 مجموعات BT. وأسماء «بلا مكان بعد» (عند الضغط على مكان) مقسّمة أيضًا إلى BT1 / BT2.", mv10: "📤 تصدير CSV: ينزّل الخطة مع كل عضو في مكانه كملف Kingshot Mapper (مدن بأسماء، فخاخ الدب، المقر، اللافتات). افتحه في ksmapper.pages.dev للانتقال القادم أو حمّله هنا مجددًا. ⇄ تبديل BT1 / BT2 يبدّل رقمي فخّي الدب في الخطة (علامات BT للأعضاء تبقى). 🖼️ حفظ كصورة يصنع PNG واضحًا للخطة (الأسماء، X,Y، الفخاخ، المقر) لنشره في Discord. 🌐 إظهار / 🙈 إخفاء يفتح أو يخفي الصفحة العامة «📍 أين مكاني؟» (مخفية حتى تفتحها). نصيحة: اضغط مدينة أو مكانًا على الخريطة لترى الاسم و X:Y والمركز / TG بجانبه.", mv03: "جدول الانتقال: موقع كل عضو الحالي X:Y ← المكان الجديد (اضغط للنسخ). تظهر ✅ تلقائيًا عندما يطابق موقعه في 👥 مواقع الأعضاء (بالأسفل) المكان الجديد. فعّل «من لم ينتقل بعد فقط» لترى من تبقّى.", mv04: "✓ انتقل: علّمها يدويًا عندما ينتقل أحدهم، ثم 💾 احفظ.", mv05: "➕ إضافة / تغيير مكان: اكتب الاسم وX Y — يصبح مكانه القديم فارغًا. اضغط مكانًا فارغًا في القائمة لملء X Y.", mv06: "تحميل خطة الانتقال: ملف CSV المُصدَّر من Kingshot Mapper (المدن بأسماء الأعضاء؛ ملف .json يعمل أيضًا). «إزالة الخطة» تمسحها. المخطط الجديد يُبقي الأسماء الموضوعة (نفس X Y)؛ ومن اختفى مكانه يعود إلى «بلا مكان بعد».", mv07: "💾 حفظ: اكتب اسمك واحفظ، ليرى باقي الضباط الذين لديهم هذه الصفحة نفس الخطة.",
      mv27: "🏳️ المنطقة المظللة على الخريطة هي الأرض التي نملكها فعلًا الآن — مأخوذة من 🚩 الأراضي، مع طبقات «بُني أولاً / لاحقاً». يعرض هذا السطر مواقع المدن في الخطة التي ليست كلها على أرضنا (الأرض الفعلية + رايات الخطة التي لم تُبنَ بعد). وعدد الموارد يُحسب بالأرض نفسها.",
      mp63: "🗂️ قائمة الطبقات: كل راية ومقر لـ NXS و nxs يتداخل مع التحالف الآخر، سطر لكل واحد. اختر ⬆ بُني أولاً / عادي / ⬇ بُني لاحقاً من هنا مباشرة — دون البحث عنه على الخريطة. السطر تحت كل عنصر يبيّن من يملك المربعات المشتركة بالطبقات الحالية.",
      mp64: "🧼 الأرض فقط: يخفي كل شيء آخر ويلوّن كل مربع بلون واحد لمن يملكه الآن — أزرق NXS، أخضر nxs، رمادي للمزرعة أو غيرها — بلا إطارات وبلا أسماء. الرايات مربعات صغيرة داكنة، والمخططة مربع رفيع متقطع. اضغط مرة أخرى للعودة إلى الخريطة الكاملة.",
      mp65: "📣 نص لدردشة اللعبة: سطر لكل هدف 🎯 (مأوى / قلعة). اكتب وقت معركة كل واحد (UTC) فيعرض المربع الوقت والاسم المختصر (S12، F2)، وبين قوسين المسافة عن مقرنا بالكيلومتر والمدة التقريبية للزحف كنطاق: من عضو لديه تعزيز سرعة التحالف فقط (تقنية التحالف ونُزل المغامرين التي نحتلها) إلى عضو لديه قليل من التعزيز الخاص به. «نسخ» يجهّزه للصق في اللعبة. الأوقات تخص يوم معركة هذه المرحلة (مكتوب فوق الخانات) وتُمسح عند بدء المرحلة التالية. خانة الوقت نفسها موجودة أيضًا في المأوى / القلعة نفسها: اضغط عليه في الخريطة، ضع عليه 🎯 هدف، واكتب الوقت هناك. الأوقات خمسة أزرار — 03:00، 09:00، 13:00، 14:00، 17:00 UTC، وهي الساعات التي تعرضها اللعبة — وبجانب كل واحد العد التنازلي كما يظهر في اللعبة لتطابقه بنظرة؛ اضغط للاختيار واضغط مرة أخرى للمسح. «آخر» لأي وقت غيرها.",
      mp66: "⏰ لمن لديه ✏️ في 📅 الفعاليات: الأوقات التي تكتبها تصبح تذكيرات ⏱️ تلقائيًا، قبل كل واحد بـ 10 دقائق، دون كتابتها مرة أخرى في الفعاليات. هذا السطر يخبرك متى حُفظت. و🧭 تحته يقارن، بترتيب الوقت، بين الوصول إلى الهدف التالي من الهدف السابق أو من المدينة.",
      mv28: "🎯 ضبط الأماكن: اضغط مكانًا مخططًا لنقله (اكتب X Y) أو حذفه، أو — عندما يجلس أحدهم على بُعد مربع — انقله إلى حيث يجلس الآن. اضغط مدينة عضو ليست على أي مكان لجعل ذلك الموضع مكانًا مخططًا. يظهر في الصفحة العامة «أين مكاني؟» فقط من هم على مكان مخطط، فخطّط الأماكن المهمة فقط.",
      mv26: "🐻 تغيّرت المجموعة؟ بعد تغيير علامة BT1 / BT2 لعضو، يظهر إطار وردي على الخريطة (مع المجموعة الجديدة) لكل عضو ما زال مكانه في جهة المصيدة الأخرى، وهذا السطر يسرد الأسماء — هذه الأماكن التي تحتاج تغييرًا. انتبه: 📌 يجعل العلامات تتبع الأماكن من جديد، فغيّر الأماكن أولًا. في NXS المكان الأقرب إلى BT3 (المصيدة المشتركة مع nxs) يُحسب BT3.",
      mp45: "✏️ غيّروا أسماءهم: أعضاء على الخريطة باسم قديم (وجدناهم برقم اللاعب وسجل الأسماء في 🕵️ قائمة المراقبة). «✏️ استخدم الأسماء الجديدة» يغيّرها هنا وفي خطة النقل، فيبقى مكانهم المخطط لهم.", mp40: "👥 مواقع الأعضاء: منطقتنا كما في اللعبة — مدينة كل عضو وفخاخ الدب والمقر. اضغط مدينة (أو ابحث عن اسم) لترى X:Y وزر النسخ. 📍 يعيدك إلى مقرنا الآن، و🧭 إلى المقر الجديد.", mp33: "⬇️ تنزيل الإحداثيات: كل اللافتات التي تعرضها الخريطة الآن (الملف + تعديلات الضباط) والمخططة 🚩، بصيغة CSV لـ Kingshot Mapper. NXS = تم التحقق في اللعبة، NXS? = تقدير، plan = لم تُبنَ بعد. الزر الثاني يحفظ لافتات 🏴 التحالفات الأخرى (التسمية = اسم التحالف).", mp41: "📋 الصق المواقع لإضافة أو نقل الأعضاء (سطر لكل عضو: الاسم X Y) ثم 💾 احفظ. البرتقالي = اسم غير موجود في القائمة.", mp01: "الطبقات: الكل، 📋 الخطة فقط (المستوطنات التي لها حالة في الخطة فقط)، 🛰️ الأراضي (مجمّعة من لقطات شاشة الضباط — نفس اللون = نفس التحالف)، ثم شريحة لكل نوع مبنى. الضغطة الأولى على نوع تعرض ذلك النوع فقط؛ الضغطات التالية تبدّل.",
      mp02: "+ و− للتكبير والتصغير (القرص أو عجلة الفأرة يعملان أيضاً)؛ اسحب للتنقل.",
      mp04: "مربع المعلومات لما هو محدد: الاسم، المستوى والتعزيز، من يمكنه التنافس عليه، إحداثيات X/Y — نسخ يضعها في الحافظة.",
      mp05: "أزرار الحالة: 🎯 هدف، ✅ لنا · محمي، ⚔️ لنا · معرّض، ✕ مسح. تغيّر الخطة في الذاكرة — اضغط 💾 حفظ الخطة بعدها.",
      mp05v: "المحررون يحددون الحالة هنا (🎯 هدف، ✅ محمي، ⚔️ معرّض)؛ أنت ترى النتيجة في الخطة بالأسفل.",
      mp06: "⏱ المؤقت: بعد التحديد كمحمي أو معرّض، اكتب العد التنازلي المعروض في اللعبة (d h m) ثم ضبط المؤقت — تقلب الصفحة بعدها محمي ⇄ معرّض من تلقاء نفسها. إزالة المؤقت يمسحه. المستوطنة 🎯 الهدف أو 🔗 التي يمكن أخذها لها مؤقت أيضًا: اكتب كم بقي حتى تصبح مستضعفة. NXS و nxs يشتركان في ساعة واحدة لكل مستوطنة: الوقت الذي يُضبط أو يُمسح في تحالف يظهر في الآخر أيضًا. الهدف المستضعف الآن يحصل على حلقة برتقالية مع ⚔ على الخريطة، والهدف 🎯 الذي له مؤقت يدخل أيضًا في تذكيرات 📍. 🎮 منذ 2026-12-07 لا تحتاج للكتابة غالبًا: كل 10 دقائق تقرأ الصفحة من اللعبة من يحتل كل مستوطنة وعدّادها، وهذا يستبدل ما كُتب يدويًا. اضغط على مستوطنة لترى سطر 🎮: المحتل، محمية أو مستضعفة، والوقت المتبقي.",
      mp06v: "⏱ العد التنازلي حتى التبديل التالي محمي ⇄ معرّض، عندما يكون المحررون قد ضبطوا مؤقتاً.",
      mp07: "⭐ أولوية المآوي والقلاع: حدد قلعة أو مأوى على الخريطة واختر رقماً (1 = الأفضل)، مع مكافآته وملاحظة. تعرضها هذه القائمة بالترتيب؛ اضغط على صف لتحديده.",
      mp07v: "⭐ أولوية المآوي والقلاع، كما رتّبها المحررون (1 = الأفضل)، مع المكافآت والملاحظات. اضغط على صف لتحديده.",
      mp09: "الدورة: كم ساعة تبقى المستوطنة محمية، ثم مستضعفة (الافتراضي 72 س / 24 س). المؤقتات تتبعها.",
      mp09v: "الدورة: الساعات التي تبقى فيها المستوطنة محمية، ثم مستضعفة — المحررون يضبطونها؛ المؤقتات تتبعها.",
      mp10: "💾 حفظ الخطة يكتب كل شيء — الحالات، المؤقتات، الأولويات، اللافتات — في الموقع لكل الضباط؛ يُسجَّل اسمك في آخر من حفظ. تراجع عن التغييرات يعيد آخر نسخة محفوظة.",
      mp11: "🏛️ شرح معركة المأوى: كيف تتراكم التسجيلات عبر المراحل، مع مثالين لاستراتيجيتين.",
      mp12: "🚩 خطة اللافتات: كل لافتة تحالف تستولي على 7×7 بلاطات ويجب أن تلامس أراضي مرتبطة بالمقر أصلاً، لذا تتسلسل اللافتات واحدة بعد أخرى. البلاطات الزرقاء = أراضٍ جديدة، الحمراء = تخص غيرنا أصلاً. اللافتات الداكنة تم التحقق منها في اللعبة؛ الفاتحة مقروءة من لقطة شاشة وقد تنحرف بلاطة أو اثنتين.",
      mp13: "🚩 اضغط على الخريطة للوضع: شغّله، كبّر واضغط على بلاطة لوضع لافتة مخططة — أو اكتب X / Y ثم + إضافة.",
      mp14: "أزرار الطبقات: ⛰️ العوائق / ممنوع البناء، 🏳️ لافتاتنا. لافتات التحالفات الأخرى لا تظهر حاليًا.",
      mp15: "الضغط على الخريطة يضع: لافتتنا المخططة، أو لافتة 🏴 / مقر 🏯 لتحالف آخر عندما تكون رأيته في اللعبة.",
      mp16: "اللافتات المخططة، بالترتيب (تُستولى البلاطات بترتيب القائمة): صحّح X/Y، نسخ الإحداثيات، ↑ للأعلى، إزالة. الضغط على لافتة في الخريطة يتيح لك تعليمها ✅ مبنية أو 🗑️ مهدومة. ثم 💾 حفظ الخطة.",
      mp16v: "اللافتات المخططة، بالترتيب؛ نسخ يعطيك الإحداثيات. المحررون يضيفونها وينقلونها.",
      mp17: "📍 خريطة المدن من {MP}: كل مدينة في المملكة مع تحالفها ودرعها. اعرضها هنا أو افتحها في تبويب جديد — المواقع من آخر مسح لهم، لذا قد يكون عمرها أسابيع.",
      mp18: "🎁 مكافآت القلاع والمآوي: ما يعطيه كل منها في كل مرحلة، القوة الموصى بها، وأي المباني تعطي أي مكافأة من مكافآت المأوى.",
      mp18s: "🏛️ اقتراح تقسيم المآوي: صفحة تُرسل إلى NAP. المأوى الذي بحوزة التحالف يُسجَّل تلقائيًا من جديد، ويمكن إضافة واحد فقط في كل مرحلة، لذلك تعرض الصفحة مسارًا: من يأخذ أي مأوى في كل مرحلة من المراحل الثماني، ومن يسجّل في مأوى جديد، وكم من المكافآت مفيد (التسريعات، تعزيزات 12 ساعة، الناقل المتقدم). يمكن تغيير العلامات فتتغير الأرقام.", mp18e: "✏️ تحديث المكافآت: قد تتغير المكافأة الخاصة لكل حصن / مأوى في كل جولة. اختر مكافأة كل واحد وكميتها من شاشة مكافآت المعركة في اللعبة (✍️ أخرى لمكافأة جديدة) واحفظ — يراها كل الضباط مع من حدّثها ومتى. املأ أيضًا الموسم والمرحلة (مثل الموسم 3 المرحلة 5/8): لكل مرحلة مكافآتها. يعرض محدد المرحلة أي مرحلة — مرحلة هذا الأسبوع افتراضيًا؛ والمرحلة التي لم يطابقها أحد تعرض جدول Kingshot Wiki (📖) حتى يحفظ أحد قائمة اللعبة (✅).",
      mp18g: "🎁 ما سنحصل عليه: مكافأة كل حصن / مأوى مستهدف، للمرحلة المختارة في بطاقة المكافآت (مرحلة هذا الأسبوع افتراضيًا).",
      mp19: "قوائم المباني حسب النوع والمستوى. كل شريحة تحدد ذلك المبنى على الخريطة — تماماً كالضغط على العلامة.",
      rk31: "🔁 من يغيّر التحالف: من تم اختياره في خطة يبقى في قائمة تلك الخطة بعد انتقاله بين NXS و nxs — يأتي صفّه من قائمة التحالف الآخر ويظهر «→ NXS» أو «→ nxs» بعد الاسم. الخطط التي لم تختره لا تعرضه. الترتيب إعداد واحد للتحالفين على هذا الجهاز.",
      rk01: "📋 الخطة: 🔒 على هذا الجهاز فقط يبقي التحديدات والجدول في هذا المتصفح. الخطة المشتركة 🔄 هي نفسها لكل ضابط — التحديدات والأوزان وأحجام المجموعات وجدول المعركة تتزامن خلال ثوانٍ — وتبويب الحضور يبني قائمة كل تاريخ منها.",
      rk02: "↩️ تراجع يعود خطوة خطوة عبر آخر التغييرات (التحديدات، الأوزان، الجدول). في الخطة المشتركة يكون التراجع مشتركاً أيضاً.",
      rk02x: "⬇️ تصدير بيانات الأعضاء (للمشرفين فقط): يحفظ على هذا الجهاز ملفًا واحدًا ببيانات أعضاء NXS و nxs لحساب قوة الحشد خارج الموقع. لا يُرفع أي شيء.", rk02r: "🗂️ استعادة الخطط (للمشرفين فقط): كل خطة على الخادم مع كل حفظ — حتى المحذوفة. اضغط خطة واختر نسخة (الوقت، من حفظ، عدد المحددين، الردود، صفوف الجدول) ثم «استعادة»؛ تصبح الخطة الحالية للجميع. تُحفظ حتى 1000 نسخة لكل خطة. 📜 حفظ GitHub القديم: الخطط قبل 10/30 — اختر حفظًا ثم استورد خطة كخطة مشتركة جديدة.", rk03: "+ خطة مشتركة جديدة: أعطها اسماً (مثل Legion 1) واختر ما إذا كانت تبدأ بالأشخاص المحددين الآن. إعادة التسمية وحذف يعملان على الخطة المفتوحة؛ 🕘 الإصدارات يعيد الخطة إلى أي حفظ سابق. و📱 هناك يعيد أيضًا جدول المعركة الذي عُدّل أخيرًا على هذا الجهاز إن لم يصل إلى الخطة.",
      rk03s: "💾 المربع في أعلى الشاشة يبيّن حفظ الخطة المشتركة: ✅ تم الحفظ · الوقت، ⏳ جارٍ الحفظ، أو ⚠️ لم يُحفظ بعد — عندها يبقى التغيير على هذا الجهاز ويُرسل مجددًا تلقائيًا (حتى بعد إعادة التحميل)، فلا تغلق الصفحة. كل حفظ يرسل ما غيّرته فقط، فلا يلغي ضابطان يعدّلان معًا عمل بعضهما.",
      rk03v: "الخطط المشتركة ينشئها المحررون؛ يمكنك فتحها هنا ومتابعتها.",
      rk04: "✏️ من يمكنه التعديل: كل الضباط، أو فقط الأشخاص الذين يختارهم المنشئ (المنشئ والمشرفون يمكنهم دائماً).",
      rk05: "① طريقة الترتيب: ملاءمة قوة الفرقة (قوة الفرقة التي تعرضها شاشات الكتيبة في أرض السيوف، مقدّرة من نقاط الهجرة) أو الأوزان، حيث تحدد الإحصاءات وتعطي كلاً منها وزناً. الملاحظة تشرح المعادلة.",
      rk06: "الأوزان: حدد الإحصاءات التي تُحتسب وأعط كلاً منها نسبة مئوية — لا يلزم أن يكون مجموعها 100.",
      rk07: "② المشاركون والترتيب: حدّد أشخاص هذه الفعالية هنا — القائمة نفسها ترتّبهم. تحديد الكل يحدد القائمة كاملة؛ مسح يفرغها.",
      rk08: "ألصق قائمة تسجيل: اسم في كل سطر أو مفصولة بفواصل، الزخارف لا تهم. تحديد هؤلاء اللاعبين يطابقهم مع قائمة الأعضاء ويحددهم؛ الأسماء التي لم يجدها تُعرض في قائمة.",
      rk09: "البحث عن اسم يصفّي الجدول؛ المحددون فقط يعرض المحددين؛ الفرز حسب الترتيب (مفعّل افتراضيًا) يضع المحددين بترتيبهم مع المركز في #، والبقية بعدهم. الضغط على عنوان عمود يرتّب حسبه.",
      rk10: "كل من تم تحديده يدخل الترتيب والتوزيع — لم نعد نسأل من سيحضر. قائمة الأعضاء. المربع الأيسر = أساسي (يدخل الترتيب)؛ المربع الأيمن = بديل (يُعرض كبديل، لا يدخل الترتيب، ويستورده الحضور كبديل). الضغط في أي مكان من الصف يحدده؛ صف الرتبة يحدد الرتبة كلها؛ اضغط على رأس عمود للفرز. الضغط على الاسم نفسه يفتح 🪪 بطاقة العضو: الأساسيات، الأبطال مع العتاد (التحسين + صقل التخصص، الأحمر = عتاد أحمر)، نقاط KvK، نتائج الأحداث، تغيّر القوة وترتيب المملكة. X1 / X2 / X3 بعد الاسم = مرات الغياب المسجلة في تبويب 📋 الحضور (برتقالي من 2، أحمر من 3).",
      rk11: "استخدم أول N فقط: مجموعات ③ وجدول ④ يأخذان أول N من الترتيب فقط؛ الصفوف بعدهم تبهت. فارغ = الجميع.",
      rk12b: "🐻 مجموعات BT: اضغط لإظهار مربعين بجانب كل اسم — الأيسر = فخ الدب 1، والأيمن = فخ الدب 2. تتحول الصفوف المحددة إلى الأزرق (BT1) أو البرتقالي (BT2)، وتظهر قائمتان مع 📋 نسخ. الجميع يرى نفس العلامات؛ اضغط مرة أخرى للإخفاء.",
      rk12: "📋 نسخ القائمة: اختر من (الترتيب كله، أول N، من يمكن تسجيلهم فقط، أو من لم يرد فقط)، وأي أعمدة (المركز، الاسم، ID، الرد، الأرقام، النقاط، البديل) والتنسيق — نص، أو جدول للصق في Google Sheets / Excel، أو جدول Discord محاذى. عاين قبل النسخ؛ تُحفظ اختياراتك.",
      rk14: "③ مجموعات الحدث: اضغط ⚔️ مواجهة أرض السيوف فيُقسَّم الترتيب إلى مهاجمين ومدافعين ومنضمين — أو 🔱 صراع التحالف الثلاثي لفرقه الأربع من خطة التحالف (حسب جدول Milk: الفريق 1 = ‏#1، 3، 6، 8، 11 · الفريق 2 = ‏#2، 4، 7، 9، 12، 14 · الفريق 3 = ‏#5، 10، 13، 15، 16 · الفريق 4 = الباقون؛ المؤكدون فقط). نصيحة: خطة 🔄 مشتركة منفصلة تُبقي الاختيارات مستقلة. الخريطة بجانب 🔱 هي خريطة الصراع المرقّمة A / B / C (نفسها للنسختين). في خريطة 🔱 اختر زاويتنا هذه المرة (من شاشة صراع التحالف الثلاثي في اللعبة: الأزرق أعلى اليسار، الأحمر أعلى اليمين، البنفسجي في الأسفل) فتضع الخريطة US على زاويتنا و CLOCKWISE / COUNTER-CLOCKWISE على العدوين؛ ⬇️ ينزّلها للنشر.", rk14t: "🔱 جدول معركة صراع التحالف الثلاثي: «🔱 مسودة الخطة» تملأ المراحل الأربع من خطة التحالف بالفرق 1–D من ③ — صف لكل فريق ومهمته (بلا قادة؛ اللاعبون في المرحلة العليا فقط): A وB عكس عقارب الساعة، وC مع عقارب الساعة (19، 28، 30)، وD المراكز الداخلية 31، 27؛ في معبد المد يدخل D أولًا وB ثانيًا وA أخيرًا (الأقوى آخرهم)، ويبقى C للدفاع عن الحامية 24. يمكن تغيير كل شيء بعدها.", rk01s: "💾 احفظ الآن: يحفظ ما على شاشتك بالضبط (الاختيارات والإعدادات وجدول المعركة كله) في الخطة المشتركة، فوق ما كان محفوظًا. التغييرات تُحفظ تلقائيًا أيضًا؛ استخدمه عندما تريد التأكد.", rk01e: "🎯 الحدث: اختره مرة لكل خطة (⚔️ أرض السيوف أو 🔱 التحالف الثلاثي) — تتغير مجموعات ③ وجدول ④ تلقائيًا، وتتذكره الخطة للجميع.", rk17e: "«الجدول لـ:» كل جدول لحدث واحد — ⚔️ أرض السيوف أو 🔱 التحالف الثلاثي. الجدول الفارغ يتبع الحدث المختار في ③؛ والممتلئ لحدث آخر يعرض تنبيهًا ويسأل قبل التبديل. زر «📢 ضع هذه الخريطة في الإعلان المنشور» تحت خريطة 🔱 يغيّر خريطة إعلان 🔱 المنشور فقط: النص والجدول والرابط تبقى.",
      rk15: "المهاجمون / المدافعون: كم من كل منهم، مأخوذون من أعلى الترتيب؛ الباقون جميعاً منضمون. نفس الأرقام تحرّك ④.",
      rk16: "نسخ النتيجة ينسخ المجموعات كمنشور Discord؛ الخريطة الصغيرة تفتح خريطة أرض السيوف.",
      rk17: "④ جدول المعركة: من يهاجم أو يدافع عن أي مبنى، في كل مرحلة. اختر شخصاً من القائمة، ثم اضغط على مربع لوضعه فيه (اسحب على الحاسوب)؛ × يزيل.",
      rk17v: "④ جدول المعركة: من يهاجم أو يدافع عن أي مبنى، في كل مرحلة. يمكنك قراءته ونسخه؛ التعديلات تبقى على هذا الجهاز فقط.",
      rk18: "إعداد الجدول: المراحل (مفصولة بفواصل — أعد تسميتها أو أضفها أو أزلها)، أرقام المباني وأسماؤها المقترحة، أي الأعمدة تظهر وما أسماؤها، والأسماء المختصرة (تحذف الزخارف مثل 亗 وNexus).",
      rk19r: "⚔️ نتائج المعارك (تحت خريطة Swordland): آخر معركة تظهر تلقائيًا، واختر غيرها من القائمة. ➕ إضافة نتيجة: ارفع شاشة النتيجة من اللعبة، تُقرأ الأرقام لتراجعها، اختر الفيلق واحفظ. وهناك عرضان: 🔍 معركة واحدة، و📊 الكل الذي يعدّ في كل سطر كم مرة تأخرنا ويضع المعارك جنبًا إلى جنب: ✅ / ❌ يبيّن إن كان لنا أكثر أو أقل من ذلك الخصم في كل سطر، و⚠️ يعلّم الأسطر التي تأخرنا فيها في أكثر من نصف المعارك.",
      rk19p: "👤 مهام خاصة: لمن يظهر في كل المباني تقريباً (مثل مدافع يتنقل لكل حشد)، اكتب مهمته هنا مرة واحدة بدل كل صف. 🧩 يضع الجمل عن هذا الشخص هنا تلقائياً.", rk19n: "🧩 توزيع ملاحظة طويلة: الصق الملاحظة كاملة وكل جملة تذهب إلى ملاحظة المبنى أو الشخص أو المرحلة التي تذكرها (والباقي إلى 📌 التذكيرات). راجع الأماكن ثم ضعها في الجدول.", rk19x: "🔭 الاستطلاع والتنسيق (أرض السيف): اخترهم هنا تحت الدبابات. مثل الدبابات هي مهمة إضافية: يبقون في ترتيبهم وفي مبناهم في الجدول، ويظهرون في الصورة والنصوص وExcel والإعلان مع ما تكتبه تحت أسمائهم.", rk19k: "🔥 الدبابات (أرض السيوف): اخترهم هنا. يبقون في الترتيب ويحتفظون بمهمتهم في الجدول؛ الدبابة مهمة إضافية (مجموعة تتجول معًا)، ويظهرون في الصورة والنصوص وExcel والإعلان مع الشرح تحت أسمائهم.", rk19g: "🔗 معًا: اضغط + قائمة وأضف من يجب أن يكونوا في المجموعة نفسها. كل مسودة تضعهم حيث صاحب أعلى ترتيب بينهم (أرض السيوف: المبنى نفسه؛ 🔱: الفريق نفسه) بالتبادل مع لاعب بترتيب قريب. قادة الحشد يبقون مكانهم.", rk19: "✨ ملء مسودة أولى: المرتب #1… واحد لكل مبنى كمهاجم، التالون كمدافعين، والباقون كمنضمين، باستخدام أرقام المهاجمين / المدافعين.",
      rk20: "⚔️ مسودة قواعد أرض السيوف تملأ المراحل الـ3 كلها بقواعد التحالف: المرحلة 1 ①–④ بالمهاجمين والمدافعين حسب الرتبة، المرحلة 2 ضريح السيوف / معسكر المرتزقة / قاعة الإصلاح، ثم البقاء في الخلف. فريق الحرم الأقوى (المهاجم #3) يذهب قرب العدو. الدير 1–4 ينسخ دائماً فريقه في المرحلة 1 (1 = الحرم القريب منا، 2 = الإسطبلات الملكية، 3 = الحرم القريب من العدو، 4 = برج الجرس): غيّر الأشخاص في المرحلة 1 وتتبعها الأديرة. عدّلها بعد ذلك. البقاء يتبع المرحلة 1 تلقائياً: مدافعو كل مبنى (وفي الحرمين المنضمون أيضاً) — غيّرهم في المرحلة 1، أو اضغط ✏️ عدّل هنا في خانة البقاء لتضع فيها أشخاصها (↩︎ يعيد الربط).",
      rk21: "📥 لصق نص → جدول يقرأ منشور تعيينات مكتوباً لـDiscord (① ROYAL STABLES / * ⚔️ Attacker: …) ويحوّله إلى الجدول؛ الأسماء تُطابق مع قائمة الأعضاء. 📝 إدراج مسودة يعطيك نصاً جاهزاً لتعديله أولاً.",
      rk22: "مسح الجدول يفرغ كل مبنى (المراحل والإعداد يبقيان). ↩️ تراجع يعيده.",
      rk23: "أعداد المهاجمين / المدافعين — نفس أرقام ③.",
      rk24: "الأشخاص، مجمّعون حسب الدور المقترح من الترتيب. المربع الأخير — 🔁 الاحتياط — لا يدخل المسودة أبداً؛ اسحبهم يدوياً عند النقص. اضغط على واحد لتحديده — الشارة تعرض كم مكانًا له في الجدول كله (كل المراحل، بما فيها الأديرة والبقاء في الخلف)؛ مرّر الفأرة لترى العدد لكل مرحلة. على الهاتف، اضغط مطولاً للسحب.",
      rk25: "مبنى: # والاسم في الأعلى، ثم مربعات ⚔️ المهاجم و🛡️ المدافعين و👥 المنضمين — اضغط على مربع وشخص محدد لإضافته، × يزيل، + نص يضيف شريحة ملاحظة حرة. 📝 ملاحظة للمبنى؛ النقاط الملونة تحدد لونه في الصورة؛ 🗑 يحذفه. + مبنى يضيف واحداً إلى تلك المرحلة؛ المرحلة: ينقله إلى مرحلة أخرى.",
      rk26: "📌 التذكيرات تُضاف في أسفل الصورة والنص.",
      rk27: "🖼️ إنشاء صورة يرسم الجدول كله كصورة: احفظها، أو 📢 استخدام في إعلان جديد يرسلها مباشرة إلى تبويب المنشورات — مع الجدول نفسه، ويعرضه الموقع بلغة كل قارئ (12 لغة؛ الأسماء كما هي، وما كتبته بنفسك يبقى كما كتبته). يختار القارئ 🙋 اسمه فيرى مبانيه / فريقه فقط. العنوان يُنقل أيضًا (اسم الخطة مع الفعالية)، فيعرف 📢 النشر فورًا أنه ⚔️ إعلان معركة ومتى ينتهي. 📋 تحديث جدول الإعلان المنشور يضع هذا الجدول في إعلان معركة منشور بالفعل: تبويب النشر يسأل أيّ إعلان، ويتغيّر الجدول فقط — الرابط نفسه ولا شيء يُحذف. 🗺️ رفع خريطة على إعلان معركة في تبويب النشر يضع صورة خريطة من عندك (مثل خريطة مسارات) بالطريقة نفسها.",
      rk28: "📋 نسخ النص ينسخ الجدول كمنشور Discord.",
      rk29: "🎮 لدردشة اللعبة يقسّمه إلى رسالة لكل مبنى، لكل منها زر نسخ خاص، لأن دردشة اللعبة تأخذ رسالة واحدة في كل مرة. تحت كل مربع طوله N / 512 — ما فوق 512 يظهر بالبرتقالي: اللعبة ترفضه، فاختصره أو قسّمه.",
      rk30: "📊 تنزيل Excel يحفظ نفس الجدول كجدول بيانات. في 🔱 Tri-Alliance Clash، زر 📥 قراءة Excel من جديد يأخذ هذا الملف بعد تعديل التفاصيل فيه ويضعها في الجدول (اترك صفوف المراحل وأعمدة الفرق كما هي).",
      at23: "📜 ＋ إضافة قائمة قديمة: لمعارك ما قبل أن تحفظ هذه الصفحة القوائم. فقط من تم وضعهم، بلا علامات حضور، فلا تُحسب غيابًا ولا في النسبة. الصق عنوانًا مثل «10/4 SS Legion 2» في السطر الأول، والأسماء تحته، ثم طابق مع القائمة واحفظ.",
      at01: "📋 الخطط المشتركة من تبويب الترتيب: كل قائمة تُبنى من تحديدات خطة. التاريخ › يفتح أحدث قائمة حضور أُنشئت منها؛ إنشاء قائمة حضور يصنع قائمة جديدة (تُخزَّن عند الضغط على حفظ).",
      at01v: "📋 الخطط المشتركة من تبويب الترتيب: كل قائمة حضور تُبنى من تحديدات خطة. التاريخ › يفتح أحدث قائمة أُنشئت منها.",
      at02: "بطاقة واحدة لكل ورقة حدث (أرض السيوف، صراع التحالف الثلاثي…)، صف واحد لكل يوم معركة: Legion 1 وLegion 2 في اليوم نفسه حدث واحد (اللاعب يشارك في واحد فقط؛ اليوم يُقرأ من التاريخ في عنوان القائمة). نسبة الحضور % = الأساسيون الذين حضروا ÷ الأساسيين (البدلاء والمعذورون لا يُحتسبون)؛ زر كل Legion يفتح قائمته — دعني أفتح واحداً…",
      at03: "الغيابات تتراكم عبر التواريخ وعبر كل قوائم الفعاليات معًا: الغياب الأول أصفر، الثاني برتقالي، الثالث أحمر؛ ⭐ = أفضل 20 بالقوة. الأساسيون فقط يُحتسبون.",
      at04: "‹ كل الأوراق يعود (التغييرات غير المحفوظة تُهمل).",
      at05: "الحدث والتاريخ واسم القائمة. الحدث واحد من جدولين ثابتين: مواجهة أرض السيوف أو صراع التحالف الثلاثي، بلغتك؛ والقائمة تذهب إلى الجدول الذي يدل عليه اسم الخطة (SS أو TAC في العنوان). 🔄 تحديث من الخطة يعيد استيراد تحديدات الخطة الحالية وبدلائها، مع الاحتفاظ بالعلامات التي وضعتها. إذا صار في عنوان الخطة تاريخ آخر (أُعيد استخدامها لمعركة لاحقة) فلا يتم التحديث — تعرض بطاقة الخطة قائمة جديدة بدلًا من ذلك وتبقى القديمة.",
      at05v: "الحدث والتاريخ واسم هذه القائمة.",
      at06: "① المؤكدون: من قال نعم. اضغط على اسم لتبديل البديل (البديل الذي لا يحضر لا يُعد غياباً)؛ × يزيله.",
      at06v: "① المؤكدون: من قال نعم؛ متقطع = بديل.",
      at06r: "① التسجيل: رد كل شخص (✅ أكّد، ❌ لا يستطيع، ⏳ لم يرد) و🟡 اللاعبون الموثوقون يأتون من خطة تبويب الترتيب — حدّدها هناك ثم 🔄 تحديث من الخطة. السطر في الأعلى يعدّ من يمكن تسجيلهم؛ وأزرار لنسخ من لم يرد وقائمة التسجيل.",
      at06rv: "① التسجيل: ✅ أكّد، ❌ لا يستطيع، ⏳ لم يرد؛ 🟡 = لاعب موثوق يُسجَّل دون انتظار (يُحدَّد في تبويب الترتيب).",
      at07: "إضافة أشخاص: ألصق الأسماء ثم مطابقة مع قائمة الأعضاء، 📷 ارفع لقطات شاشة المصوّتين (تُقرأ الأسماء لك)، أو إضافة عضو يدوياً من القائمة.",
      at08: "② بعد المعركة: اضغط على اسم للتنقل ✓ حضر → X لم يحضر → 🛌 معذور. البرتقالي (الثاني) والأحمر (الثالث) يعلّمان الغيابات المتكررة. حضر الجميع يعلّم الكل دفعة واحدة.",
      at08v: "② بعد المعركة: ✓ حضر، X لم يحضر، 🛌 معذور؛ البرتقالي والأحمر = غيابات متكررة.",
      at09: "حفظ يخزّن القائمة على الخادم لكل الضباط. نسخ لـDiscord ينسخ فقط من لم يحضر، ليوم المعركة كله، مقسّمين حسب Legion؛ حذف هذه القائمة يزيلها.",
      at09v: "نسخ لـDiscord ينسخ ملخصاً لهذه القائمة.",
      po01: "✍️ كتابة: اسمك واللغة التي تكتب بها — اكتب بلغتك أنت، والموقع يترجمها إلى اللغات الـ12 كلها.",
      po01v: "📢 المنشورات: الإعلانات تُكتب هنا وتُترجم إلى 12 لغة. تحميل القائمة يحتاج إلى حقوق التعديل — اطلب من مشرف إذا احتجت هذا التبويب.",
      po02b: "نسّق مثل Word: حدّد النص ثم اضغط B / I / U / S أو قلم التظليل أو 🎨 للون أو Aa للخط. H1 / H2 للعناوين، و• ≡ لاختيار رمز النقطة (• ★ ✔ ➤ …) و1.≡ للترقيم، و⇤ ⇥ (أو Tab / Shift+Tab) للمسافة البادئة، و❝ لمربع اقتباس، و― لخط. اضغط مرة أخرى لإلغاء القائمة أو العنوان. يبقى التنسيق في كل اللغات. واللصق من ChatGPT أو Word أو مستندات Google يحتفظ بالتنسيق أيضًا. اضغط 🐦 مثال وسأملأ عرضًا لكل زر — و↩️ يعيد نصك.", po02: "العنوان والرسالة. **نص** = غامق؛ الروابط تعمل كالمعتاد. 💾 ما تكتبه يُحفظ على هذا الجهاز: إعادة التحميل أو إغلاق التبويب تُعيد المسودة (والصور أيضًا)؛ النشر يمسحها.",
      po03: "🖼️ إضافة صورة يصغّر الصورة ويضع علامة [[img]] حيث يقف المؤشر؛ تُرفع عند النشر.",
      po04: "زر إلى دليل يضيف زراً تحت الإعلان يفتح أحد أدلة الموقع.",
      po05: "المظهر: عادي، أو 📜 لفافة، أو سِمة مثل ⛵ انتقام الفايكنغ — صورة الحدث في الأعلى ورايات بلونها (أو اختر لونًا آخر بجانبها). تطول اللفافة مع النص في كل اللغات.",
      po06: "الحذف التلقائي: متى يختفي الإعلان من تلقاء نفسه — عند انتهاء اليوم أو الغد، بعد 1 / 2 / 3 / 7 أيام، أو في تاريخ ووقت بتوقيت UTC.",
      po06b: "⏰ وقت النشر: اتركه فارغًا للنشر الآن، أو اختر تاريخًا ووقتًا (بتوقيتك) — ينتظر الإعلان مشفّرًا ويُنشر تلقائيًا (يظهر في الموقع خلال 10–20 دقيقة بعده). المنتظرة تظهر تحت ⏰ المجدولة: تعديل، 🚀 انشر الآن، أو إلغاء.", po07: "معاينة تعرضه كما سيراه الأعضاء.",
      po08: "📢 نشر يسألك مرة واحدة، يرفع الصور ويحفظ النص. يظهر الإعلان المترجم على الموقع خلال نحو 2–3 دقائق.",
      po09: "📋 الإعلانات على الموقع، الأحدث أولاً: 🖼️ فيه صور، ⏳ لا يزال يُترجم، 🗑️ وقت الحذف التلقائي، ✏️ اللغة = مصحّحة يدوياً. تحديث يعيد قراءة القائمة.",
      po12: "🔒 بالرابط فقط: ضع علامة لما لا يجب أن يظهر في الموقع (خطة معركة). يُحفظ على خادمنا ويُترجم إلى 12 لغة، ولا يُفتح إلا بالرابط الذي تنسخه — القائمة في الأسفل تعطيك الرابط مرة أخرى وتحذفه. الحذف = الرابط يتوقف. الصور وجداول المعركة تعمل أيضًا (تُرفع مثل الإعلان العادي). ومن يملك الرابط يستطيع إرساله لغيره. والمسؤولون المسجّلون في هذه الصفحة يرونه أيضًا في لوحة إعلانات الموقع دون الرابط، مع 🔗 نسخ الرابط بجانب 🔒.",
      po13: "⚔️ إعلان معركة: عندما يذكر العنوان مواجهة أرض السيوف أو صراع التحالف الثلاثي (SS / TAC يعملان أيضًا) وكتيبة («الكتيبة 1»، «L2») يظهر سطر ⚔️ تحت 🔒. عند نشره هكذا لا يبقى في الموقع: كل من يفتح الموقع يُسأل مرة واحدة عن كتيبته ثم يُنقل إليه، بلا رابط يُرسل، ويختفي عند انتهاء الفعالية. أزل علامة سطر ⚔️ لإعلان عادي.",
      po14: "🐦 عمود: اختر «🐦 عمود» في المظهر فلا يذهب الإعلان إلى اللوحة، بل يصبح عمود Sparrow الصغير في الموقع: مربع على اليمين فيه أول صورة والعنوان ويُفتح بضغطة. الصور والترجمة تعمل كالمعتاد؛ والأعداد القديمة تبقى ويمكن الرجوع إليها. ويظهر المربع نفسه هنا في صفحة الضباط أيضًا.",
      po10: "تعديل يفتح إعلاناً للتغيير؛ حذف يزيله من الموقع بكل اللغات (يسألك أولاً). دعني أفتح تعديل… ▲ / ▼ يحرّكان الإعلان للأعلى أو للأسفل — الموقع يعرضها بهذا الترتيب.",
      po11: "ما الذي تغيّره: كل اللغات (يفتح الأصل في نموذج الكتابة ويترجم كل شيء من جديد)، 🖼️ إضافة صور فقط (بلا ترجمة جديدة)، أو لغة واحدة — صحّح تلك الترجمة وحدها يدوياً؛ استخدام الترجمة التلقائية من جديد يلغي التصحيح.",
      wa07: "🔄 حدّث القائمة الآن: يجلب كل الأعضاء من {MP} من جديد (القوة، الاختبارات الغامضة، إحداثيات القلعة…) — نفس عمل التحديث التلقائي 4 مرات يوميًا (02:10، 08:10، 14:10، 20:10 UTC). نحو 5 دقائق ويتحدث الجدول وحده. نفس الزر موجود في 🚚 الانتقال — طلب واحد للاثنين.", wa01: "📋 نسخ لـGoogle Sheets ينسخ الأعضاء المعروضين بالأسفل كجدول — ألصقه في الخلية A1. ⬇️ تنزيل CSV يحفظ نفس الملف.",
      wa01v: "🕵️ المراقبة تعرض كل عضو مع إشارات لأشياء تستحق النظر. النسخ / تصدير CSV للمحررين.",
      wa02: "البحث عن اسم أو ID يصفّي القائمة. عرض الأعضاء ذوي الإشارات فقط يبقي المشبوهين؛ 'جديد = انضم خلال' يحدد كم تبقى مدة اعتبار الشخص جديداً.",
      wa03: "التحالفات المراقبة: الأعضاء الذين شوهدوا فيها يحصلون على إشارة حمراء. تحالفاتنا الزراعية / الشقيقة تُستثنى من ذلك.",
      wa04: "اضغط على رأس عمود للفرز. الإشارات: تحقق من السجل، جديد، من المملكة، كان في…، شوهد في n تحالفات، نفس الاسم في… السجل ↗ يفتح اللاعب على {MP}.",
      wa05: "✏️ يفتح الملاحظة: التحالفات والأسماء السابقة، 'تحققت من السجل'، سليم ✅ / غير سليم ⚠️، السبب، اسمك. حفظ يشاركها مع كل الضباط.",
      wa05v: "سليم ✅ / غير سليم ⚠️ والتعليقات هي ملاحظات الضباط عن ذلك العضو.",
      
      ws11: "🏯 NXS / nxs: اختر لأي تحالف هذا التسجيل. لكل تحالف تسجيله وأوقاته النهائية وتذكيرات ⏰ الخاصة به، و🗺️ خريطة ذلك التحالف تعلّم المسجَّل وحدها (حلقة صفراء متقطعة، وتحتها الوقت النهائي). من الثلاثاء إلى الجمعة تكون هذه البطاقة في الأعلى؛ وفي يوم المعركة تنبّهك. نص الأوقات النهائية يذكر مسافة كل موقع من مقرّنا (كم ووقت المسير).",
      ws12: "📋 كل مهام الفعاليات (في صفحة Sparrow فقط): كل مهمة في كل فعالية، وموعدها ومن المسؤول عنها. اضغط ✏️ تعديل المهام تحت الفعالية لتغييرها أو حذفها.",
      ws15: "🐦 مشاركات العمود: ما أرسله الزوار من المربع أسفل العمود في الموقع — النص والاسم إن وُجد واللغة والتاريخ. 🗑 يحذف المشاركة بعد قراءتها. أنت فقط ترى هذه البطاقة.", ws13: "📋 أدلة اللعبة: نفس محرر ✏️ يعرض أدلة اللعبة للفعالية تحت المهام — الرسائل التي يلصقها الضباط في اللعبة. غيّر عنوانًا أو نصًا، أضف أو احذف؛ يتبعها اختيار 📋 في المهام فورًا. زر 💾 حفظ واحد يحفظ الاثنين. المهمة التي اختير لها دليل 📋 تعرض نص هذا الدليل وزر نسخ تحتها مباشرة، في «اليوم» وفي الخط الزمني. عند وضع العلامة يُطوى النص.",
      ws14: "➕ ذكّرني أيضًا بـ: اختر فعاليات لست مسؤولًا عنها لكن تريد متابعتها. تظهر مهامها في صفحتك (بعلامة \"متابَعة\") وتدخل في تذكيرات 🛠️. هذا الاختيار تراه أنت فقط.",
      ak16: "⬇️ تنزيل بيانات المعركة لأعضائنا: سجل كل عضو (القوة حسب الجزء، القوات، الأبطال، معدات الحاكم) في ملف JSON واحد لمحادثة التحليل.", ws17: "📌 مسؤولياتي: أول ما يظهر في صفحتك — مهامك الثابتة وكل فعالية أنت مسؤول عنها مع الجزء الخاص بك، من جدول مسؤوليات الضباط.", ws16: "✅ اليوم: كل ما ينتظرك اليوم في قائمة واحدة — مهام الضباط لفعالياتك وملاحظاتك لهذا اليوم. ضع علامة عند الانتهاء؛ الرقم الأحمر على التبويب يعدّ ما لم توضع عليه علامة بعد.", ws10: "✏️ تعديل المهام والأدلة: غيّر أو أضف أو احذف مهام الضباط لحدثك هنا مباشرة (اليوم، الوقت، النص). تُحفظ لكل الضباط. نفس المهمة في أيام منفصلة؟ اكتب الأيام معًا في خانة اليوم، مثل \"0, 2\".", ws09: "🗒️ ملاحظات ونصوص لكل حدث: اختر أي حدث واحفظ ملاحظاته هناك. فعّل خانة النسخ للنص الذي سترسله (رسالة جماعية، تصويت) فيظهر له زر نسخ.", wa08: "🏰 ترقيات مركز المدينة بعد KvK: افتحها لمقارنة القوائم اليومية منذ انتهاء KvK (12/05) ومعرفة من رفع مركز المدينة، ومن أي مستوى إلى أي مستوى، ومتى، مع فعاليات الفترة مذكورة مرة واحدة في الأعلى؛ و📥 ينزّلها بصيغة Excel.", wa06: "غادروا NXS: من غادر، متى، وأين شوهدوا منذ ذلك الحين.", ak07: "⚡ في أسبوع KvK (من أول يوم تحضير إلى يوم المعركة) تتحدث هذه اللوحات كل ساعتين. السطر تحت التاريخ يبيّن وقت الجلب، وعمر بيانات {MP} نفسها، وهل تغيّر شيء.", ak08: "⚡ الخصوم الآن (أسفل 🔭 الاستطلاع): أثناء المعركة اجلب لاعبي الممالك الأخرى من {MP} فورًا — أول 5 من كل مملكة ثم الدفعة التالية (6–20، 21–50، 51–100)؛ من جُلب اليوم يُتخطى. يعرض مدة الدفعة وعدد الاستعلامات. ⬇️ نزّل آخر دفعة (JSON + ملخص CSV) و🔎 ابحث عن معرّف لاعب بالاسم (أو اجلب قائمة أعضاء تحالف).", ak09: "🗡️ Swordland: اكتب مملكة الخصم + وسم التحالف ثم 🔄 جلب. تحصل على أرقام كل عضو كما وردت: القوة، مركز المدينة، القتلى، مستوى القوات ومستوى الذهب الخالص لكل نوع، الأبطال الخمسة، ونتيجته في كل لوحة من لوحات المملكة. اضغط عمودًا للترتيب؛ اضغط اسمًا لفتح 🪪 بطاقة العضو (عتاد الأبطال، قطع عتاد الحاكم). آخر 5 عمليات جلب تبقى على هذا الجهاز (💾).", ak02: "📋 اللاعبون في لوحات المملكة: صف لكل لاعب، وكل عمود هو نتيجة تلك اللوحة من {MP} (— = ليس ضمن أفضل 100 في تلك اللوحة). اضغط عمودًا للترتيب به، وابحث عن اسم أو وسم تحالف؛ \"NXS فقط\" يعرضنا نحن فقط. لا شيء هنا من حسابنا. اضغط اسمًا لفتح 🪪 بطاقة العضو. أعضاؤنا لهم أيضًا القوة حسب الجزء (القوات، البحث، عتاد البطل، عتاد الحاكم، تميمة الحاكم، الحيوانات الأليفة…) سواء كانوا ضمن أفضل 100 أم لا — اضغط اسمًا لترى «القوة حسب الجزء».", rs01: "🔬 تقارير البحث: تقارير بحثنا في مكان واحد — التبويبات الصغيرة في الأعلى تنقل بينها. هي اختباراتنا وليست قواعد رسمية، وتتغير باستمرار. كل تقرير يبدأ بـ 💡 اقتراحات (و🔎 ما لاحظناه فقط إذا لم يظهر في الصفحة أدناه) — نصائح يمكنك نقلها، وليست قواعد؛ وكيف حسبناها مطوية في الأسفل.", iv01: "💎 كفاءة الاستثمار: بحثنا (ما زال قيد الاختبار) عن عدد الجواهر لكل +1% في كل ترقية — شريط لكل واحدة (الأقصر أرخص)، لماذا الفتك والصحة أثمن، ترتيب الإنفاق لقادة الحشد، وأين ينفق المنضمون ولا ينفقون.", bh01: "🐻 دراسة صيد الدببة: سجل بحثنا للأعضاء عن حساب النقاط (بدون أسماء القادة) — يكبر بعد كل صيد، وكل نقطة معلَّمة ✅ مؤكد أو 🟡 مرجَّح. الرماة ×1 / الفرسان ×0.63 / المشاة ×0.12، يقل العائد لكل جندي كلما زاد نوع واحد (n^0.58)، أفضل خليط 1 : 25 : 74 (دون صفر من أي نوع) مع حاسبة، 🦸 كم يغيّر أبطال القائد الثلاثة الحشد (أماديوس / بيترا / مارلين الأفضل؛ زوي مع بيترا أقل بنحو 20%)، الحشد الذي تنضم إليه هو الأهم (~3×)، إرسال القوات، ما يجعل القائد قوياً، 📈 مجموع التحالف لكل صيد (الفخّان)، الحظ، فالورا، وما لا نعرفه بعد.", ms01: "🧳 نقاط المهاجر: نقاط مخفية تحسب الاستثمار طويل الأمد لا القوات؛ ÷ 317 ≈ قوة القوات في مواجهة أرض السيوف. الصفحة تعرض ما تدلّ عليه (الاستثمار الفعلي، ترتيب الفيالق، قوة قوات الخصم، طالبو الانتقال)، ومحوّلًا، وما الذي يُحتسب. والباقي مطوي في الأسفل.", rg01: "⚔️ الحشد والحامية: بحثنا الخاص (ليس رسميًا، وبعض النقاط ما زالت قيد الاختبار). الحشد يقاتل بخصائص القائد؛ والحامية بخصائص المدافع الأقوى. المنضمّون يجلبون القوات + مهارة البطل الأول (أعلى اليمين) — 4 خانات، المستوى الأعلى أولًا، ويحتاج 4★. نفس النوع يُجمع، والأنواع المختلفة تُضرب — صيد الدببة: 2 هجوم + 2 قوة فتك؛ ضد اللاعبين: 4 أنواع مختلفة (هجوم، قوة فتك، صحة، الضرر الواقع −). جرّب 4 منضمّين في الحاسبة.", ws01: "🗂️ مساحتي: صفحتك الخاصة. أنت فقط تراها — أنا لا أقرأ ما يُكتب هنا أبدًا، ولا ذكاء الموقع. اضغط عنوان البطاقة لطيّها، واضغط مرة أخرى لفتحها.", ws02: "📣 كل ما في الجدول الزمني للمملكة ويصل قبل ثالث KvK من الآن. ضع علامة بعد الإعلان عنه.", ws03: "📨 ما أرسله Sparrow إليك: ضع علامة عند الانتهاء، واكتب إجابتك تحت السؤال. (في صفحة Sparrow هذا هو المكان الذي تكتب لك منه.)", ws08: "👥 تمت مشاركته معي: الملاحظات والتسجيلات التي شاركها معك الضباط الآخرون، تحت اسم كل شخص. 📋 ينسخ النص؛ ✏️ يظهر عندما يمكنك التعديل. لمشاركة ملاحظتك: ✏️ عدّلها، افتح 👥 مشاركة مع، واختر لكل شخص 👁️ يرى فقط أو ✏️ يمكنه التعديل.", ws07: "🏯 تسجيل معركة المأوى: اضغط على ما سجّلنا فيه وعلى ساعات كل واحد، ثم 📋 انسخ الرسالة القصيرة. يوم الجمعة اضغط على الأوقات النهائية — تظهر الرسالة الثانية وتُضبط ⏰ التذكيرات. الوقت النهائي يمكن أن يكون أيًّا من الساعات الخمس، والباهتة هي التي لم نسجّل عليها.", ws06: "🔮 معاينة الفعاليات: المعاينات الرسمية للفعاليات القادمة من Kingshot Wiki، الأحدث أولًا، مع الروابط. الجديدة تبقى مميزة حتى تضع علامة أنك قرأتها.", ws04: "📝 ملاحظاتك: اكتب واضغط Enter للإضافة، وضع علامة عند الانتهاء. ✏️ بتعديل الملاحظة يمكنك وضعها تحت فعالية (تظهر في 🎯 أحداثي أثناء الفعالية) أو جعلها 📋 نصًا للنسخ (يظهر زر نسخ).", ws05: "🎯 أحداثي: الأحداث التي تتولاها وهي جارية الآن أو تبدأ خلال يومين، مع مهام المشرفين وأوقاتها (UTC). ✏️ لاختيار أحداثك. وضع علامة على مهمة هنا يضعها في 📅 الفعاليات أيضاً (نفس العلامة). 👥 تحت الفعالية يعرض من يتولاها أيضاً وجزء كل واحد.", gn01: "📺 ملاحظات الأدلة: ما تقوله فيديوهات الأدلة المعروفة ويختلف عن أدلتنا العامة (≠) أو يضيف إليها (+) — وصول الأبدية، مواجهة أرض السيوف، صراع التحالف الثلاثي، الفايكنغ، المستوطنات، فعاليات أخرى — وأفكار تحالفات أخرى لصيد الدببة. كل نقطة تذكر القناة؛ ✓ = تقاريرنا تتفق. معظم صفحات البحث فيها أيضًا بطاقة 📺 من فيديوهات الأدلة.", ma01: "🎓 المتخصصون (بحثنا، ما زال قيد الاختبار): من يطوّر أي متخصص أولًا، ماذا يعطي كل واحد من الأربعة، أين يفيد، والجواهر لكل 1% في كل تقدم علاقة.", ls01: "🩹 خسائر المعارك (بحثنا): أين تذهب القوات التي تسقط — مفقودة أو مصابة أو إصابة طفيفة — في كل نوع من المعارك، ومتى تُفقد القوات فعلًا.", tb01: "🦣 حشود الوحوش العملاقة: بحثنا الخاص (ليس رسميًا، وما زال قيد الاختبار). القوة الموصى بها في نافذة الوحش هي للحشد كله. قوة الحشد ≈ قوة زحف القائد ÷ سعة الزحف × كل القوات في الحشد. 1.5× القوة الموصى بها أو أكثر = سهل؛ نحو 1× = فوز مع 20–30% مصابين؛ أقل من 0.5× = خسارة. المصابون كلهم تقريبًا إصاباتهم خفيفة. جرّب أرقامك في الحاسبة.", vv02: "📄 حفظ كملف PDF: يفتح نافذة الطباعة بهذا التقرير فقط وبألوان فاتحة. اختر «حفظ بتنسيق PDF» ليصبح لديك ملف ترسله لمن لا يستطيع فتح هذه الصفحة. الحاسبة وجزء «كيف حسبنا» لا يدخلان في الملف، ولا يظهر فيه عنوان هذه الصفحة. يخرج بلغة الصفحة الحالية.", vv01: "🪓 دراسة الفايكنغ: بحثنا الخاص عن كيف يوزّع حدث انتقام الفايكنغ القتلى والنقاط (ليست قواعد رسمية؛ تتغير مع اختباراتنا). من يقاتل (المشاة أولاً، الفرسان فقط عند المتربص، الرماة نادراً)، كيف تُقسم النقاط (شريط للموجة وحاسبة صغيرة لحصتك)، لماذا يهم المشاة من مستوى أعلى، ماذا ترسل، وما لا يغير نقاطك، وما لا نعرفه بعد.", bp01: "🐻 تحليل الدب: تقارير الدب للضباط، في نفس صفحة الدب مع 🎯 النقاط. الأزرار في الأعلى تنقل بين 👑 القادة، 🦸 المنضمّون والأبطال، و📈 الاتجاه. كل تقرير يعرض 🔎 ما لاحظناه، 💡 اقتراحات، ثم الجداول. المسؤولون يحدّثون البيانات عبر 📥 تحديث البيانات (تُحفظ مشفّرة). في 🦸 المنضمّون والأبطال تجد 🦸 مجموعات أبطال القائد: مقدار ضرر الحشد بنفس الإحصاءات (أماديوس / بيترا / مارلين = 1؛ زوي / بيترا / كوين 0.70) — اضرب K القائد في هذا الرقم.", bp02: "الصفحة تعرض القادة فقط الآن: لكل فخ، الفريقان الرسميان A و B مع قوتهم K كأشرطة؛ وغير القادة مطويّون في الأسفل. تصل الأرقام الجديدة بنفسها بعد أن يضغط مشرف 🔑 تفعيل (مرة واحدة) تحت 📥 تحديث البيانات.", gr01: "🧭 الهجوم مقابل الدفاع: مرجع للقادة — ما يحتاجه قائد الهجوم (الحشد) وقائد الدفاع (الحامية) (الأبطال، الأجزاء، السعة، نسبة القوات)، و🦸 مقارنة أبطال بالصور (ترتيب كل موقع لحشد PvP والحامية والدب ومقارنات وجهًا لوجه)، و🛡️ أفضل تشكيلة لمنضمي الحامية، و⚙️ أي الإحصاءات والمعدات أكثر فائدة، ومن يناسب أي جهة.", gr02: "🎯 الاستخدام الثاني: المنضم يستخدم فقط المهارة العليا اليمنى للبطل الأول، لذا قد يكون البطل الضعيف كقائد منضمًا ممتازًا. الجدول يرتبهم حسب المهمة (ضرر، حامية، بلا فائدة؛ الثابت أولًا ثم الاحتمالي)، ثم بطلًا بطلًا — مثلًا شاول من أفضل منضمي الحامية ومهارته الخضراء تسرّع البناء. ⚠️ = لم يُتحقق بعد.", hr02: "📄 الجيل 4: أهم النقاط، ثم ❓ بحاجة إلى تأكيد — ما لم تتحقق منه أرقامنا بعد أو ما فيه رأيان. هذه الصفحة تعرض الأجيال 1–4 حاليًا.", hr01: "🦸 الأبطال: قوة كل بطل من الأجيال 1–4 كقائد 🐻 للدب و⚔️ للحشد و🛡️ للحامية (🦸 مقارنة الأبطال)، ⚖️ بطلان جنبًا إلى جنب، 🛡️ من تحضر كمنضمين للحامية، و🎯 ما الذي تفيد فيه الأبطال الأضعف. اختيار الاتجاه في 🧭 التطوير.", gr03: "⚖️ قارن بين بطلين: اختر موقع القوات ثم بطلين ومستوى أجزائهما. تُظهر الأشرطة من الأقوى كقائد 🐻 الدب و⚔️ حشد PvP و🛡️ الحامية وبكم. نفس نموذج المقارنة؛ النجوم بالحد الأقصى.", gr04: "🌳 متى تختار اتجاهًا: قبل هذه المراحل (التميمة Lv3، البحث المرحلة V، عتاد الحاكم الملحمي 3★، الحيوانات Lv50، بان Lv60، فالورا Lv30، عتاد البطل +60 للرئيسيين) ارفع القليل من كل شيء. بعدها ينقسم: قائد حشد PvP، قائد الحامية، قائد الدب (فرع من قائد الحشد) أو منضم — مع مهارات المتخصصين والحيوانات التي يحتاجها كل منهم.", ak12: "في هذا التبويب ثلاثة تبويبات صغيرة: 👑 KvK أولًا (🎯 معلومات الخصم، 📋 اللاعبون في لوحات كل الممالك التي لدينا، 🔭 الاستطلاع)، ثم 🏰 مملكتنا (📋 لوحات ‎#2189 فقط)، و🗡️ Swordland أخيرًا (تحالف الخصم). يفتح على آخر تبويب استخدمته.", ak14: "🗓️ مواجهة KvK: الموسم، ومن وضعتنا اللعبة ضده، ونتيجة المملكتين في كل يوم تحضير، وخانة — اكتب أي رقم مملكة لترى من تواجه هذا الموسم. ينضم الخصم تلقائيًا إلى قائمة التحديث اليومي في 🔭 الاستطلاع، فلا حاجة لكتابته.", ak05: "🎯 معلومات الخصم: 🏰 المملكتان جنبًا إلى جنب (القوة، الأبطال، القوات، المعدات، التمائم، الحيوانات، المتخصصون، نمو 7 أيام)، 📋 قوائم المعدات بالتفصيل، 🦸 أبطالهم (المستوى، النجوم، مستوى الجزء)، 🛡️ تحالفاتهم (القوة، الأعضاء، R4/R5) و📍 القلاع والدروع. املأها عبر 🔭 الاستطلاع ← اجلب الآن. اضغط على أي اسم هنا أو في جداول ⚔️ أو في 🎯 المطاردة لفتح 🪪 بطاقة العضو لذلك الشخص بكل ما جلبناه عنه.", tr01: "🧳 قائمة النقل: كل من يريد الانتقال إلينا. السطر العلوي هو مجموعة النقل والحد الأقصى لقوة النقل؛ المربعات الثلاثة تعدّ المقاعد المختارة (دعوة عادية، فتح باب الانتقال، دعوة خاصة). المحررون يغيّرون الأرقام من ⚙️ الإعدادات.", tr02: "➕ الصق قائمة هنا — لاعب في كل سطر، بأي ترتيب: الاسم، معرّف من 9 أرقام، TG3 / TC30، القوة مثل 150.4M. اكتب المصدر (مثل SAQ #2188)، ثم إضافة، ثم 💾 حفظ.", tr03: "🏰 استيراد تحالف كامل: رقم المملكة + وسم التحالف. يضيف البحث كل الأعضاء مع بياناتهم.", tr04: "🔎 البحث في {MP} يملأ بيانات الجميع (الصفحة تتحدث وحدها). من لديه معرّف: طلب واحد لكل لاعب. بلا معرّف؟ اكتب المملكة في المصدر (مثل #2231) فيُبحث عن الاسم فيها: تطابق واحد يُملأ، وعدة تطابقات تظهر «اختر واحدًا».", tr05: "يعرض الجدول ما تعطيه {MP} فقط: المملكة، التحالف، المعرّف، TC، القوة، 🔴 العتاد الأحمر، نقاط الهجرة، الاختبارات الغامضة — مع المقعد وملاحظتك. اضغط العنوان للترتيب، صفِّ حسب المصدر، أو ابحث عن اسم. 🎟️ فوق الحد = دعوة خاصة فقط. ✕ يزيل الصف. ما لصقته يبقى ويظهر تحت القيمة عند الاختلاف.", tr06: "🔴 العتاد الأحمر = عدد قطع عتاد البطل الحمراء على الأبطال في صفحة {MP} (الحمراء / الكل، عادة 5 أبطال × 4). القوة من {MP}؛ وقوة النقل في اللعبة تضيف الجرحى ومكتب التجنيد.", tr07: "📋 نسخ أو ⬇️ CSV يأخذ الصفوف الظاهرة (بعد التصفية والبحث). ⬇️ Excel جدول حقيقي: كل قائمة جدول مستقل جنبًا إلى جنب (مثل جدول Milk) بتنسيق Milk (الاسم، TC، الاختبارات الغامضة، القوة، 🔴 العتاد الأحمر لأقوى 10، المعرّف)؛ القوائم الصغيرة تذهب إلى OTHERS. لإضافته إلى Google Sheets: ملف ← استيراد ← إدراج ورقة جديدة.", tr08: "↻ في صف = جلب هذا اللاعب من جديد عند 🔎 التالي. «↻ تحديث كل المعروضين» يعلّم كل الصفوف الظاهرة (استخدم التصفية أولًا لاختيار مجموعة). ثم اضغط 🔎 — من لديه بيانات لا يُجلب مرة أخرى بدون علامة.", tr09: "☑️ علّم المربع على يسار الصفوف (المربع العلوي = كل المعروضين)، ثم أضف الملاحظة نفسها لهم جميعًا (مثل 🇰🇷 Boo) أو حدد مقعدهم دفعة واحدة. تبقى العلامات أثناء البحث، فيمكنك إيجاد الأسماء واحدًا تلو الآخر. ثم 💾 حفظ.", cb01: "🏰 قائمتان: معركة القلعة في مملكتنا (تحالف واحد: NXS أو nxs المختار في الأعلى) ومعركة القلعة في KvK (التحالفان + أفضل لاعبي المملكة من 🔭 الاستطلاع).", cb02: "👥 المجموعات: أضف مجموعة، اختر قائدها، ⚔️ هجوم أو 🛡️ حامية، وحدّد مستويات القوات التي تأخذها والعدد. تُملأ المجموعات من الأعلى إلى الأسفل ومن يبقى يذهب إلى التالية. اضغط اسمًا لنقل اللاعب يدويًا أو لتحديده 🚫 لن يحضر. التغييرات تُحفظ تلقائيًا. 📋 الخطة في الأعلى تحفظ عدة خطط بأسماء. 📋 النسخ يعطي النص لـ Discord أو اللعبة؛ 📊 ينسخ جدولًا لـ Google Sheets و⬇️ ملف CSV.", cb03: "📋 حسب مستوى القوات: كل لاعب تحت أعلى مستوى بين أنواعه الثلاثة. إن تساوت الثلاثة يُكتب الاسم فقط، وإلا تُكتب الأنواع الأدنى بعد الاسم. المشاة تحدد الترتيب أولًا ثم الرماة (⚔️) أو الفرسان (🛡️).", hn01: "🎯 القائمة السوداء: لـ All Out. الأخضر = الحدث جارٍ. يُبحث في {MP} عند حفظ القائمة وعند الضغط على ↻ تحديث (بلا بحث تلقائي — {MP} لا تتغير إلا بعد «Update Map»). للمشرفين فقط، أو لمن يمنحه جدول 👥 هذه الصفحة.", hn02: "كل لاعب في القائمة: الاسم في اللعبة، التحالف، المملكة، القلعة X:Y (اضغط للنسخ)، والدرع (🛡️ حتى …). كل الأوقات \"UTC (محلي)\" — وقت البيانات من {MP} وقد يتأخر حتى 60 دقيقة. ✏️ بجانب X:Y: اكتب موقعًا أحدث يدويًا — يراه الجميع حتى تلحق {MP}. 🧭 القاعدة: نفس المكان → اتبع الموقع هنا؛ تغيّر → راجع {MP} ↗ ثم حدّثه هنا بـ ✏️.", hn03: "➕ أضف لاعبًا بالمعرّف من ملفه (وملاحظة)، ✕ للحذف. يُحفظ تلقائيًا — تصل أول نتيجة بعد نحو دقيقتين.", hn06: "🛡️✏️ قد تتأخر {MP} ساعات (⚠️ بجانب الوقت = بلا تحديث لأكثر من ساعتين). صحّح الدرع يدويًا: الوقت المتبقي (ساعات، دقائق) أو 🚫 بلا درع. يراه الجميع وتتبعه مؤقتات ⏰، وتعود بيانات {MP} الأحدث تلقائيًا.", hn05: "⏰ متابعة لاعب: اضغط ⏰ في صفه فيصبح وقت انتهاء درعه أحد مؤقتاتك ⏰ مع إشعار (على هذا الهاتف / المتصفح فقط). يتبع أحدث البيانات ما دامت هذه الصفحة مفتوحة.", hn04: "↻ تحديث يجلب أحدث البيانات الآن؛ والصفحة تحدّثها وحدها كل دقيقة. المواقع / الدروع لا تتغير إلا بعد الضغط على «Update Map» في خريطة {MP} (زر 🗺️ في الأعلى) — اضغطه ثم ↻ تحديث.", sc01: "اكتب رقم مملكة ثم جلب الآن: مهمة على GitHub تقرأ من {MP} أفضل 20 لاعباً فيها بنقاط الهجرة وأفضل 20 بالقوة (2–3 دقائق؛ الصفحة تتحدث من تلقاء نفسها). عمود القوات يعرض مستوى كل نوع من القوات (مشاة · فرسان · رماة؛ TG3 = المستوى 3 من الذهب الخالص) وعمود الأبطال يعرض الأبطال الخمسة في الملف الشخصي. وفي 📊 القائمة العمودان نفسهما. أيام متتالية: 2 = المهمة نفسها في يومين متتاليين، لكل يوم ✅ وتذكير خاص به.",
      sc01v: "الممالك المستطلَعة يجلبها المحررون؛ الجدول بالأسفل يعرضها.",
      sc02: "شريحة كل مملكة: 'في الترتيب' يعرض لاعبيها في الجدول بالأسفل (هذا الجهاز فقط)؛ 'تحديث يومي' يحدّثها كل يوم — حدده لخصم KvK؛ ⟳ يجلب الآن؛ ✕ يزيلها.",
      sc03: "فرز حسب و▲/▼ يرتبان الجدول؛ الضغط على رأس عمود يفعل الشيء نفسه. العمود المفروز يقع مباشرة بجانب الاسم.",
      sc04: "اللاعبون: القوة، TC، الاختبارات الغامضة، القتلى، VIP ونقاط الهجرة. اضغط على اسم لفتح 🪪 بطاقة العضو. الرابط يفتحهم على {MP}.",
      vw01: "📈 مشاهدات الموقع: أعداد زوار مجهولة — بلا ملفات تعريف ارتباط، بلا أسماء. اختر 7 / 30 / 90 يوماً؛ ↻ يعيد التحميل.",
      vw02: "الزوار في اليوم — اضغط أو مرّر فوق شريط لرؤية الرقم.",
      vw03: "من أي الأدلة واللغات والدول والمواقع المُحيلة والأجهزة يأتي الناس. متصفحات الضباط لا تُحتسب.",
      pm01: "💬 هذا المفتاح يسمح للضباط للعرض فقط بالرد في موضوع ذُكروا فيه بـ@ أو أُسندت إليهم فيه مهمة.",
      pm02: "صف واحد لكل ضابط: 🟢 آخر تسجيل دخول أو ⚪ أبداً. اضغط على الاسم لتغيير طريقة عرضه. لكل تبويب اختر ✏️ تعديل أو 👁️ عرض أو — مخفي؛ يُحفظ من تلقاء نفسه ويُطبَّق فوراً.",
      pm03: "🔔 يحدد أي الأحداث يُذكَّر بها هذا الشخص في يوم استحقاق مهمة ضابط (هو يختار الساعة في ⏰). المشرفون الذين لم يختاروا شيئاً يحصلون على كل الأحداث.",
      pm04: "👁️ معاينة كـ يعرض الصفحة كلها بحقوق ذلك الضابط — تظهر 🗂️ مساحتي الخاصة به كما يراها (للقراءة فقط). لكل شخص مساحته الخاصة. إنهاء المعاينة في الأعلى يعيدك. تعيين كمشرف / إزالة المشرف وإزالة موجودة هنا أيضاً.",
      pm05: "+ إضافة ضابط: اسم ومعرّف Discord المكوّن من 18 رقماً. الضابط الجديد يبدأ بالأحداث واللوحة والخريطة 👁️ فقط. إعادة التعيين إلى الافتراضي يعود إلى المشرفين المدمجين.",
      pm06: "المزيد (مالك الموقع): نسيان كلمة المرور على هذا الجهاز، إعادة الإعداد، 🔐 مفتاح تشفير بيانات الضباط.", msgs: "💌 رسالة من Sparrow تلك", pick: "أي تبويب تريد أن أريك إياه؟", onlyView: "(يمكنك المشاهدة فقط، لا التعديل)", ro: "هنا يمكنك المشاهدة فقط دون تغيير أي شيء.",
      pm07: "🏰 التحالف: NXS + nxs (كلاهما) أو NXS أو nxs. الضابط المحدَّد لتحالف واحد تفتح له 🚩 الأراضي و🐝 الخلية على ذلك التحالف بدون زر NXS | nxs. المشرفون لديهم الاثنان دائماً.",
      cases: "📁 حالات الأعضاء", chg: "🔎 التغييرات", cb: "🏰 مجموعات القلعة", ws: "🗂️ مساحتي", events: "📅 الأحداث", board: "💬 اللوحة", map: "🗺️ الخريطة", plan: "🚩 الأراضي", ranking: "📊 قائمة الأعضاء", attend: "📋 الحضور", post: "📢 نشر", watch: "🕵️ قائمة المراقبة", scout: "🔭 استطلاع", move: "🐝 الخلية", hunt: "🎯 القائمة السوداء", attack: "🧾 بيانات المعركة", tr: "🧳 قائمة النقل", growth: "🧭 التطوير", hr: "🦸 الأبطال", bearplan: "🐻 تحليل الدب", vv: "🪓 دراسة الفايكنغ", rg: "⚔️ الحشد والحامية", tb: "🦣 حشود الوحوش العملاقة", ls: "🩹 خسائر المعارك", ma: "🎓 المتخصصون", gn: "📺 ملاحظات الأدلة", ms: "🧳 نقاط الهجرة", bh: "🐻 دراسة صيد الدببة", iv: "💎 كفاءة الاستثمار", research: "🔬 تقارير البحث", views: "📈 الزيارات", perms: "👥 الضباط",
      },
    ko: {
      ev04v: "📣 공지 초안: 다가오는 이벤트와 우리 시간이 담긴 게임 채팅 공지야 — 편집자가 여기서 만들고 복사해.",
      ev18v: "카드마다 할 일과 마감일 ⏰, 지나면 빨간 '기한 지남'이 떠. 체크는 편집자들의 진행 상황이야.",
      ev38: "📋 체크한 이벤트의 게임 내 가이드: 하나 열고 쓰고 싶은 메시지를 체크한 뒤 ＋ 초안에 추가 — 300자 제한에 주의해.",
      mp03: "지도야. 아무 마커나 누르면 선택돼. 고리는 계획을 보여줘 — 초록 ✅ 보호 중, 빨강 ⚔️ 취약, 노란 점선 🎯 목표. 그 Sparrow의 고백: 지도를 자주 안 열어서 가끔만 업데이트돼 🐦 마커는 세 종류야. 하나씩 보여줄게…",
      mp30: "색깔 네모는 거점이야: 색은 종류(무기 창고, 방어구 창고, 훈련 캠프…), 숫자는 레벨이고, 우리 것이면서 보호 중일 때 버프를 줘. 하나 선택했어 — 자세한 건 아래 상자에.",
      mp31: "◆ 성채와 ● 유적(F1…, S1…)는 버프가 없어: 유적 쟁탈에 신청하는 대상이고, 회차마다 시즌 점수를 줘. 🎯 고리는 목표, ✅ 는 우리 것. 🗂️ 내 작업 공간에서 이번 주 신청을 체크하면 여기 🎯 목표가 신청을 따라가. 하나 선택할게…",
      mp32: "가운데 👑 캐슬, 그리고 🛡️ 우리 [NXS] [평원] 본부·[황야] 본부. 깃발은 본부에서 바깥으로 이어 붙여. 색깔 영토선은 각 연맹의 땅이야.",
      mp08: "📋 거점 계획: 우리가 가진 것과 원하는 것 전부, 정보 상자에서 찍은 표시로 계산돼. 하나씩 볼게…",
      mp20: "⭐ 우선순위 — 성채나 유적용: 숫자를 골라 (1 = 제일 원하는 것, — 는 지우기). 📏 는 우리 본부에서의 거리야.",
      mp20v: "⭐ 우선순위: 편집자가 이 성채/유적에 준 숫자(1 = 제일 원함)와 우리 본부에서의 거리.",
      mp21: "보상과 메모: 이게 뭘 주는지(게임 정보 기준)랑 알아둘 것 — 지난주 누가 가졌는지, 얼마나 치열한지. 💾 계획 저장으로 같이 저장돼.",
      mp22: "거점을 종류와 레벨별로, 레벨당 버프와 함께. ✅ ⚔️ 🎯 는 계획 상태야. 칩을 누르면 선택돼.",
      mp23: "합계가 따르는 게임 규칙: 같은 종류 같은 레벨은 중첩 안 됨, 우리 영토와 붙어 있어야 함, 쟁탈 가능 = 버프 없음.",
      mp24: "버프 표: 거점 종류별 한 줄 — 지금(게임 기준: 보호 중만)과 목표 포함(보유 + 쟁탈 가능 + 목표).",
      mp25: "🎯 목표: 다음에 노릴 거점. 칩을 누르면 지도에서 선택돼.",
      mp26: "✅ 우리 것 · 보호 중: 버프가 켜진 보유 기지, 각각 쟁탈 가능 상태로 바뀌기까지의 ⏱ 시간.",
      mp27: "⚔️ 우리 것 · 쟁탈 가능: 보유 중이지만 지금은 버프가 없고, 다시 보호되기까지의 시간이 보여.",
      mp28: "⚠️ 버프 충돌: 같은 종류 같은 레벨이 둘 — 더 오래 보호 중인 것만 쳐줘.",
      mp29: "🏛️ 성채와 유적: 버프는 없지만 회차마다 시즌 점수(유적 1, 성채 2…) — 지금과 목표 포함 점수, 그리고 🎯 목표와 ✅ 우리 것 목록. 회차당 유적 하나, 성채 하나만 신청할 수 있어. 새 시즌이 되면 이 표시는 지워져. 성소 전투 새 시즌이 시작되면 모든 성소와 요새가 표시 없는 상태로 돌아가니까, 이번 시즌 목표를 다시 표시해 줘.",
      ev01: "📅 달력 띠야. 옆으로 밀어서 봐. 14일 전부터 70일 뒤까지, UTC 기준이야. 채워진 막대는 지금 진행 중인 거야. 막대의 ✅ = 이번 주에 간부가 할 일이 있다는 뜻이고, 누르면 그 할 일로 바로 이동해. 다른 막대는 아래쪽에 있는 그 이벤트 항목을 열어. 🎮 막대와 큰 이벤트 날짜는 게임 자체 달력에서 가져와, 하루에 한 번 읽어. 사관 계획 막대에 🪖 = 병사 훈련 버전이야 (수요일에 시작, 병사 훈련으로 점수, 무료). 이벤트는 항상 같은 줄, 그룹별: 🤝 연맹, 📈 주간 점수, 🎁 기타, 🎮 게임에만 — 겹치지 않는 이벤트는 한 줄을 같이 써요.",
      ev02: "👑 왕관 표시는 왕국 #2189의 마일스톤이야. 서버가 오래될수록 열리는 것들이지. 하나 눌러 보면 전체 목록이 보여.",
      ev03: "👑 마일스톤 목록이야. 앞으로 열릴 것마다 날짜와 며칠 남았는지가 나와.",
      ev04: "📣 공지 초안이야. 우리 시간으로 맞춘 다가오는 이벤트를 게임 채팅에 올릴 글인데, 바로 붙여넣을 수 있어. 열면 글이 자동으로 써져.",
      ev47: "🗂️ 오늘 처리할 일이 있으면 이 줄에 할 일과 Sparrow 메시지 수가 나와요 — 누르면 내 작업 공간이 열려요. 🗂️ 탭에도 같은 숫자가 빨간색으로 보여요. 기다리는 일이 없으면 줄도 숫자도 없어요.",
      ev46: "📅 날짜별 일정표: 초안을 일정표처럼 씁니다 — UTC 날짜마다 한 묶음(📅 TUESDAY 12/15 (UTC)), 그 아래 체크한 이벤트를 시간순으로: 우리 ⏰ 시간(여러 회차는 3:00-18:00처럼 범위로), 성소 최종 시간 같은 🔔 알림, 연맹 챔피언십 신청 마감과 라운드, 정해진 시간이 없는 이벤트는 시작하는 날에. 오늘, 2일, 3일 중에 고르세요. • 이벤트당 한 줄은 예전 목록입니다. 성소 전투는 전투일인 금요일에만 나와요.",
      ev05: "초안이 며칠 앞까지 볼지 정하는 거야. 다음 3일, 5일, 7일 중에서. 바꾸면 글이 다시 써져.",
      ev06: "🔄 다시 만들기는 네가 고친 걸 버리고 이벤트 목록과 ⏰ 우리 이벤트 시간으로 글을 다시 만들어.",
      ev07: "어떤 이벤트를 넣을지 체크해. 들어가는 만큼 미리 체크돼 있어. 게임은 300자까지 허용하거든.",
      ev08: "초안 본문이야. 마음대로 고쳐. 300자를 넘으면 카운터가 빨개져. 여기 있는 건 저장되지 않아. 그냥 메모장이야.",
      ev09: "📋 복사를 누르면 글이 클립보드에 들어가. 그다음 게임 채팅에 붙여넣으면 돼.",
      ev10: "⚙️ 병력 제한이야. 가이드에서 언급되는 모든 곳(12개 언어 전부)과 AI 도우미가 쓰는 숫자야. 게임이나 연맹이 제한을 바꾸면 여기서 고쳐.",
      ev10v: "⚙️ 병력 제한이야. 가이드와 AI 도우미가 쓰는 숫자야. 편집자가 여기서 바꿔.",
      ev11: "자이언트 베어 사냥, 집결 참가 시 정확한 병력 수야.",
      ev12: "다른 집결과 바이킹의 약탈 연맹 본부, 멤버당 최대치야.",
      ev13: "💾 저장을 누르면 두 숫자가 사이트에 기록돼. 가이드에는 몇 분 안에 새 숫자가 보여.",
      ev14: "⏰ 우리 이벤트 시간(UTC)이야. 연맹 이벤트에 우리가 고른 시간과, 이벤트 며칠째에 전투가 있는지야. 홈 화면의 이번 주와 모두의 ⏰ 게임 알림이 이걸 따라가.",
      ev14v: "⏰ 우리 이벤트 시간(UTC)이야. 연맹 이벤트에 우리가 고른 시간이야. 홈 화면과 모두의 ⏰ 게임 알림이 이걸 따라가. 편집자가 여기서 바꿔.",
      ev15: "이벤트마다 한 줄이야. 시간을 하나 이상 적어, 예를 들면 13:00, 22:00. 전투일 = 이벤트 며칠째에 싸우는지. 22:00@1, 13:00@3처럼 쓰면 시간마다 다른 날로 정할 수 있어. 자이언트 베어 사냥은 대신 다음 곰 날이 있어. 게임에서 곰 날이 옮겨지면 여기서 바꿔. 그럼 사이트 전체가 따라가. 시간 뒤에 연맹 이름을 쓰면 표시돼, 예: 13:00@1 NXS, 22:00@1 nxs — 하루 일정표, 📣 공지 초안, 개요에 어느 연맹인지 나와.",
      ev16: "💾 저장은 시간(HH:MM)을 확인하고 사이트에 기록해. 알림은 몇 분 안에 새 시간을 써.",
      ev45: "🕐 하루 일정표: 오늘(또는 내일)을 UTC 시간순으로 — 시작하는 이벤트, 우리 ⏰ 시간과 🔔 알림, ▶ 지금 선이 있어 지난 일과 다음까지 남은 시간이 보입니다. 아래에는 그날 진행 중인 모든 이벤트와 지금 며칠째인지, 언제 끝나는지가 나옵니다. 🏆 연맹 챔피언십 라운드는 구간으로 표시돼요: 00:00–11:00 분로 조정 가능, 11:00 전투 시작 — 진행 중에는 ▶ 지금 줄에 남은 시간이 나와요.",
      ev44: "🎮 게임 달력과 우리 목록 비교: 게임 달력과 우리 이벤트 목록을 나란히 보여줍니다. 🆕 = 게임에는 있고 우리 목록에는 없음 (달력에 🎮 막대만 있고 우리 시간과 개요는 없음 — 필요하면 + 새 이벤트로 추가); ✅ = 양쪽 모두; 📌 = 우리 목록에는 있지만 게임 달력에 나온 적 없음.",
      ev17: "📋 이벤트 개요야. 이번 주(월~일, UTC)의 모든 이벤트를 날짜, 우리 시간, 그리고 날마다 무엇을 하고 무엇을 쓰는지와 함께 보여줘. 이번 주 / 다음 주로 주를 바꿔.",
      ev18: "이벤트마다 카드 하나야. 오늘 줄은 강조돼. 간부 할 일은 이제 여기 없고 🗂️ 내 작업 공간의 🎯 내 담당 이벤트에 있어. 카드의 ✏️ 수정은 그 이벤트 편집기를 열어. 게임 내 메시지와 가이드를 고칠 수 있어.",
      ev19: "✏️ 항목 편집은 이벤트 편집기를 할 일 항목 부분에서 바로 열어 줘. 목록 내용을 바꿀 수 있어.",
      ev20: "📣 게임 글은 이벤트 하나짜리 알림을 위쪽 공지 초안에 써 줘. 바로 복사하면 돼.",
      ev21: "나머지 버튼은 그 일을 하는 곳으로 이동해. 📢 공지 작성(게시 탭), 📊 랭킹 열기, 📖 사이트의 가이드. 📋 버튼은 이 이벤트의 게임 내 공지를 여기서 바로 하나씩 복사해. 아래 목록까지 내려갈 필요 없어.",
      ev22: "⏱️ 시간 지정 관리자 알림이야. 한 번만 울리는 시간, 예를 들면 유적 쟁탈 시작 같은 거. 10분 전에 그 이벤트를 🔔에 포함한 모두에게 푸시 알림이 가. 시간은 UTC야.",
      ev23: "추가하려면 이벤트를 고르고, 무슨 일인지, 날짜와 시각을 적은 다음 + 추가를 눌러. 삭제는 줄을 지워. 💾 저장을 누르기 전까지는 목록에만 있어.",
      ev24: "💾 저장은 시간 지정 알림을 모든 간부용으로 사이트에 기록해.",
      ev25: "📋 이벤트 & 게임 내 가이드야. + 새 이벤트는 완전히 새 이벤트용 편집기를 열어.",
      ev25v: "📋 이벤트 & 게임 내 가이드야. 모든 이벤트의 일정과 게임에서 보낼 메시지가 있어.",
      ev51: "🗓️ KvK 관직 신청: 플레이어는 별도 페이지(링크는 여기; 게임의 12개 언어, 이 사이트 링크 없음)에 이름, ID, 연맹, 접속 시간, 스크린샷 두 장을 내. 여기서 열고 닫기, 스크린샷에서 읽은 숫자 입력(또는 Claude 목록 가져오기), 스크린샷 전부 zip으로 받기, 그리고 📋 배치 만들기: 1·2일차 총리대신, 4일차 참모장, 칸마다 30분, 그날 쓸 자원 순으로 배치해; ⬇️ 배치표를 CSV(Excel)로 받을 수 있어. 순금은 도시센터가 30 이상일 때만 1일차 순서에 계산돼 — 레벨은 ID로 자동 조회해서 ID 아래에 보여 줘. \"≈ KvK 점수\" 칸은 각자의 배낭이 대략 몇 점인지야: 가속 분당 30점에 순금 개당 2,000점. 배치표 아래 🏆 자원 저축 순위에 누가 가장 많이 모았는지 나오고, ⬇️ 를 누르면 배치표와 순위가 함께 든 Excel 파일을 받아. 각 줄의 ➕ 다른 아이템에 KvK 점수가 되는 나머지를 넣어 (미스릴, 부속품, 제작 망치, 거장 배지, 파편, 훈련 기록…).", ev50: "📊 자원 가치 (KvK 대비) (Strongest Governor, Alliance Brawl, Armament Competition, Officer Project): 열면 날마다 무료 항목, 가장 이득인 자원, 전체 표 — 이벤트 점수, KvK 점수, 가치(이벤트 ÷ KvK, 높을수록 여기서 쓰는 게 이득)를 볼 수 있어. 두 버전이 있는 이벤트는 이번 버전을 보여줘.", ev48: "📖 게임 내 가이드: 누르면 이 이벤트의 채팅 메시지가 열려요. 상자 하나가 메시지 하나예요(게임 글자 수 제한) — 📋 복사해서 하나씩 보내세요. 수정은 🗂️ 내 작업 공간에서 해요(✏️ 는 메시지 하나만 고쳐요). 스크린샷 없이 다시 보내면 답변만 바뀌어: 스크린샷과 숫자는 그대로야.",
      ev52: "✅ 어떤 버프가 어떤 이벤트에 적용되나: 열면 연맹 이벤트마다 도시 버프, 출정 수용량, 펫 스킬, 오아시스, 국왕 스킬, 관직 버프, 영지 버프, 거점 버프, 행군 가속이 적용되는지 볼 수 있어. △는 적용되지만 집결 공격 시에는 안 된다는 뜻이야. 한국 커뮤니티 표를 정리한 것이고 우리가 직접 테스트하지는 않았어.",
      ev49: "⚙️ 설정: 거의 안 바꾸는 것들 — ⏰ 우리 이벤트 시간, ⚙️ 가이드의 부대 제한, 🎮 게임 달력 비교, Claude용 내보내기.",
      ev26: "기타 이벤트: 이번 주 개요에 없는 이벤트(고정 날짜가 없거나 이번 주가 아님, 예: 연맹 규칙). 누르면 게임 내 가이드가 보여요.",
      ev27: "📋 복사는 그 메시지 하나만 복사해.",
      ev28: "메시지 옆의 ✏️는 그 메시지만 그 자리에서 고쳐.",
      ev29: "아래쪽 ✏️ 편집은 이벤트 전체를 바꿔. 날짜, 할 일 항목, 메시지 추가나 삭제. 바뀐 건 모든 간부용으로 사이트에 저장돼. 내가 열어 볼게…",
      ev30: "이벤트 이름과 이모지야. 이름은 네가 쓰고 있는 언어로 편집돼.",
      ev31: "정해진 일정으로 반복돼. 체크하고 첫날(UTC), 반복 간격(일), 며칠 동안 이어지는지를 적어. 📅는 날짜 선택기를 열어.",
      ev32: "메모야. 목록에 표시돼, 예를 들면 시간 같은 거.",
      ev33: "사이트의 가이드야. 이벤트를 공개 가이드 중 하나에 연결해(📖 버튼).",
      ev34: "간부용 할 일 항목이야. 줄마다 할 일 하나인데 '시작 며칠 전(−) 또는 후', 선택 사항인 '까지' 시각, 선택 사항인 정확한 🔔 알림 시각(UTC, 예: 22:30 — 이 이벤트 알림을 받는 간부는 딱 그 시각에 알림을 받아), 그리고 내용이 있어. 상자 두 개는 그 할 일에 📢 공지 버튼이나 📊 랭킹 버튼을 붙여. + 할 일 항목은 줄을 추가하고, ✕는 지워. 👤 이 사람만 알림: 간부를 체크하면 그 사람들만 이 알림을 받아, 서버가 폰으로 바로 보내 (따로 설정 필요 없음).",
      ev35: "게임 내 가이드야. 상자 하나 = 채팅 메시지 하나, 제목이 붙어. + 메시지는 하나 추가하고, ✕는 지워.",
      ev36: "이벤트 삭제는 모두에게서 지워(먼저 물어봐).",
      ev37: "💾 저장은 이벤트를 모든 간부용으로 사이트에 기록해. 취소는 저장 없이 닫아.", ev42: "📤 Claude용 (Sparrow만 보여): 앞으로 4주의 이벤트, 우리 시간, 할 일(✅ 완료 / ⬜ 남음), 게임 내 공지를 이 기기에서 복호화한 텍스트로 복사해 Claude 채팅에 붙여 넣어요. 멤버 정보는 들어가지 않아요.", ev43: "📅 날짜 코드: 게임 내 공지에 {date:+N}을 쓰면 이 이벤트의 가장 가까운 회차 시작일 + N일, 예를 들어 \"Nov 5\"로 바뀌어 (UTC, N은 음수도 돼. {date:-1} = 전날). 복사 버튼, 이벤트 목록, 📤 Claude용에는 실제 날짜가 보이고, 편집 화면에는 코드가 그대로 남아서 매 회차 자동으로 맞아.", ev39: "⭐ 오늘 할 일은 밝게 표시되고 그 카드가 맨 위로 올라가. 게임 내 공지가 연결돼 있으면 📋 버튼이 그 줄에 바로 있어: 눌러서 복사하고 게임에 붙여 넣어.", ev40: "📥 Claude에서 붙여 넣기 (Sparrow만 보여): Claude 채팅이 쓴 NXS-PATCH를 붙여 넣고 🔍 확인을 누르면 바뀌는 곳(할 일, 게임 내 공지)이 다 보여. 그다음 ✅ 저장. 저장하기 전에는 아무것도 안 바뀌어.", ev41: "📋 이 할 일에 쓰는 게임 내 공지를 골라. 그날이 되면 이 일이 밝게 표시되고 그 공지의 복사 버튼이 옆에 생겨. 할 일 하나에 공지를 여러 개 연결할 수 있어 (ig를 목록으로): 체크 칸은 하나, 복사 버튼은 순서대로 여러 개, 각각 공지 하나씩 복사해 (게임 글자 수 제한 때문에 합치지 않아). 편집 화면에서 마지막 선택 칸을 고르면 칸이 하나 더 생겨.",
      cg01: "🔎 변화: 이전 기록과 이후 기록(날짜와 조회 시간)을 골라요. 처음에는 일일 초기화 직전의 마지막 기록과 최신 기록이에요. 대상은 처음에 왕국 전체이고, NXS + nxs만 보거나 추적 중인 모두로 넓힐 수 있어요.", cg02: "이벤트: 이벤트를 고르면 그 이벤트에서 점수가 되는 KvK 자원이 들어가는 항목이 바뀐 플레이어만 남고, 변화가 큰 순서로 보여요. 고른 날짜에 열리는 이벤트가 먼저 나와요. 하나를 고르면 이전 기록이 그 이벤트 시작 직전의 마지막 기록으로 바뀌어요. 보기는 한 항목만 볼 때 써요.", cg03: "플레이어마다 한 줄로 바뀐 것을 보여줘요: 도시센터나 부대 레벨은 주황색, 그다음 KvK 자원이 들어가는 항목별 차이예요. 부대 전투력과 연구는 목록에 넣지 않아요. 건물과 도시센터 레벨은 도시센터 30부터, 부대 레벨은 T10부터만 봐요. 그 아래에는 정확한 수치가 나와요: 항목별 이전 → 이후와 차이, 그리고 바뀐 영웅이나 장비예요. 이름을 누르면 전체 이전 / 이후 카드가 열려요: 주요 숫자, 부대, 항목별 전투력, 영웅과 영웅 장비, 영주 장비. 조회한 숫자만 있고 점수는 없어요.", mc01: "📁 멤버 사건: 멤버 관련 사건을 한 표로 모았어 — 누구인지, 무슨 일이 있었는지, 누가 처리하는지, 결과가 어땠는지. 위 숫자는 전체 사건, 미종결, 보낸 경고 수야. 간부만 볼 수 있고, 여기 내용은 AI에게 주지 않아.", mc02: "➕ 새 사건: 이름이나 ID를 입력해서 플레이어를 고르고(직접 이름과 ID를 써도 돼), 분류를 고르고, 무슨 일이 있었는지 쓰고, 스크린샷을 붙여. 그 플레이어에게 아직 종결되지 않은 사건이 있으면 담당자와 함께 먼저 보여 줘서 같은 일을 두 번 하지 않게 해.", mc03: "상태나 담당자로 걸러 보거나 플레이어를 검색해. 미종결 사건이 위에 있어.", mc04: "줄을 누르면 열려: 상태, 담당자(🙋 제가 처리할게요), 경고를 보냈는지 정하고, 스크린샷과 함께 후속 내용을 추가해. 바꿀 때마다 기록에 한 줄이 추가되고 지워지는 건 없어. 아래에 그 플레이어의 다른 사건이 나오고, 경고 횟수는 자동으로 세(안내만은 세지 않아).", mc05: "✍️ 번역 붙여넣기 (Sparrow만): 아직 다섯 언어로 다 번역되지 않은 글을 한 번에 복사해 Claude에게 주고, 돌려준 블록을 붙여 넣어 사용해. '모든 글 복사'를 체크하면 잘못된 번역을 다시 할 수 있어.",
      bd01: "💬 게시판은 같이 계획 세우는 곳이야. 中文, English, Português, العربية, 한국어로 쓸 수 있어. ↻는 새로고침이야.",
      bd02: "📋 네 할 일이야. 너한테 배정됐거나 네가 @로 언급된 것들. 하나 누르면 그 글로 이동해.",
      bd03: "+ 새 주제는 토론을 시작해. 내가 폼을 열어 볼게…",
      bd03v: "보기 전용 간부도 모든 주제를 읽을 수 있어. 글을 쓰려면 편집 권한이 필요해. 아니면 @로 언급되거나 배정된 경우, 관리자가 그런 답글을 허용했다면 가능해.",
      bd04: "주제 제목(무슨 얘기인지)과 네 메시지야. 초안은 보낼 때까지 이 기기에 남아 있어.",
      bd05: "@는 멘션을 넣어. 간부 한 명이나 @all을 골라(명단은 👥 간부 표야). 그 사람들한테는 주제에 📣 태그가 보여. 네 이름(과 @all)은 다른 색으로 보여서 다른 이름 사이에서 바로 찾을 수 있어. 글이 계속 '번역 중'이면 그 아래 🔁 다시 번역을 눌러.",
      bd06: "📋 배정은 메시지를 네가 고른 사람들의 할 일로 바꿔. 그 사람들한테 ✅ 완료 버튼이 생겨.",
      bd07: "🖼️는 사진을 첨부해(최대 4장, 붙여넣기도 돼). [[img]] 표시가 글 속 어디에 들어가는지 보여줘.",
      bd08: "게시를 누르면 바로 보내져. 원문만 저장되니까 기다릴 필요 없어. 취소는 폼을 숨기고 초안은 남겨.", bd08t: "🌐 모두에게 번역: 체크하면 메시지가 백그라운드에서 5개 언어로 번역돼(바로 올라가고 번역이 끝나면 저절로 바뀌어). 기본은 꺼져 있고 이 기기에 기억돼. 안 쓰면 읽는 사람이 글 아래 \"🌐 …(으)로 번역\"을 눌러 자기 언어만 번역하고, 그 번역은 모두를 위해 저장돼.", bd08e: "메시지를 수정할 때: 저장 옆에 같은 🌐 체크가 있어. 체크하면 저장한 뒤 다시 번역되고, 체크하지 않으면 번역하지 않고 원래 있던 번역이 그대로 남고, 번역으로 읽는 사람에게는 메시지가 수정됐다는 안내와 🔁 다시 번역이 보여.",
      bd09: "주제 목록이야, 최근 활동 순. 누가 시작했는지, 메시지 몇 개인지, 마지막 업데이트. 빨간 점 = 네가 마지막으로 연 뒤에 바뀜, 🔨 결정됨 = 결정이 고정됨. 누르면 열려. 내가 하나 열어 볼게…",
      bd09k: "🗄️ 삭제됨 (관리자): 삭제한 메시지나 주제는 400일 동안 보관돼 — 이 카드를 열고 ↩︎ 복원을 누르면 돌아와. 서버는 게시판 전체도 하루에 한 번 복사해 둬. 그리고 전송이 실패하면 글은 입력 칸에 그대로 남아; 없어지지 않아.",
      bd10: "← 모든 주제는 목록으로 돌아가.",
      bd11: "카드 하나가 메시지 하나야, 네 언어로. 원문 보기는 실제로 쓴 글을 보여줘. 사진은 누르면 전체 화면으로 열려.",
      bd11r: "😀＋ 반응: 눌러서 이 메시지에 이모지를 골라. 반응은 숫자가 붙은 작은 칩으로 보여 — 칩을 누르면 내 반응을 넣거나 빼고, 길게 누르면 누가 눌렀는지 보여. 푸시 알림은 가지 않아: 글쓴이가 다음에 이 페이지를 열면 누가 눌렀는지 작은 알림이 2초 동안 떴다가 사라져.",
      bd12: "🔨 결정으로 설정하면 이 메시지가 주제의 결론으로 표시돼: 🔨 테두리가 생기고, 제목 아래의 작은 🔨 줄을 누르면 그 메시지로 이동해. 결정 해제를 누르면 표시가 사라져.",
      bd12p: "📌 고정: \"📌 주제를 맨 위에 고정\"을 누르면 이 주제가 주제 목록 맨 위에 계속 있어 (제목 앞에 📌 표시). 메시지마다 \"📌 고정\"도 있어: 고정한 메시지(최대 5개)는 제목 바로 아래에 작은 📌 줄로 보여 — 지금 진행 중인 일을 두는 곳이야. 누르면 그 메시지로 이동하고, ✕를 누르면 고정이 풀려. ⬆️ 주제 설명으로 지정 (첫 메시지를 뺀 모든 메시지에 있어): 그 메시지가 제목 아래의 주제 설명이 되고, 원래 설명은 아래에 일반 메시지로 남아. 고정한 메시지는 답글 맨 위, 주제 설명 바로 아래로도 올라가.",
      bd12s: "🗂️ 하위 주제: 큰 주제 하나에 여러 논의를 담을 수 있어. 여기에 나열돼 — 진행 중인 것이 먼저, 🔨 결정된 것이 나중 — ➕ 새 하위 주제로 추가해. 이미 있는 주제를 넣으려면 그 주제를 열고 \"…아래로 이동\"을 골라. 주제 목록에는 큰 주제만 보여.",
      bd12o: "▲ ▼ 로 순서를 직접 정해: 목록의 고정된 주제들 사이, 그리고 여기 하위 주제들 사이 (진행 중은 계속 맨 앞, 결정된 것은 맨 뒤). \"…아래로 이동\"은 다른 기능이야 — 주제를 큰 주제 안에 넣는 거야.",
      bd12c: "☑️ 정해야 할 것: 이 주제에서 정해야 할 것을 한 줄에 하나씩. 한 줄 쓰고 ➕ 추가를 눌러. 정해지면 체크해 — 누가 체크했는지 보여; ✍️로 짧은 결론을 덧붙일 수 있어. ✏️로 줄의 글을 고쳐. ✕(두 번)로 줄을 지워. 목록에는 ☑️ 3/9처럼 개수가 보여. 글을 쓸 수 있는 사람은 누구나 할 수 있어. 🌐 …로 번역을 누르면 모든 줄이 한 번에 내 언어로 바뀌어.", bd12a: "🟢 진행 중: 아직 논의가 필요한 주제에 표시해. 목록에 🟢 표시가 붙고 하위 주제 중 맨 앞에 와; 여러 개가 동시에 진행 중일 수 있어. 🔨 결정을 정하면 표시가 자동으로 사라져. 주제의 첫 메시지는 그 주제의 설명이라 항상 제목 바로 아래에 있어.",
      bd13: "✏️ 편집과 🗑️ 삭제는 네 메시지에만 보여. 삭제는 두 번 물어봐. 첫 메시지를 지우면 주제 전체가 지워져.",
      bd14: "✅ 완료야. 메시지가 네 할 일이면 여기서 완료 표시해(↩︎ 미완료로 되돌려).",
      bd15: "답글 상자야. 같은 @, 📋 배정, 🖼️ 도구가 있어. 답글을 누르면 보내져.",
      bd15v: "답글을 쓰려면 편집 권한이 필요해. 여기서 @로 언급되거나 배정됐고 관리자가 허용했다면 예외야.",
      hp03: "🔄 계획: “🔒 이 기기에서만”은 내 초안이에요. “➕ 공유 계획으로 저장”으로 이름을 붙이면 🚚 이사 탭이 있는 간부 모두가 이 목록에서 열 수 있고, 변경은 자동 저장돼요. ✏️ 이름 변경 / 🗑️ 삭제. 이사 편집 권한이 없으면 보기만 돼요.",
      hp01: "📐 자동 계획: 새 벌집의 Kingshot Mapper CSV(성, 곰 함정, 본부, 그린 깃발, 자원, 장애물)를 불러와요. 사이트가 새 본부까지 길 두 개 — 지금 본부에서 시작하는 길과 가장 짧은 길(점선, 🔀로 바꾸기) — 를 계산하고, 깃발을 1단계(BT2 쪽) / 2단계로 나누고, 산·호수·건설 금지 구역·자원·다른 연맹을 확인하고, 285 한도와 가장 가까운 성채를 계산해서 게임처럼 그리고 아래에 표를 붙여요.", hp02: "✏️ 무엇이든 바꾸기: 펜(⚫ 길, 🟡 1단계, 🟠 2단계, 🧽 지우기, 🏯 본부 이동)을 고르고 지도를 누르면 번호와 표가 바로 바뀌어요. ↩️ 되돌리기, 🔄 길 다시, ⬇️ 그림(PNG)이나 청사진 CSV, ➡️ 이사 계획으로 쓰기는 🧭 이사 단계에 넣어요.",
      mv08: "✋ 연맹원 배치: 지도의 점선 자리를 누르고 “아직 자리 없음”에서 이름을 누르세요(또는 입력) — 가까운 다음 빈 자리로 넘어가서 한 줄을 빨리 채울 수 있어요. “이 자리 비우기”로 이름을 빼요. 그다음 💾 저장. 지금은 직접 배치해요 — 자동 배치를 원하면 Sparrow에게 물어보세요. 계획의 깃발을 누르면 옮기거나(X / Y) 계획에서 뺄 수 있어요.",
      mv11: "👆 계획된 자리 위의 성을 누르면: 원래 그 자리에 계획된 사람(바꿀 사람)과 지금 거기 있는 사람이 보여요 — “👤 … 위치 수정”으로 그 사람을 열어요.",
      mv12: "📌 지금 자리 그대로: 성이 하이브의 성 자리 위에 있는 우리 연맹원은 누구든 그 자리를 가져가요(원래 배치 상관없음) — 이름만 바뀌고 자리는 안 움직여요. 계획된 자리가 아닌 곳은 안 쳐요. BT1 / BT2는 자리 쪽을 따라가요(둘 다 체크는 그대로). 먼저 목록 확인, 그다음 💾 저장.",
      mv13: "🏠 본부가 이사하면 본부 단계를 체크하세요: 그때부터 새 본부가 🗺️ 지도와 여기의 우리 본부예요 (체크 해제 = 옛 본부로).",
      mv21: "🏰 흐린 흰색 네모는 다른 연맹이야 (NXS를 계획할 땐 nxs, nxs를 계획할 땐 NXS). 성, 깃발, 본부, 곰 함정이 보여. 보기만 하는 거라서, 다른 쪽을 계획하려면 NXS | nxs를 바꿔.",
      mv22: "🤝 공용 곰 함정이야. 두 연맹이 같이 쓰는 함정 (NXS는 BT3, nxs는 BT1). BT3에 체크된 NXS 연맹원과 BT1에 체크된 nxs 연맹원을 한 목록에 전투력순으로 보여 줘. 📋로 전체 복사.",
      at20: "🚪 신청 후 탈퇴: 이벤트 명단에 체크된 뒤 시작 전에 연맹을 나간 사람. 이제 명단이 갱신돼도 조용히 사라지지 않아요 — 계획에 남고(📊 명단의 신청 줄 아래에 표시), 여기 명단에도 🚪로 남으며, 확정했던 사람은 불참으로 셉니다. 이 표는 플레이어 ID로 기록하고 지금 어디 있는지도 알려 줘요(nxs / NXS 또는 마지막으로 보인 연맹).",
      at21: "🗄️ 백업 (관리자만): 서버가 매일 한 번 모든 출석 명단을 복사하고 삭제된 명단도 남겨. 열면 삭제됐거나 바뀐 명단이 보이고, 복원(두 번 누르기)으로 되돌릴 수 있어.",
      at22: "🚫 불참 블랙리스트: 모든 이벤트를 합쳐 2번 이상 안 나온 사람과 그 날짜야 (같은 날 Legion 1·2는 한 번, 양해·후보 제외). 📊 명단에도 🚫 블랙리스트로 표시돼.",
      rt01: "🧭 계획 중에 거점을 누르면 이 버튼이 위에서 고른 연맹이 그 거점에 닿는 데 모자란 깃발을 계산해요: 지금 이어져 있는 영지에서 출발해 산, 호수, 건설 금지 구역, 자원 지점, 다른 연맹 영지를 피해 가장 적은 새 깃발로요. 길 위에 이미 세워졌거나 계획된 깃발은 그대로 써요. 경로는 지도에 보라색으로, 건설 순서대로 표시되고 ➕ 계획에 추가를 누르기 전에는 아무것도 바뀌지 않아요. 깃발 점검도 바뀌었어요: 깃발을 누른 순서는 이제 상관없고, 모서리만 닿아도 이어진 것으로 보며, 이어지지 않은 계획 깃발은 자원 표에서 빠져요.",
      fm21: "🐝 nxs 하이브 이사 계획의 깃발이 여기 '세워짐'으로 들어가 있는데 이사 단계에 완료 체크가 없을 때 이 상자가 나와요. 아직 안 세운 깃발이 세워짐 목록에 있으면 영지, 자원 지점, 깃발 점검이 그것까지 계산해요. 버튼을 누르면 목록에서 빠지고, 🐝 하이브 → 이사 단계에서 완료로 체크한 깃발은 NXS와 같은 방식으로 자동으로 세워진 것으로 계산돼요.",
      fm20: "🚩 계획한 깃발 — 점검: nxs의 계획 깃발도 NXS와 똑같이 점검해요. 깃발마다 늘어나는 칸 수가 나오고, nxs 영지와 이어지지 않을 때(무효, 뒤의 깃발도 이걸로 못 이어짐), NXS나 다른 연맹 영지 안에 있을 때, 산·호수·자원 지점·금지 구역 위에 있을 때 경고가 나와요. 경고가 있는 깃발은 지도에 주황색으로 그려지고, 좌표를 누르면 그곳으로 가요.",
      wt05: "🏰 관찰 명단은 연맹별로 따로예요. 멤버, 기록(가입 시기, 이전 이름, 전투력·처치 변화), 탈퇴 명단은 이 띠에 적힌 연맹 것이에요. 다른 연맹 명단과 메모는 두 연맹이 같이 써요. nxs 기록은 추적을 시작한 날부터예요.",
      wt04: "🏰 지도는 두 연맹이 같이 쓰지만, 누가 무엇을 차지했는지는 따로예요. 거점·요새·성소의 ✅ / 🎯 표시, 타이머, ⭐ 우선순위, 아래 버프 합계는 이 띠에 적힌 연맹 것이에요. 바꾸려면 맨 위 🏰 NXS | nxs 스위치를 눌러요.",
      wt03: "🏰 대장 카드는 연맹별로 따로예요. 맨 위에서 NXS를 고르면 NXS 함정, nxs를 고르면 nxs 함정이 보여요. 두 연맹이 같이 쓰는 함정은 카드 하나로 양쪽에 다 보여요(NXS에서는 함정 3, nxs에서는 함정 1).",
      wt02: "🏰 이 페이지는 연맹별로 따로예요. 여기 멤버 목록, 계획, 전투표, 출석 명단은 이 띠에 적힌 연맹 것이에요. 바꾸려면 맨 위 🏰 NXS | nxs 스위치를 눌러요 — 페이지가 새로 열려서 두 연맹 것이 섞이지 않아요.",
      wt01: "🏰 간부 페이지 전체에 스위치는 이것 하나: NXS 또는 nxs. 📊 명단, 📋 출석, 🚩 영토, 🐝 하이브(색 줄이 있는 탭)는 여기서 고른 연맹을 보여 줘요. 아직 NXS 데이터만 있는 탭이면 옆에 안내가 나와요.",
      mv23: "🏰 이 띠는 지금 어느 연맹을 계획 중인지 항상 알려 줘. NXS(갈색) 또는 nxs(청록색). 지도 테두리도 같은 색이고, 저장할 때도 어느 연맹에 저장됐는지 나와.",
      pl03: "🧰 지도 위에 도구 한 줄. 이 페이지는 맨 위 🏰 NXS | nxs 스위치를 따라가요(이 페이지는 두 연맹을 약칭으로 불러요). 아래 자원 카드와 목록이 그 연맹 것이고, 두 연맹 모두 같은 표(지금, 계획 후 변화)를 보여요. 그다음 누르면 놓을 것을 고르세요 — NXS가 세울 깃발, 아카데미 항목(본부, 깃발, 곰 덫, 도시) 또는 다른 연맹 깃발 — 그리고 지도를 누르거나 X, Y를 입력하세요. 선택한 것은 지도 바로 아래에 보여요. 겹침은 깃발마다 따로 정해요(⬆ 위 / ⬇ 아래). 같은 레이어면 NXS가 칸을 가져요. 깃발 점검, 대규모 재배치, 자원 끄기(레이어를 켜고 누르기)는 선택한 연맹 — NXS 또는 nxs — 에 대해 작동해요. 두 연맹이 겹치는 칸은 깃발 위에 그 칸을 가지는 쪽 색으로 칠해져요: 초록 = nxs, 파랑 = NXS. 선택하려면 가운데(깃발 칸이나 건물)를 누르세요. 손가락에 가장 가까운 것이 선택돼요. 덮인 부분은 보이지 않고, 선택한 연맹 항목의 가운데만 남아요. 글자는 항상 맨 위에 있어요. 🏠 는 이 지도에 연맹원 도시, 곰 덫, 하이브 계획을 보여줘요(누르면 누구 것인지 보여요). 지도 아래 상자에서 X나 Y를 바꾸면 선택한 것이 바로 움직여요. 선택한 것은 지도에 노란 고리로 표시돼요.",
      pl01: "🚩 영지 계획: 깃발 계획은 모두 여기 있어요. 🗺️ 지도와 같은 지도를 써요. 여기 📡 스위치를 켰을 때만 🗺️ 지도 페이지에 이 계획이 보여요. 여기서 건물을 누르면 무엇인지만 보여요 — 상태는 🗺️ 지도에서 정해요. 어두운 사각형 = 건물이 차지하는 칸(거점 3×3, 요새 / 유적 6×6), 주황색 점선 = 그 주변에 깃발을 세울 수 없는 범위(15×15 / 60×60).", pl02: "🏫 아카데미 명단 (참고): 아카데미 연맹원의 등급, 전투력, 본부, 도시 — 하루에 한 번 가져오고 NXS 명단과 섞이지 않아요. 좌표를 누르면 그곳으로 이동해요.",
      mp62: "🎯 깃발을 이어 갈 목표: 🎯 목표로 표시했지만 아직 우리 깃발이 닿지 않은 거점이야. 깃발이 몇 개 더 필요한지도 나와. 누르면 깃발 경로를 계산해 줘. 깃발이 닿으면 자동으로 🔗 점령 가능이 돼. 여기서 거점 상자에서 🎯를 설정하거나 해제할 수도 있어.", mp61: "🌾 nXs는 이제 우리 농장이야: 깃발과 본부는 지도에 그대로 남아(올리브색 점선) 칸을 차지해서, NXS와 nxs의 계획은 그 자리를 피해 가. nXs를 위한 계획은 세우지 않아. 깃발을 누르면 선택해서 제거할 수 있고, X, Y로 추가할 수도 있어. 아래 목록은 nXs와 연결된 거점이야 (🔵 NXS도, 🟢 nxs도). nxs 카드에도 nxs용 같은 목록이 있어 (⏳ = 계획한 깃발을 지은 뒤에만 연결됨).", mp40: "🏫 아카데미 (nxs): 같은 지도 위의 우리 두 번째 연맹으로, 초록색으로 보여요. 누르면 놓을 것([평원] 본부 또는 [황야] 본부, 세워진 깃발, 세울 깃발, 곰 함정(현재 또는 계획), 성 자리)을 고르고 지도를 누르거나 좌표를 입력하세요. 아카데미 것을 누르면 선택돼요: 좌표 수정, 삭제, 깃발을 📌 철거 예정으로 표시, 계획한 깃발 / 곰 함정을 완료로 표시할 수 있어요. 겹침은 게임 규칙대로예요: 먼저 세운 깃발이 그 칸을 가져요 — 지금 겹친 영지가 누구 것이 먼저인지, 계획한 깃발을 누가 먼저 세우는지 고르세요. 겹치는 칸은 진한 파랑(NXS)이나 진한 초록(아카데미)이 돼요. 카드는 곰 함정이 아카데미 영지 안에 있는지 확인하고, 아카데미의 자원을 지금과 계획 후로 보여 줘요. 💾 계획을 저장해야 남아요. 산, 호수, 자원 위에 놓은 것은 빨간색에 ✕가 붙고 세울 수 없는 목록에 나와요. 아카데미 본부나 깃발, 그리고 NXS 깃발마다 서로 겹칠 때의 레이어를 따로 정할 수 있어요: ⬆ 위(먼저 세움) 또는 ⬇ 아래.", mp39: "🌾 지금 우리 자원: 종류별 개수와 시간당 생산량이에요. 게임의 연맹 창고 숫자와 비교해 보세요. 실제로는 다른 연맹 것(겹침)인 자원이 있으면, 위에서 그 자원 레이어를 켜고 지도에서 그 자원을 누르세요 — 빨간 ✕가 붙고 어디에서도 세지 않아요. 다시 누르거나 여기 목록에서 누르면 다시 켜져요. 💾 계획을 저장해야 남아요.", mp38: "🌾 계획에 세울 깃발(🚩)이나 철거할 깃발(📌)이 있으면 여기에 작은 표가 나와요: 자원이 지금 몇 개, 계획 후 몇 개, 증감, 시간당 증감 — 🍞 빵, 🪵 목재, 🪨 석재, ⛏️ 철광과 합계까지. 바꿀 때마다 새로 계산해요. 그 아래에는 깃발 수의 전후, 깃발 하나당 자원, 깃발 하나를 더 세울 때 얻는 자원 수가 나와요 (깃발 하나만으로는 최대 1개).", mp37: "📌 철거 예정: 지도에서 우리 깃발을 누르고 📌 철거 예정을 누르면 빨간 점선 테두리와 ✕가 붙고 여기 목록에 들어가 잊지 않아요. 깃발 점검은 이 깃발들을 이미 없는 것으로 계산해요. 실제로 철거하면 🗑️ 철거됨을 누르세요. 💾 계획을 저장해야 남아요.", mp36: "🌾 자원: 🍞 빵, 🪵 목재, 🪨 석재, ⛏️ 철광을 누르면 그 종류가 지도 전체에 표시돼요 (종류마다 색 하나). 다시 누르면 숨겨요.", mp35: "🔄 전체 재배치: 성 자리, 곰 함정, 거점과 연결을 잡고 있는 깃발만 남기고, 나머지 깃발을 모두 다시 놓아 쓰는 비율대로, 집 가까이에서 자원을 가장 많이 얻게 해요. 지금과 재배치 후 비교, 철거할 깃발과 옮길 자리(효과 좋은 순)를 보여 줘요 — 손으로 고쳐 가는 계획이에요 (✕로 자원을 빼고 다시 계산).", mp34: "🌾 지금의 왕국 기준 깃발 점검: 우리 본부와 세워져 있는 모든 깃발로, 필요 없는 깃발(철거해도 성, 곰 함정, 자원, 거점, 연결을 잃지 않는 것)과 추가 깃발을 어디에 세우면 자원을 가장 많이 얻는지 효과 좋은 순으로 보여 줘요. 지도에 빨간 테두리와 주황 숫자가 나오고, 추천 위치는 바로 🚩 깃발 계획에 넣을 수 있어요. 🔀 6칸 이내로 옮기면 아무것도 잃지 않고 자원을 더 얻는 깃발과, 🧹 다른 깃발과 많이 겹치고 자원도 잡지 않는 깃발(다시 놓을 만한 길 구간)도 보여 줘요. 결과에는 종류별 보유 수도 나와요: 🍞 빵, 🪵 목재, 🪨 석재, ⛏️ 철광. ⚖️를 켜면 추가 깃발은 깃발 비용 비율(빵 33 : 목재 33 : 석재 22 : 철광 12)에 비해 가장 부족한 종류와 집에서 가까운 자리부터 골라요. 🧵 멀리 뻗었지만 우리 것을 잡고 있지 않은 깃발 줄도 찾아, 지금 가진 것과 같은 깃발을 집 근처에 세우면 얻는 것을 보여 줘요 (지도에서 보라색). 🔁 넉넉한 종류만 잡고 있어 추가 자리로 옮겨 세울 수 있는 깃발도 보여 줘요 — 깃발 수는 그대로. 새 깃발이 집(우리 성의 중심)에서 얼마나 멀어도 되는지 정할 수 있고, 그 거리 안에 아직 남은 자원 종류도 보여 줘요. 추천 옆의 ✕는 이미 다른 연맹이 가진 자원을 빼고 다시 계산해요. 「지금 가장 필요한 것」에서 한 종류(예: 🪵)를 골라 먼저 노릴 수 있어요. 🎯 비율 엄격 적용은 이미 비율(33 : 33 : 22 : 12)을 채운 종류를 위해 깃발을 더 세우지 않아요.", mv03: "🌾 깃발 점검: 이사 계획에서 필요 없는 깃발(빼도 성 자리, 곰 함정, 자원, 거점, 연결을 잃지 않는 것)을 찾고, 추가 깃발을 어디에 세우면 자원을 가장 많이 얻는지 효과 좋은 순으로 보여 줘요 — 「깃발 몇 개 더로 자원 더」를 고를 수 있어요. 지도에서 빨강 = 불필요, 주황 = 제안. 편집 권한이 있으면 한 번에 적용하고 💾 저장. 🔀 6칸 이내로 옮기면 아무것도 잃지 않고 자원을 더 얻는 깃발과, 🧹 다른 깃발과 많이 겹치고 자원도 잡지 않는 깃발(다시 놓을 만한 길 구간)도 보여 줘요. 결과에는 종류별 보유 수도 나와요: 🍞 빵, 🪵 목재, 🪨 석재, ⛏️ 철광. ⚖️를 켜면 추가 깃발은 깃발 비용 비율(빵 33 : 목재 33 : 석재 22 : 철광 12)에 비해 가장 부족한 종류와 집에서 가까운 자리부터 골라요. 🔁 넉넉한 종류만 잡고 있어 추가 자리로 옮겨 세울 수 있는 깃발도 보여 줘요 — 깃발 수는 그대로. 새 깃발이 집(우리 성의 중심)에서 얼마나 멀어도 되는지 정할 수 있고, 그 거리 안에 아직 남은 자원 종류도 보여 줘요. 추천 옆의 ✕는 이미 다른 연맹이 가진 자원을 빼고 다시 계산해요. 「지금 가장 필요한 것」에서 한 종류(예: 🪵)를 골라 먼저 노릴 수 있어요. 🎯 비율 엄격 적용은 이미 비율(33 : 33 : 22 : 12)을 채운 종류를 위해 깃발을 더 세우지 않아요.",
      mv20: "🐝 NXS / nxs: nxs(2189 nxs)는 우리처럼 짜는 자기 하이브 계획이 있어요 — 위치는 매일 nxs 명단에서, 자리와 BT1 / BT2 체크도 그쪽 것(그쪽 BT2 = 우리 BT3). NXS 체크에는 같이 쓰는 함정용 BT3 칸이 있어요. 두 연맹이 한 배치에 있으면 각 항목의 태그(NXS / nxs)로 나눠요. 깃발에 태그가 없는 파일만 Y 704에서 나눠요. nxs에도 📍 위치 업데이트가 있어요(바로 반영, 저장 필요 없음).", mv00: "📘 벌집 규칙과 팁: 본부를 둘 수 있는 곳(비옥한 땅은 안 돼), 깃발 연결 방법, 한도, 이사 순서. 누르면 열려.", mv01: "🖱️ 지도는 새 본부에서 열려요. 🌾 자원 지점도 그려져요: 초록 테두리 = 4칸 중 3칸 이상(75%)이 계획 영지 안이라 우리 것; 개수는 지도 아래에 있어요. 🔍 － / ＋ (또는 Ctrl + 휠, 두 손가락)로 확대·축소해요. 마우스로 끌어서 움직일 수 있어요. 바꿔도 지도는 그 자리에 있고, 몇 초 뒤 자동으로 저장돼요. 🐝 하이브: 이사 전체를 지도 하나로 — 지금 연맹원 위치(👥 위치) 위에 이사 계획을 겹쳐 그려요: 점선 칸 = 계획한 성 자리, 번호 깃발 = 길(R), 먼저 세우는 벌집 깃발(P), 1단계(S1), 2단계(S2), 점선 본부 / 곰 함정 = 새 위치, ✖ = 철거할 다른 연맹 깃발. 관리자, 또는 👥 표에서 이 탭을 받은 사람만 봐요.", mv09: "📍 지금 모두의 위치: 연맹원이 이사하면 {MP} 지도에서 Update Map을 누르고 📍 위치 업데이트를 누르세요 — 약 10초, 성 위치만 (명단 전체 아님). 누가 어디로 갔는지 보여요 (✅ = 새 자리 도착); ✅ 이 위치 사용을 누르면 👥 연맹원 위치에 저장되고 이사 표와 단계가 알아서 체크돼요. 누가 들어오거나 나갔나요? 먼저 🔄 명단 지금 업데이트(약 5분).", mv02: "🧭 이사 단계: 계획 순서대로 — 길, 먼저 세우는 깃발 / 철거, 본부 이전, 1단계, BT2 쪽 연맹원, 2단계, BT1 쪽 연맹원, 곰 함정은 마지막. ▶가 지금 단계예요. 지도에 보이면 ✅가 저절로 붙고, 나머지는 눌러서 체크한 뒤 💾 저장하세요. 깃발 수(285 한도)는 맨 아래에 있어요. 여기서 체크한 깃발은 🗺️ 지도에서도 세워진 것으로 쳐요.", mv03b: "🐻 BT1 / BT2: 이사 표에서 이름 옆 두 칸은 곰 함정 1(왼쪽)과 곰 함정 2(오른쪽)예요. 체크한 줄과 지도의 새 자리는 파란색(BT1)이나 주황색(BT2)이 되고, 표 위 두 명단에는 📋 복사가 있어요. 표에는 도시 / TG와 전투력도 나와요. 📊 명단 → 🐻 BT 그룹과 같은 표시예요. 자리를 누르면 나오는 “아직 자리 없음” 이름도 BT1 / BT2로 나뉘어요.", mv10: "📤 CSV 내보내기: 각 연맹원이 배치된 계획을 Kingshot Mapper 파일로 내려받아요(이름이 붙은 도시, 곰 함정, 본부, 깃발). 다음 이사 때 ksmapper.pages.dev에서 열거나 여기서 다시 불러오세요. ⇄ BT1 / BT2 바꾸기는 계획의 곰 함정 두 개 번호를 바꿔요(연맹원 BT 표시는 그대로). 🖼️ 이미지로 저장은 계획을 선명한 PNG로 만들어요(이름, X,Y, 곰 함정, 본부) — 디스코드에 올리기 좋아요. 🌐 보이기 / 🙈 숨기기로 공개 페이지 “📍 내 자리는 어디?”를 열거나 숨겨요(열기 전엔 숨김). 팁: 지도의 도시나 자리를 누르면 바로 옆에 이름, X:Y, 도시 / TG가 나와요.", mv03: "이사 표: 각 연맹원의 현재 X:Y → 새 자리 (누르면 복사). 아래 👥 연맹원 위치의 자리가 이미 새 자리와 같으면 ✅ 가 저절로 붙어. “아직 안 옮긴 사람만”을 체크하면 남은 사람이 보여.", mv04: "✓ 이사 완료: 누가 옮기면 직접 체크하고 💾 저장해.", mv05: "➕ 자리 추가 / 변경: 이름과 X Y를 입력하면 원래 자리는 비게 돼. 목록의 빈자리를 누르면 X Y가 채워져.", mv06: "이사 계획 불러오기: Kingshot Mapper에서 내보낸 CSV (성 라벨은 연맹원 이름; .json도 돼). “계획 지우기”로 지울 수 있어. 새 배치를 불러와도 이미 배치된 이름은 (같은 X Y면) 남아요; 자리가 없어진 사람은 “아직 자리 없음”으로 돌아가요.", mv07: "💾 저장: 이름을 쓰고 저장하면 이 탭이 있는 다른 간부들도 같은 계획을 봐.",
      mv27: "🏳️ 지도에 색이 깔린 곳이 지금 우리가 실제로 가진 영지야. 🚩 영지 계획에서 그대로 가져왔고, 먼저 세움 / 나중에 세움 레이어도 반영돼. 이 줄은 우리 영지에 완전히 들어가지 않는 계획 도시 자리를 알려 줘 (실제 영지 + 아직 세우지 않은 계획 깃발). 자원 수도 같은 영지로 세.",
      mp63: "🗂️ 레이어 목록이야. NXS와 nxs의 깃발과 본부 중 상대 연맹과 겹치는 것이 한 줄씩 나와. 여기서 바로 ⬆ 먼저 세움 / 보통 / ⬇ 나중에 세움을 고르면 돼. 지도에서 찾을 필요 없어. 각 항목 아래 줄은 지금 레이어대로 겹치는 칸이 누구 것인지 보여 줘.",
      mp64: "🧼 영지만 보기야. 다른 건 다 숨기고, 각 칸을 지금 가진 쪽 색 하나로만 칠해 — 파랑 NXS, 초록 nxs, 회색은 농장이나 다른 연맹. 테두리도 이름도 없어. 깃발은 작은 진한 칸, 계획 깃발은 가는 점선 네모야. 한 번 더 누르면 전체 지도로 돌아가.",
      mp65: "📣 게임 채팅용 문구야. 🎯 유적 / 성채 목표마다 한 줄씩 나와. 각자 쟁탈 시간(UTC)을 넣으면 시간, 짧은 이름(S12, F2), 괄호 안에 우리 본부에서 몇 km인지, 대략 얼마나 걸리는지가 범위로 나와. 느린 쪽은 연맹 공통 출정 속도 보너스(연맹 기술과 우리가 점령한 원정 캠프)만 있는 사람, 빠른 쪽은 자기 보너스가 조금 더 있는 사람이야. 복사를 누르면 게임에 붙여 넣을 수 있어. 시간은 이번 회차 쟁탈일(입력 칸 위에 표시) 것이고, 다음 회차가 시작되면 지워져. 같은 시간 칸이 유적 / 성채 자체 정보창에도 있어. 지도에서 눌러서 🎯 목표로 표시하면 거기서 바로 입력할 수 있어. 시간은 버튼 다섯 개야 — 03:00, 09:00, 13:00, 14:00, 17:00 UTC, 게임에서 고를 수 있는 시간이야. 버튼마다 게임에 나오는 카운트다운이 같이 보여서 바로 맞춰 볼 수 있어. 한 번 누르면 선택, 다시 누르면 지워져. \"기타\"에는 다른 시간을 넣을 수 있어.",
      mp66: "⏰ 📅 이벤트에 ✏️ 권한이 있으면 입력한 시간이 저절로 ⏱️ 시간 알림이 돼, 각각 10분 전에. 이벤트에서 다시 입력할 필요가 없어. 이 줄이 저장됐는지 알려 줘. 그 아래 🧭는 시간 순서대로, 다음 목표에 이전 목표에서 가는 것과 집에서 가는 것 중 어느 쪽이 가까운지 비교해 줘.",
      mv28: "🎯 자리 미세 조정이야. 계획 자리를 누르면 옮기거나(X Y 입력) 삭제할 수 있고, 누가 한 칸 어긋나게 앉아 있으면 그 사람이 지금 있는 곳으로 자리를 맞출 수 있어. 어느 자리에도 없는 연맹원의 성을 누르면 그곳을 계획 자리로 만들 수 있어. 계획 자리에 있는 사람만 공개 ‘내 자리는 어디?’ 페이지에 나오니까, 꼭 필요한 자리만 계획하면 돼.",
      mv26: "🐻 조가 바뀌었나요? 누군가의 BT1 / BT2 체크를 바꾸면, 자리가 아직 다른 함정 쪽인 연맹원은 지도에 분홍 테두리(새 조 표시)가 생기고 이 줄에 이름이 나와요 — 자리를 바꿔야 할 사람들이에요. 주의: 📌는 체크를 다시 자리에 맞추니, 자리를 먼저 바꾸세요. NXS에서는 BT3(nxs와 같이 쓰는 함정)에 가장 가까운 자리는 BT3로 봐요.",
      mp45: "✏️ 이름 변경: 지도에 예전 이름으로 남은 연맹원(플레이어 ID와 🕵️ 감시 목록의 이름 기록으로 찾음). ✏️ 새 이름으로 바꾸기를 누르면 여기와 이사 계획이 같이 바뀌어서 계획된 자리가 그대로 유지돼.", mp40: "👥 연맹원 위치: 게임처럼 보이는 우리 구역 — 모두의 성, 곰 함정, 본부. 성을 누르거나 이름을 검색하면 X:Y와 복사 버튼이 나와. 📍는 지금 우리 본부로, 🧭는 새 본부로 이동해요.", mp33: "⬇️ 깃발 좌표 다운로드: 지금 지도에 보이는 모든 깃발(파일 + 간부 수정)과 🚩 계획한 깃발을 Kingshot Mapper CSV로 저장해. NXS = 게임에서 확인, NXS? = 추정, plan = 아직 안 세움. 두 번째 버튼은 🏴 다른 연맹 깃발이야 (라벨 = 연맹 태그).", mp41: "📋 위치 붙여넣기로 사람을 추가하거나 옮기고 (한 줄에 하나: 이름 X Y) 💾 저장해. 주황 = 명단에서 못 찾은 이름.", mp01: "레이어야. 전체, 📋 계획만(계획 상태가 있는 거점만), 🛰️ 영토(간부들의 스크린샷을 이어 붙인 거야. 같은 색 = 같은 연맹), 그다음 건물 종류별 칩 하나씩. 종류를 처음 누르면 그 종류만 보이고, 더 누르면 켜고 꺼져.",
      mp02: "+와 −는 확대/축소야(핀치나 마우스 휠도 돼). 드래그해서 움직여.",
      mp04: "선택한 것의 정보 상자야. 이름, 레벨과 버프, 누가 다툴 수 있는지, X/Y 좌표. 복사를 누르면 클립보드에 들어가.",
      mp05: "상태 버튼이야. 🎯 목표, ✅ 우리 것 · 보호 중, ⚔️ 우리 것 · 취약, ✕ 지우기. 메모리 안의 계획만 바뀌니까 끝나면 💾 계획 저장을 눌러.",
      mp05v: "편집자가 여기서 상태를 표시해(🎯 목표, ✅ 보호 중, ⚔️ 취약). 결과는 아래 계획에서 볼 수 있어.",
      mp06: "⏱ 타이머야. 보호 중이나 취약으로 표시한 뒤, 게임에 보이는 카운트다운(일 시 분)을 적고 타이머 설정을 눌러. 그러면 페이지가 알아서 보호 중 ⇄ 취약을 바꿔. 타이머 제거는 지워. 🎯 목표나 🔗 점령 가능 거점에도 타이머가 있어. 쟁탈 가능 상태까지 남은 시간을 적으면 돼. NXS와 nxs는 거점마다 시계를 하나만 써: 한쪽에서 시간을 정하거나 지우면 다른 쪽에도 그대로 보여. 지금 쟁탈 가능 상태인 목표는 지도에 주황색 고리와 ⚔가 붙고, 타이머가 있는 🎯 목표도 📍 알림에 들어가. 🎮 2026-12-07부터는 직접 입력할 일이 거의 없어: 10분마다 게임에서 각 거점의 점령자와 남은 시간을 읽어 와서 직접 입력한 값을 대신해. 거점을 누르면 🎮 줄이 보여: 점령자, 보호 또는 쟁탈 가능, 남은 시간.",
      mp06v: "⏱ 다음 보호 중 ⇄ 취약 전환까지의 카운트다운이야. 편집자가 타이머를 설정했을 때 보여.",
      mp07: "⭐ 유적 & 성채 우선순위야. 지도에서 성채나 유적을 선택하고 번호를 골라(1 = 최고), 보상과 메모도 같이. 이 목록은 순서대로 보여줘. 줄을 누르면 선택돼.",
      mp07v: "⭐ 유적 & 성채 우선순위야. 편집자가 정한 순위(1 = 최고)와 보상, 메모야. 줄을 누르면 선택돼.",
      mp09: "주기야. 거점이 보호 중으로 몇 시간, 그다음 쟁탈 가능 상태로 몇 시간 있는지(기본 72시간 / 24시간). 타이머가 이걸 따라가.",
      mp09v: "주기야. 거점이 보호 중, 그다음 쟁탈 가능 상태로 있는 시간이야. 편집자가 정하고 타이머가 따라가.",
      mp10: "💾 계획 저장은 전부(상태, 타이머, 우선순위, 깃발)를 모든 간부용으로 사이트에 기록해. 마지막 저장자에 네 이름이 들어가. 변경 취소는 마지막으로 저장된 버전으로 되돌려.",
      mp11: "🏛️ 유적 쟁탈 설명이야. 회차마다 신청이 어떻게 쌓이는지, 예시 전략 두 개와 같이.",
      mp12: "🚩 깃발 계획이야. 연맹 깃발 하나는 7×7 타일을 차지하고, 본부와 이미 이어진 영토에 닿아야 해서 깃발이 하나씩 이어져. 파란 타일 = 새 영토, 빨강 = 이미 다른 연맹 것. 진한 깃발은 게임에서 확인한 거고, 연한 건 스크린샷에서 읽은 거라 타일 한두 칸 어긋날 수 있어.",
      mp13: "🚩 지도 눌러 배치야. 켜고, 확대해서 타일을 누르면 계획 깃발이 놓여. 아니면 X / Y를 적고 + 추가.",
      mp14: "레이어 버튼이야. ⛰️ 장애물 / 건설 불가, 🏳️ 우리 깃발. 다른 연맹 깃발은 지금은 안 보여.",
      mp15: "지도를 누르면 놓이는 것. 우리 계획 깃발, 또는 게임에서 본 다른 연맹의 🏴 깃발 / 🏯 본부.",
      mp16: "계획 깃발 목록이야, 순서대로(타일은 목록 순서로 차지해). X/Y 수정, 좌표 복사, ↑ 위로, 제거. 지도의 깃발을 누르면 ✅ 건설됨이나 🗑️ 철거됨으로 표시할 수 있어. 그다음 💾 계획 저장.",
      mp16v: "계획 깃발 목록이야, 순서대로. 복사는 좌표를 줘. 편집자가 추가하고 옮겨.",
      mp17: "📍 {MP}의 도시 지도야. 왕국의 모든 도시와 연맹, 보호막. 여기서 보거나 새 탭에서 열어. 위치는 마지막 스캔 기준이라 몇 주 전 것일 수 있어.",
      mp18: "🎁 성채 & 유적 보상이야. 회차마다 뭘 주는지, 추천 전투력, 어떤 건물이 어떤 유적 보상을 주는지.",
      mp18s: "🏛️ 유적 분배 제안: NAP에 보낼 페이지야. 이미 가진 유적은 자동으로 다시 신청되고 회차마다 하나만 더 신청할 수 있어서, 페이지는 경로를 보여 줘: 8회 동안 회차마다 누가 어떤 유적을 맡는지, 누가 새로 신청하는지, 쓸모 있는 보상(가속, 12시간 버프, 고급 도시 이전)이 몇 개인지. 체크를 바꾸면 숫자가 따라 바뀌어.", mp18e: "✏️ 보상 업데이트: 성채 / 유적마다 특별 보상이 회차마다 바뀔 수 있어. 게임의 「쟁탈 보상」 화면을 보고 각각의 보상과 수량을 고르고(새 보상은 ✍️ 기타) 저장해 — 모든 간부가 보고, 누가 언제 업데이트했는지도 나와. 시즌과 회차도 적어 (예: 제3시즌 5/8회): 회차마다 보상이 달라. 회차 선택으로 아무 회차나 볼 수 있어 — 기본은 이번 주; 아무도 확인하지 않은 회차는 Kingshot Wiki 표(📖)가 나오고, 누가 게임 목록을 저장하면 ✅가 돼.",
      mp18g: "🎁 차지하면 받는 보상: 목표로 한 성채 / 유적이 각각 무엇을 주는지야. 보상 카드에서 고른 회차 기준(기본은 이번 주).",
      mp19: "종류와 레벨별 건물 목록이야. 칩을 누르면 지도에서 그 건물이 선택돼. 마커를 누르는 거랑 같아.",
      rk31: "🔁 연맹을 옮기는 사람: 계획에 체크된 사람은 NXS와 nxs 사이를 옮겨도 그 계획 명단에 그대로 남아 — 그 줄은 다른 연맹 명단의 데이터로 채워지고 이름 뒤에 '→ NXS' 또는 '→ nxs'가 붙어. 체크하지 않은 계획에는 나오지 않아. 정렬 방식은 이 기기에서 두 연맹이 같이 써.",
      rk01: "📋 계획이야. 🔒 이 기기에서만은 체크와 표를 이 브라우저에만 둬. 🔄 공유 계획은 모든 간부에게 같아. 체크, 가중치, 그룹 인원, 전투 표가 몇 초 안에 동기화되고, 출석 탭이 날짜별 목록을 여기서 만들어.",
      rk02: "↩️ 실행 취소는 최근 변경(체크, 가중치, 표)을 하나씩 되돌려. 공유 계획에선 실행 취소도 공유돼.",
      rk02x: "⬇️ 연맹원 데이터 내보내기 (관리자만): NXS와 nxs 연맹원 수치를 파일 하나로 이 기기에 저장해. 사이트 밖에서 집결 강도를 계산할 때 써. 아무것도 업로드되지 않아.", rk02r: "🗂️ 계획 복구 (관리자만): 서버의 모든 계획과 모든 저장 기록 — 삭제된 계획도. 계획을 누르고 버전 (시간, 저장한 사람, 체크 인원, 응답, 표 줄 수)을 골라 복원하면 모두에게 현재 계획이 돼. 계획마다 최근 1000번까지 저장돼. 📜 예전 GitHub 저장: 10/30 이전 계획 — 저장 하나를 골라 새 공유 계획으로 가져와.", rk03: "+ 새 공유 계획이야. 이름을 정하고(예: Legion 1) 지금 체크된 사람들로 시작할지 골라. 이름 변경과 삭제는 열려 있는 계획에 적용돼. 🕘 버전은 계획을 이전 저장 시점 아무 데로나 되돌려. 거기서 📱는 이 기기에서 마지막으로 편집한 전투 배치표가 계획에 안 들어갔을 때 다시 넣어 줘.",
      rk03s: "💾 화면 위쪽 상자가 공유 계획 저장 상태를 보여줘: ✅ 저장됨 · 시간, ⏳ 저장 중, 또는 ⚠️ 아직 저장 안 됨 — 그럴 땐 변경이 이 기기에 남아 있고 알아서 다시 보내(새로고침해도), 그러니 페이지를 닫지 마. 저장할 때 네가 바꾼 것만 보내서, 두 간부가 동시에 고쳐도 서로 지우지 않아.",
      rk03v: "공유 계획은 편집자가 만들어. 여기서 열어서 같이 볼 수 있어.",
      rk04: "✏️ 편집 가능한 사람이야. 모든 간부, 또는 만든 사람이 고른 사람만(만든 사람과 관리자는 항상 가능).",
      rk05: "① 랭킹 방식이야. 부대 전투력 맞춤(성검 전장 군단 화면에 보이는 부대 전투력, 이주 점수로 추정) 또는 가중치, 스탯을 체크하고 각각 가중치를 주는 방식. 메모에 공식이 설명돼 있어.",
      rk06: "가중치야. 계산에 넣을 스탯을 체크하고 각각 퍼센트를 줘. 합이 100일 필요는 없어.",
      rk07: "② 참가자와 순위: 이번 이벤트 사람을 여기서 체크해 — 같은 표가 순위도 매겨. 전체 선택은 명단 전체를 체크하고, 전체 해제는 비워.",
      rk08: "신청 목록 붙여넣기야. 한 줄에 이름 하나나 쉼표로 구분, 장식은 상관없어. 이 플레이어 체크는 명단과 맞춰서 체크해. 못 찾은 이름은 따로 보여줘.",
      rk09: "이름 검색은 표를 걸러; 체크한 사람만은 체크한 사람만 보여; 순위대로 정렬(기본으로 켜짐)은 체크한 사람을 순위대로, # 칸에 순위를 표시하고 나머지는 뒤에. 열 제목을 누르면 그 열로 정렬해.",
      rk10: "체크한 사람은 모두 순위와 배치에 들어가 — 이제 누가 오는지 묻지 않아. 명단이야. 왼쪽 상자 = 주전(순위 매김), 오른쪽 상자 = 후보(후보로 표시, 순위 없음, 출석에서 후보로 가져옴). 줄 아무 데나 누르면 체크돼. 랭크 줄은 그 랭크 전체를 체크하고, 열 머리글을 누르면 정렬돼. 이름 자체를 누르면 🪪 멤버 카드가 열려: 기본 정보, 영웅과 장비(강화 + 마스터리 제작, 빨강 = 레드 장비), KvK 점수, 이벤트 결과, 전투력 변화, 왕국 순위. 이름 뒤 X1 / X2 / X3 = 📋 출석 탭에 기록된 불참 횟수(2번부터 주황, 3번부터 빨강).",
      rk11: "상위 N명만 사용: ③ 조 편성과 ④ 전투표는 순위 상위 N명만 써; 그 뒤 줄은 흐려져. 비우면 전원.",
      rk12b: "🐻 BT 그룹: 누르면 이름마다 칸이 두 개 생겨요 — 왼쪽 = 곰 함정 1, 오른쪽 = 곰 함정 2. 체크한 줄은 파란색(BT1)이나 주황색(BT2)이 되고, 📋 복사가 있는 명단 두 개가 나와요. 모두 같은 표시를 봐요; 다시 누르면 숨겨져요.",
      rk12: "📋 명단 복사: 누구를(순위 전체, 상위 N명, 등록 가능한 사람만, 미응답자만), 어떤 칸을(순위, 이름, ID, 응답, 수치, 점수, 후보) 어떤 형식으로 — 텍스트, Google 스프레드시트 / Excel에 붙일 표, 정렬된 Discord 표 — 복사할지 골라. 복사 전에 미리보기가 있고 선택은 기억돼.",
      rk14: "③ 이벤트 그룹이야. ⚔️ 성검 쟁탈을 누르면 랭킹이 공격자, 수비자, 참가자로 나뉘고, 🔱 삼대 연맹전을 누르면 연맹 계획대로 4팀으로 나뉘어 (Milk의 순위표대로: 1팀 #1, 3, 6, 8, 11 · 2팀 #2, 4, 7, 9, 12, 14 · 3팀 #5, 10, 13, 15, 16 · 4팀 나머지; 확인된 사람만). 팁: 따로 🔄 공유 계획을 만들면 체크가 성검 쟁탈과 섞이지 않아. 🔱 옆 지도는 A / B / C 번호가 붙은 대전 지도야 (두 버전 모두 같아). 🔱 지도에서 이번 우리 위치를 고르면 (게임의 삼대 연맹전 화면 기준: 파랑 왼쪽 위, 빨강 오른쪽 위, 보라 아래) 우리 쪽에 US, 두 적에게 CLOCKWISE / COUNTER-CLOCKWISE가 표시돼. ⬇️로 받아서 올리면 돼.", rk14t: "🔱 삼대 연맹전 전투 배치표: “🔱 삼대 연맹전 계획 초안”이 ③의 A–4팀으로 연맹 계획의 4단계를 한 번에 채워 — 팀마다 한 줄과 임무 (리더 없음; 팀원은 맨 위 단계에만): A·B는 반시계, C는 시계 방향 (19, 28, 30), D는 내부 거점 31, 27; 파도 신전은 D 먼저, B 두 번째, A 마지막 (최강이 맨 끝), C는 수비대 병영 24를 지켜. 그다음 뭐든 바꿀 수 있어.", rk01s: "💾 지금 저장: 지금 화면 그대로(체크, 설정, 전투 배치표 전체)를 공유 계획에 저장해서 원래 저장된 걸 덮어써. 바꾸면 자동으로도 저장되지만, 확실히 하고 싶을 때 눌러.", rk01e: "🎯 이벤트: 계획마다 한 번 골라 (⚔️ 성검 또는 🔱 삼대 연맹전) — ③ 그룹과 ④ 전투 배치표가 알아서 바뀌고, 계획이 모두를 위해 기억해.", rk17e: "“이 표는:” 표마다 이벤트가 하나야 — ⚔️ 성검 또는 🔱 삼대 연맹전. 빈 표는 ③에서 고른 이벤트를 따르고, 다른 이벤트로 채워진 표는 알림만 띄우고 바꾸기 전에 물어봐. 🔱 지도 아래의 '📢 이 지도를 올라간 공지에 넣기'는 이미 올라간 🔱 공지의 지도만 바꿔: 글, 표, 링크는 그대로야.",
      rk15: "공격자 / 수비자야. 각각 몇 명인지, 랭킹 위에서부터 뽑아. 나머지는 전부 참가자야. 같은 숫자가 ④를 움직여.",
      rk16: "결과 복사는 그룹을 Discord 글로 복사해. 작은 지도는 성검 전장 지도를 열어.",
      rk17: "④ 전투 표야. 페이즈마다 누가 어떤 건물을 공격하거나 수비하는지. 목록에서 사람을 고르고 상자를 눌러 넣어(컴퓨터에선 드래그). ×는 빼.",
      rk17v: "④ 전투 표야. 페이즈마다 누가 어떤 건물을 공격하거나 수비하는지. 읽고 복사할 수 있어. 편집은 이 기기에만 남아.",
      rk18: "표 설정이야. 페이즈(쉼표 구분, 이름 변경·추가·삭제 가능), 추천으로 뜨는 건물 번호와 이름, 어떤 열을 어떤 이름으로 보여줄지, 그리고 짧은 이름(亗나 Nexus 같은 장식을 뺌).",
      rk19r: "⚔️ 전투 결과 (성검 지도 아래): 가장 최근 전투가 바로 보이고, 목록에서 다른 전투를 고를 수 있어. ➕ 결과 추가: 게임 결과 화면을 올리면 숫자를 읽어 줘서 확인만 하면 돼. 군단을 고르고 저장해. 화면은 두 개야: 🔍 한 전투, 📊 종합(항목마다 몇 번 졌는지 세고, 전투별 숫자를 나란히 보여줘): 항목마다 ✅ / ❌로 그 상대보다 많았는지 적었는지, 절반 넘게 진 항목은 ⚠️로 표시해.",
      rk19p: "👤 특수 임무: 거의 모든 건물에 있는 사람(모든 집결을 막으러 다니는 수비처럼)은 모든 줄 대신 여기에 한 번만 적어. 🧩가 그런 사람에 대한 문장을 알아서 여기로 넣어.", rk19n: "🧩 긴 메모 나누기: 메모 전체를 붙여 넣으면 각 문장이 언급된 건물, 사람 또는 페이즈의 메모로 가 (나머지는 📌 중요 알림). 위치를 확인하고 표에 넣어.", rk19x: "🔭 정찰·조율 (성검): 탱크 아래에서 골라. 탱크처럼 추가 임무라서 순위와 표의 원래 건물은 그대로야. 이름 아래에 적은 내용과 함께 그림, 텍스트, Excel, 공지에 나와.", rk19k: "🔥 탱크(성검 전장): 여기서 골라. 순위와 표 안의 원래 임무는 그대로야. 탱크는 그 위에 더해지는 임무(같이 돌아다니는 한 그룹)이고, 이름 아래 설명과 함께 이미지·텍스트·Excel·공지에 나와.", rk19g: "🔗 같이 배치: + 줄 추가를 누르고 같은 그룹에 넣을 사람들을 추가해. 초안을 만들 때마다 그중 랭킹이 가장 높은 사람이 있는 곳(성검 전장: 같은 건물, 🔱: 같은 팀)으로 들어가고, 거기서 랭킹이 비슷한 사람과 맞바꿔. 집결 대장은 그대로야.", rk19: "✨ 첫 초안 채우기야. 랭킹 #1부터… 건물마다 한 명씩 공격자로, 그다음 사람들은 수비자로, 나머지는 참가자로. 공격자 / 수비자 숫자를 써.",
      rk20: "⚔️ 성검 전장 규칙 초안은 연맹 규칙대로 3개 페이즈를 다 채워. 페이즈 1은 ①~④에 순위대로 공격자와 수비자, 페이즈 2는 성검 제단 / 용병 주둔지 / 교화의 홀, 그다음 잔류. 더 강한 성소 팀(공격자 #3)은 적 쪽으로 가. 수도원 1~4는 항상 1페이즈 팀을 따라가(1 = 우리 쪽 성소, 2 = 왕실 마구간, 3 = 적 쪽 성소, 4 = 종탑): 1페이즈에서 사람을 바꾸면 수도원도 따라 바뀌어. 그 뒤에 고쳐. 잔류는 1페이즈를 자동으로 따라가요: 각 건물의 방어수 (성소 두 곳은 참여자도) — 바꾸려면 1페이즈에서 바꿔요. 아니면 잔류 칸에서 ✏️ 여기서 조정을 누르면 그 칸에 따로 사람을 넣을 수 있어요 (↩︎ 다시 같게).",
      rk21: "📥 텍스트 붙여넣기 → 표는 Discord용으로 쓴 배정 글(① ROYAL STABLES / * ⚔️ Attacker: …)을 읽어서 표로 바꿔. 이름은 명단과 맞춰. 📝 초안 삽입은 먼저 고칠 수 있는 준비된 텍스트를 줘.",
      rk22: "표 지우기는 모든 건물을 비워(페이즈와 설정은 남아). ↩️ 실행 취소로 되돌려.",
      rk23: "공격자 / 수비자 인원이야. ③와 같은 숫자야.",
      rk24: "사람들이야. 랭킹에서 추천한 역할별로 묶여 있어. 마지막 칸 — 🔁 후보 — 은 초안에 절대 안 들어가; 사람이 모자라면 직접 끌어 넣어. 하나 누르면 선택돼. 배지는 그 사람이 표 전체에 몇 번 들어가 있는지 보여줘 (모든 페이즈, 수도원과 잔류 포함); 마우스를 올리면 페이즈별 횟수가 나와. 폰에서는 길게 눌러서 드래그해.",
      rk25: "건물이야. 위에 #과 이름, 그 아래 ⚔️ 공격자, 🛡️ 수비자, 👥 참가자 상자. 사람을 선택한 채 상자를 누르면 들어가고, ×는 빼고, + 텍스트는 자유 메모 칩을 추가해. 📝 메모는 건물용이고, 색 점은 그림에서의 색을 정해. 🗑는 삭제해. + 건물은 그 페이즈에 하나 추가하고, 페이즈:는 다른 페이즈로 옮겨.",
      rk26: "📌 알림은 그림과 텍스트 맨 아래에 붙어.",
      rk27: "🖼️ 이미지 만들기는 표 전체를 그림으로 그려. 저장하거나, 📢 새 공지에 사용으로 게시 탭에 바로 보내 — 표 자체도 같이 가서, 사이트가 읽는 사람의 언어로 보여 줘 (12개 언어; 이름은 그대로, 직접 쓴 글은 쓴 그대로). 읽는 사람이 🙋 자기 이름을 고르면 자기 건물/조만 보여. 제목도 같이 넘어가(계획 이름 + 이벤트). 그래서 📢 게시가 바로 ⚔️ 전투 공지인지, 언제 끝나는지 알아. 📋 올라가 있는 공지의 표 바꾸기는 이 표를 이미 올라간 전투 공지에 넣어요. 게시 탭에서 어느 공지인지 고르면 표만 바뀌고, 링크는 그대로라 지울 것이 없어요. 게시 탭의 전투 공지에서 🗺️ 지도 올리기를 누르면 직접 만든 지도 그림(예: 경로 지도)으로 같은 방식으로 바꿀 수 있어요.",
      rk28: "📋 텍스트 복사는 표를 Discord 글로 복사해.",
      rk29: "🎮 게임 채팅용은 건물마다 메시지 하나로 나눠 주고, 각각 복사 버튼이 있어. 게임 채팅은 한 번에 메시지 하나만 받거든. 상자마다 아래에 길이 N / 512가 나오고, 512를 넘으면 주황색으로 표시돼 — 게임이 안 받으니 줄이거나 나눠.",
      rk30: "📊 Excel 다운로드는 같은 표를 스프레드시트로 저장해. 🔱 삼대 연맹전 표는 📥 Excel 다시 읽기도 있어: 파일에서 세부 내용을 고친 뒤 그 파일을 고르면 표에 다시 들어가 (단계 줄과 팀 칸은 그대로 둬).",
      at23: "📜 ＋ 옛 명단 추가: 이 페이지가 명단을 저장하기 전 전투용이야. 누가 배치됐는지만, 출석 체크 없이 기록해서 불참이나 출석률에 안 들어가. 첫 줄에 “10/4 SS Legion 2” 같은 제목, 그 아래 이름을 붙이고 명단과 대조 후 저장해.",
      at01: "📋 랭킹 탭의 공유 계획이야. 목록마다 계획의 체크로 만들어져. 날짜 ›는 그 계획으로 만든 가장 최근 출석 목록을 열고, 출석 목록 만들기는 새로 만들어(저장을 누르면 저장돼).",
      at01v: "📋 랭킹 탭의 공유 계획이야. 출석 목록마다 계획의 체크로 만들어져. 날짜 ›는 그 계획으로 만든 가장 최근 목록을 열어.",
      at02: "이벤트 시트(성검 전장, 삼대 연맹전…)마다 카드 하나, 전투일마다 줄 하나야. 같은 날 Legion 1과 Legion 2는 한 번으로 쳐(한 사람은 하나만 참가 가능, 날짜는 목록 제목에서 읽어). 출석률 % = 나온 주전 ÷ 주전(후보와 사유 결석은 안 셈). Legion 버튼을 누르면 그 목록이 열려. 내가 하나 열어 볼게…",
      at03: "불참은 날짜와 모든 이벤트 명단을 넘어 합쳐서 누적돼. 1번째 불참은 노랑, 2번째는 주황, 3번째는 빨강. ⭐ = 전투력 상위 20. 주전만 셈.",
      at04: "‹ 모든 시트는 돌아가(저장 안 한 변경은 버려져).",
      at05: "이벤트, 날짜, 목록 이름이야. 이벤트는 성검 쟁탈과 삼대 연맹전 두 시트로 고정되고 네 언어로 보여. 목록은 계획 이름(제목의 SS 또는 TAC)에 맞는 시트로 들어가. 🔄 계획에서 업데이트는 계획의 현재 체크와 후보를 다시 가져오고, 네가 한 표시는 남겨. 계획 제목의 날짜가 바뀌었으면(다음 전투에 계획을 다시 쓴 경우) 갱신하지 않고, 계획 카드에서 새 명단을 만들게 해 줘. 옛 명단은 그대로 남아.",
      at05v: "이 목록의 이벤트, 날짜, 이름이야.",
      at06: "① 확정이야. 온다고 한 사람들. 이름을 누르면 후보로 바뀌어(안 나온 후보는 불참이 아냐). ×는 빼.",
      at06v: "① 확정이야. 온다고 한 사람들. 점선 = 후보.",
      at06r: "① 등록: 각자의 응답(✅ 확정, ❌ 못 옴, ⏳ 미응답)과 🟡 믿을 수 있는 멤버는 순위 탭 계획에서 와 — 거기서 정하고 🔄 계획대로 명단 갱신을 눌러. 위 줄은 등록 가능한 인원이고, 미응답자와 등록 명단 복사 버튼이 있어.",
      at06rv: "① 등록: ✅ 확정, ❌ 못 옴, ⏳ 미응답; 🟡 = 기다리지 않고 등록하는 멤버(순위 탭에서 설정).",
      at07: "사람 추가야. 이름을 붙여넣고 명단 맞추기, 📷 투표 스크린샷 업로드(이름을 대신 읽어 줘), 또는 목록에서 멤버 추가로 직접.",
      at08: "② 전투 후야. 이름을 누르면 ✓ 출석 → X 불참 → 🛌 사유 결석 순으로 바뀌어. 주황(2번째)과 빨강(3번째)은 반복 불참 표시야. 모두 출석은 한 번에 전원 표시해.",
      at08v: "② 전투 후야. ✓ 출석, X 불참, 🛌 사유 결석. 주황과 빨강 = 반복 불참.",
      at09: "저장은 목록을 모든 간부용으로 서버에 저장해. Discord용 복사는 그 전투일 전체에서 안 나온 사람만 Legion별로 복사하고, 이 목록 삭제는 지워.",
      at09v: "Discord용 복사는 이 목록의 요약을 복사해.",
      po01: "✍️ 작성이야. 네 이름과 쓰는 언어. 네 언어로 쓰면 사이트가 12개 언어로 다 번역해.",
      po01v: "📢 게시야. 공지를 여기서 쓰고 12개 언어로 번역해. 목록을 불러오려면 편집 권한이 필요해. 이 탭이 필요하면 관리자한테 말해.",
      po02b: "Word처럼 꾸미기: 글을 선택하고 B / I / U / S, 형광펜, 🎨로 색, Aa로 글꼴을 골라. H1 / H2는 제목, • ≡ 는 글머리 기호 선택(• ★ ✔ ➤ …), 1.≡ 는 번호, ⇤ ⇥ (또는 Tab / Shift+Tab)는 들여쓰기, ❝ 는 인용 상자, ― 는 구분선. 목록·제목은 한 번 더 누르면 취소. 모든 언어에 그대로 남아. ChatGPT, Word, 구글 문서에서 붙여 넣어도 서식이 유지돼. 🐦 예시를 누르면 버튼마다 예시를 채워 줄게 — ↩️로 네 글을 되돌려.", po02: "제목과 메시지야. **텍스트** = 굵게, 링크는 그냥 돼. 💾 쓰던 내용은 이 기기에 저장돼: 새로고침하거나 탭을 닫아도 초안(사진 포함)이 돌아오고, 올리면 지워져.",
      po03: "🖼️ 사진 추가는 사진을 줄여서 커서 위치에 [[img]] 표시를 넣어. 게시할 때 업로드돼.",
      po04: "가이드 버튼은 공지 아래에 사이트 가이드 중 하나를 여는 버튼을 붙여.",
      po05: "모양이야. 기본, 📜 두루마리, 또는 ⛵ 바이킹의 약탈 같은 테마 — 위에 이벤트 그림, 깃발은 그 색(옆에서 다른 색도 고를 수 있어). 두루마리는 언어마다 글 길이에 맞춰 늘어나.",
      po06: "자동 삭제야. 공지가 언제 알아서 사라질지. 오늘이나 내일이 끝날 때, 1 / 2 / 3 / 7일 뒤, 또는 UTC 날짜와 시간.",
      po06b: "⏰ 게시 시간: 비우면 바로 게시; 날짜와 시간(내 시간)을 고르면 공지가 암호화된 채 기다렸다가 알아서 게시돼요(그 뒤 10–20분 안에 사이트에 올라감). 기다리는 공지는 ⏰ 예약됨에 있어요: 수정, 🚀 지금 게시, 취소.", po07: "미리보기는 멤버들이 보는 모습 그대로 보여줘.",
      po08: "📢 게시는 한 번 물어본 뒤 사진을 올리고 글을 저장해. 번역된 공지는 2~3분쯤 뒤에 사이트에 보여.",
      po09: "📋 사이트의 공지야, 최신순. 🖼️ 사진 있음, ⏳ 아직 번역 중, 🗑️ 자동 삭제 시간, ✏️ 언어 = 직접 고침. 새로고침은 목록을 다시 읽어.",
      po12: "🔒 링크 전용: 사이트에 올리면 안 되는 것(전투 전략)은 여기를 체크해. 우리 서버에 저장되고 12개 언어로 번역돼서, 복사한 링크로만 열려 — 맨 아래 목록에서 링크를 다시 복사하거나 삭제할 수 있어. 삭제하면 링크는 끝. 사진과 전투 배치표도 넣을 수 있어 (일반 공지처럼 올라가). 링크를 가진 사람은 다른 사람에게 넘길 수 있어. 이 페이지에 로그인한 간부는 링크 없이도 사이트 공지판에서 볼 수 있고, 🔒 옆에 🔗 링크 복사도 있어.",
      po13: "⚔️ 전투 공지: 제목에 성검 쟁탈이나 삼대 연맹전(SS / TAC도 가능)과 군단(“군단 1”, “L2”)이 있으면 🔒 아래에 ⚔️ 줄이 나타나요. 이렇게 게시하면 사이트에 남지 않아요: 사이트를 여는 모든 사람에게 어느 군단인지 한 번 묻고 바로 데려가요. 링크를 보낼 필요가 없고, 이벤트가 끝나면 사라져요. 일반 공지라면 ⚔️ 줄의 체크를 해제하세요.",
      po14: "🐦 칼럼: 모양에서 “🐦 칼럼”을 고르면 공지가 게시판에 올라가지 않고 사이트의 참새의 작은 칼럼이 돼요. 오른쪽 상자에 첫 그림과 제목이 보이고 누르면 열려요. 그림과 번역은 평소와 같고, 지난 글은 남아서 뒤로 넘겨 볼 수 있어요. 같은 상자가 여기 간부 페이지에도 나와요.",
      po10: "편집은 공지를 열어서 고치게 해. 삭제는 모든 언어에서 사이트에서 지워(먼저 물어봐). 내가 편집을 열어 볼게… ▲ / ▼ 로 공지를 위아래로 옮겨요 — 사이트도 이 순서로 보여줘요.",
      po11: "뭘 바꿀지야. 모든 언어(원문을 작성 폼에 열고 전부 다시 번역), 🖼️ 사진만 추가(새 번역 없음), 또는 언어 하나, 그 번역만 직접 고치기. 자동 번역 다시 사용은 고친 걸 되돌려.",
      wa07: "🔄 명단 지금 업데이트: {MP}에서 연맹원 전체를 다시 가져와 (전투력, 신비한 시련, 성 X:Y…) — 하루 4번(02:10, 08:10, 14:10, 20:10 UTC) 자동 업데이트와 같은 작업이야. 약 5분 걸리고 표가 저절로 바뀌어. 🚚 이사 탭에도 같은 버튼이 있어 — 요청은 하나야.", wa01: "📋 Google Sheets용 복사는 아래 멤버들을 표로 복사해. A1 셀에 붙여넣어. ⬇️ CSV 다운로드는 같은 파일을 저장해.",
      wa01v: "🕵️ 감시는 모든 멤버를 살펴볼 만한 것에 대한 플래그와 같이 보여줘. 복사 / CSV 내보내기는 편집자용이야.",
      wa02: "이름이나 ID 검색은 목록을 걸러. 플래그 있는 멤버만은 수상한 사람만 남겨. '신규 = 가입한 지'는 얼마 동안 신규로 치는지 정해.",
      wa03: "감시 연맹이야. 여기서 보인 멤버는 빨간 플래그가 붙어. 우리 농장 / 자매 연맹은 거기서 제외돼.",
      wa04: "열 머리글을 누르면 정렬돼. 플래그는 기록 확인, 신규, 출신 왕국, 이전 소속…, n개 연맹에서 보임, 같은 이름이…에. 기록 ↗은 {MP}에서 그 플레이어를 열어.",
      wa05: "✏️는 메모를 열어. 이전 연맹과 이름, '기록을 확인했음', 이상 없음 ✅ / 의심됨 ⚠️, 이유, 네 이름. 저장하면 모든 간부와 공유돼.",
      wa05v: "이상 없음 ✅ / 의심됨 ⚠️과 코멘트는 그 멤버에 대한 간부들의 메모야.",
      
      ws11: "🏯 NXS / nxs: 이 신청이 어느 연맹 것인지 고르세요. 연맹마다 신청, 최종 시간, ⏰ 알림이 따로 있고, 그 연맹의 🗺️ 지도가 신청한 곳을 자동으로 표시합니다(노란 점선 원, 아래에 최종 시간). 화요일부터 금요일까지 이 카드가 맨 위에 있고, 전투일에는 알려 줍니다. 최종 시간 문구에는 각 건물까지 우리 본부에서의 거리(km, 행군 시간)가 들어갑니다.",
      ws12: "📋 모든 이벤트 할 일 (Sparrow 페이지에만): 모든 이벤트의 모든 할 일, 언제 해야 하는지, 담당자. 이벤트 아래 ✏️ 할 일 수정을 눌러 바꾸거나 지우세요.",
      ws15: "🐦 칼럼 투고: 방문자가 사이트 칼럼 아래 상자에서 보낸 내용 — 글, 남긴 이름, 언어, 날짜. 읽은 뒤 🗑 로 지워요. 이 카드는 나만 보여요.", ws13: "📋 게임 내 공략: 같은 ✏️ 편집 창에서 할 일 아래에 이벤트의 게임 내 공략이 있어요 — 관리자가 게임에 붙여 넣는 메시지. 제목이나 내용을 바꾸고 추가하거나 지우면 할 일의 📋 선택도 바로 따라가요. 💾 저장 한 번으로 둘 다 저장돼요. 📋 공략을 고른 할 일은 그 공략의 글과 복사 버튼이 바로 아래에 나와요 (오늘 할 일과 타임라인 모두). 체크하면 글이 접혀요.",
      ws14: "➕ 이것도 알려 줘: 담당은 아니지만 따라가고 싶은 이벤트를 체크하세요. 그 할 일이 내 페이지에 (\"팔로우\" 표시) 나오고 🛠️ 알림에도 들어가요. 이 선택은 나만 봐요.",
      ak16: "⬇️ 우리 멤버 전투 데이터 받기: 각 멤버의 원본 기록(부문별 전투력, 부대, 영웅, 영주 장비)을 JSON 파일 하나로 저장해 분석 채팅에 넘깁니다.", ws17: "📌 내 담당 업무: 페이지 맨 위의 첫 카드 — 고정 담당과 내가 맡은 모든 이벤트, 그리고 그중 내 부분. 간부 업무 분담표에서 가져와.", ws16: "✅ 오늘: 오늘 처리할 일이 한 목록에 다 있어 — 담당 이벤트의 오늘 간부 할 일과 오늘의 내 메모. 끝나면 체크해. 탭의 빨간 숫자는 아직 체크하지 않은 개수야.", ws10: "✏️ 할 일·공략 수정: 담당 이벤트의 간부 할 일을 여기서 바로 바꾸거나 추가하거나 지울 수 있어 (날, 시간, 내용). 모든 간부에게 저장돼. 따로 떨어진 날에 같은 할 일? 일수 칸에 함께 쓰세요, 예: \"0, 2\".", ws09: "🗒️ 이벤트 메모와 복사용 글: 아무 이벤트나 골라서 그 메모를 거기에 둬. 보낼 글(단체 메시지, 투표)은 복사 칸을 체크하면 복사 버튼이 생겨.", wa08: "🏰 KvK 이후 도시센터를 올린 사람: 열면 KvK가 끝난 12/05 이후의 일일 명단을 비교해서 누가 도시센터를 몇 레벨에서 몇 레벨로, 어느 날 올렸는지, 보여주고, 그 기간 이벤트는 맨 위에 한 번만 나와. 📥로 Excel 파일도 받을 수 있어.", wa06: "NXS 탈퇴야. 누가 언제 나갔고, 그 뒤 어디서 보였는지.", ak07: "⚡ KvK 주간(준비 1일차 → 전투일)에는 이 랭킹이 2시간마다 업데이트돼. 날짜 아래 줄에 가져온 시각, {MP} 데이터 시각, 지난번과 달라졌는지가 나와.", ak08: "⚡ 지금 상대 가져오기(🔭 정찰 맨 아래): 전투 중에 다른 왕국 플레이어를 {MP}에서 바로 가져와 — 왕국마다 상위 5명 먼저, 그다음 묶음(6–20, 21–50, 51–100); 오늘 이미 가져온 사람은 건너뛰어. 묶음 소요 시간과 사용 호출 수도 보여줘. ⬇️ 최신 묶음(JSON + CSV 요약) 다운로드, 🔎 이름으로 플레이어 ID 찾기(또는 연맹 멤버 목록 가져오기).", ak09: "🗡️ 성검 쟁탈: 상대 왕국 + 연맹 태그를 입력하고 🔄 가져오기를 눌러. 각 멤버의 숫자가 가져온 그대로 나와: 전투력, 도시 센터, 킬, 병종별 병사 등급과 순금 레벨, 영웅 5명, 왕국 랭킹별 점수. 열을 누르면 정렬되고, 이름을 누르면 🪪 멤버 카드가 열려 (영웅 장비, 영주 장비 각 부위). 최근 5번 가져온 건 이 기기에 남아 (💾).", ak02: "📋 왕국 랭킹의 플레이어: 한 사람당 한 줄, 각 열은 {MP}의 그 랭킹 점수야 (— = 그 랭킹 100위 밖). 열을 누르면 그 열로 정렬되고, 이름이나 연맹 태그로 찾을 수 있어; \"NXS만\"을 누르면 우리만 보여. 여기에는 우리가 계산한 숫자가 없어. 이름을 누르면 🪪 멤버 카드가 열려. 우리 멤버는 랭킹 100위 안이든 밖이든 항목별 전투력(부대, 연구, 영웅 장비, 영주 장비, 영주 보석, 펫…)도 있어요. 이름을 누르면 '항목별 전투력'이 보여요.", rs01: "🔬 연구 보고서: 우리 연구 보고서를 한곳에 — 위의 작은 탭으로 전환해. 공식 규칙이 아니라 우리 테스트 결과이고 계속 바뀌어. 보고서마다 맨 위에 💡 제안 (아래에 안 나오는 내용만 🔎 우리가 관찰한 것으로 따로) — 전달할 수 있는 조언이고 규칙은 아니야. 계산 방법은 맨 아래에 접혀 있어.", iv01: "💎 투자 효율: 업그레이드마다 +1%에 다이아가 얼마나 드는지에 대한 우리 연구(아직 테스트 중) — 항목별 막대(짧을수록 저렴), 파괴력과 HP가 더 가치 있는 이유, 집결 대장의 투자 순서, 집결원이 써야 할 곳과 쓰지 말아야 할 곳.", bh01: "🐻 자이언트 베어 사냥 연구: 멤버를 위한 점수 원리 「연구 장부」 (대장 이름 없음) — 사냥할 때마다 쌓이고, 항목마다 ✅ 확실 / 🟡 추정 표시. 궁병 ×1 / 기병 ×0.63 / 보병 ×0.12, 한 병종이 많을수록 한 명당 효율 감소(n^0.58), 최적 비율 1 : 25 : 74(어떤 병종도 0은 피하기)와 계산기, 🦸 대장 영웅 3명이 집결을 얼마나 바꾸는지(아마데우스 / 리틀 페라 / 마린이 최고, 조이와 리틀 페라 조합은 약 20% 적음), 어느 집결에 들어가느냐가 가장 중요(~3배), 병력 보내기, 강한 대장의 조건, 📈 사냥별 연맹 총합(두 함정), 운, 베라, 아직 모르는 것.", ms01: "🧳 이주 점수: 병력이 아니라 장기 투자를 계산하는 숨겨진 점수야; ÷ 317 ≈ 성검 쟁탈 부대 전투력. 이 페이지는 이걸로 알 수 있는 것 (실제 투자, 성검 군단 편성, 상대 부대 전투력, 이민 신청자), 변환기, 계산되는 것을 보여 줘. 나머지는 맨 아래에 접혀 있어.", rg01: "⚔️ 집결과 방어: 우리가 직접 한 연구 (공식 아님, 일부는 아직 테스트 중). 집결은 대장의 스탯으로, 방어는 수비대 중 스탯이 가장 강한 사람의 스탯으로 싸워. 참여자는 병력 + 「첫 번째」 영웅의 오른쪽 위 스킬 (4칸, 스킬 레벨 높은 순, 4★ 필요). 같은 종류는 더하고 다른 종류는 곱해 — 자이언트 베어 사냥은 공격력 2 + 파괴력 2, PvP는 서로 다른 4종류 (공격력, 파괴력, HP, 받는 피해 −). 계산기로 참여자 4명을 시험해 봐.", ws01: "🗂️ 내 작업 공간: 너만의 페이지야. 너만 볼 수 있어 — 여기 적힌 건 나도 사이트 AI도 읽지 않아. 카드 제목을 누르면 접히고, 다시 누르면 펴져.", ws02: "📣 왕국 타임라인에서 지금부터 3번째 KvK 전에 열리는 모든 것. 공지했으면 체크해.", ws03: "📨 Sparrow가 보낸 것: 끝나면 체크하고, 질문 아래에는 답을 적어. (Sparrow의 페이지에서는 여기가 너에게 쓰는 곳이야.)", ws08: "👥 나에게 공유됨: 다른 간부가 공유한 메모와 신청 내용이 사람별로 보여. 📋로 복사하고, 수정할 수 있으면 ✏️가 보여. 내 메모를 공유하려면 ✏️로 편집해서 👥 공유 대상을 열고 사람마다 👁️ 보기만 또는 ✏️ 수정 가능을 골라.", ws07: "🏯 유적 쟁탈 신청: 신청한 곳과 각각의 시간을 누르고, 짧은 메시지를 📋 복사해. 금요일에 확정 시간을 누르면 두 번째 메시지가 나오고 ⏰ 알림도 설정돼. 확정 시간은 다섯 시간대 중 어느 것이든 될 수 있어 — 흐린 건 신청하지 않은 시간이야.", ws06: "🔮 이벤트 미리보기: Kingshot Wiki의 공식 이벤트 예고야. 최신 글이 위에 있고 링크가 붙어 있어. 새 글은 읽음 체크를 할 때까지 표시돼.", ws04: "📝 네 메모: 입력하고 Enter를 누르면 추가돼. 끝나면 체크해. ✏️ 메모를 편집하면 이벤트 아래에 둘 수 있고 (그 이벤트 중에는 🎯 내 담당 이벤트에 보여) 📋 복사할 텍스트로 표시할 수도 있어 (복사 버튼이 생겨).", ws05: "🎯 내 담당 이벤트: 네가 담당하는 이벤트 중 지금 진행 중이거나 2일 안에 시작하는 것, 임원 할 일과 시간(UTC)이 함께 나와. ✏️로 네 이벤트를 골라. 여기서 할 일을 체크하면 📅 이벤트에도 같이 체크돼 (같은 체크야). 이벤트 아래 👥는 같이 담당하는 사람과 각자 맡은 부분을 보여 줘.", gn01: "📺 공략 보충: 유명 공략 영상이 우리 공개 공략과 다르거나(≠) 보충하는(+) 내용 — 사라진 유적, 성검 쟁탈, 삼대 연맹전, 바이킹, 거점, 기타 이벤트 — 그리고 다른 연맹의 곰 사냥 방식. 항목마다 출처 채널을 적었고 ✓는 우리 보고서와 일치한다는 뜻이야. 대부분의 연구 보고서에도 📺 공략 영상에서 카드가 생겼어.", ma01: "🎓 거장(우리 연구, 아직 테스트 중): 누가 어떤 거장을 먼저 키울지, 네 명이 각각 뭘 주는지, 어디에 쓸모 있는지, 관계 진급마다 1%당 다이아가 얼마인지 알려줘.", ls01: "🩹 전투와 손실(우리 연구): 전투 종류마다 쓰러진 병력이 어디로 가는지 — 손실, 부상, 경상 — 언제 진짜로 병력을 잃는지가 나와.", tb01: "🦣 괴수 집결: 우리가 직접 한 연구 (공식 아님, 아직 테스트 중). 괴수 팝업의 추천 전투력은 집결 전체 기준이야. 집결 전투력 ≈ 대장 출정 전투력 ÷ 출정 용량 × 집결 전체 병력. 추천 전투력의 1.5배 이상 = 쉬움; 약 1배 = 이기지만 20–30% 부상; 0.5배 미만 = 짐. 다친 병력은 거의 다 경상이야. 계산기에 네 숫자를 넣어 봐.", vv02: "📄 PDF로 저장: 이 보고서만 담긴 인쇄 창이 밝은 색으로 열려. 거기서 “PDF로 저장”을 고르면 이 탭을 못 여는 사람에게 보낼 파일이 생겨. 계산기와 “어떻게 계산했는지” 부분은 빠지고, 파일에 이 페이지 주소도 안 나와. 지금 페이지 언어로 나와.", vv01: "🪓 바이킹 연구: 바이킹의 약탈에서 처치와 점수가 어떻게 나뉘는지 우리가 직접 연구한 내용 (공식 규칙 아님, 테스트하며 계속 바뀜). 누가 싸우는지 (보병 먼저, 기병은 기습 때만, 궁병은 거의 안 싸움), 점수 나누는 방식 (웨이브 슬라이더와 내 몫 계산기), 높은 등급 보병이 중요한 이유, 무엇을 보낼지, 점수에 영향 없는 것, 아직 모르는 것.", bp01: "🐻 곰 사냥 분석: 간부용 곰 보고서야. 🎯 점수와 같은 곰 페이지에 있어. 위의 버튼으로 👑 대장, 🦸 집결원과 영웅, 📈 추세를 전환해. 각각 🔎 우리가 관찰한 것, 💡 제안, 그리고 표가 나와. 관리자가 📥 데이터 업데이트로 데이터를 넣어 (암호화 저장). 🦸 집결원과 영웅에는 🦸 대장 영웅 조합이 있어: 같은 능력치에서 집결이 얼마나 세게 때리는지(아마데우스 / 리틀 페라 / 마린 = 1, 조이 / 리틀 페라 / 퀸 0.70) — 대장의 K에 이 숫자를 곱해.", bp02: "이제 이 페이지는 대장만 보여줘: 함정마다 공식 A팀, B팀과 강도 K 막대가 나오고, 비대장은 아래에 접혀 있어. 관리자가 📥 데이터 업데이트 아래의 🔑 켜기를 한 번 누르면 새 수치가 알아서 들어와.", gr01: "🧭 공격 vs 방어: 대장 참고용 — 공격 (집결 대장)과 방어 (방어 대장)에 각각 필요한 것 (영웅, 부속품, 용량, 병종 비율), 🦸 사진이 있는 영웅 비교 (병종 자리별 PvP 집결·방어·곰 순위와 1:1 비교), 🛡️ 방어 합류자 조합, ⚙️ 어떤 능력치와 장비가 가장 이득인지, 누가 어느 쪽에 맞는지.", gr02: "🎯 영웅의 두 번째 쓰임: 집결원은 첫 번째 영웅의 오른쪽 위 스킬만 쓰니까, 대장으로 약한 영웅도 좋은 집결원일 수 있어. 표는 일별로 나눠 (딜 집결원, 방어 집결원, 쓸모없음; 고정 버프 먼저, 확률형 다음), 아래에 영웅별로 설명 — 예를 들어 살로는 방어 집결원 최고 중 하나고 녹색 스킬로 건설도 빨라져. ⚠️ = 아직 미확인.", hr02: "📄 4세대 핵심: 핵심을 먼저 보여주고, ❓ 확인 필요에는 우리 수치로 아직 확인 못 했거나 의견이 갈리는 내용이 있어. 이 페이지는 지금 1–4세대만 보여줘.", hr01: "🦸 영웅: 1–4세대 영웅별로 🐻 곰, ⚔️ 집결, 🛡️ 방어 대장으로 얼마나 강한지(🦸 영웅 비교), ⚖️ 두 영웅 비교, 🛡️ 방어에 어떤 참여자를 데려갈지, 🎯 약한 영웅의 다른 쓰임. 육성 방향은 🧭 육성에서.", gr03: "⚖️ 영웅 둘 비교: 병종 자리를 고르고 영웅 둘과 부속품 레벨을 골라. 막대가 🐻 자이언트 베어 사냥 대장, ⚔️ PvP 집결 대장, 🛡️ 방어 대장으로 누가 얼마나 더 강한지 보여 줘. 영웅 비교와 같은 모델, 성급은 만성 가정.", gr04: "🌳 언제 방향을 정할까: 이 단계 전까지 (보석 Lv3, 연구 V단계, 영주 장비 에픽 3★, 펫 Lv50, 판 Lv60, 베라 Lv30, 주력 영웅 장비 +60) 골고루 올려. 그다음 갈라져: PvP 집결 대장, 방어 대장, 자이언트 베어 사냥 대장 (집결 대장의 갈래), 집결원 — 각자 필요한 거장·펫 스킬까지.", ak12: "이 탭에는 작은 탭이 세 개 있어: 👑 KvK가 맨 앞 (🎯 상대 정보, 📋 우리가 가진 모든 왕국의 랭킹 플레이어, 🔭 정찰), 다음은 🏰 우리 왕국 (📋 #2189 랭킹만), 🗡️ 성검 쟁탈이 마지막 (상대 연맹). 마지막에 쓴 탭으로 열려.", ak14: "🗓️ KvK 매칭: 시즌, 게임이 우리와 붙인 상대, 준비일마다 두 왕국의 점수, 그리고 입력 칸 — 왕국 번호를 넣으면 이번 시즌 그 왕국의 상대가 나와. 상대는 🔭 정찰의 매일 업데이트 목록에 자동으로 들어가서 직접 입력할 필요가 없어.", ak05: "🎯 KvK 상대 정보: 🏰 두 왕국 비교 (전투력, 영웅, 병력, 장비, 보석, 펫, 거장, 7일 성장), 📋 상대 장비 랭킹 상세, 🦸 상대 주력의 영웅 (레벨, 별, 부속품 레벨), 🛡️ 상대 연맹 (전투력, 인원, R4/R5), 📍 성 위치와 보호막. 🔭 정찰 → 지금 가져오기로 채워. 여기나 ⚔️ 표, 🎯 추적 목록에서 이름을 누르면 그 사람의 🪪 멤버 카드가 열리고, 우리가 가져온 정보가 다 나와.", tr01: "🧳 이민 명단: 우리 왕국으로 오고 싶은 사람들. 맨 위는 이민 그룹과 이민 전투력 제한이고, 세 칸은 정한 자리 수(일반 초대, 자유 이민, 특별 초대)를 세. 편집자는 ⚙️ 설정에서 숫자를 바꿔.", tr02: "➕ 여기에 명단을 붙여넣어 — 한 줄에 한 명, 순서 상관없이: 이름, 9자리 ID, TG3 / TC30, 150.4M 같은 전투력. 출처(예: SAQ #2188)를 적고 추가, 그다음 💾 저장.", tr03: "🏰 연맹 전체 가져오기: 왕국 번호 + 연맹 태그. 조회할 때 모든 연맹원을 데이터와 함께 추가해.", tr04: "🔎 {MP}로 찾기는 모두의 정보를 채워 (페이지가 알아서 업데이트돼). ID가 있으면 1명당 1번. ID가 없으면 출처에 왕국 번호(예: #2231)를 쓰면 그 왕국에서 이름으로 찾아: 하나면 채우고, 여러 명이면 “하나 고르기”가 나와.", tr05: "표에는 {MP}가 주는 것만 나와: 왕국, 연맹, ID, TC, 전투력, 🔴 빨간 장비, 이주 점수, 신비한 시련 — 그리고 자리와 메모. 머리글을 눌러 정렬하고, 출처로 거르거나 이름을 찾아. 🎟️ 제한 초과 = 특별 초대만 가능. ✕는 줄을 빼. 붙여 넣은 원래 값은 남아 있고 다르면 아래에 보여.", tr06: "🔴 빨간 장비 = {MP} 프로필 영웅들이 낀 빨간 영웅 장비 개수 (빨간 / 전체, 보통 영웅 5명 × 4). 전투력은 {MP} 값이고, 게임의 이민 전투력은 부상병과 모병소도 더해.", tr07: "📋 복사나 ⬇️ CSV는 지금 보이는 줄(필터와 검색 후)을 가져가. ⬇️ Excel은 진짜 스프레드시트야: 명단마다 따로 표가 옆으로 나란히 (Milk 시트처럼), Milk 형식 (이름, TC, 신비한 시련, 전투력, 상위 10명의 🔴 빨간 장비, ID)이고, 작은 명단은 OTHERS로 모여. Google 스프레드시트에 넣으려면: 파일 → 가져오기 → 새 시트 삽입.", tr08: "줄마다 있는 ↻ = 다음 🔎 때 그 플레이어를 다시 가져와. “↻ 보이는 사람 모두 업데이트”는 지금 보이는 줄을 전부 표시해 (먼저 필터로 그룹을 골라). 그다음 🔎를 눌러 — 표시 안 한, 이미 자료가 있는 사람은 다시 안 가져와.", tr09: "☑️ 줄 왼쪽 칸을 체크하면 (맨 위 칸 = 보이는 사람 전부) 같은 메모를 한꺼번에 붙이거나 (예: 🇰🇷 Boo 확인) 자리를 한 번에 정할 수 있어. 검색해도 체크는 남아서 이름을 하나씩 찾아 체크하면 돼. 다 하면 💾 저장.", cb01: "🏰 명단 두 개: 우리 왕국의 성 전투(위에서 고른 연맹 하나: NXS 또는 nxs)와 KvK 성 전투(두 연맹 + 🔭 정찰의 왕국 상위 플레이어).", cb02: "👥 조: 조를 추가하고 리더, ⚔️ 공격 또는 🛡️ 주둔, 받을 부대 레벨과 인원을 정해요. 조는 위에서부터 채워지고 남은 사람은 다음 조로 가요. 이름을 누르면 직접 옮기거나 🚫 불참으로 표시할 수 있어요. 변경은 자동 저장돼요. 맨 위 📋 계획에 이름 붙인 계획을 여러 개 둘 수 있어요. 📋 복사는 Discord나 게임에 붙일 글, 📊 는 Google 시트용 표, ⬇️ 는 CSV예요.", cb03: "📋 부대 레벨별: 각자 세 병종 중 가장 높은 레벨에 들어가요. 세 병종이 같으면 이름만, 다르면 낮은 병종이 이름 뒤에 적혀요. 순서는 보병 먼저, 그다음 궁병(⚔️) 또는 기병(🛡️).", hn01: "🎯 블랙리스트: 전군 출격용. 초록 = 이벤트 진행 중. 명단을 저장하거나 누군가 ↻ 새로고침을 누를 때 {MP}에서 조회해요 (자동 조회 없음 — {MP}는 “Update Map” 후에만 바뀌어요). 관리자, 또는 👥 표에서 이 탭을 받은 사람만 봐요.", hn02: "명단의 각 플레이어: 게임 이름, 연맹, 왕국, 성 X:Y (누르면 복사), 보호막 (🛡️ …까지). 시각은 모두 \"UTC (현지)\" — 데이터 시각은 {MP} 기준이라 최대 60분 늦을 수 있어요. X:Y 옆 ✏️: 더 새로운 위치를 직접 입력 — {MP}가 따라잡을 때까지 모두에게 보여요. 🧭 원칙: 위치 그대로 → 여기 위치로; 옮겼으면 → {MP} ↗ 확인 후 ✏️로 업데이트.", hn03: "➕ 프로필의 ID로 플레이어 추가 (메모도 가능), ✕ 삭제. 자동으로 저장돼요 — 약 2분 뒤 첫 결과가 나와요.", hn06: "🛡️✏️ {MP}가 몇 시간 늦을 수 있어요 (시각 옆 ⚠️ = 2시간 넘게 갱신 없음). 보호막을 직접 고치세요: 남은 시간(시간, 분) 또는 🚫 보호막 없음. 모두에게 보이고 ⏰ 타이머도 따라가며, 더 새로운 {MP} 데이터가 오면 자동으로 바뀌어요.", hn05: "⏰ 플레이어 추적: 그 줄의 ⏰를 누르면 보호막 종료 시각이 내 ⏰ 타이머가 되고 알림이 와요 (이 폰 / 브라우저만). 이 탭이 열려 있는 동안 최신 데이터를 따라가요.", hn04: "↻ 새로고침은 최신 데이터를 바로 가져와요; 페이지도 1분마다 저절로 갱신해요. 위치 / 보호막은 누군가 {MP} 지도에서 “Update Map”을 눌러야 바뀌어요 (위의 🗺️ 버튼) — 누르고 ↻ 새로고침.", sc01: "왕국 번호를 적고 지금 가져오기를 눌러. GitHub 작업이 {MP}에서 그 왕국의 이주 점수 상위 20명과 전투력 상위 20명을 읽어 와(2~3분, 페이지가 알아서 새로고침돼). 병종 칸은 병종별 레벨(보병·기병·궁병, TG3 = 순금 3레벨)이고, 영웅 칸은 프로필의 영웅 다섯 명이야. 📊 명단에도 같은 두 칸이 있어. 며칠 연속: 2 = 같은 할 일을 이틀 연속, 날마다 따로 ✅하고 따로 알림.",
      sc01v: "정찰 왕국은 편집자가 가져와. 아래 표에 보여.",
      sc02: "왕국 칩마다. '랭킹에 표시'는 그 플레이어들을 아래 표에 보여줘(이 기기만). '매일 업데이트'는 매일 새로 가져와. KvK 상대한테 체크해. ⟳는 지금 가져오고, ✕는 빼.",
      sc03: "정렬 기준과 ▲/▼로 표를 정렬해. 열 머리글을 눌러도 같아. 정렬된 열은 이름 바로 옆에 와.",
      sc04: "플레이어들이야. 전투력, TC, 신비한 시련, 처치, VIP, 이주 점수. 이름을 누르면 🪪 멤버 카드가 열려. 링크는 {MP}에서 그 사람을 열어.",
      vw01: "📈 사이트 조회수야. 익명 방문자 수, 쿠키도 이름도 없어. 7 / 30 / 90일을 골라. ↻는 새로고침이야.",
      vw02: "일별 방문자야. 막대를 누르거나 올리면 숫자가 보여.",
      vw03: "사람들이 어떤 가이드, 언어, 국가, 유입 경로, 기기에서 오는지야. 간부들의 브라우저는 안 셈.",
      pm01: "💬 이 스위치는 보기 전용 간부가 @로 언급되거나 배정된 주제에서 답글을 쓸 수 있게 해.",
      pm02: "간부마다 줄 하나야. 🟢 마지막 로그인 또는 ⚪ 없음. 이름을 누르면 표시 방식을 바꿔. 탭마다 ✏️ 편집, 👁️ 보기, — 숨김을 골라. 알아서 저장되고 바로 적용돼.",
      pm03: "🔔은 간부 할 일 마감일에 이 사람에게 어떤 이벤트를 알릴지 골라(시각은 본인이 ⏰에서 골라). 아무것도 고르지 않은 관리자는 모든 이벤트를 받아.",
      pm04: "👁️ 이 간부로 미리보기는 그 간부의 권한으로 페이지 전체를 보여줘. 그 사람의 🗂️ 내 작업 공간도 그 사람이 보는 그대로 보여 (읽기 전용). 작업 공간은 사람마다 달라. 맨 위의 미리보기 종료로 돌아와. 관리자 지정 / 관리자 해제와 제거도 여기 있어.",
      pm05: "+ 간부 추가야. 이름과 18자리 Discord ID. 새 간부는 이벤트, 게시판, 지도 👁️만으로 시작해. 기본값으로 재설정은 내장 관리자로 되돌려.",
      pm06: "더 보기(사이트 소유자)야. 이 기기의 비밀번호 잊기, 설정 다시 하기, 🔐 간부 데이터 암호화 키.", msgs: "💌 그 Sparrow의 메시지", pick: "어느 탭을 보여줄까요?", onlyView: "(보기만 가능, 수정 불가)", ro: "여기는 보기만 할 수 있고 바꿀 수는 없어요.",
      pm07: "🏰 연맹이야. NXS + nxs(둘 다), NXS, nxs 중 하나. 한 연맹으로 정해진 간부는 🚩 영지 계획과 🐝 하이브가 그 연맹으로 바로 열리고 NXS | nxs 전환이 없어. 관리자는 항상 둘 다야.",
      cases: "📁 멤버 사건", chg: "🔎 변화", cb: "🏰 성 전투 조", ws: "🗂️ 내 작업 공간", events: "📅 이벤트", board: "💬 게시판", map: "🗺️ 지도", plan: "🚩 영지 계획", ranking: "📊 명단", attend: "📋 출석", post: "📢 공지", watch: "🕵️ 감시 목록", scout: "🔭 정찰", move: "🐝 하이브", hunt: "🎯 블랙리스트", attack: "🧾 전투 데이터", tr: "🧳 이민 명단", growth: "🧭 육성", hr: "🦸 영웅", bearplan: "🐻 곰 사냥 분석", vv: "🪓 바이킹 연구", rg: "⚔️ 집결과 방어", tb: "🦣 괴수 집결", ls: "🩹 전투와 손실", ma: "🎓 거장", gn: "📺 공략 보충", ms: "🧳 이주 점수", bh: "🐻 자이언트 베어 사냥 연구", iv: "💎 투자 효율", research: "🔬 연구 보고서", views: "📈 조회", perms: "👥 간부",
      },
  };
  const ot = (k) => (OT[lang()] || OT.en)[k] || OT.en[k];
  /* 🗺️ the officer tours, one step per button / control. s = selector, k = text key (a "…v" twin is the view-only wording),
     e = editor-only (view-only officers skip it unless a "…v" twin exists), pre = something to do first (open a sheet, select an outpost…).
     A step whose element isn't on screen is skipped quietly, so the tour fits whatever the page is showing. */
  const Q = (sel) => typeof sel === "function" ? (sel() || null) : document.querySelector(sel);
  const plSub = (emoji) => [...document.querySelectorAll("#km_plan .pl-sub")].find((e) => e.textContent.includes(emoji)) || null;   // a section heading of the outpost plan
  const clickQ = (sel) => { const el = Q(sel); if (el) el.click(); };
  const OTOURS = {
    events: [
      { s: "#tlCard", k: "ev45" }, { s: "#cal", k: "ev01" }, { s: "#cal .ev.ms", k: "ev02" }, { s: "#msList", k: "ev03", pre: () => { const d = Q("#msList"); if (d) d.open = true; } }, { s: "#wsStrip", k: "ev47" },
      { s: "#thisW", k: "ev17" }, { s: "#todos .todo", k: "ev18", e: 1 }, { s: "#todos .ov-ig > summary", k: "ev48", pre: () => { const d = Q("#todos .ov-ig"); if (d) d.open = true; } }, { s: "#todos .ov-val > summary", k: "ev50" },
      { s: "#todos .ov-ig[open] [data-copy]", k: "ev27" }, { s: "#todos .ov-ig[open] [data-igedit]", k: "ev28", e: 1 }, { s: "#todos .todo [data-anone]", k: "ev20", e: 1 }, { s: "#todos .todo .acts a", k: "ev21" }, { s: "#todos .todo [data-edit]", k: "ev29", e: 1 },
      { s: "#addEv", k: "ev25", e: 1 }, { s: "#evOther > summary", k: "ev26" },
      { s: "#kvkCard > summary", k: "ev51" },
      { s: "#bfCard > summary", k: "ev52" },
      { s: "#anCard > summary", k: "ev04", e: 1, pre: () => { const d = Q("#anCard"); if (d && !d.open) d.open = true; } }, { s: "#anFmt", k: "ev46", e: 1 }, { s: "#anDays", k: "ev05", e: 1 }, { s: "#anGen", k: "ev06", e: 1 }, { s: "#anPick", k: "ev07", e: 1 }, { s: "#anGuides", k: "ev38", e: 1 }, { s: "#anText", k: "ev08", e: 1 }, { s: "#anCopy", k: "ev09", e: 1 },
      { s: "#evSet > summary", k: "ev49", pre: () => { const d = Q("#evSet"); if (d) d.open = true; } },
      { s: "#etCard > summary", k: "ev14", e: 1, pre: () => { const d = Q("#etCard"); if (d) d.open = true; } }, { s: "#etGrid", k: "ev15", e: 1 }, { s: "#etSave", k: "ev16", e: 1 },
      { s: "#limCard > summary", k: "ev10", e: 1, pre: () => { const d = Q("#limCard"); if (d) d.open = true; } }, { s: "#limBear", k: "ev11", e: 1 }, { s: "#limRally", k: "ev12", e: 1 }, { s: "#limSave", k: "ev13", e: 1 },
      { s: "#gcCard > summary", k: "ev44", pre: () => { const d = Q("#gcCard"); if (d) d.open = true; } }, { s: "#ev_aiCopy", k: "ev42" }, { s: "#ev_impCheck", k: "ev40" },
      { s: "#edName", k: "ev30", e: 1, pre: () => clickQ("#todos .todo [data-edit]") }, { s: "#edFixed", k: "ev31", e: 1 }, { s: "#edNote", k: "ev32", e: 1 }, { s: "#edGuide", k: "ev33", e: 1 },
      { s: "#edTodos", k: "ev34", e: 1 }, { s: "#edTodos [data-k=ig]", k: "ev41", e: 1 }, { s: "#edIgs", k: "ev35", e: 1 }, { s: "#edIgs", k: "ev43", e: 1 }, { s: "#edDel", k: "ev36", e: 1 }, { s: "#edSave", k: "ev37", e: 1 },
    ],
    board: [
      { s: "#bd_reload", k: "bd01" }, { s: "#bd_tasks", k: "bd02" }, { s: "#bd_newBtn", k: "bd03", e: 1 },
      { s: "#bd_newTitle", k: "bd04", e: 1, pre: () => { if (Q("#bd_newForm") && Q("#bd_newForm").hidden) clickQ("#bd_newBtn"); } }, { s: "#bd_newForm [data-at]", k: "bd05", e: 1 }, { s: "#bd_newForm [data-assign]", k: "bd06", e: 1 }, { s: "#bd_newForm [data-img]", k: "bd07", e: 1 }, { s: "#bd_newPost", k: "bd08", e: 1 }, { s: "#bd_txNew", k: "bd08t", e: 1 },
      { s: "#bd_list .bd-topic", k: "bd09", pre: () => clickQ("#bd_newCancel") }, { s: "#bd_bk", k: "bd09k", e: 1 },
      { s: "#bd_back", k: "bd10", pre: () => clickQ("#bd_list .bd-topic") }, { s: "#bd_first .bd-post", k: "bd11" }, { s: "#bd_first .bd-rxadd", k: "bd11r" }, { s: "#bd_topicView [data-dec]", k: "bd12", e: 1 }, { s: "#bd_chk .bd-chk", k: "bd12c" }, { s: "#bd_tact", k: "bd12a" }, { s: "#bd_tpin", k: "bd12p" }, { s: "#bd_subs", k: "bd12s", e: 1 }, { s: "#bd_subs .bd-ord", k: "bd12o", e: 1 }, { s: "#bd_posts [data-edit]", k: "bd13", e: 1 }, { s: "#bd_posts [data-done]", k: "bd14" }, { s: "#bd_replyText", k: "bd15", e: 1 },
    ],
    chg: [{ s: "#cg_bar", k: "cg01" }, { s: "#cg_ev", k: "cg02" }, { s: "#cg_body", k: "cg03" }],
    cases: [{ s: "#pg-cases .mc-stats", k: "mc01" }, { s: "#mc_new", k: "mc02", e: 1 }, { s: "#mc_filters", k: "mc03" }, { s: "#mc_tbl", k: "mc04" }, { s: "#mc_trp", k: "mc05" }],
    move: [
      { s: "#mv_rules > summary", k: "mv00" }, { s: "#whoTop .who-top", k: "wt01" }, { s: "#whoTop .who-top", k: "mv20" }, { s: "#mv_btmis", k: "mv26" }, { s: "#km_members .who-now", k: "mv23" }, { s: "#mm_map .mm-oa", k: "mv21" }, { s: "#mm_map", k: "mv01" }, { s: "#km_members > h3", k: "mp40" }, { s: "#mv_out", k: "mv27", e: 1 }, { s: "#mv_sptip", k: "mv28", e: 1 }, { s: "#mm_rn", k: "mp45", e: 1 }, { s: "#mv_opt", k: "mv03", e: 1 }, { s: "#mm_pbtn", k: "mp41", e: 1 }, { s: "#mp_card", k: "mv09" }, { s: "#mv_steps", k: "mv02" },
      { s: "#mv_root .mm-mv", k: "mv03" }, { s: "#mv_root .mm-btc", k: "mv03b", e: 1 }, { s: "#mv_root [data-done]", k: "mv04", e: 1 },
      { s: "#mv_an", k: "mv05", e: 1 }, { s: "#mv_root label[for=mv_file]", k: "mv06", e: 1 }, { s: "#mv_exp", k: "mv10", e: 1 }, { s: "#mv_save", k: "mv07", e: 1 }, { s: "#mm_map .mm-ps.ed", k: "mv08", e: 1 }, { s: "#mm_map .mm-c", k: "mv11" }, { s: "#mv_adopt", k: "mv12", e: 1 }, { s: "#mv_root .mm-shared", k: "mv22" }, { s: "#mv_steps .mv-chip[data-hq]", k: "mv13" },
      { s: "#hp_root > h3", k: "hp01" }, { s: "#hp_root .hp-sh", k: "hp03" }, { s: "#hp_root .hp-pens", k: "hp02" },
    ],
    map: [
      { s: "#pg-map > .who-now", k: "wt04" }, { s: "#km_layers", k: "mp01" }, { s: "#km_in", k: "mp02" }, { s: "#km_box", k: "mp03" },
      { s: "#km_sel", k: "mp30", pre: () => clickQ("#km_cards .chip[data-id^=o]") }, { s: "#km_info", k: "mp04" }, { s: "#km_info .km-st", k: "mp05", e: 1 }, { s: "#km_info .km-tm", k: "mp06", e: 1 },
      { s: "#km_sel", k: "mp31", pre: () => clickQ("#km_cards .chip[data-id^=s]") }, { s: "#km_info .km-prn, #km_info .km-prv", k: "mp20", e: 1 }, { s: "#sp_r", k: "mp21", e: 1 },
      { s: "#km_sel", k: "mp32", pre: () => clickQ("#km_cards .chip[data-id=k]") }, { s: "#km_cards .km-prc", k: "mp07", e: 1 },
      { s: "#km_plan > h3", k: "mp08" }, { s: "#km_plan .km-rules", k: "mp23" }, { s: "#km_plan table.pl-tbl", k: "mp24" },
      { s: () => plSub("🎯"), k: "mp25" }, { s: () => plSub("✅"), k: "mp26" }, { s: () => plSub("⚔️"), k: "mp27" }, { s: "#km_plan .km-gain", k: "mp18g" }, { s: "#km_plan .pl-cyc", k: "mp09", e: 1 }, { s: () => plSub("⚠️"), k: "mp28" },
      { s: () => plSub("🏛️"), k: "mp29" }, { s: "#km_gm", k: "mp65" }, { s: "#km_gmRm", k: "mp66" }, { s: "#km_sb", k: "mp11" }, { s: "#km_plan .pl-save", k: "mp10", e: 1 },
      { s: "#km_mp", k: "mp17" }, { s: "#km_cards .km-rw", k: "mp18" }, { s: "#km_cards [data-rwedit]", k: "mp18e", e: 1 }, { s: "#km_split", k: "mp18s" }, { s: "#km_cards .km-c:not(.km-prc):not(.km-rw)", k: "mp19" }, { s: "#km_cards .km-c:not(.km-prc):not(.km-rw) ~ .km-c", k: "mp22" },
    ],
    plan: [
      { s: "#kp_title", k: "pl01" }, { s: "#whoTop .who-top", k: "wt01" }, { s: "#kp_tools", k: "pl03" }, { s: "#km_rt", k: "rt01", e: 1 }, { s: "#fm_hp", k: "fm21", e: 1 }, { s: "#fm_chk", k: "fm20", e: 1 }, { s: "#fl_obst", k: "mp14" }, { s: "#km_resl", k: "mp36" }, { s: "#kp_res", k: "mp39", e: 1 }, { s: "#kp_res", k: "mp38", e: 1 }, { s: "#km_flags", k: "mp12" }, { s: "#km_flags .km-fl-list", k: "mp16", e: 1 },
      { s: "#km_flags", k: "mp37", e: 1 }, { s: "#fl_dl", k: "mp33" }, { s: "#km_tg", k: "mp62", e: 1 }, { s: "#km_farm", k: "mp40", e: 1 }, { s: "#km_sub", k: "mp61", e: 1 }, { s: "#km_cleanB", k: "mp64", e: 1 }, { s: "#fm_lv", k: "mp63", e: 1 }, { s: "#kn_opt", k: "mp34", e: 1 }, { s: "#kn_oresh", k: "mp35", e: 1 }, { s: "#kp_roster", k: "pl02", e: 1 },
    ],
    ranking: [
      { s: "#pg-ranking > .who-now", k: "wt02" }, { s: "#planSel", k: "rk01" }, { s: "#planEv", k: "rk01e" }, { s: "#planSaveNow", k: "rk01s" }, { s: "#planUndo", k: "rk02" }, { s: "#planRec", k: "rk02r", e: 1 }, { s: "#rk_exp", k: "rk02x", e: 1 }, { s: "#planNew", k: "rk03", e: 1 }, { s: "#planSave", k: "rk03s" }, { s: "#planEd", k: "rk04", e: 1 },
      { s: "#rk_mode", k: "rk05" }, { s: "#rk_wRow", k: "rk06" }, { s: "#allBtn", k: "rk07" }, { s: "#pasteBox", k: "rk08" }, { s: "#rk_q", k: "rk09" }, { s: "#rk_list", k: "rk10" }, { s: "#rk_byRankL", k: "rk31" },
      { s: "#rk_topN", k: "rk11" }, { s: "#rk_copyBtn", k: "rk12" },
      { s: "#presetBtns [data-p]", k: "rk14", e: 1 }, { s: "#presetCounts", k: "rk15", e: 1, pre: () => { const b = Q("#presetBtns [data-p]"); if (b && !b.classList.contains("on")) b.click(); } }, { s: "#presetCopy", k: "rk16", e: 1 },
      { s: "#tbCard h2", k: "rk17" }, { s: "#tbCard .tb-ev", k: "rk17e" }, { s: "#tbCard details.tb-setup > summary", k: "rk18", e: 1 }, { s: "#tbCard .tb-tk", k: "rk19k", e: 1 }, { s: "#tbCard .tb-xj", k: "rk19x", e: 1 }, { s: "#tbCard .tb-tog:not(.tb-tk)", k: "rk19g" }, { s: "#tbCard .tb-ns", k: "rk19n", e: 1 }, { s: "#tbCard .tb-rl", k: "rk19p", e: 1 }, { s: "#ssRes", k: "rk19r", e: 1 }, { s: "#tbCard [data-act=ssDraft]", k: "rk20", e: 1 }, { s: "#tbCard [data-act=triDraft]", k: "rk14t", e: 1 }, { s: "#tbCard [data-act=clear]", k: "rk22", e: 1 },
      { s: "#tbCard .tb-counts", k: "rk23", e: 1 }, { s: "#tbCard .tb-pool", k: "rk24" }, { s: "#tbCard .tb-group", k: "rk25" }, { s: "#tbCard [data-set=rem]", k: "rk26", e: 1 },
      { s: "#tbCard [data-act=image]", k: "rk27" }, { s: "#tbCard [data-act=text]", k: "rk28" }, { s: "#tbCard [data-act=game]", k: "rk29" }, { s: "#tbCard [data-act=xlsx]", k: "rk30" },
    ],
    attend: [
      { s: "#pg-attend > .who-now", k: "wt02" }, { s: "#at_newBtn", k: "at23", e: 1 }, { s: "#at_list .card", k: "at01", e: 1 }, { s: "#at_list .at-black", k: "at22", e: 1 }, { s: "#at_list .at-sheet", k: "at02" }, { s: "#at_list .at-sheet table.at-sum ~ table.at-sum", k: "at03" }, { s: "#at_list .at-gone", k: "at20", e: 1 }, { s: "#at_list .at-bk", k: "at21", e: 1 },
      { s: "#at_back", k: "at04", pre: () => clickQ("#at_list .at-ev, #at_list .at-open, #at_list .at-make") }, { s: "#at_evSheet", k: "at05", e: 1 }, { s: "#at_edit_body .at-reg", k: "at06r", e: 1 }, { s: "#at_edit_body .chips", k: "at06", e: 1 }, { s: "#at_match", k: "at07", e: 1 }, { s: "#at_edit_body .at-plist", k: "at08", e: 1 }, { s: "#at_save, #at_copy", k: "at09", e: 1 },
    ],
    post: [
      { s: "#author", k: "po01", e: 1 }, { s: "#annTitle", k: "po02", e: 1 }, { s: "#fmtBar", k: "po02b", e: 1 }, { s: "label[for=imgPick]", k: "po03", e: 1 }, { s: "#guide", k: "po04", e: 1 }, { s: "#annStyle", k: "po05", e: 1 }, { s: "#expSel", k: "po06", e: 1 }, { s: "#pubAt", k: "po06b" }, { s: "#preview", k: "po07", e: 1 }, { s: "#publishBtn", k: "po08", e: 1 },
      { s: "#secChk", k: "po12", e: 1 }, { s: "#annTitle", k: "po13", e: 1 }, { s: "#annStyle", k: "po14", e: 1 }, { s: "#pg-post #reloadBtn", k: "po09", e: 1 }, { s: "#po_list [data-edit]", k: "po10", e: 1 }, { s: "#editLang", k: "po11", e: 1, pre: () => clickQ("#po_list [data-edit]") },
    ],
    watch: [{ s: "#pg-watch > .who-now", k: "wt05" }, { s: "#wa_rnb", k: "wa07" }, { s: "#wa_copyBtn", k: "wa01", e: 1 }, { s: "#wa_q", k: "wa02" }, { s: "#rivals", k: "wa03" }, { s: "#pg-watch #head", k: "wa04" }, { s: "#pg-watch #rows [data-edit], #pg-watch #rows tr", k: "wa05", e: 1 }, { s: "#wa_tcup", k: "wa08" }, { s: "#pg-watch #left", k: "wa06" }],
    attack: [{ s: "#ak_tabs", k: "ak12" }, { s: "#ak_match", k: "ak14", pre: () => clickQ('[data-akt="kvk"]') }, { s: "#ak_intel", k: "ak05", pre: () => clickQ('[data-akt="kvk"]') }, { s: "#sc_kid", k: "sc01", e: 1 }, { s: "#sc_list", k: "sc02" }, { s: "#sc_sortKey", k: "sc03" }, { s: "#sc_kingdoms table", k: "sc04" },
      { s: "#ak_rawb", k: "ak02", pre: () => clickQ('[data-akt="home"]') }, { s: "#ak_rawb", k: "ak07" }, { s: "#ak_dl", k: "ak16", pre: () => clickQ('[data-akt="home"]') }, { s: "#ak_al", k: "ak09", pre: () => clickQ('[data-akt="ss"]') }],
    growth: [{ s: "#gr_title", k: "gr01" }, { s: "#gr_road", k: "gr04" }],
    hr: [{ s: "#hr_title", k: "hr01" }, { s: "#gr_cmp", k: "gr03" }, { s: "#gr_su", k: "gr02" }, { s: "#hr_g4", k: "hr02" }],
    bearplan: [{ s: "#bp_title", k: "bp01" }, { s: "#bp_root", k: "bp02" }, { s: "#pg-bearplan > .who-now", k: "wt03" }],
    vv: [{ s: "#vv_title", k: "vv01" }, { s: "#vv_pdf", k: "vv02" }],
    rg: [{ s: "#rg_title", k: "rg01" }],
    tb: [{ s: "#tb_title", k: "tb01" }],
    ls: [{ s: "#ls_title", k: "ls01" }],
    ma: [{ s: "#ma_title", k: "ma01" }],
    gn: [{ s: "#gn_title", k: "gn01" }],
    ws: [{ s: "#ws_title", k: "ws01" }, { s: "#ws_resp", k: "ws17" }, { s: "#ws_today", k: "ws16" }, { s: "#ws_mine", k: "ws05" }, { s: "#ws_mine [data-tded]", k: "ws10" }, { s: "#ws_evn", k: "ws09" }, { s: "#ws_sb", k: "ws07" }, { s: "#ws_sb [data-sba]", k: "ws11" }, { s: "#ws_tdall", k: "ws12" }, { s: "#ws_mine [data-tded]", k: "ws13" }, { s: "#ws_xev", k: "ws14" }, { s: "#ws_shared", k: "ws08" }, { s: "#ws_peek", k: "ws06" }, { s: "#ws_box", k: "ws03" }, { s: "#ws_colsub", k: "ws15" }, { s: "#ws_ann", k: "ws02" }, { s: "#ws_all", k: "ws04" }],
    ms: [{ s: "#ms_title", k: "ms01" }],
    bh: [{ s: "#bh_title", k: "bh01" }],
    iv: [{ s: "#iv_title", k: "iv01" }],
    research: [{ s: "#researchTab", k: "rs01" }],
    tr: [{ s: "#tr_quota", k: "tr01" }, { s: "#tr_paste", k: "tr02", e: 1, pre: () => { const d = Q("#tr_addBox"); if (d) d.open = true; } }, { s: "#tr_imp", k: "tr03", e: 1, pre: () => { const d = Q("#tr_addBox"); if (d) d.open = true; } },
      { s: "#tr_look", k: "tr04", e: 1 }, { s: "#tr_box", k: "tr05" }, { s: "#tr_pass", k: "tr06" }, { s: "#tr_copy", k: "tr07" }, { s: "#tr_rfall", k: "tr08", e: 1 }, { s: "#tr_bulk", k: "tr09", e: 1 }],
    cb: [{ s: "#cb_root .cb-modes", k: "cb01" }, { s: "#cb_groups", k: "cb02" }, { s: "#cb_by", k: "cb03" }],
    hunt: [{ s: "#hn_root .hn-st", k: "hn01" }, { s: "#hn_root .hn-t tbody tr", k: "hn02" }, { s: "#hn_id", k: "hn03", e: 1 }, { s: "#hn_reload", k: "hn04" }, { s: "#hn_root .hn-fo", k: "hn05" }, { s: "#hn_root [data-se]", k: "hn06", e: 1 }],
    views: [{ s: "#vw_days", k: "vw01" }, { s: "#vw_daily", k: "vw02" }, { s: "#pg-views .vw-grid", k: "vw03" }],
    perms: [{ s: "#pm_mReply", k: "pm01" }, { s: "#pm_tbl table", k: "pm02" }, { s: "#pm_tbl .pm-side", k: "pm07" }, { s: "#pm_tbl .pm-nt", k: "pm03" }, { s: "#pm_tbl [data-pv]", k: "pm04" }, { s: "#pm_addBtn", k: "pm05" }, { s: "#po_owner > summary", k: "pm06", pre: () => { const d = Q("#po_owner"); if (d) d.open = true; } }],
  };
  /* put the page back the way it was after a tour opened things */
  const OEXIT = {
    events: () => { const ed = Q("#editor"); if (ed && !ed.hidden) clickQ("#edCancel"); },
    board: () => { if (/t=/.test(location.hash)) { selfNav(); location.hash = "#board"; } clickQ("#bd_newCancel"); },
    attend: () => { const e = Q("#at_edit"); if (e && !e.hidden) clickQ("#at_back"); },
    post: () => { const c = Q("#editCard"); if (c && !c.hidden) clickQ("#editClose"); },
  };
  let selfNavUntil = 0; const selfNav = () => { selfNavUntil = Date.now() + 1500; };   // a hash change the tour itself caused
  const canEditTab = (tab) => !OFFICER.can || OFFICER.can(tab, "edit");
  const stepApplies = (tab, st) => !(st.e && !canEditTab(tab) && !OT.en[st.k + "v"]);
  /* text for a step: view-only officers get the "…v" variant when there is one */
  const otStep = (tab, key) => { const ro = !canEditTab(tab); return ro && OT.en[key + "v"] ? ot(key + "v") : ot(key); };

  /* ---------- personal messages from Sparrow (officer page). Lines: [clip, text]. Matched by Discord user id, or by name until the id is known ---------- */
  const MESSAGES = [
    { id: "762827904341246013", match: /^nia$|milk/i, lines: [
      ["bow", "Hi hi, Nia, hello there"], ["hi", "THAT Sparrow sent me to help you. My name is Little Sparrow."],
      ["cry", "I heard you've been busy busy, boo hoo"], ["tilt", "So you probably haven't had time to look around this site properly, right??"],
      ["hop", "That's okay, I'm here to help you now!"], ["teacher", "Here's the button to call me. Tap it when you have a question"],
      ["pop", "and I'll get summoned right out!"], ["heart", "You're the best, love you!"] ] },
    { id: "1240788094672834623", match: /armada|ΔRMΔDΔ/i, lines: [
      ["hi", "Hey Armada! THAT Sparrow sent me to help you. My name is Little Sparrow."],
      ["walk", "I've seen your footprints all over the site!!"], ["thumbs", "You're seriously awesome. Here's a thumbs up for you"],
      ["teacher", "Here's the button to call me. Tap it when you have a question"], ["pop", "and I'll get summoned right out!"],
      ["point", "If I still can't solve it for you, go find THAT Sparrow, because then it's definitely her problem"] ] },
    /* 2026-11-05: Anubis (Δйʊвιŝ) now edits the 🗺️ Map — Sparrow's thank-you, in Portuguese (his language) */
    { id: "1003385592983322664", match: /anubis|Δйʊвιŝ/i, lines: [
      ["hi", "Oi, Δйʊвιŝ! A Sparrow de verdade me mandou. Meu nome é Pardalzinho."],
      ["heart", "Muito obrigado por usar o nosso mapa!"],
      ["teacher", "Tudo no mapa pode ser tocado para conferir e mudar."],
      ["point", "Por favor, ajude a gente a cuidar do mapa do site junto com a gente."],
      ["pop", "Se tiver dúvida, toque em mim e eu apareço na hora!"],
      ["thumbs", "Valeu de verdade, você é demais!"] ] },
  ];
  const me = () => { try { return JSON.parse(ls.get("nxs-discord-user") || "null"); } catch (e) { return null; } };
  const messageFor = (u) => u && MESSAGES.find((m) => (m.id && m.id === String(u.id)) || (!m.id && m.match.test(String(u.name || "")) ) || null);
  const msgKey = (m) => "msg:" + (m.v || m.id || m.match.source);
  /* 📣 one message for every officer (Sherry 2026-12-02: "leave everyone a message — the new workspace is online"). Shown once per person
     (its version name is kept with the login, like the personal ones), in the person's own language: BLANG = the language they play in
     (from the roster), anyone else gets the page language. Sparrow herself is skipped; 👁️ Preview as plays it for her. */
  const BROADCAST = { v: "ws-2026-12-02", lines: {
    en: [["hi", "Hi hi. THAT Sparrow sent me with news."], ["thumbs", "A new feature is online: 🗂️ My workspace."],
      ["teacher", "She put everyone's responsibilities in there, so you can see your own events and what to do for them."],
      ["tilt", "There are also a few odd extras in it. Those are mostly for her own use."], ["point", "It is the 🗂️ My workspace tab at the top. Have a look when you can.", "#wsTab"]],
    zh: [["hi", "嗨嗨，那個麻雀派我來報告消息。"], ["thumbs", "新功能上線了：🗂️ 我的工作區。"],
      ["teacher", "她把大家的工作職責都放進去了，你可以看到自己負責的活動和要做的事。"],
      ["tilt", "裡面還有一些有的沒的功能，那些主要是她自己要用的。"], ["point", "就是上面的 🗂️ 我的工作區分頁，有空去看看。", "#wsTab"]],
    ko: [["hi", "안녕 안녕. 그 Sparrow가 소식을 전하라고 나를 보냈어."], ["thumbs", "새 기능이 올라왔어: 🗂️ 내 작업 공간."],
      ["teacher", "모두의 담당 업무를 거기에 넣어 두었어. 네가 맡은 이벤트와 할 일을 볼 수 있어."],
      ["tilt", "그 밖에 자잘한 기능도 몇 가지 있는데, 그건 주로 그 Sparrow가 쓰려고 넣은 거야."], ["point", "위쪽의 🗂️ 내 작업 공간 탭이야. 시간 날 때 한번 봐.", "#wsTab"]],
    pt: [["hi", "Oi oi. A Sparrow de verdade me mandou com novidades."], ["thumbs", "Tem função nova no ar: 🗂️ Meu espaço."],
      ["teacher", "Ela colocou lá as responsabilidades de todo mundo, então você vê os seus eventos e o que fazer em cada um."],
      ["tilt", "Também tem umas coisinhas extras. Essas são mais para uso dela."], ["point", "É a aba 🗂️ Meu espaço lá em cima. Dê uma olhada quando puder.", "#wsTab"]],
    ar: [["hi", "مرحبًا مرحبًا. Sparrow تلك أرسلتني بخبر."], ["thumbs", "ميزة جديدة أصبحت متاحة: 🗂️ مساحتي."],
      ["teacher", "وضعت فيها مسؤوليات الجميع، فترى فعالياتك وما عليك فعله فيها."],
      ["tilt", "وفيها أيضًا بعض الإضافات الصغيرة، وهي في الغالب لاستخدامها هي."], ["point", "هي تبويب 🗂️ مساحتي في الأعلى. ألقِ نظرة عندما تستطيع.", "#wsTab"]] } };
  const BLANG = { "961642100150124555": "ko" };
  const broadcastFor = (u) => { if (!IS_OFFICER || !u || !BROADCAST || String(u.id) === String(OFFICER.OWNER)) return null;
    const l = BLANG[String(u.id)] || (BLANG_ALL.has(String(u.id)) ? "en" : lang()); return { v: BROADCAST.v, l: BROADCAST.lines[l] ? l : "en", lines: BROADCAST.lines[l] || BROADCAST.lines.en }; };
  const BLANG_ALL = new Set(["1526789098210197638", "762827904341246013", "1240788094672834623", "741447079804797041", "1525666601456767171", "706153853460021341", "223205197130891274", "727969433540100196"]);   // these play in English
  /* what 💌 in the sparrow's menu replays: the newest thing this person was given */
  const latestFor = (u) => broadcastFor(u) || messageFor(u);
  /* 👁️ while Sparrow previews someone, 💌 shows what THAT person was given (her own page has no message) */
  const viewer = () => (IS_OFFICER && OFFICER.previewAs ? { id: OFFICER.previewAs } : OFFICER.user);

  const isRead = (m) => (ls.get(READ_LS) || "").split("|").includes(msgKey(m));
  const markRead = (m) => ls.set(READ_LS, (ls.get(READ_LS) || "") + "|" + msgKey(m));

  /* ---------- the bird ---------- */
  let META = null;
  const root = document.createElement("div"); root.className = "sp-root"; root.hidden = true;
  const bird = document.createElement("div"); bird.className = "sp-bird";
  const imgA = new Image(), imgB = new Image(); imgA.alt = ""; imgB.alt = ""; imgB.className = "sp-off";
  bird.append(imgA, imgB); root.appendChild(bird);
  const bubble = document.createElement("div"); bubble.className = "sp-bubble"; bubble.hidden = true; bubble.dir = "auto";
  let front = imgA, back = imgB, cur = null, clipTimer = null, pending = null, pos = { x: 0, y: 0 }, flip = false, zz = null;
  /* clips are fetched once into memory; every play gets a fresh object URL, so the animation starts from its first frame at once (no re-download) */
  const blobs = {};
  function preload(name) { if (!blobs[name]) blobs[name] = fetch(IMG + name + ".webp").then((r) => r.blob()).catch(() => { delete blobs[name]; return null; }); return blobs[name]; }
  const dur = (name) => { const m = META && META[name]; return m ? (m.n / m.fps) * 1000 : 3000; };
  function layout(name, img) {
    const m = META[name]; if (!m) return;
    const w = m.w * SIZE, h = m.h * SIZE, ax = m.anchor[0] * SIZE, ay = m.anchor[1] * SIZE;
    // each image keeps its own clip's size; it is placed so its feet (anchor) land on the root origin
    img.style.width = w + "px"; img.style.height = h + "px"; img.style.left = (-ax) + "px"; img.style.top = (-ay) + "px";
    bird.style.width = w + "px"; bird.style.height = h + "px"; bird.style.left = "0"; bird.style.top = "0";
    bird.style.transformOrigin = "0 0";
  }
  function place() { root.style.transform = `translate(${Math.round(pos.x)}px,${Math.round(pos.y)}px)`; placeBubble(); }
  /* which way each clip was drawn: l = looks left, r = looks right, f = faces the viewer. The bird is mirrored when the clip's
     own direction differs from where it should be looking (`facing`), so its front is always toward what it's attending to. */
  const FACE = { idle: "l", fly: "l", sulky: "l", hi: "r", sleep: "f" /* never mirrored: the zzz in the clip would read backwards */, point: "r", bow: "r", thumbs: "r", walk: "r",
    pop: "l",   // whole clip mirrored as one piece (a mid-clip turn looked like it changed its mind halfway)
    tilt: "r", wake: "f", hop: "f", teacher: "f", heart: "f", cry: "f", hurt: "f" };
  let facing = "r", clipFace = "l", turnTimer = null;
  function applyFlip() { flip = clipFace !== "f" && clipFace !== facing; bird.classList.toggle("sp-flip", flip); }
  function startFacing(name) {   // the clip's own direction, with a mid-clip turn when it has one
    clearTimeout(turnTimer); const f = FACE[name] || "l";
    if (typeof f === "string") { clipFace = f; return; }
    clipFace = f.start; turnTimer = setTimeout(() => { if (cur === name) { clipFace = f.then; applyFlip(); } }, dur(name) * f.at);
  }
  function setFacing(d) { facing = d === "l" ? "l" : "r"; applyFlip(); }
  /* show a clip. still=true keeps the last frame after it ends. Returns a promise that resolves when the clip ends (loops: right away). */
  function play(name, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      if (!META || !META[name]) { resolve(true); return; }
      clearTimeout(clipTimer);
      if (pending) { const r = pending; pending = null; r(false); }   // the clip that was playing is cut short → its promise says so
      const m = META[name], same = cur === name && !front.src.includes("_end.webp");
      cur = name; if (!m.loop) pending = resolve;
      const swap = async () => {
        const blob = await preload(name); if (cur !== name) return;   // another clip was asked for meanwhile
        layout(name, back);
        const old = back.dataset.url; back.src = blob ? URL.createObjectURL(blob) : IMG + name + ".webp?r=" + Date.now(); back.dataset.url = blob ? back.src : "";
        if (old) URL.revokeObjectURL(old);
        back.onload = () => {
          if (cur !== name) return;
          startFacing(name); applyFlip(); back.classList.remove("sp-off"); front.classList.add("sp-off");
          const o = front; front = back; back = o;
          if (!m.loop) clipTimer = setTimeout(() => { if (cur === name) { front.onload = null; front.src = IMG + name + "_end.png"; } if (pending === resolve) pending = null; resolve(true); }, dur(name) - 40);   // onload cleared: the still must not re-run the swap and bring the other image back
          else resolve(true);
        };
      };
      if (same && m.loop) { resolve(true); return; }
      swap();
    });
  }
  function sleepZ(on) {
    if (zz) { zz.remove(); zz = null; }
    if (!on) return;
    zz = document.createElement("div"); zz.style.cssText = "position:absolute;left:60%;top:-8px";
    zz.innerHTML = '<span class="sp-zz">z</span><span class="sp-zz z2" style="left:8px;font-size:19px">z</span><span class="sp-zz z3" style="left:17px;font-size:23px">Z</span>';
    bird.appendChild(zz);
  }
  /* fly (whole bird on an arc) to a screen point where the feet should land */
  let flying = null;
  /* abort a flight in progress: the bird stays where it is, and whoever awaited that flight gets `false` so it stops its flow
     instead of carrying on (highlighting, talking) somewhere the bird never arrived */
  function stopFlight() { if (!flying) return; cancelAnimationFrame(flying.raf); const r = flying.resolve; flying = null; r(false); }
  function flyTo(x, y) {
    return new Promise((resolve) => {
      stopFlight();
      const from = { ...pos }, dx = x - from.x, dy = y - from.y, dist = Math.hypot(dx, dy);
      if (dist < 4) { pos = { x, y }; place(); resolve(true); return; }
      if (REDUCED) { pos = { x, y }; place(); resolve(true); return; }
      setFacing(dx > 0 ? "r" : "l");                   // look where it's flying
      play("fly", { squash: false });
      const D = Math.min(1600, 500 + dist * 1.6), t0 = performance.now(), lift = Math.min(90, 30 + dist * 0.25);
      const step = (now) => {
        const k = Math.min(1, (now - t0) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        pos = { x: from.x + dx * e, y: from.y + dy * e - Math.sin(Math.PI * k) * lift }; place();
        if (k < 1) flying.raf = requestAnimationFrame(step); else { flying = null; resolve(true); }
      };
      flying = { raf: requestAnimationFrame(step), resolve };
    });
  }
  /* ---------- bubble ---------- */
  function placeBubble() {
    if (bubble.hidden) return;
    const m = META && META[cur]; const h = m ? m.h * SIZE : 100, w = m ? m.w * SIZE : 100, ax = m ? m.anchor[0] * SIZE : 50;
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight, vw = innerWidth, vh = innerHeight;
    let left = pos.x - 30, top = pos.y - h - bh - 14, up = false;
    if (top < 8) { top = pos.y + 12; up = true; }
    // 🎯 while pointing at something, the bubble must not cover it: go above it, else below it, else beside the bird
    if (targetEl) {
      const r = visRect(targetEl), birdTop = pos.y - h;
      const above = Math.min(r.top, birdTop) - bh - 12, below = Math.max(r.bottom, pos.y) + 12;
      const head = Math.max(pos.y, r.top + Math.min(r.height, 110)) + 12;   // a tall target: at least its top ~110 px stay visible
      if (above >= 8) { top = above; up = false; }
      else if (below + bh <= vh - 8) { top = below; up = true; }
      else if (head + bh <= vh - 8) { top = head; up = true; }
      else { top = Math.max(8, vh - bh - 8); up = true; }
      left = r.left + r.width / 2 - bw / 2;
    }
    left = Math.max(8, Math.min(left, vw - bw - 8));
    // …and never the sparrow itself: if the bubble would sit on the bird, move it to the other side of the bird
    const bx0 = pos.x - ax, bx1 = bx0 + w, by0 = pos.y - h, by1 = pos.y;
    if (left < bx1 && left + bw > bx0 && top < by1 && top + bh > by0) {
      if (by0 - bh - 10 >= 8) { top = by0 - bh - 10; up = false; }
      else if (by1 + 10 + bh <= vh - 8) { top = by1 + 10; up = true; }
      else { left = bx1 + 8 <= vw - bw - 8 ? bx1 + 8 : Math.max(8, bx0 - bw - 8); }
    }
    bubble.style.left = left + "px"; bubble.style.top = top + "px"; bubble.classList.toggle("sp-up", up);
    bubble.style.setProperty("--sp-tail", Math.max(14, Math.min(bw - 26, (targetEl ? visRect(targetEl).left + visRect(targetEl).width / 2 : pos.x) - left - 6)) + "px");
    void w; void ax;
  }
  function say(html, opts) {
    opts = opts || {};
    html = String(html).replace(/\{MP\}/g, window.NXS_MP || "MP");   // the stats site's name only on the officer page (Sherry 2026-11-10: never on public pages)
    bubble.innerHTML = html; bubble.hidden = false; placeBubble();
    if (opts.foot !== false) {
      const f = document.createElement("div"); f.className = "sp-foot";
      f.innerHTML = `<span></span><button type="button" class="sp-hide">${esc(t("hide"))}</button>`;
      f.querySelector(".sp-hide").onclick = () => turnOff();
      bubble.appendChild(f);
    }
  }
  let redraw = null;   // how to draw the open bubble again (used when the language changes while it is open)
  const hush = () => { clearTimeout(bubbleTimer); redraw = null; bubble.hidden = true; bubble.innerHTML = ""; };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- on/off ---------- */
  let toggleBtn = null;
  /* hidden = nothing keeps running (no idle flights / naps while out of sight); shown again = back on its perch on the Ask AI button.
     The page's own start (main site / officer page / tool page) runs only the first time — a second run would stack its loops. */
  let booted = false;
  function turnOff() { ls.set(LS, "off"); clearTimeout(idleTimer); cancelStep(); stopFlight(); hush(); clearTarget(); tour = null; busy = false; sleepZ(false); state = "off"; root.hidden = true; showToggle(true); }
  function turnOn() {
    ls.set(LS, "on"); showToggle(false);
    [300, 900, 2000].forEach((ms) => setTimeout(() => { if (!root.hidden && !flying && !tour && !targetEl) { pos = perchPoint(); place(); } }, ms));   // the tap can move the Ask AI button (browser bar sliding in) → settle on it again
    if (!booted) { (IS_OFFICER ? startOfficer : IS_TOOL ? startTool : start)(); return; }
    stopFlight(); clearTarget(); root.hidden = false; pos = perchPoint(); place(); faceIn(); state = "menu"; play("idle", { squash: false });
    if (!IS_OFFICER && !IS_TOOL) armIdle();
  }
  function showToggle(show) {
    let bar = document.querySelector(".top-btns");
    if (!bar) { bar = document.querySelector(".sp-toggle-bar") || Object.assign(document.body.appendChild(document.createElement("div")), { className: "sp-toggle-bar" }); }
    if (!toggleBtn) { toggleBtn = document.createElement("button"); toggleBtn.className = "theme-toggle sp-toggle"; toggleBtn.type = "button"; toggleBtn.textContent = "🐦"; toggleBtn.onclick = turnOn; bar.prepend(toggleBtn); }
    if (bar.classList.contains("sp-toggle-bar")) { const f = fab(), r = f && f.getBoundingClientRect(); bar.style.left = r ? Math.round(r.left) + "px" : ""; bar.style.bottom = r ? Math.round(innerHeight - r.top + 8) + "px" : ""; }   // just above the Ask AI button, where the sparrow stands (it used to sit half under that button)
    toggleBtn.title = t("show"); toggleBtn.setAttribute("aria-label", t("show")); toggleBtn.hidden = !show;
  }

  /* ---------- where things are ---------- */
  const fab = () => document.querySelector(".ai-fab");
  /* 🪶 room at the end of the page for the Ask AI button + the sparrow sitting on it, so the last buttons of a page can always be
     scrolled up out from under them (Armada: "find a way to click buttons without lil sparrow blocking") */
  function reserveRoom() {
    const f = fab(); let h = 0;
    if (f && !root.hidden) { const r = f.getBoundingClientRect(); if (r.top > innerHeight / 2) h = Math.round(innerHeight - r.top + 96); }   // button in the lower half: its height + the bird
    else if (f) { const r = f.getBoundingClientRect(); if (r.top > innerHeight / 2) h = Math.round(innerHeight - r.top + 12); }
    document.documentElement.style.setProperty("--sp-reserve", Math.min(Math.max(h, 0), 260) + "px");
  }
  // officer page only for now (the main site follows once Sparrow says 上線)
  if (/officer-/.test(location.pathname)) { document.body.classList.add("sp-room"); addEventListener("resize", reserveRoom); setInterval(reserveRoom, 1500); setTimeout(reserveRoom, 300); }
  function perchPoint() {   // feet on the top edge of the Ask AI button
    const f = fab(); if (!f) return { x: 60, y: innerHeight - 70 };
    const r = f.getBoundingClientRect(); return { x: r.left + Math.min(r.width - 24, 34), y: r.top + 3 };
  }
  // the part of an element that is on screen (a long list scrolled half-way must not send the sparrow off the top)
  /* the top strip hidden under the phone's status bar / notch when the site runs as an installed app (CSS env(safe-area-inset-top)) */
  const safeTop = () => { const v = parseFloat(getComputedStyle(root).getPropertyValue("--sp-sat")); if (v > 0) return v; return navigator.standalone ? 54 : 0; };   // installed iOS app without viewport-fit=cover: the bar still sits over the top ~54px
  function visRect(el) { const r = el.getBoundingClientRect(), top = Math.max(r.top, 56 + safeTop()), bottom = Math.min(r.bottom, innerHeight - 8); return { left: r.left, right: r.right, width: r.width, top, bottom, height: Math.max(0, bottom - top) }; }
  function pointAt(el) {   // land next to an element (right side when there is room, else left); the whole bird always stays on screen
    const r = visRect(el), m = META[cur] || META.idle, w = m.w * SIZE, h = m.h * SIZE, minY = safeTop() + h + 8;
    const right = r.right + 8 + w < innerWidth - 8, left = r.left - 8 - w > 8;
    const cx = r.left + r.width / 2, clampX = (x) => Math.max(w * 0.6 + 4, Math.min(innerWidth - w * 0.6 - 4, x));   // the whole bird stays on screen whichever way it faces
    const sideY = Math.max(minY, Math.min(innerHeight - 10, r.top + Math.min(r.height, 60) + h * 0.3));
    if (right) return { x: clampX(r.right + 10 + w * 0.45), y: sideY, side: "r", cx };
    if (left) return { x: clampX(r.left - 10 - w * 0.45), y: sideY, side: "l", cx };
    return { x: clampX(r.left + Math.min(r.width - w * 0.5, w * 0.55)), y: Math.max(minY, r.top - 6), side: "top", cx };   // no room beside it: stand on its top edge
  }
  let targetEl = null;
  const clearTarget = () => { if (targetEl) targetEl.classList.remove("sp-target"); targetEl = null; };
  function highlight(el) { clearTarget(); targetEl = el; el.classList.add("sp-target"); }

  /* ---------- main-site behaviour ---------- */
  let state = "off", idleTimer = null, busy = false;
  const IDLE_MS = 30000;
  function armIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(async () => {
      if (busy) { armIdle(); return; }
      busy = true; clearTarget(); hush();
      await goHome(); const c = play("sulky"); say(esc(t("sulky")), { foot: false });   // says it while turning away, and stays sulking until it dozes off
      await c; await wait(1400); hush(); await play("sleep"); sleepZ(true); state = "sleep"; busy = false;
    }, IDLE_MS);
  }
  const faceIn = () => setFacing(perchPoint().x < innerWidth / 2 ? "r" : "l");   // perched at the left edge → look right, into the page (not at the wall)
  async function goHome() { const p = perchPoint(); if (Math.hypot(p.x - pos.x, p.y - pos.y) > 6) { if (!(await flyTo(p.x, p.y))) return false; } faceIn(); await play("idle", { squash: false }); return true; }
  async function greet() {
    busy = true; clearTarget(); sleepZ(false);
    await goHome(); const hi = play("hi");
    if (ls.get("nxs-sparrow-toured")) { state = "menu"; busy = false; armIdle(); if (await hi) play("idle", { squash: false }); return; }   // tour already done here: just a wave, no question
    // 1️⃣ "Hi! Want a quick tour of this page?" → 👀 Yes = page tour · No thanks = the help menu below
    const ask = () => say(`<b>${esc(t("tourQ"))}</b><div class="sp-opts"><button type="button" class="sp-main" data-a="ptour">${esc(t("tourYes"))}</button><button type="button" data-a="pno">${esc(t("tourNo"))}</button></div>`);
    ask(); redraw = ask;
    state = "menu"; busy = false; armIdle();
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { if (state === "menu" && !busy) hush(); }, 6000);   // 6 s, then tuck away until tapped
    if (await hi) play("idle", { squash: false });
  }
  /* 2️⃣ the help menu (after "No thanks", or ‹ Back from a tour list) */
  function helpMenu(head) {
    const menu = () => say(`<b>${esc(t(head || "greet2"))}</b><div class="sp-opts"><button type="button" class="sp-main" data-a="page">${esc(t("page"))}</button><button type="button" data-a="how">${esc(t("how"))}</button><button type="button" data-a="none">${esc(t("none"))}</button></div>`);
    menu(); redraw = menu; state = "menu"; armIdle(); clearTimeout(bubbleTimer);
  }
  let bubbleTimer = null;
  // taps inside the bubble stay inside it: nothing behind gets them, and a tap also stops the bubble's auto-hide
  ["pointerdown", "touchstart", "mousedown"].forEach((ev) => bubble.addEventListener(ev, (e) => { e.stopPropagation(); clearTimeout(bubbleTimer); }, { passive: true }));
  bubble.addEventListener("click", (e) => e.stopPropagation());
  bubble.addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-a]"); if (!b || busy) return;
    const a = b.dataset.a; busy = true; armIdle();
    if (a === "page") {
      hush(); if (window.NXSAI) NXSAI.open();
      const c = play("point"); say(esc(t("pageA"))); state = "page"; busy = false; if (await c) play("idle", { squash: false }); return;
    } else if (a === "how") {
      hush(); if (window.NXSAI) { NXSAI.open(); addAISection(); const sec = document.querySelector(".sp-ai-sec"); if (sec) sec.scrollIntoView({ block: "center" }); }
      const c = play("teacher"); state = "how"; busy = false;
      const sec = document.querySelector(".sp-ai-sec"); if (sec) { await wait(300); const p = pointAt(sec); if (!(await flyTo(p.x, p.y))) return; setFacing(p.side === "r" || (p.side === "top" && p.x > p.cx) ? "l" : "r"); highlight(sec); say(esc(t("howA")), { foot: false }); clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { hush(); clearTarget(); goHome(); /* nothing more to show → back to the perch, out of the way */ }, 4000); }
      if (await c) play("idle", { squash: false }); return;
    } else if (a === "tour") {
      busy = false; runTour(b.dataset.t); return;
    } else if (a === "menu" || a === "pno") {
      busy = false; helpMenu(); return;
    } else if (a === "ptour") {
      busy = false; runTour("page"); return;
    } else if (a === "otq") {
      busy = false; await officerTopTour();
      // tour done → straight on to the next choice, like the main site: the tab tours
      const more = () => say(`<b>${esc(t("obDone"))}</b><div class="sp-opts"><button type="button" class="sp-main" data-a="otn">${esc(t("how"))}</button><button type="button" data-a="hush">${esc(t("tourNo"))}</button></div>`);
      more(); redraw = more; clearTimeout(bubbleTimer); return;
    } else if (a === "otn") {
      busy = false; hush(); officerMenu(); return;
    } else if (a === "hush") {
      busy = false; hush(); return;
    } else if (a === "none") {
      const c = play("point"); say(esc(t("noneA"))); state = "menu"; busy = false; if (await c) play("idle", { squash: false }); return;
    }
    busy = false;
  });

  /* ---------- guided tours ("how do I use…") ---------- */
  function tourMenu() {
    const items = [["site", tt("site")], ["tmr", tt("tmr")], ["rem", tt("rem")]];
    if (typeof GUIDES !== "undefined" && GUIDES["install-app"] && !standalone()) items.push(["inst", tt("inst")]);
    say(`<b>${esc(tt("pick"))}</b><div class="sp-opts">${items.map(([k, l]) => `<button type="button" class="sp-main" data-a="tour" data-t="${k}">${esc(l)}</button>`).join("")}<button type="button" data-a="menu">${esc(tt("back"))}</button></div>`);
    redraw = tourMenu;
  }
  let tour = null;
  const q = (sel, root) => (root || document).querySelector(sel);
  const visible = (el) => el && el.offsetParent !== null && el.getBoundingClientRect().height > 0;
  async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await wait(120); } return null; }
  /* go to an element: scroll it into view, fly next to it, highlight, explain. Buttons: Next / Done + Stop. Resolves "next" | "stop". */
  let stepResolve = null;   // the open step's "Next / Stop" promise, so a tab change can end the tour
  /* scroll so that el's top sits `top` px below the viewport top (null = centre it), in whichever box scrolls it; then wait until it has stopped moving */
  async function scrollToEl(el, top) {
    const scroller = (() => { for (let n = el.parentElement; n; n = n.parentElement) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 4) return n; } return null; })();
    const r = el.getBoundingClientRect();
    const tall = r.height > innerHeight * 0.45;   // a long table / list: its top just under the bird, not in the middle
    const want = top == null ? (tall ? r.top - Math.min(innerHeight * 0.28, 190) : r.top - Math.max(8, (innerHeight - Math.min(r.height, innerHeight * 0.6)) / 2)) : r.top - top;
    const beh = REDUCED ? "auto" : "smooth";
    try {
      if (scroller) { const sr = scroller.getBoundingClientRect(), inner = r.top - sr.top; scroller.scrollTo({ top: scroller.scrollTop + inner - (top == null ? Math.max(8, (sr.height - Math.min(r.height, sr.height * 0.6)) / 2) : Math.max(8, top - sr.top)), behavior: beh }); }
      else window.scrollTo({ top: scrollY + want, behavior: beh });
    } catch (e) { el.scrollIntoView({ block: top == null ? "center" : "start" }); }
    let last = null; for (let i = 0; i < 25; i++) { await wait(60); const y = Math.round(el.getBoundingClientRect().top); if (y === last) break; last = y; }
    // sideways too: a target inside a strip that scrolls left/right (the calendar) is centred in that strip — not just peeking in at the edge
    let hs = null; for (let n = el.parentElement; n; n = n.parentElement) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 4) { hs = n; break; } }
    if (hs) {
      const r2 = el.getBoundingClientRect(), hr = hs.getBoundingClientRect(), rtl = getComputedStyle(hs).direction === "rtl";
      // wider than the strip (a whole table row): show its start (the name column), not its middle
      const want = r2.width >= hr.width - 4 ? hs.scrollLeft + (rtl ? r2.right - hr.right : r2.left - hr.left) : hs.scrollLeft + (r2.left - hr.left) - (hr.width - r2.width) / 2;
      if (Math.abs(want - hs.scrollLeft) > 2) { try { hs.scrollTo({ left: want, behavior: beh }); } catch (e) {} let lx = null; for (let i = 0; i < 20; i++) { await wait(60); const x = Math.round(el.getBoundingClientRect().left); if (x === lx) break; lx = x; } }
    }
  }
  /* wait up to ms while something is being pointed at: ends early when that thing disappears (the page moved on) or the step was cancelled */
  async function showFor(ms) { const g = stepGen, t0 = Date.now(); while (Date.now() - t0 < ms) { await wait(150); if (g !== stepGen || (targetEl && !shown(targetEl))) return false; } return true; }
  let stepGen = 0;   // bumped by every cancel: a step that was scrolling or flying when cancelled notices and stops, instead of finishing somewhere odd
  function cancelStep() { stepGen++; stopFlight(); if (stepResolve) { const r = stepResolve; stepResolve = null; r("stop"); } }
  async function step(el, text, last) {
    cancelStep(); const g = stepGen;
    if (el) {
      for (let d = el.closest("details:not([open])"); d; d = d.parentElement && d.parentElement.closest("details:not([open])")) d.open = true;   // inside a folded section → unfold it
      const m0 = META[cur] || META.idle, tall = el.getBoundingClientRect().height > innerHeight * 0.4;
      // one scroll, worked out in advance (a second scroll on top of a smooth one cancels it and leaves the bird somewhere odd):
      // short targets go to the middle; tall ones get their top edge below room for the bird and its bubble, so the bubble never covers them
      await scrollToEl(el, tall ? safeTop() + m0.h * SIZE + 200 : null); if (g !== stepGen) return "stop"; const p = pointAt(el); if (!(await flyTo(p.x, p.y)) || g !== stepGen) return "stop"; setFacing(p.side === "r" || (p.side === "top" && p.x > p.cx) ? "l" : "r"); highlight(el); placeBubble(); }
    const c = play(el ? "point" : "teacher");
    return new Promise((resolve) => {
      stepResolve = resolve;
      const draw = () => {
        say(`<div>${esc(typeof text === "function" ? text() : text)}</div><div class="sp-opts"><button type="button" class="sp-main" data-s="next">${esc(last ? tt("done") : tt("next"))}</button><button type="button" data-s="stop">${esc(tt("stop"))}</button></div>`, { foot: false });
        bubble.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => { stepResolve = null; redraw = null; resolve(b.dataset.s); });
        redraw = draw;
      };
      draw();
      c.then((ok) => { if (ok) play("idle", { squash: false }); });
    });
  }
  function offerTour(other) {
    const draw = () => say(`<b>${esc(tt("also").replace("{x}", tt(other)))}</b><div class="sp-opts"><button type="button" class="sp-main" data-a="tour" data-t="${other}">${esc(tt("alsoYes"))}</button><button type="button" data-a="hush">${esc(tt("alsoNo"))}</button></div>`);
    draw(); redraw = draw; clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { if (!busy) hush(); }, 8000);
  }
  /* ⏰ the timers / reminders walkthrough, one step per control (the form is opened, filled a little and closed again as it goes) */
  const TM_STEPS = [
    { s: ".ai-head button", k: "tm01" },
    { s: ".tm-view .tm-top [data-a=chat]", k: "tm02", pre: () => window.NXSTimers && NXSTimers.show(true) },
    { s: ".tm-view .tm-note", k: "tm03" },
    { s: ".tm-view .tm-fix", k: "tm03b" },
    { s: ".tm-view [data-a=cloudnow], .tm-view .tm-note a.tm-btn", k: "tm04" },
    { s: ".tm-view .tm-quick", k: "tm05" },
    { s: "#tmAdd [data-a=add]", k: "tm06" },
    { s: "#tmAdd .tm-cats", k: "tm07", pre: () => clickQ("#tmAdd [data-a=add]") },
    { s: () => { const b = Q("#tmAdd [data-sub]"); return b && b.parentElement; }, k: "tm08", pre: () => clickQ("#tmAdd [data-cat=train]") },
    { s: "#tmAdd [data-row]", k: "tm10", pre: () => clickQ("#tmAdd [data-sub]") },
    { s: "#tmAdd [data-a=na]", k: "tm09" },
    { s: "#tmAdd [data-a=help]", k: "tm11", pre: () => clickQ("#tmAdd [data-cat=build]") },
    { s: "#tmAdd [data-a=save]", k: "tm12" },
    { s: "#tmAdd [data-ap=at]", k: "tm13", pre: async () => { clickQ("#tmAdd [data-cat=appt]"); await wait(300); clickQ("#tmAdd [data-sub]"); } },
    { s: "#tmList .tm-row", k: "tm14", pre: () => clickQ("#tmAdd [data-a=cancel]") },
    { s: ".tm-view .tm-sg", k: "tm15" },
    { s: ".tm-view .tm-alerts > b", k: "tm16" },
    { s: ".tm-view .tm-alerts [data-al]", k: "tm17" },
    { s: ".tm-view .tm-alerts [data-before]", k: "tm18" },
    { s: ".tm-view .tm-alerts a[href*=bear]", k: "tm19" },
    { s: ".tm-view .tm-alerts [data-a=admin]", k: "tm20" }, { s: ".tm-view .tm-adm-per", k: "tm22" },
    { s: ".tm-page [data-ib=clear]", k: "tm21" },
  ];
  /* 🧭 the buttons every page has (some only show in the installed app; missing ones are skipped) — keep in step with the AI's SITE FEATURES block */
  const SITE_STEPS = [{ s: "#langRow", k: "si01" }, { s: "#copyUrlBtn", k: "si02" }, { s: "#reloadBtn", k: "si03" }, { s: "#themeToggle", k: "si04" }, { s: ".ai-fab", k: "si05" }];
  /* 👀 quick tour of the page you're on: the 🏠 Home page or a guide. Missing parts are skipped. */
  /* top bar first (🔗 ↻ 📋 light/dark, announcement ticker, languages, guide menus), then the page itself, top to bottom; 💬 Ask AI last */
  const TOP_STEPS = [{ s: "#navTrio", k: "nv01" }, { s: "#copyUrlBtn", k: "si02" }, { s: "#reloadBtn", k: "si03" }, { s: "#officerBtn", k: "si06" }, { s: "#themeToggle", k: "si04" }, { s: "#annTicker", k: "si07" }, { s: "#annTicker", k: "nv02" }, { s: "#colBox", k: "nv03" }, { s: "#langRow", k: "si01" }, { s: "#guideRow", k: "h05" }, { s: "#ggResearch", k: "rs01" }];
  const HOME_STEPS = TOP_STEPS.concat([{ s: "#doc .today-card:not(.month-card)", k: "h01" }, { s: "#dailyHint", k: "h02" }, { s: "#monthCal", k: "h03" }, { s: "#kingdomSoon", k: "h03k" }, { s: "#doc .ann-board", k: "h04" }, { s: ".ai-fab", k: "h07" }]);
  const GUIDE_STEPS = TOP_STEPS.concat([{ s: "#doc .doc-title", k: "g01" }, { s: "#doc h3.section-h", k: "g02" }, { s: "#doc .gen-card, #doc .hc-card", k: "g03" }, { s: "#doc .callout", k: "g04" }, { s: "#doc #sec-core-rules", k: "g08" }, { s: "#doc .spot-app", k: "g07" }, { s: ".ai-fab", k: "g06" }]);
  const tmText = (st) => st.k === "tm03" && isIOS && !standalone() ? tt("tm03ios") : tt(st.k);
  async function runTour(id, only) {
    if (busy) return; busy = true; ["point", "teacher", "fly", "idle"].forEach(preload); hush(); clearTarget(); tour = id; clearTimeout(idleTimer);
    const ai = window.NXSAI, tm = window.NXSTimers, panel = ai && ai.panel;
    const end = async () => { clearTarget(); tour = null; busy = false; try { clickQ("#tmAdd [data-a=cancel]"); } catch (e) {} await goHome(); hush(); state = "menu"; armIdle(); };
    if (id === "inst") {
      hush(); if (panel) panel.hidden = true;
      if (typeof switchGuide === "function") switchGuide("install-app");
      const title = await waitFor(() => q("#doc .doc-title"), 3000);
      await step(title, () => tt("inst1"), true); await end(); return;
    }
    if (id === "page") {
      hush(); if (panel) panel.hidden = true;
      const g = (location.hash.match(/^#\/[\w-]+\/([\w-]+)/) || [])[1], home = !g || g === "recent-events";
      try { window.scrollTo({ top: 0 }); } catch (e) {} await wait(250);
      const r = await walk(home ? HOME_STEPS : GUIDE_STEPS, (st) => tt(st.k)); await end();
      if (!r.stopped) ls.set("nxs-sparrow-toured", "1");   // finished once on this device → the greeting stops offering it (a member, 2026-11-27: "I have completed it, she still asks"); tapping the sparrow still does
      if (!r.stopped) helpMenu("tourDone");   // tour done → straight on to the menu: 🔎 Find a page · 🎓 How do I use… · 🤔 Neither
      return;
    }
    if (id === "site") { hush(); if (panel) panel.hidden = true; try { window.scrollTo({ top: 0 }); } catch (e) {} await wait(250); await walk(SITE_STEPS, (st) => tt(st.k)); await end(); return; }
    if (!ai || !tm) { await end(); return; }
    ai.open(); await wait(250);
    let steps = only || TM_STEPS;
    if (id === "rem" && !only) { tm.show(true); await wait(400); steps = TM_STEPS.slice(TM_STEPS.findIndex((st) => st.k === "tm16")); }
    const r = await walk(steps, tmText);
    await end();
    if (!r.stopped && !only) offerTour(id === "rem" ? "tmr" : "rem");
  }
  /* the chat panel scrolls on its own: keep the sparrow and the ring on the element */
  setInterval(() => { if (tour && targetEl && !flying && !pinched()) { const p = pointAt(targetEl); if (Math.hypot(p.x - pos.x, p.y - pos.y) > 3) { pos = { x: p.x, y: p.y }; place(); } } }, 120);
  /* 👀 watchdog: the thing being pointed at disappeared (panel closed, tab switched, guide closed) while the sparrow was waiting
     there → drop the step and fly home instead of staying put next to nothing. Only while idle or waiting for Next, never mid-flow. */
  let lostSince = 0, lastPerch = null;
  const shown = (el) => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.closest("[hidden]"); };   // scrolled out of view still counts as there
  // hold still while the page is pinch-zoomed (every measurement is off until it's back to 1×) or while someone is typing (the keyboard squeezes the viewport)
  const typing = () => { const a = document.activeElement; if (!a || !a.isConnected || !(a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable)) return false;
    const r = a.getBoundingClientRect(); return r.width > 0 && r.height > 0; };   // a box that was just re-drawn away (✓ pressed, table refreshed) no longer counts as typing
  const zoomed = () => !!window.visualViewport && Math.abs(visualViewport.scale - 1) > 0.02;
  const pinched = () => zoomed() || typing();
  let stuckSince = 0;
  setInterval(async () => {
    if (root.hidden || flying || state === "off" || zoomed()) return;
    // the keyboard opening / closing moves the Ask AI button: when idle, the bird simply stays glued to it (snap, no flight), typing or not
    if (typing()) { if (!tour && !targetEl && !busy) { const h = perchPoint(); if (Math.hypot(h.x - pos.x, h.y - pos.y) > 1) { pos = h; place(); faceIn(); } } return; }
    // asleep, or nothing going on but still "busy" for a while (a clip that never finished) → it belongs on the Ask AI button: snap back
    if (!tour && !targetEl && bubble.hidden && (state === "sleep" || busy)) {
      const h = perchPoint(), d = Math.hypot(h.x - pos.x, h.y - pos.y);
      if (d <= 1) { stuckSince = 0; return; }
      stuckSince = stuckSince || Date.now(); if (Date.now() - stuckSince < (state === "sleep" ? 600 : 4000)) return; stuckSince = 0;
      if (state !== "sleep") busy = false;
      pos = h; place(); faceIn(); return;
    }
    stuckSince = 0;
    if (state === "sleep") return;
    if (targetEl && (stepResolve || !busy)) {
      if (shown(targetEl)) { lostSince = 0; return; }
      lostSince = lostSince || Date.now(); if (Date.now() - lostSince < 500) return; lostSince = 0;
      cancelStep(); clearTarget(); hush(); tour = null; busy = false; if (state !== "menu" && state !== "how") state = "menu"; await goHome(); if (!IS_OFFICER && !IS_TOOL) armIdle();
      return;
    }
    // idle with nothing to point at but away from the perch → go home (a small drift, e.g. the browser bar changing height, is just corrected in place)
    if (!busy && !tour && !targetEl && bubble.hidden) {
      const h = perchPoint(), d = Math.hypot(h.x - pos.x, h.y - pos.y), stable = lastPerch && Math.abs(lastPerch.x - h.x) < 1 && Math.abs(lastPerch.y - h.y) < 1; lastPerch = h;
      if (!stable) return;   // the button itself is still moving (bounce, toolbar) → wait for it to settle, then follow
      if (d > 40) await goHome(); else if (d > 1) { pos = h; place(); faceIn(); }
    }
  }, 300);

  /* 🐦 "Show me how to…" inside the AI chat greeting: one button per tour; the AI's answers can also carry [label](tour:id) links */
  function addAISection() {
    const g = document.getElementById("aiGreet"); if (!g || g.querySelector(".sp-ai-sec")) return;
    const items = [["site", tt("site")], ["tmr", tt("tmr")], ["rem", tt("rem")]];
    if (typeof GUIDES !== "undefined" && GUIDES["install-app"] && !standalone()) items.push(["inst", tt("inst")]);
    const d = document.createElement("div"); d.className = "sp-ai-sec";
    d.innerHTML = `<div class="ai-grp">🐦 ${esc(t("how").replace(/^🎓\s*/, ""))}</div><div class="ai-chips">${items.map(([k, l]) => `<button type="button" class="ai-chip" data-tour="${k}">${esc(l)}</button>`).join("")}</div>`;
    const hint = g.querySelector(".ai-hint"); if (hint) hint.before(d); else g.appendChild(d);
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-tour]"); if (!b) return; e.preventDefault(); if (window.NXSAI && NXSAI.panel) NXSAI.panel.hidden = true; runTour(b.dataset.tour); });
  window.addEventListener("nxs-ai-lang", () => { const s2 = document.querySelector(".sp-ai-sec"); if (s2) s2.remove(); addAISection(); });

  /* ---------- stand-alone tool pages: Bear Hunt calculator, KvK trade-off calculator, KvK points planner, booking guide, squad guide ---------- */
  const PAGE = (location.pathname.match(/(bear-calculator|kvk-calculator|kvk-optimizer|booking-guide|squad-guide)\.html/) || [])[1] || null;
  const TOOL = {
    en: {
      bc01: "← Guides takes you back to the site; the box next to it switches this page's language.",
      bc02: "Two calculators: 🐻 Bear Hunt and 🪓 Viking Vengeance. Tap one to switch; your numbers are kept for both.",
      bc03: "Your troops: type how many infantry, cavalry and archers you have, by tier. The totals are added up for you.",
      bc04: "Your squad size: the size of one squad without heroes. Below: the Deployment Capacity Boost item you use and the Marshal position.",
      bc05: "Valora: pick the level of Savage Advantage — each level adds 3,000 to your own squad in Bear Hunt.",
      bc06: "How many squads: whether you open a rally yourself, and how many more you send. − and ＋ change the number. If you open one, pick how it is filled: like the others, at your own ratio, or with 1 infantry only.",
      bc07: "One card per squad: the big % of each troop type is what you set in the game; the troop count is under it. − and ＋ set how many heroes that squad carries.",
      bc08: "How much of your troops the squads use. Red means the plan needs more than you have.",
      bc09: "⚙️ Fine tuning: the shares used and the most troops in one squad.",
      bc10: "📋 Copy puts the squads on your clipboard, one line each, ready for chat.",
      bc11: "🔗 copies the link to the tab that is open. Send it to someone and it opens on that tab.",
      kc01: "中文 / EN switch the language.",
      kc02: "Step 1: pick the event — Officer Project A / B, Armament Competition 1 / 2, Strongest Governor, Alliance Brawl. Ratio = KvK points lost per event point; lower is cheaper.",
      kc03: "For Strongest Governor and Alliance Brawl also pick the day — each day has its own points, thresholds and rewards.",
      kc04: "Your Town Center level picks the right thresholds and reward amounts.",
      kc05: "Step 2: what you plan to spend — one row per resource that scores, cheapest first. Type the quantity; event points and KvK points update as you go.",
      kc06: "Step 3: milestone rewards — the threshold from your game screen, then each reward and its amount; a card turns green when your score reaches it. + Add reward adds a row, × removes it.",
      kc07: "Step 4: expected rank adds the ranking reward (gems, speedups, keys) — only counted from 4,000 points.",
      kc08: "1 gem = ? KvK pts: how gems are valued — roulette + shards, roulette only, or not at all.",
      kc09: "The result: event score, KvK points lost, rewards worth and the net — green = worth it, red = you lose KvK points. Below: milestones reached, what you get, and the cheapest way to the next milestone.",
      kc10: "Clear this event resets spend, thresholds, rewards and rank for this event only.",
      kp01: "Language, and Back to the KvK guide.",
      kp02: "Step 1: Personal total (only the total matters) or Daily push (items that score on several days go to the day you want to push).",
      kp03: "Daily push: the minimum points per day. Days without a target get no 'Can use' items; all empty = spread evenly.",
      kp04: "Speedups by type, as d / h / m. Will use = you'd spend them anyway; Can use = fine to spend for points. The boxes 1–5 show which days they score on.",
      kp05: "Resources: Truegold, Mithril, gear, hero shards, roulette, emblems, manuscripts, taming marks, charm / pet / gear scores — each with its points and days. Will use and Can use again.",
      kp06: "Troops (Day 4): the tier you train and how many; Promote only scores the difference between tiers.",
      kp07: "Step 4: score items level by level — Governor Charm, pets, Governor Gear, Mastery Forging. Add rows From → To × pieces; 'What I have' stops counting when a material runs out; → Will use / → Can use writes the score into step 2.",
      kp08: "The result: points per day with a bar (will use / can use / target), whether each day reaches its target, and what 'Can use' was left unused.",
      kp09: "Clear all empties every field; the mode stays.",
      bk01: "Language, and Back to the KvK guide; the screenshots change language too.",
      bk02: "Pick the position: Chief Minister (construction / research / training +10%) or Noble Advisor (training +50%, capacity +200). Steps 4–5 change with it.",
      bk03: "1 — on the city screen tap Events, top right.",
      bk04: "2 — the Castle Battle tab (the castle icon), then 3 — Details next to Appointment.",
      bk05: "4 — in the Ministers tab, tap the position you want.",
      bk06: "5 — pick a slot and tap the button on the right to book it; the small button next to the date switches local time ⇄ UTC. To cancel, open the same window again.",
      bk07: "Tips: one booking per position at a time; each slot shows how many players already applied.",
      sq01: "Language, and Back to the guides.",
      sq02: "1 — tap your avatar (top left), 2 — Squad at the bottom, 3 — Formations in Troops Preview.",
      sq03: "4 — tap the hero cards and pick the heroes for this squad.",
      sq04: "5 — if a troop COUNT was given, type the exact number on each row; if only a RATIO, tap the ratio button at the bottom and enter the percentages.",
      sq05: "6 — Save, pick the slot and name it; 7 — save by Troop Quantity (count) or Troop Ratio (it scales with your troops); 8 — Confirm.",
      sq06: "Tips: the lock on the last slot means it still has to be unlocked; Even fills all three types equally; Withdraw all clears the slot.", ask: "Want me to walk you through this page?", yes: "🐦 Show me", no: "No thanks",
      },
    zh: {
      bc01: "← 指南 會帶你回到網站；旁邊的方塊可以切換這個頁面的語言。",
      bc02: "兩個計算機：🐻 狩獵巨熊 和 🪓 維京人的掠奪。點一下切換；兩邊填的數字都會留著。",
      bc03: "你的兵力：依等級填你有多少步兵、騎兵和弓兵。合計會自動加好。",
      bc04: "你的部隊容量：一支部隊沒有英雄時的容量。下面選你用的出征部隊數量提升道具，有統帥職位就勾起來。",
      bc05: "維拉：選「人數優勢」的等級——每一級讓你自己在狩獵巨熊的部隊多 3,000。",
      bc06: "幾支部隊：你自己開不開集結，另外再派幾支。用 − 和 ＋ 改數量。自己開的話，選它怎麼放：跟其他部隊一樣、用自己的比例，或只放 1 個步兵。",
      bc07: "每支部隊一張卡片：大字的 % 就是你在遊戲裡要設的比例，下面是兵數。用 − 和 ＋ 設定這支部隊帶幾位英雄。",
      bc08: "這些部隊用掉你多少兵。變紅代表這個配置需要的兵比你有的多。",
      bc09: "⚙️ 細部調整：使用的比例、以及一支部隊最多放多少兵。",
      bc10: "📋 複製 會把各部隊放到剪貼簿，每支一行，可以直接貼到聊天。",
      bc11: "🔗 會複製目前這個分頁的連結。傳給別人，打開就是這個分頁。",
      kc01: "中文 / EN 切換語言。",
      kc02: "步驟 1：選活動——官員計畫 A / B、軍備競賽 1 / 2、最強總督、聯盟亂鬥。比值 = 每 1 活動分要犧牲的 KvK 分數；越低越划算。",
      kc03: "最強總督和聯盟亂鬥還要選日期——每一天有自己的分數、門檻和獎勵。",
      kc04: "你的城鎮中心等級會決定正確的門檻和獎勵數量。",
      kc05: "步驟 2：你打算花費的東西——每種能得分的資源一列，最便宜的在前。輸入數量；活動分數和 KvK 分數會隨著更新。",
      kc06: "步驟 3：里程碑獎勵——從你的遊戲畫面抄下門檻，再填每項獎勵和數量；分數達到時卡片會變綠。+ 新增獎勵 會加一列，× 會移除。",
      kc07: "步驟 4：預期排名會加上排名獎勵（寶石、加速、鑰匙）——只有 4,000 分以上才計算。",
      kc08: "1 寶石 = ? KvK 分：寶石怎麼估值——轉盤 + 碎片、只算轉盤，或完全不算。",
      kc09: "結果：活動分數、損失的 KvK 分數、獎勵價值和淨值——綠色 = 划算，紅色 = 你會損失 KvK 分數。下方：已達成的里程碑、你會拿到什麼，以及到下一個里程碑最便宜的方法。",
      kc10: "清除此活動 只會重設這個活動的花費、門檻、獎勵和排名。",
      kp01: "語言，以及 返回 KvK 指南。",
      kp02: "步驟 1：個人總分（只看總分）或每日衝刺（能在多天得分的項目會分配到你想衝的那一天）。",
      kp03: "每日衝刺：每天最少要的分數。沒有目標的日子不會分到「可用」的項目；全部留空 = 平均分配。",
      kp04: "各類加速，以 d / h / m 填寫。會用 = 你反正都會用掉；可用 = 為了分數用掉也沒關係。1–5 的方框顯示它們在哪幾天得分。",
      kp05: "資源：黃金、秘銀、裝備、英雄碎片、轉盤、徽章、手稿、馴獸印記、魅力 / 寵物 / 裝備分數——每項都有自己的分數和日期。同樣分成 會用 和 可用。",
      kp06: "部隊（第 4 天）：你訓練的等級和數量；晉升只計算等級之間的差額。",
      kp07: "步驟 4：逐級計分的項目——總督魅力、寵物、總督裝備、精通鍛造。新增 從 → 到 × 件數 的列；「我擁有的」會在某種材料用完時停止計算；→ 會用 / → 可用 會把分數寫進步驟 2。",
      kp08: "結果：每天的分數和一條長條（會用 / 可用 / 目標）、每天是否達到目標，以及哪些「可用」的項目沒用到。",
      kp09: "全部清除 會清空每個欄位；模式會保留。",
      bk01: "語言，以及 返回 KvK 指南；截圖也會跟著切換語言。",
      bk02: "選職位：首席大臣（建造 / 研究 / 訓練 +10%）或貴族顧問（訓練 +50%，容量 +200）。步驟 4–5 會隨之改變。",
      bk03: "1 — 在城市畫面點右上角的 活動。",
      bk04: "2 — 城堡之戰分頁（城堡圖示），然後 3 — 任命旁邊的 詳情。",
      bk05: "4 — 在大臣分頁，點你想要的職位。",
      bk06: "5 — 選一個時段，點右邊的按鈕預約；日期旁邊的小按鈕可以切換當地時間 ⇄ UTC。要取消的話，再打開同一個視窗。",
      bk07: "小提醒：每個職位同時只能預約一個；每個時段都會顯示已經有多少玩家申請。",
      sq01: "語言，以及 返回指南。",
      sq02: "1 — 點你的頭像（左上角），2 — 底部的 部隊，3 — 部隊預覽裡的 編隊。",
      sq03: "4 — 點英雄卡片，選這支部隊的英雄。",
      sq04: "5 — 如果給的是部隊「數量」，在每一列輸入確切的數字；如果只給了「比例」，點底部的比例按鈕並輸入百分比。",
      sq05: "6 — 儲存，選位置並命名；7 — 以部隊數量（數目）或部隊比例（會隨你的部隊規模縮放）儲存；8 — 確認。",
      sq06: "小提醒：最後一格的鎖表示它還需要解鎖；平均 會把三種兵種填成一樣；全部撤回 會清空該格。", ask: "要我帶你看這一頁嗎？", yes: "🐦 帶我看", no: "不用了",
      },
    ko: {
      bc01: "← 가이드 를 누르면 사이트로 돌아가. 옆의 상자는 이 페이지의 언어를 바꿔.",
      bc02: "계산기가 두 개야: 🐻 자이언트 베어 사냥 과 🪓 바이킹의 약탈. 눌러서 바꿔. 양쪽에 적은 숫자는 그대로 남아.",
      bc03: "네 병력: 보병, 기병, 궁병이 얼마나 있는지 등급별로 적어. 합계는 자동으로 계산돼.",
      bc04: "네 부대 수용량: 영웅 없는 부대 하나의 수용량이야. 아래에서 쓰는 출정 수용량 증가 아이템을 고르고, 원수 직위가 있으면 체크해.",
      bc05: "베라: 수적 우위 레벨을 골라 — 레벨마다 자이언트 베어 사냥에서 네 부대가 3,000 늘어나.",
      bc06: "부대 수: 집결을 직접 여는지, 그리고 몇 개를 더 보내는지야. − 와 ＋ 로 숫자를 바꿔. 직접 열면 어떻게 채울지 골라: 다른 부대와 같게, 내가 정한 비율로, 또는 보병 1명만.",
      bc07: "부대마다 카드 하나야: 크게 보이는 % 가 게임에서 설정할 비율이고, 그 아래가 병력 수야. − 와 ＋ 로 그 부대의 영웅 수를 정해.",
      bc08: "부대들이 네 병력을 얼마나 쓰는지야. 빨간색이면 가진 것보다 더 많이 필요하다는 뜻이야.",
      bc09: "⚙️ 세부 조정: 쓰는 비율, 부대 하나의 최대 병력이야.",
      bc10: "📋 복사 를 누르면 부대가 한 줄씩 클립보드에 들어가. 바로 채팅에 붙일 수 있어.",
      bc11: "🔗 는 지금 열려 있는 탭의 링크를 복사해. 다른 사람에게 보내면 그 탭으로 열려.",
      kc01: "中文 / EN 으로 언어를 바꿔.",
      kc02: "1단계: 이벤트 고르기. 관리 프로젝트 A / B, 군비 경쟁 1 / 2, 최강 총독, 연맹 난투. 비율 = 이벤트 1점당 잃는 KvK 점수야. 낮을수록 싸.",
      kc03: "최강 총독과 연맹 난투는 날짜도 골라야 해. 날마다 점수, 기준, 보상이 달라.",
      kc04: "네 타운 센터 레벨에 맞는 기준과 보상 수량이 골라져.",
      kc05: "2단계: 쓸 계획인 것. 점수가 되는 자원마다 한 줄씩, 싼 것부터야. 수량을 적으면 이벤트 점수와 KvK 점수가 바로 바뀌어.",
      kc06: "3단계: 단계 보상. 게임 화면의 기준을 적고, 보상마다 종류와 수량을 적어. 점수가 기준에 닿으면 카드가 초록색이 돼. + 보상 추가 는 줄을 더하고, × 는 지워.",
      kc07: "4단계: 예상 순위는 순위 보상 (보석, 가속, 열쇠) 을 더해 줘. 4,000점부터만 계산돼.",
      kc08: "보석 1 = ? KvK 점: 보석을 어떻게 값을 매길지야. 룰렛 + 조각, 룰렛만, 아니면 안 세기.",
      kc09: "결과: 이벤트 점수, 잃는 KvK 점수, 보상 가치, 그리고 순이익이야. 초록 = 할 만함, 빨강 = KvK 점수를 잃어. 아래에는 도달한 단계, 받는 것, 다음 단계까지 가장 싼 방법이 있어.",
      kc10: "이 이벤트 지우기 는 이 이벤트의 소비, 기준, 보상, 순위만 초기화해.",
      kp01: "언어, 그리고 KvK 가이드로 돌아가기 야.",
      kp02: "1단계: 개인 총점 (총점만 중요함) 또는 일일 푸시 (여러 날에 점수가 되는 항목은 네가 밀고 싶은 날로 가).",
      kp03: "일일 푸시: 하루 최소 점수야. 목표가 없는 날에는 '써도 됨' 항목이 안 들어가. 전부 비우면 = 고르게 나눠.",
      kp04: "종류별 가속, d / h / m 으로 적어. 쓸 것 = 어차피 쓸 것, 써도 됨 = 점수 때문에 써도 괜찮은 것. 1–5 상자는 어느 날에 점수가 되는지 보여 줘.",
      kp05: "자원: 순금, 미스릴, 장비, 영웅 조각, 룰렛, 문장, 필사본, 조련 표식, 매력 / 펫 / 장비 점수. 각각 점수와 날짜가 있어. 여기도 쓸 것 과 써도 됨 이야.",
      kp06: "병력 (4일차): 훈련하는 등급과 수야. 승급은 등급 간 차이만 점수가 돼.",
      kp07: "4단계: 레벨별로 점수가 되는 항목이야. 총독 매력, 펫, 총독 장비, 숙련 단조. 시작 → 끝 × 개수 로 줄을 추가해. '내가 가진 것' 은 재료가 떨어지면 계산을 멈춰. → 쓸 것 / → 써도 됨 은 점수를 2단계에 적어 줘.",
      kp08: "결과: 날짜별 점수와 막대 (쓸 것 / 써도 됨 / 목표), 날마다 목표에 닿는지, 그리고 '써도 됨' 중 안 쓴 게 뭔지야.",
      kp09: "전체 지우기 는 모든 칸을 비워. 모드는 그대로야.",
      bk01: "언어, 그리고 KvK 가이드로 돌아가기 야. 스크린샷도 같이 언어가 바뀌어.",
      bk02: "직위 고르기: 재상 (건설 / 연구 / 훈련 +10%) 또는 귀족 고문 (훈련 +50%, 수용량 +200). 4–5단계가 그에 따라 바뀌어.",
      bk03: "1 — 도시 화면에서 오른쪽 위의 이벤트 를 눌러.",
      bk04: "2 — 성 전투 탭 (성 아이콘), 그다음 3 — 임명 옆의 상세 를 눌러.",
      bk05: "4 — 대신 탭에서 원하는 직위를 눌러.",
      bk06: "5 — 시간대를 고르고 오른쪽 버튼을 눌러서 예약해. 날짜 옆의 작은 버튼은 현지 시간 ⇄ UTC 를 바꿔. 취소하려면 같은 창을 다시 열어.",
      bk07: "팁: 직위마다 한 번에 예약 하나만 돼. 시간대마다 이미 몇 명이 신청했는지 보여.",
      sq01: "언어, 그리고 가이드로 돌아가기 야.",
      sq02: "1 — 아바타 (왼쪽 위) 를 누르고, 2 — 아래의 부대, 3 — 병력 미리보기의 편성 을 눌러.",
      sq03: "4 — 영웅 카드를 눌러서 이 부대의 영웅을 골라.",
      sq04: "5 — 병력 수가 주어졌으면 줄마다 정확한 숫자를 적어. 비율만 주어졌으면 아래의 비율 버튼을 누르고 퍼센트를 넣어.",
      sq05: "6 — 저장 을 누르고 칸을 고른 뒤 이름을 붙여. 7 — 병력 수량 (수) 또는 병력 비율 (네 병력에 맞춰 늘어남) 로 저장해. 8 — 확인.",
      sq06: "팁: 마지막 칸의 자물쇠는 아직 해금해야 한다는 뜻이야. 균등 은 세 병종을 똑같이 채워. 전부 철수 는 칸을 비워.", ask: "이 페이지를 안내해 줄까요?", yes: "🐦 보여줘", no: "괜찮아",
      },
    de: {
      bc01: "← Guides bringt dich zurück zur Seite; das Feld daneben wechselt die Sprache dieser Seite.",
      bc02: "Zwei Rechner: 🐻 Bärenjagd und 🪓 Wikinger-Rache. Tippe, um zu wechseln; deine Zahlen bleiben für beide erhalten.",
      bc03: "Deine Truppen: Trag ein, wie viel Infanterie, Kavallerie und Bogenschützen du hast, nach Stufe. Die Summen werden für dich berechnet.",
      bc04: "Deine Schwadrongröße: die Größe einer Schwadron ohne Helden. Darunter: der Deployment Capacity Boost, den du nutzt, und die Position Marschall.",
      bc05: "Valora: Wähle die Stufe von Vorteil des Wilden — jede Stufe gibt deiner eigenen Schwadron bei der Bärenjagd 3.000 dazu.",
      bc06: "Wie viele Schwadronen: ob du selbst eine Rally eröffnest und wie viele du zusätzlich schickst. − und ＋ ändern die Zahl. Wenn du eine eröffnest, wähle, wie sie gefüllt wird: wie die anderen, in deinem eigenen Verhältnis oder nur mit 1 Infanterie.",
      bc07: "Eine Karte pro Schwadron: Die großen % je Truppentyp stellst du im Spiel ein; darunter steht die Truppenzahl. − und ＋ legen fest, wie viele Helden die Schwadron hat.",
      bc08: "Wie viel von deinen Truppen die Schwadronen brauchen. Rot heißt: Der Plan braucht mehr, als du hast.",
      bc09: "⚙️ Feineinstellung: die verwendeten Anteile, und die meisten Truppen in einer Schwadron.",
      bc10: "📋 Kopieren legt die Schwadronen in deine Zwischenablage, eine Zeile pro Schwadron, fertig für den Chat.",
      bc11: "🔗 kopiert den Link zum geöffneten Tab. Schick ihn jemandem, und er öffnet sich auf diesem Tab.",
      kc01: "中文 / EN wechseln die Sprache.",
      kc02: "Schritt 1: Wähl das Event — Offiziersprojekt A / B, Rüstungswettbewerb 1 / 2, Stärkster Gouverneur, Allianz-Schlägerei. Verhältnis = verlorene KvK-Punkte pro Event-Punkt; niedriger ist günstiger.",
      kc03: "Bei Stärkster Gouverneur und Allianz-Schlägerei wähl auch den Tag — jeder Tag hat eigene Punkte, Schwellen und Belohnungen.",
      kc04: "Dein Stadtzentrum-Level wählt die richtigen Schwellen und Belohnungsmengen.",
      kc05: "Schritt 2: was du ausgeben willst — eine Zeile pro Ressource, die Punkte bringt, die günstigste zuerst. Tipp die Menge ein; Event-Punkte und KvK-Punkte aktualisieren sich dabei.",
      kc06: "Schritt 3: Meilenstein-Belohnungen — die Schwelle von deinem Spielbildschirm, dann jede Belohnung und ihre Menge; eine Karte wird grün, wenn dein Score sie erreicht. + Belohnung hinzufügen fügt eine Zeile hinzu, × entfernt sie.",
      kc07: "Schritt 4: Erwarteter Rang rechnet die Ranglisten-Belohnung dazu (Edelsteine, Beschleuniger, Schlüssel) — erst ab 4.000 Punkten gezählt.",
      kc08: "1 Edelstein = ? KvK-Pkt: wie Edelsteine bewertet werden — Roulette + Splitter, nur Roulette oder gar nicht.",
      kc09: "Das Ergebnis: Event-Score, verlorene KvK-Punkte, Wert der Belohnungen und das Netto — grün = lohnt sich, rot = du verlierst KvK-Punkte. Darunter: erreichte Meilensteine, was du bekommst, und der günstigste Weg zum nächsten Meilenstein.",
      kc10: "Dieses Event leeren setzt Ausgaben, Schwellen, Belohnungen und Rang nur für dieses Event zurück.",
      kp01: "Sprache, und Zurück zum KvK-Guide.",
      kp02: "Schritt 1: Persönliche Gesamtsumme (nur die Summe zählt) oder Tages-Push (Items, die an mehreren Tagen Punkte bringen, gehen auf den Tag, den du pushen willst).",
      kp03: "Tages-Push: die Mindestpunkte pro Tag. Tage ohne Ziel bekommen keine 'Kann nutzen'-Items; alle leer = gleichmäßig verteilt.",
      kp04: "Beschleuniger nach Typ, als d / h / m. Werde nutzen = die gibst du sowieso aus; Kann nutzen = darf für Punkte ausgegeben werden. Die Kästchen 1–5 zeigen, an welchen Tagen sie Punkte bringen.",
      kp05: "Ressourcen: Wahrgold, Mithril, Ausrüstung, Heldensplitter, Roulette, Embleme, Manuskripte, Zähmungsmarken, Charme- / Haustier- / Ausrüstungs-Scores — jeweils mit Punkten und Tagen. Wieder Werde nutzen und Kann nutzen.",
      kp06: "Truppen (Tag 4): die Stufe, die du trainierst, und wie viele; Befördern zählt nur die Differenz zwischen den Stufen.",
      kp07: "Schritt 4: Score-Items Level für Level — Gouverneurs-Charme, Haustiere, Gouverneursausrüstung, Meisterschmieden. Zeilen hinzufügen Von → Bis × Teile; 'Was ich habe' hört auf zu zählen, wenn ein Material ausgeht; → Werde nutzen / → Kann nutzen schreibt den Score in Schritt 2.",
      kp08: "Das Ergebnis: Punkte pro Tag mit einem Balken (werde nutzen / kann nutzen / Ziel), ob jeder Tag sein Ziel erreicht, und welche 'Kann nutzen'-Items ungenutzt blieben.",
      kp09: "Alles leeren leert jedes Feld; der Modus bleibt.",
      bk01: "Sprache, und Zurück zum KvK-Guide; die Screenshots wechseln die Sprache auch.",
      bk02: "Wähl die Position: Premierminister (Bauen / Forschung / Training +10%) oder Edler Berater (Training +50%, Kapazität +200). Die Schritte 4–5 ändern sich damit.",
      bk03: "1 — Tipp auf dem Stadtbildschirm oben rechts auf Events.",
      bk04: "2 — der Burgschlacht-Tab (das Burg-Symbol), dann 3 — Details neben Ernennung.",
      bk05: "4 — Tipp im Minister-Tab auf die Position, die du willst.",
      bk06: "5 — Wähl einen Slot und tipp rechts auf den Button, um ihn zu buchen; der kleine Button neben dem Datum wechselt Ortszeit ⇄ UTC. Zum Abbrechen öffnest du dasselbe Fenster noch mal.",
      bk07: "Tipps: eine Buchung pro Position gleichzeitig; jeder Slot zeigt, wie viele Spieler sich schon beworben haben.",
      sq01: "Sprache, und Zurück zu den Guides.",
      sq02: "1 — Tipp auf deinen Avatar (oben links), 2 — Trupp unten, 3 — Formationen in der Truppenvorschau.",
      sq03: "4 — Tipp auf die Heldenkarten und wähl die Helden für diesen Trupp.",
      sq04: "5 — Wenn eine Truppen-ANZAHL angegeben wurde, tipp in jede Zeile die genaue Zahl ein; wenn nur ein VERHÄLTNIS, tipp unten auf den Verhältnis-Button und gib die Prozente ein.",
      sq05: "6 — Speichern, Slot wählen und benennen; 7 — speichern nach Truppenanzahl (Anzahl) oder Truppenverhältnis (es skaliert mit deinen Truppen); 8 — Bestätigen.",
      sq06: "Tipps: Das Schloss am letzten Slot heißt, er muss noch freigeschaltet werden; Gleichmäßig füllt alle drei Typen gleich; Alle abziehen leert den Slot.", ask: "Soll ich dich durch diese Seite führen?", yes: "🐦 Zeig mir", no: "Nein danke",
      },
    fr: {
      bc01: "← Guides te ramène au site ; la case à côté change la langue de cette page.",
      bc02: "Deux calculateurs : 🐻 Chasse à l'Ours et 🪓 Vengeance Viking. Touche pour changer ; tes nombres sont gardés pour les deux.",
      bc03: "Tes troupes : indique combien d'infanterie, de cavalerie et d'archers tu as, par niveau. Les totaux sont calculés pour toi.",
      bc04: "La taille de ton escouade : la taille d'une escouade sans héros. En dessous : le Deployment Capacity Boost que tu utilises et le poste de Maréchal.",
      bc05: "Valora : choisis le niveau d'Avantage primitif — chaque niveau ajoute 3 000 à ta propre escouade à la Chasse à l'Ours.",
      bc06: "Combien d'escouades : si tu ouvres toi-même un ralliement, et combien tu en envoies en plus. − et ＋ changent le nombre. Si tu en ouvres un, choisis comment il est rempli : comme les autres, à ton propre ratio, ou avec 1 seule infanterie.",
      bc07: "Une carte par escouade : le grand % de chaque type de troupe est ce que tu règles dans le jeu ; le nombre de troupes est en dessous. − et ＋ règlent le nombre de héros de cette escouade.",
      bc08: "La part de tes troupes que les escouades utilisent. Rouge veut dire que le plan demande plus que ce que tu as.",
      bc09: "⚙️ Réglages fins : les parts utilisées, et le maximum de troupes dans une escouade.",
      bc10: "📋 Copier met les escouades dans ton presse-papiers, une ligne chacune, prêtes pour le chat.",
      bc11: "🔗 copie le lien de l'onglet ouvert. Envoie-le à quelqu'un et il s'ouvre sur cet onglet.",
      kc01: "中文 / EN changent la langue.",
      kc02: "Étape 1 : choisis l'événement — Projet d'officier A / B, Compétition d'armement 1 / 2, Gouverneur le plus fort, Bagarre d'alliances. Ratio = points KvK perdus par point d'événement ; plus bas, c'est moins cher.",
      kc03: "Pour Gouverneur le plus fort et Bagarre d'alliances, choisis aussi le jour — chaque jour a ses propres points, paliers et récompenses.",
      kc04: "Ton niveau de Centre-ville sélectionne les bons paliers et montants de récompense.",
      kc05: "Étape 2 : ce que tu comptes dépenser — une ligne par ressource qui rapporte des points, la moins chère d'abord. Tape la quantité ; les points d'événement et les points KvK se mettent à jour au fur et à mesure.",
      kc06: "Étape 3 : récompenses de palier — le palier depuis ton écran de jeu, puis chaque récompense et sa quantité ; une carte passe au vert quand ton score l'atteint. + Ajouter une récompense ajoute une ligne, × la supprime.",
      kc07: "Étape 4 : le rang attendu ajoute la récompense de classement (gemmes, accélérateurs, clés) — comptée seulement à partir de 4 000 points.",
      kc08: "1 gemme = ? pts KvK : comment les gemmes sont valorisées — roulette + fragments, roulette seule, ou pas du tout.",
      kc09: "Le résultat : score d'événement, points KvK perdus, valeur des récompenses et le net — vert = ça vaut le coup, rouge = tu perds des points KvK. En dessous : paliers atteints, ce que tu obtiens, et le chemin le moins cher vers le prochain palier.",
      kc10: "Effacer cet événement réinitialise les dépenses, paliers, récompenses et rang pour cet événement seulement.",
      kp01: "Langue, et Retour au guide KvK.",
      kp02: "Étape 1 : Total personnel (seul le total compte) ou Poussée par jour (les objets qui rapportent sur plusieurs jours vont au jour que tu veux pousser).",
      kp03: "Poussée par jour : le minimum de points par jour. Les jours sans objectif ne reçoivent aucun objet 'Peut utiliser' ; tout vide = réparti également.",
      kp04: "Accélérateurs par type, en d / h / m. Va utiliser = tu les dépenserais de toute façon ; Peut utiliser = ok à dépenser pour des points. Les cases 1–5 montrent quels jours ils rapportent.",
      kp05: "Ressources : Or véritable, Mithril, équipement, Fragments de héros, roulette, emblèmes, manuscrits, Marques de dressage, scores de charme / familier / équipement — chacun avec ses points et ses jours. Encore Va utiliser et Peut utiliser.",
      kp06: "Troupes (Jour 4) : le niveau que tu entraînes et combien ; Promouvoir ne compte que la différence entre les niveaux.",
      kp07: "Étape 4 : objets à score niveau par niveau — Charme du gouverneur, familiers, Équipement du gouverneur, Forge de maîtrise. Ajoute des lignes De → À × pièces ; 'Ce que j'ai' arrête de compter quand un matériau s'épuise ; → Va utiliser / → Peut utiliser écrit le score dans l'étape 2.",
      kp08: "Le résultat : points par jour avec une barre (va utiliser / peut utiliser / objectif), si chaque jour atteint son objectif, et ce qui est resté inutilisé en 'Peut utiliser'.",
      kp09: "Tout effacer vide chaque champ ; le mode reste.",
      bk01: "Langue, et Retour au guide KvK ; les captures d'écran changent de langue aussi.",
      bk02: "Choisis le poste : Premier ministre (construction / recherche / entraînement +10%) ou Conseiller noble (entraînement +50%, capacité +200). Les étapes 4–5 changent avec.",
      bk03: "1 — sur l'écran de la ville, touche Événements, en haut à droite.",
      bk04: "2 — l'onglet Bataille du château (l'icône de château), puis 3 — Détails à côté de Nomination.",
      bk05: "4 — dans l'onglet Ministres, touche le poste que tu veux.",
      bk06: "5 — choisis un créneau et touche le bouton à droite pour le réserver ; le petit bouton à côté de la date bascule heure locale ⇄ UTC. Pour annuler, rouvre la même fenêtre.",
      bk07: "Conseils : une réservation par poste à la fois ; chaque créneau montre combien de joueurs ont déjà postulé.",
      sq01: "Langue, et Retour aux guides.",
      sq02: "1 — touche ton avatar (en haut à gauche), 2 — Escouade en bas, 3 — Formations dans l'Aperçu des troupes.",
      sq03: "4 — touche les cartes de héros et choisis les héros pour cette escouade.",
      sq04: "5 — si une QUANTITÉ de troupes a été donnée, tape le nombre exact sur chaque ligne ; si seulement un RATIO, touche le bouton de ratio en bas et entre les pourcentages.",
      sq05: "6 — Enregistrer, choisis l'emplacement et nomme-le ; 7 — enregistre par Quantité de troupes (nombre) ou Ratio de troupes (ça s'adapte à tes troupes) ; 8 — Confirmer.",
      sq06: "Conseils : le cadenas sur le dernier emplacement veut dire qu'il doit encore être débloqué ; Équilibré remplit les trois types à égalité ; Tout retirer vide l'emplacement.", ask: "Je te guide sur cette page ?", yes: "🐦 Montre-moi", no: "Non merci",
      },
    pt: {
      bc01: "← Guias leva você de volta ao site; a caixa ao lado troca o idioma desta página.",
      bc02: "Duas calculadoras: 🐻 Caça ao Urso e 🪓 Vingança Viking. Toque para trocar; seus números ficam guardados nas duas.",
      bc03: "Suas tropas: digite quanta infantaria, cavalaria e arquearia você tem, por nível. Os totais são somados para você.",
      bc04: "O tamanho do seu esquadrão: o tamanho de um esquadrão sem heróis. Abaixo: o Impulso da Capacidade de Envio que você usa e o cargo de Marechal.",
      bc05: "Valora: escolha o nível de Vantagem Selvagem — cada nível soma 3.000 ao seu próprio esquadrão na Caça ao Urso.",
      bc06: "Quantos esquadrões: se você mesmo abre um rally e quantos mais você envia. − e ＋ mudam o número. Se abrir um, escolha como ele é preenchido: igual aos outros, na sua própria proporção ou só com 1 de infantaria.",
      bc07: "Um cartão por esquadrão: a % grande de cada tipo de tropa é o que você ajusta no jogo; a quantidade de tropas fica embaixo. − e ＋ definem quantos heróis esse esquadrão leva.",
      bc08: "Quanto das suas tropas os esquadrões usam. Vermelho quer dizer que o plano precisa de mais do que você tem.",
      bc09: "⚙️ Ajuste fino: as partes usadas, e o máximo de tropas em um esquadrão.",
      bc10: "📋 Copiar coloca os esquadrões na sua área de transferência, uma linha cada, prontos para o chat.",
      bc11: "🔗 copia o link da aba aberta. Envie para alguém e ele abre nessa aba.",
      kc01: "中文 / EN trocam o idioma.",
      kc02: "Passo 1: escolha o evento — Projeto de Oficial A / B, Competição de Armamento 1 / 2, Governador Mais Forte, Briga de Alianças. Proporção = pontos de KvK perdidos por ponto de evento; quanto menor, mais barato.",
      kc03: "Para Governador Mais Forte e Briga de Alianças, escolha também o dia — cada dia tem seus próprios pontos, limites e recompensas.",
      kc04: "O nível do seu Centro da Cidade escolhe os limites e as quantidades de recompensa certos.",
      kc05: "Passo 2: o que você planeja gastar — uma linha por recurso que pontua, do mais barato para o mais caro. Digite a quantidade; os pontos de evento e os pontos de KvK atualizam conforme você digita.",
      kc06: "Passo 3: recompensas por marco — o limite da sua tela do jogo, depois cada recompensa e sua quantidade; um cartão fica verde quando sua pontuação chega lá. + Adicionar recompensa adiciona uma linha, × remove.",
      kc07: "Passo 4: a classificação esperada adiciona a recompensa de ranking (gemas, aceleradores, chaves) — só conta a partir de 4.000 pontos.",
      kc08: "1 gema = ? pts de KvK: como as gemas são avaliadas — roleta + fragmentos, só roleta, ou nada.",
      kc09: "O resultado: pontuação do evento, pontos de KvK perdidos, valor das recompensas e o saldo — verde = vale a pena, vermelho = você perde pontos de KvK. Abaixo: marcos alcançados, o que você ganha e o caminho mais barato até o próximo marco.",
      kc10: "Limpar este evento zera gastos, limites, recompensas e classificação só deste evento.",
      kp01: "Idioma, e Voltar ao guia de KvK.",
      kp02: "Passo 1: Total pessoal (só o total importa) ou Empurrão diário (itens que pontuam em vários dias vão para o dia que você quer empurrar).",
      kp03: "Empurrão diário: o mínimo de pontos por dia. Dias sem meta não recebem itens de 'Posso usar'; todos vazios = distribuição igual.",
      kp04: "Aceleradores por tipo, em d / h / m. Vou usar = você gastaria de qualquer jeito; Posso usar = tudo bem gastar por pontos. As caixas 1–5 mostram em quais dias eles pontuam.",
      kp05: "Recursos: Adamante, Mithril, equipamento, fragmentos de herói, roleta, emblemas, manuscritos, marcas de domesticação, pontuações de encanto / pet / equipamento — cada um com seus pontos e dias. Vou usar e Posso usar de novo.",
      kp06: "Tropas (Dia 4): o nível que você treina e quantas; Promover só pontua a diferença entre os níveis.",
      kp07: "Passo 4: itens pontuados nível por nível — Encanto do Governador, pets, Equipamento do Governador, Forja de Maestria. Adicione linhas De → Para × peças; 'O que eu tenho' para de contar quando um material acaba; → Vou usar / → Posso usar escreve a pontuação no passo 2.",
      kp08: "O resultado: pontos por dia com uma barra (vou usar / posso usar / meta), se cada dia atinge a meta, e o que de 'Posso usar' ficou sem uso.",
      kp09: "Limpar tudo esvazia todos os campos; o modo fica.",
      bk01: "Idioma, e Voltar ao guia de KvK; as capturas de tela também mudam de idioma.",
      bk02: "Escolha a posição: Primeiro-Ministro (construção / pesquisa / treino +10%) ou Conselheiro Nobre (treino +50%, capacidade +200). Os passos 4–5 mudam conforme a escolha.",
      bk03: "1 — na tela da cidade, toque em Eventos, no canto superior direito.",
      bk04: "2 — a aba Batalha do Castelo (o ícone do castelo), depois 3 — Detalhes ao lado de Nomeação.",
      bk05: "4 — na aba Ministros, toque na posição que você quer.",
      bk06: "5 — escolha um horário e toque no botão à direita para reservar; o botãozinho ao lado da data alterna horário local ⇄ UTC. Para cancelar, abra a mesma janela de novo.",
      bk07: "Dicas: uma reserva por posição de cada vez; cada horário mostra quantos jogadores já se candidataram.",
      sq01: "Idioma, e Voltar aos guias.",
      sq02: "1 — toque no seu avatar (canto superior esquerdo), 2 — Esquadrão na parte de baixo, 3 — Formações em Prévia de Tropas.",
      sq03: "4 — toque nos cartões de herói e escolha os heróis deste esquadrão.",
      sq04: "5 — se foi dada uma QUANTIDADE de tropas, digite o número exato em cada linha; se foi só uma PROPORÇÃO, toque no botão de proporção na parte de baixo e insira as porcentagens.",
      sq05: "6 — Salvar, escolha o espaço e dê um nome; 7 — salve por Quantidade de Tropas (número) ou Proporção de Tropas (ela acompanha suas tropas); 8 — Confirmar.",
      sq06: "Dicas: o cadeado no último espaço significa que ele ainda precisa ser desbloqueado; Igualar preenche os três tipos por igual; Retirar tudo esvazia o espaço.", ask: "Quer que eu te guie nesta página?", yes: "🐦 Me mostra", no: "Não, obrigado",
      },
    es: {
      bc01: "← Guías te lleva de vuelta al sitio; la casilla de al lado cambia el idioma de esta página.",
      bc02: "Dos calculadoras: 🐻 Cacería del Oso y 🪓 Venganza vikinga. Toca para cambiar; tus números se guardan en las dos.",
      bc03: "Tus tropas: escribe cuánta infantería, caballería y arqueros tienes, por nivel. Los totales se suman por ti.",
      bc04: "El tamaño de tu escuadrón: el tamaño de un escuadrón sin héroes. Debajo: el Deployment Capacity Boost que usas y el cargo de Mariscal.",
      bc05: "Valora: elige el nivel de Ventaja salvaje — cada nivel suma 3,000 a tu propio escuadrón en la Cacería del Oso.",
      bc06: "Cuántos escuadrones: si abres tú un ataque conjunto y cuántos más envías. − y ＋ cambian el número. Si abres uno, elige cómo se llena: igual que los demás, con tu propia proporción o solo con 1 de infantería.",
      bc07: "Una tarjeta por escuadrón: el % grande de cada tipo de tropa es lo que pones en el juego; la cantidad de tropas está debajo. − y ＋ fijan cuántos héroes lleva ese escuadrón.",
      bc08: "Cuánto de tus tropas usan los escuadrones. Rojo significa que el plan necesita más de lo que tienes.",
      bc09: "⚙️ Ajuste fino: las proporciones usadas, y el máximo de tropas en un escuadrón.",
      bc10: "📋 Copiar pone los escuadrones en tu portapapeles, una línea cada uno, listos para el chat.",
      bc11: "🔗 copia el enlace de la pestaña abierta. Envíaselo a alguien y se abre en esa pestaña.",
      kc01: "中文 / EN cambian el idioma.",
      kc02: "Paso 1: elige el evento — Proyecto de Oficial A / B, Competencia de Armamento 1 / 2, Gobernador Más Fuerte, Reyerta de Alianzas. Proporción = puntos de KvK perdidos por punto de evento; más bajo es más barato.",
      kc03: "Para Gobernador Más Fuerte y Reyerta de Alianzas elige también el día — cada día tiene sus propios puntos, umbrales y recompensas.",
      kc04: "El nivel de tu Centro de la Ciudad elige los umbrales y las cantidades de recompensa correctos.",
      kc05: "Paso 2: lo que planeas gastar — una fila por recurso que da puntos, del más barato al más caro. Escribe la cantidad; los puntos de evento y los puntos de KvK se actualizan mientras escribes.",
      kc06: "Paso 3: recompensas por hito — el umbral de tu pantalla del juego, luego cada recompensa y su cantidad; una tarjeta se pone verde cuando tu puntaje lo alcanza. + Agregar recompensa añade una fila, × la elimina.",
      kc07: "Paso 4: el rango esperado añade la recompensa de clasificación (gemas, aceleradores, llaves) — solo cuenta a partir de 4,000 puntos.",
      kc08: "1 gema = ? pts de KvK: cómo se valoran las gemas — ruleta + fragmentos, solo ruleta, o nada.",
      kc09: "El resultado: puntaje del evento, puntos de KvK perdidos, valor de las recompensas y el neto — verde = vale la pena, rojo = pierdes puntos de KvK. Abajo: hitos alcanzados, lo que recibes y el camino más barato al siguiente hito.",
      kc10: "Borrar este evento reinicia gasto, umbrales, recompensas y rango solo de este evento.",
      kp01: "Idioma, y Volver a la guía de KvK.",
      kp02: "Paso 1: Total personal (solo importa el total) o Empuje diario (los ítems que dan puntos en varios días van al día que quieres empujar).",
      kp03: "Empuje diario: los puntos mínimos por día. Los días sin meta no reciben ítems de 'Puedo usar'; todos vacíos = reparto parejo.",
      kp04: "Aceleradores por tipo, en d / h / m. Voy a usar = los gastarías de todos modos; Puedo usar = está bien gastarlos por puntos. Las casillas 1–5 muestran en qué días dan puntos.",
      kp05: "Recursos: Oro Verdadero, Mithril, equipo, fragmentos de héroe, ruleta, emblemas, manuscritos, marcas de doma, puntajes de encanto / mascota / equipo — cada uno con sus puntos y días. Voy a usar y Puedo usar otra vez.",
      kp06: "Tropas (Día 4): el nivel que entrenas y cuántas; Promover solo da puntos por la diferencia entre niveles.",
      kp07: "Paso 4: ítems que puntúan nivel por nivel — Encanto del Gobernador, mascotas, Equipo del Gobernador, Forja de Maestría. Agrega filas De → A × piezas; 'Lo que tengo' deja de contar cuando se acaba un material; → Voy a usar / → Puedo usar escribe el puntaje en el paso 2.",
      kp08: "El resultado: puntos por día con una barra (voy a usar / puedo usar / meta), si cada día alcanza su meta, y qué de 'Puedo usar' quedó sin usar.",
      kp09: "Borrar todo vacía todos los campos; el modo se mantiene.",
      bk01: "Idioma, y Volver a la guía de KvK; las capturas de pantalla también cambian de idioma.",
      bk02: "Elige la posición: Primer Ministro (construcción / investigación / entrenamiento +10%) o Consejero Noble (entrenamiento +50%, capacidad +200). Los pasos 4–5 cambian según la elección.",
      bk03: "1 — en la pantalla de la ciudad toca Eventos, arriba a la derecha.",
      bk04: "2 — la pestaña Batalla del Castillo (el ícono del castillo), luego 3 — Detalles junto a Nombramiento.",
      bk05: "4 — en la pestaña Ministros, toca la posición que quieres.",
      bk06: "5 — elige un turno y toca el botón de la derecha para reservarlo; el botoncito junto a la fecha alterna hora local ⇄ UTC. Para cancelar, abre la misma ventana otra vez.",
      bk07: "Consejos: una reserva por posición a la vez; cada turno muestra cuántos jugadores ya se postularon.",
      sq01: "Idioma, y Volver a las guías.",
      sq02: "1 — toca tu avatar (arriba a la izquierda), 2 — Escuadrón abajo, 3 — Formaciones en Vista previa de Tropas.",
      sq03: "4 — toca las tarjetas de héroe y elige los héroes de este escuadrón.",
      sq04: "5 — si te dieron una CANTIDAD de tropas, escribe el número exacto en cada fila; si solo una PROPORCIÓN, toca el botón de proporción de abajo e ingresa los porcentajes.",
      sq05: "6 — Guardar, elige la ranura y ponle nombre; 7 — guarda por Cantidad de Tropas (número) o Proporción de Tropas (se ajusta a tus tropas); 8 — Confirmar.",
      sq06: "Consejos: el candado en la última ranura significa que todavía hay que desbloquearla; Igualar rellena los tres tipos por igual; Retirar todo vacía la ranura.", ask: "¿Te guío por esta página?", yes: "🐦 Muéstrame", no: "No, gracias",
      },
    tr: {
      bc01: "← Rehberler seni siteye geri götürür; yanındaki kutu bu sayfanın dilini değiştirir.",
      bc02: "İki hesaplayıcı: 🐻 Ayı Avı ve 🪓 Viking İntikamı. Değiştirmek için dokun; sayıların ikisi için de saklanır.",
      bc03: "Birliklerin: kaç piyade, süvari ve okçun olduğunu kademeye göre yaz. Toplamlar senin için hesaplanır.",
      bc04: "Ekip büyüklüğün: kahramansız bir ekibin büyüklüğü. Altında: kullandığın Deployment Capacity Boost ve Mareşal görevi.",
      bc05: "Valora: Vahşi Avantaj seviyesini seç — her seviye Ayı Avı'nda kendi ekibine 3.000 ekler.",
      bc06: "Kaç ekip: kendin seferberlik açıp açmadığın ve kaç tane daha gönderdiğin. − ve ＋ sayıyı değiştirir. Açıyorsan nasıl doldurulacağını seç: diğerleriyle aynı, kendi oranınla ya da yalnızca 1 piyadeyle.",
      bc07: "Her ekip için bir kart: her birlik türünün büyük % değeri oyunda ayarladığın orandır; birlik sayısı altındadır. − ve ＋ o ekibin kaç kahraman taşıdığını ayarlar.",
      bc08: "Ekiplerin birliklerinin ne kadarını kullandığı. Kırmızı, planın sahip olduğundan fazlasını istediği anlamına gelir.",
      bc09: "⚙️ İnce ayar: kullanılan oranlar, ve bir ekipteki en fazla birlik.",
      bc10: "📋 Kopyala ekipleri panona koyar, her biri tek satır, sohbete hazır.",
      bc11: "🔗 açık olan sekmenin bağlantısını kopyalar. Birine gönder, o sekmede açılır.",
      kc01: "中文 / EN dili değiştirir.",
      kc02: "Adım 1: etkinliği seç — Subay Projesi A / B, Silahlanma Yarışması 1 / 2, En Güçlü Vali, İttifak Kavgası. Oran = etkinlik puanı başına kaybedilen KvK puanı; düşük olan daha ucuzdur.",
      kc03: "En Güçlü Vali ve İttifak Kavgası için günü de seç — her günün kendi puanları, eşikleri ve ödülleri vardır.",
      kc04: "Şehir Merkezi seviyen doğru eşikleri ve ödül miktarlarını belirler.",
      kc05: "Adım 2: harcamayı planladıkların — puan kazandıran her kaynak için bir satır, en ucuz önce. Miktarı yaz; etkinlik puanları ve KvK puanları anında güncellenir.",
      kc06: "Adım 3: kilometre taşı ödülleri — oyun ekranındaki eşik, sonra her ödül ve miktarı; puanın eşiğe ulaşınca kart yeşile döner. + Ödül ekle bir satır ekler, × kaldırır.",
      kc07: "Adım 4: beklenen sıralama, sıralama ödülünü ekler (mücevher, hızlandırıcılar, anahtarlar) — yalnızca 4.000 puandan itibaren sayılır.",
      kc08: "1 mücevher = ? KvK puanı: mücevherlerin nasıl değerlendiği — rulet + parçalar, yalnızca rulet ya da hiç.",
      kc09: "Sonuç: etkinlik puanı, kaybedilen KvK puanı, ödüllerin değeri ve net — yeşil = değer, kırmızı = KvK puanı kaybedersin. Altta: ulaşılan kilometre taşları, ne alacağın ve bir sonraki kilometre taşına en ucuz yol.",
      kc10: "Bu etkinliği temizle yalnızca bu etkinliğin harcama, eşik, ödül ve sıralamasını sıfırlar.",
      kp01: "Dil ve KvK rehberine dön.",
      kp02: "Adım 1: Kişisel toplam (yalnızca toplam önemli) ya da Günlük itiş (birden fazla günde puan veren eşyalar, itmek istediğin güne gider).",
      kp03: "Günlük itiş: gün başına en az puan. Hedefi olmayan günlere 'Kullanılabilir' eşya verilmez; hepsi boşsa = eşit dağıtılır.",
      kp04: "Türe göre hızlandırıcılar, d / h / m olarak. Kullanacağım = zaten harcayacakların; Kullanılabilir = puan için harcanması sorun olmayanlar. 1–5 kutuları hangi günlerde puan verdiklerini gösterir.",
      kp05: "Kaynaklar: Gerçek Altın, Mithril, ekipman, Kahraman Parçaları, rulet, amblemler, el yazmaları, Evcilleştirme İşaretleri, cazibe / evcil hayvan / ekipman puanları — her biri puanı ve günleriyle. Yine Kullanacağım ve Kullanılabilir.",
      kp06: "Birlikler (4. Gün): eğittiğin kademe ve kaç tane; Terfi yalnızca kademeler arasındaki farkı puanlar.",
      kp07: "Adım 4: seviye seviye puan veren eşyalar — Vali Cazibesi, evcil hayvanlar, Vali Ekipmanı, Ustalık Dövmesi. Satır ekle: Başlangıç → Bitiş × parça; 'Elimdekiler' bir malzeme bitince saymayı durdurur; → Kullanacağım / → Kullanılabilir puanı 2. adıma yazar.",
      kp08: "Sonuç: gün başına puanlar bir çubukla (kullanacağım / kullanılabilir / hedef), her günün hedefine ulaşıp ulaşmadığı ve hangi 'Kullanılabilir' eşyaların kullanılmadan kaldığı.",
      kp09: "Tümünü temizle her alanı boşaltır; mod kalır.",
      bk01: "Dil ve KvK rehberine dön; ekran görüntüleri de dil değiştirir.",
      bk02: "Makamı seç: Başbakan (inşaat / araştırma / eğitim +10%) ya da Soylu Danışman (eğitim +50%, kapasite +200). 4–5. adımlar buna göre değişir.",
      bk03: "1 — şehir ekranında sağ üstteki Etkinlikler'e dokun.",
      bk04: "2 — Kale Savaşı sekmesi (kale simgesi), sonra 3 — Atama'nın yanındaki Detaylar.",
      bk05: "4 — Bakanlar sekmesinde istediğin makama dokun.",
      bk06: "5 — bir slot seç ve rezerve etmek için sağdaki düğmeye dokun; tarihin yanındaki küçük düğme yerel saat ⇄ UTC arasında geçiş yapar. İptal için aynı pencereyi yeniden aç.",
      bk07: "İpuçları: aynı anda makam başına bir rezervasyon; her slot kaç oyuncunun başvurduğunu gösterir.",
      sq01: "Dil ve Rehberlere dön.",
      sq02: "1 — avatarına dokun (sol üst), 2 — alttaki Birlik, 3 — Birlik Önizleme'de Düzenler.",
      sq03: "4 — kahraman kartlarına dokun ve bu Birlik için kahramanları seç.",
      sq04: "5 — bir asker SAYISI verildiyse her satıra tam sayıyı yaz; yalnızca ORAN verildiyse alttaki oran düğmesine dokun ve yüzdeleri gir.",
      sq05: "6 — Kaydet, slotu seç ve adlandır; 7 — Asker Sayısı (sayı) ya da Asker Oranı (birliklerinle ölçeklenir) ile kaydet; 8 — Onayla.",
      sq06: "İpuçları: son slottaki kilit, henüz açılması gerektiğini gösterir; Eşit üç türü de eşit doldurur; Tümünü geri çek slotu boşaltır.", ask: "Bu sayfayı adım adım göstereyim mi?", yes: "🐦 Göster", no: "Gerek yok",
      },
    id: {
      bc01: "← Panduan membawamu kembali ke situs; kotak di sebelahnya mengganti bahasa halaman ini.",
      bc02: "Dua kalkulator: 🐻 Bear Hunt dan 🪓 Viking Vengeance. Ketuk untuk berpindah; angkamu tersimpan untuk keduanya.",
      bc03: "Pasukanmu: ketik berapa infanteri, kavaleri, dan pemanah yang kamu miliki, per tingkat. Totalnya dijumlahkan untukmu.",
      bc04: "Ukuran skuadmu: ukuran satu skuad tanpa pahlawan. Di bawahnya: Deployment Capacity Boost yang kamu pakai dan posisi Marshal.",
      bc05: "Valora: pilih level Savage Advantage — tiap level menambah 3.000 ke skuadmu sendiri di Bear Hunt.",
      bc06: "Berapa skuad: apakah kamu membuka reli sendiri, dan berapa lagi yang kamu kirim. − dan ＋ mengubah angkanya. Kalau kamu membuka reli, pilih cara mengisinya: sama seperti yang lain, dengan rasiomu sendiri, atau hanya 1 infanteri.",
      bc07: "Satu kartu per skuad: % besar tiap jenis pasukan adalah yang kamu atur di game; jumlah pasukan ada di bawahnya. − dan ＋ mengatur jumlah pahlawan di skuad itu.",
      bc08: "Berapa banyak pasukanmu yang dipakai skuad-skuad itu. Merah berarti rencananya butuh lebih dari yang kamu punya.",
      bc09: "⚙️ Penyetelan halus: porsi yang dipakai, dan pasukan terbanyak dalam satu skuad.",
      bc10: "📋 Salin menaruh skuad-skuad itu ke clipboard-mu, satu baris tiap skuad, siap untuk chat.",
      bc11: "🔗 menyalin tautan tab yang sedang terbuka. Kirim ke seseorang dan tautan itu terbuka di tab tersebut.",
      kc01: "中文 / EN mengganti bahasa.",
      kc02: "Langkah 1: pilih event — Proyek Perwira A / B, Kompetisi Persenjataan 1 / 2, Gubernur Terkuat, Pertarungan Aliansi. Rasio = poin KvK yang hilang per poin event; makin rendah makin murah.",
      kc03: "Untuk Gubernur Terkuat dan Pertarungan Aliansi pilih juga harinya — tiap hari punya poin, ambang, dan hadiahnya sendiri.",
      kc04: "Level Pusat Kota kamu menentukan ambang dan jumlah hadiah yang tepat.",
      kc05: "Langkah 2: apa yang kamu rencanakan untuk dipakai — satu baris per sumber daya yang memberi poin, yang termurah lebih dulu. Ketik jumlahnya; poin event dan poin KvK diperbarui langsung.",
      kc06: "Langkah 3: hadiah milestone — ambang dari layar game kamu, lalu tiap hadiah dan jumlahnya; kartu berubah hijau saat skormu mencapainya. + Tambah hadiah menambah baris, × menghapusnya.",
      kc07: "Langkah 4: peringkat yang diharapkan menambahkan hadiah peringkat (gem, percepatan, kunci) — hanya dihitung mulai 4.000 poin.",
      kc08: "1 gem = ? poin KvK: cara gem dinilai — roulette + pecahan, roulette saja, atau tidak sama sekali.",
      kc09: "Hasilnya: skor event, poin KvK yang hilang, nilai hadiah, dan netonya — hijau = sepadan, merah = kamu kehilangan poin KvK. Di bawah: milestone yang tercapai, apa yang kamu dapat, dan cara termurah ke milestone berikutnya.",
      kc10: "Bersihkan event ini mereset pengeluaran, ambang, hadiah, dan peringkat untuk event ini saja.",
      kp01: "Bahasa, dan Kembali ke panduan KvK.",
      kp02: "Langkah 1: Total pribadi (hanya totalnya yang penting) atau Dorongan harian (item yang memberi poin di beberapa hari masuk ke hari yang ingin kamu dorong).",
      kp03: "Dorongan harian: poin minimum per hari. Hari tanpa target tidak mendapat item 'Boleh dipakai'; semua kosong = dibagi rata.",
      kp04: "Percepatan per jenis, sebagai d / h / m. Akan dipakai = kamu memang akan menghabiskannya; Boleh dipakai = tidak masalah dipakai untuk poin. Kotak 1–5 menunjukkan di hari mana saja item itu memberi poin.",
      kp05: "Sumber daya: Emas Sejati, Mithril, perlengkapan, Pecahan Pahlawan, roulette, lambang, manuskrip, Tanda Penjinakan, skor pesona / hewan peliharaan / perlengkapan — masing-masing dengan poin dan harinya. Lagi-lagi Akan dipakai dan Boleh dipakai.",
      kp06: "Pasukan (Hari 4): tier yang kamu latih dan berapa banyak; Promosi hanya menghitung selisih antar tier.",
      kp07: "Langkah 4: item yang memberi poin per level — Pesona Gubernur, hewan peliharaan, Perlengkapan Gubernur, Penempaan Mahir. Tambah baris Dari → Ke × jumlah; 'Yang kumiliki' berhenti menghitung saat suatu bahan habis; → Akan dipakai / → Boleh dipakai menulis skornya ke langkah 2.",
      kp08: "Hasilnya: poin per hari dengan bilah (akan dipakai / boleh dipakai / target), apakah tiap hari mencapai targetnya, dan 'Boleh dipakai' mana yang tersisa tak terpakai.",
      kp09: "Bersihkan semua mengosongkan semua kolom; modenya tetap.",
      bk01: "Bahasa, dan Kembali ke panduan KvK; tangkapan layarnya juga ikut ganti bahasa.",
      bk02: "Pilih posisinya: Perdana Menteri (pembangunan / penelitian / pelatihan +10%) atau Penasihat Bangsawan (pelatihan +50%, kapasitas +200). Langkah 4–5 berubah mengikutinya.",
      bk03: "1 — di layar kota ketuk Event, kanan atas.",
      bk04: "2 — tab Pertempuran Kastil (ikon kastil), lalu 3 — Detail di sebelah Penunjukan.",
      bk05: "4 — di tab Menteri, ketuk posisi yang kamu mau.",
      bk06: "5 — pilih slot dan ketuk tombol di kanan untuk memesannya; tombol kecil di sebelah tanggal mengganti waktu lokal ⇄ UTC. Untuk membatalkan, buka lagi jendela yang sama.",
      bk07: "Tips: satu pemesanan per posisi dalam satu waktu; tiap slot menunjukkan berapa pemain yang sudah mendaftar.",
      sq01: "Bahasa, dan Kembali ke panduan.",
      sq02: "1 — ketuk avatarmu (kiri atas), 2 — Regu di bagian bawah, 3 — Formasi di Pratinjau Pasukan.",
      sq03: "4 — ketuk kartu hero dan pilih hero untuk Regu ini.",
      sq04: "5 — kalau JUMLAH pasukan diberikan, ketik angka pastinya di tiap baris; kalau hanya RASIO, ketuk tombol rasio di bawah dan masukkan persentasenya.",
      sq05: "6 — Simpan, pilih slot dan beri nama; 7 — simpan dengan Jumlah Pasukan (jumlah) atau Rasio Pasukan (menyesuaikan dengan pasukanmu); 8 — Konfirmasi.",
      sq06: "Tips: gembok di slot terakhir berarti slot itu masih harus dibuka; Rata mengisi ketiga jenis sama banyak; Tarik semua mengosongkan slot.", ask: "Mau aku pandu halaman ini?", yes: "🐦 Tunjukkan", no: "Tidak perlu",
      },
    ru: {
      bc01: "← Гайды возвращает на сайт; поле рядом переключает язык этой страницы.",
      bc02: "Два калькулятора: 🐻 Охота на медведя и 🪓 Месть викингов. Нажми, чтобы переключить; твои числа сохраняются в обоих.",
      bc03: "Твои войска: введи, сколько у тебя пехоты, кавалерии и лучников, по уровням. Суммы считаются за тебя.",
      bc04: "Размер твоего отряда: размер одного отряда без героев. Ниже: Deployment Capacity Boost, который ты используешь, и должность Маршала.",
      bc05: "Валора: выбери уровень навыка «Беспощадное преимущество» — каждый уровень добавляет 3 000 к твоему собственному отряду в Охоте на медведя.",
      bc06: "Сколько отрядов: открываешь ли ты рейд сам и сколько ещё отправляешь. − и ＋ меняют число. Если открываешь, выбери, как его заполнить: как остальные, в своём соотношении или только 1 пехотинцем.",
      bc07: "По карточке на отряд: крупный % каждого типа войск — это то, что ты выставляешь в игре; число войск под ним. − и ＋ задают, сколько героев в этом отряде.",
      bc08: "Сколько твоих войск используют отряды. Красный цвет значит, что плану нужно больше, чем у тебя есть.",
      bc09: "⚙️ Тонкая настройка: используемые доли, и максимум войск в одном отряде.",
      bc10: "📋 Копировать кладёт отряды в буфер обмена, по одной строке на отряд, готово для чата.",
      bc11: "🔗 копирует ссылку на открытую вкладку. Отправь её кому-нибудь, и она откроется на этой вкладке.",
      kc01: "中文 / EN переключают язык.",
      kc02: "Шаг 1: выбери событие — Проект офицера A / B, Соревнование вооружений 1 / 2, Сильнейший губернатор, Драка альянсов. Соотношение = очки KvK, потерянные за очко события; чем ниже, тем дешевле.",
      kc03: "Для Сильнейшего губернатора и Драки альянсов выбери ещё и день — у каждого дня свои очки, пороги и награды.",
      kc04: "Уровень твоей Ратуши выбирает нужные пороги и размеры наград.",
      kc05: "Шаг 2: что ты планируешь потратить — по строке на каждый ресурс, который приносит очки, самые дешёвые первыми. Введи количество; очки события и очки KvK обновляются по ходу.",
      kc06: "Шаг 3: награды за этапы — порог с твоего игрового экрана, затем каждая награда и её количество; карточка становится зелёной, когда твой счёт его достигает. + Добавить награду добавляет строку, × удаляет её.",
      kc07: "Шаг 4: ожидаемое место добавляет награду за рейтинг (самоцветы, ускорения, ключи) — учитывается только от 4,000 очков.",
      kc08: "1 самоцвет = ? очков KvK: как оцениваются самоцветы — Рулетка героев + осколки, только рулетка или никак.",
      kc09: "Результат: счёт события, потерянные очки KvK, стоимость наград и итог — зелёный = стоит того, красный = ты теряешь очки KvK. Ниже: достигнутые этапы, что ты получишь и самый дешёвый путь к следующему этапу.",
      kc10: "Очистить это событие сбрасывает траты, пороги, награды и место только для этого события.",
      kp01: "Язык и Назад к гайду по KvK.",
      kp02: "Шаг 1: Личный итог (важен только общий итог) или Дневной рывок (предметы, которые приносят очки в несколько дней, идут в тот день, который ты хочешь усилить).",
      kp03: "Дневной рывок: минимум очков в день. Дни без цели не получают предметов «Можно использовать»; все пустые = распределяется поровну.",
      kp04: "Ускорения по типам, в d / h / m. Использую = ты всё равно их потратишь; Можно использовать = не жалко потратить ради очков. Кнопки 1–5 показывают, в какие дни они приносят очки.",
      kp05: "Ресурсы: Истинное золото, Мифрил, снаряжение, Осколки героя, рулетка, эмблемы, манускрипты, Знаки приручения, очки обаяния / питомца / снаряжения — у каждого свои очки и дни. Снова Использую и Можно использовать.",
      kp06: "Войска (День 4): уровень, который ты обучаешь, и сколько; Повышение приносит только разницу между уровнями.",
      kp07: "Шаг 4: предметы с очками по уровням — Обаяние губернатора, питомцы, Снаряжение губернатора, Мастерская ковка. Добавляй строки С → До × штук; «Что у меня есть» перестаёт считать, когда материал заканчивается; → Использую / → Можно использовать записывает очки в шаг 2.",
      kp08: "Результат: очки по дням с полоской (использую / можно использовать / цель), достигает ли каждый день своей цели и что из «Можно использовать» осталось неиспользованным.",
      kp09: "Очистить всё очищает все поля; режим остаётся.",
      bk01: "Язык и Назад к гайду по KvK; скриншоты тоже меняют язык.",
      bk02: "Выбери должность: Премьер-министр (строительство / исследование / обучение +10%) или Благородный советник (обучение +50%, вместимость +200). Шаги 4–5 меняются вместе с ней.",
      bk03: "1 — на экране города нажми События, вверху справа.",
      bk04: "2 — вкладка Битва за замок (иконка замка), затем 3 — Подробнее рядом с Назначением.",
      bk05: "4 — во вкладке Министры нажми на нужную должность.",
      bk06: "5 — выбери слот и нажми кнопку справа, чтобы забронировать; маленькая кнопка рядом с датой переключает местное время ⇄ UTC. Чтобы отменить, снова открой то же окно.",
      bk07: "Советы: одна бронь на должность за раз; у каждого слота видно, сколько игроков уже подали заявку.",
      sq01: "Язык и Назад к гайдам.",
      sq02: "1 — нажми на свой аватар (вверху слева), 2 — Отряд внизу, 3 — Построения в Обзоре войск.",
      sq03: "4 — нажми на карточки героев и выбери героев для этого отряда.",
      sq04: "5 — если дано КОЛИЧЕСТВО войск, введи точное число в каждой строке; если только СООТНОШЕНИЕ, нажми кнопку соотношения внизу и введи проценты.",
      sq05: "6 — Сохранить, выбери слот и назови его; 7 — сохрани по Количеству войск (число) или по Соотношению войск (оно масштабируется под твои войска); 8 — Подтвердить.",
      sq06: "Советы: замок на последнем слоте означает, что его ещё нужно открыть; Поровну заполняет все три типа одинаково; Вывести всех очищает слот.", ask: "Провести тебя по этой странице?", yes: "🐦 Покажи", no: "Не нужно",
      },
    th: {
      bc01: "← ไกด์ จะพาคุณกลับไปที่เว็บไซต์ ช่องข้างๆ ใช้เปลี่ยนภาษาของหน้านี้",
      bc02: "มีเครื่องคำนวณสองตัว: 🐻 ล่าหมี และ 🪓 การล้างแค้นของไวกิ้ง แตะเพื่อสลับ ตัวเลขของคุณจะถูกเก็บไว้ทั้งสองฝั่ง",
      bc03: "ทหารของคุณ: พิมพ์จำนวนทหารราบ ทหารม้า และพลธนูที่คุณมี แยกตามระดับ ระบบจะรวมยอดให้เอง",
      bc04: "ขนาดทีมของคุณ: ขนาดของหนึ่งทีมเมื่อไม่มีฮีโร่ ด้านล่าง: Deployment Capacity Boost ที่คุณใช้ และตำแหน่งจอมพล",
      bc05: "วาโลร่า: เลือกเลเวลของ ความได้เปรียบอันดุร้าย — แต่ละเลเวลเพิ่ม 3,000 ให้ทีมของคุณเองในล่าหมี",
      bc06: "จำนวนทีม: คุณเปิดทีมระดมพลเองหรือไม่ และส่งเพิ่มอีกกี่ทีม ใช้ − และ ＋ เปลี่ยนจำนวน ถ้าคุณเปิดเอง ให้เลือกวิธีจัด: เหมือนทีมอื่น ตามสัดส่วนของคุณเอง หรือทหารราบ 1 นายเท่านั้น",
      bc07: "หนึ่งการ์ดต่อหนึ่งทีม: ตัวเลข % ขนาดใหญ่ของแต่ละประเภทคือค่าที่คุณตั้งในเกม จำนวนทหารอยู่ด้านล่าง ใช้ − และ ＋ กำหนดจำนวนฮีโร่ของทีมนั้น",
      bc08: "ทีมทั้งหมดใช้ทหารของคุณไปเท่าไร สีแดงหมายความว่าแผนนี้ต้องใช้มากกว่าที่คุณมี",
      bc09: "⚙️ ปรับละเอียด: สัดส่วนที่ใช้ และจำนวนทหารสูงสุดในหนึ่งทีม",
      bc10: "📋 คัดลอก จะวางทีมทั้งหมดลงคลิปบอร์ดของคุณ ทีมละหนึ่งบรรทัด พร้อมส่งในแชท",
      bc11: "🔗 คัดลอกลิงก์ของแท็บที่เปิดอยู่ ส่งให้คนอื่นแล้วจะเปิดที่แท็บนั้น",
      kc01: "中文 / EN เปลี่ยนภาษา",
      kc02: "ขั้นที่ 1: เลือกกิจกรรม — โครงการนายทหาร A / B, การแข่งขันยุทโธปกรณ์ 1 / 2, ผู้ว่าที่แข็งแกร่งที่สุด, ศึกพันธมิตร อัตราส่วน = แต้ม KvK ที่เสียต่อหนึ่งแต้มกิจกรรม ยิ่งต่ำยิ่งถูก",
      kc03: "สำหรับ ผู้ว่าที่แข็งแกร่งที่สุด และ ศึกพันธมิตร ให้เลือกวันด้วย — แต่ละวันมีแต้ม เกณฑ์ และรางวัลของตัวเอง",
      kc04: "เลเวล ศูนย์กลางเมือง ของคุณจะเลือกเกณฑ์และจำนวนรางวัลที่ถูกต้อง",
      kc05: "ขั้นที่ 2: สิ่งที่คุณวางแผนจะใช้ — หนึ่งแถวต่อทรัพยากรที่ให้แต้ม เรียงจากถูกสุดก่อน พิมพ์จำนวน แต้มกิจกรรมและแต้ม KvK จะอัปเดตไปเรื่อยๆ",
      kc06: "ขั้นที่ 3: รางวัลตามเป้าหมาย — เกณฑ์จากหน้าจอเกมของคุณ ตามด้วยแต่ละรางวัลและจำนวน การ์ดจะเป็นสีเขียวเมื่อคะแนนของคุณถึง + เพิ่มรางวัล เพิ่มแถว × ลบออก",
      kc07: "ขั้นที่ 4: อันดับที่คาดไว้จะเพิ่มรางวัลจัดอันดับ (เพชร ตัวเร่ง กุญแจ) — นับตั้งแต่ 4,000 แต้มขึ้นไปเท่านั้น",
      kc08: "1 เพชร = ? แต้ม KvK: วิธีตีค่าเพชร — รูเล็ต + เศษ, รูเล็ตอย่างเดียว หรือไม่นับเลย",
      kc09: "ผลลัพธ์: คะแนนกิจกรรม แต้ม KvK ที่เสีย มูลค่ารางวัล และสุทธิ — สีเขียว = คุ้ม สีแดง = คุณเสียแต้ม KvK ด้านล่าง: เป้าหมายที่ถึงแล้ว สิ่งที่คุณได้ และทางที่ถูกที่สุดไปยังเป้าหมายถัดไป",
      kc10: "ล้างกิจกรรมนี้ จะรีเซ็ตการใช้ เกณฑ์ รางวัล และอันดับของกิจกรรมนี้เท่านั้น",
      kp01: "ภาษา และ กลับไปไกด์ KvK",
      kp02: "ขั้นที่ 1: ยอดรวมส่วนตัว (สนใจแค่ยอดรวม) หรือ ดันรายวัน (ไอเทมที่ให้แต้มหลายวันจะไปอยู่วันที่คุณอยากดัน)",
      kp03: "ดันรายวัน: แต้มขั้นต่ำต่อวัน วันที่ไม่มีเป้าหมายจะไม่ได้ไอเทม 'ใช้ได้' ว่างทั้งหมด = กระจายเท่าๆ กัน",
      kp04: "ตัวเร่ง ตามประเภท เป็น d / h / m จะใช้ = คุณจะใช้อยู่แล้ว ใช้ได้ = ใช้เพื่อแต้มก็ได้ กล่อง 1–5 แสดงว่าให้แต้มวันไหน",
      kp05: "ทรัพยากร: ทองแท้, มิธริล, อุปกรณ์, เศษฮีโร่, รูเล็ต, ตราสัญลักษณ์, ตำรา, ตราฝึกสัตว์, คะแนนเสน่ห์ / สัตว์เลี้ยง / อุปกรณ์ — แต่ละอย่างมีแต้มและวันของมัน จะใช้ และ ใช้ได้ อีกเช่นกัน",
      kp06: "ทหาร (วันที่ 4): เทียร์ที่คุณฝึกและจำนวน เลื่อนขั้น ให้แต้มเฉพาะส่วนต่างระหว่างเทียร์",
      kp07: "ขั้นที่ 4: ไอเทมที่ให้แต้มเป็นเลเวล — เสน่ห์ผู้ว่า, สัตว์เลี้ยง, อุปกรณ์ผู้ว่า, การตีเหล็กชำนาญ เพิ่มแถว จาก → ถึง × ชิ้น 'ที่ฉันมี' จะหยุดนับเมื่อวัสดุหมด → จะใช้ / → ใช้ได้ จะเขียนคะแนนลงในขั้นที่ 2",
      kp08: "ผลลัพธ์: แต้มต่อวันพร้อมแถบ (จะใช้ / ใช้ได้ / เป้าหมาย) แต่ละวันถึงเป้าหมายหรือไม่ และ 'ใช้ได้' ส่วนไหนที่ยังไม่ได้ใช้",
      kp09: "ล้างทั้งหมด จะล้างทุกช่อง โหมดยังคงอยู่",
      bk01: "ภาษา และ กลับไปไกด์ KvK สกรีนช็อตจะเปลี่ยนภาษาด้วย",
      bk02: "เลือกตำแหน่ง: อัครมหาเสนาบดี (ก่อสร้าง / วิจัย / ฝึกทหาร +10%) หรือ ที่ปรึกษาผู้สูงศักดิ์ (ฝึกทหาร +50%, ความจุ +200) ขั้นที่ 4–5 จะเปลี่ยนตามไปด้วย",
      bk03: "1 — บนหน้าจอเมือง แตะ กิจกรรม ที่มุมขวาบน",
      bk04: "2 — แท็บ ศึกปราสาท (ไอคอนปราสาท) แล้ว 3 — รายละเอียด ข้าง การแต่งตั้ง",
      bk05: "4 — ในแท็บ เสนาบดี แตะตำแหน่งที่คุณต้องการ",
      bk06: "5 — เลือกสล็อตแล้วแตะปุ่มด้านขวาเพื่อจอง ปุ่มเล็กข้างวันที่ใช้สลับเวลาท้องถิ่น ⇄ UTC หากจะยกเลิก ให้เปิดหน้าต่างเดิมอีกครั้ง",
      bk07: "เคล็ดลับ: จองได้ตำแหน่งละหนึ่งครั้งในแต่ละช่วง แต่ละสล็อตแสดงว่ามีผู้เล่นสมัครไปแล้วกี่คน",
      sq01: "ภาษา และ กลับไปไกด์",
      sq02: "1 — แตะอวาตาร์ของคุณ (มุมซ้ายบน) 2 — หน่วยรบ ที่ด้านล่าง 3 — รูปแบบกองทัพ ใน ตัวอย่างทหาร",
      sq03: "4 — แตะการ์ดฮีโร่แล้วเลือกฮีโร่สำหรับ หน่วยรบ นี้",
      sq04: "5 — ถ้ากำหนด จำนวน ทหารมา ให้พิมพ์ตัวเลขที่แน่นอนในแต่ละแถว ถ้ากำหนดแค่ อัตราส่วน ให้แตะปุ่มอัตราส่วนด้านล่างแล้วใส่เปอร์เซ็นต์",
      sq05: "6 — บันทึก เลือกสล็อตแล้วตั้งชื่อ 7 — บันทึกแบบ จำนวนทหาร (จำนวน) หรือ อัตราส่วนทหาร (ปรับตามทหารของคุณ) 8 — ยืนยัน",
      sq06: "เคล็ดลับ: กุญแจล็อกที่สล็อตสุดท้ายหมายความว่ายังต้องปลดล็อกก่อน เท่ากัน จะเติมทั้งสามประเภทเท่าๆ กัน ถอนทั้งหมด จะล้างสล็อต", ask: "ให้ฉันพาดูหน้านี้ไหม?", yes: "🐦 พาดูหน่อย", no: "ไม่เป็นไร",
      },
    ar: {
      bc01: "← الأدلة يعيدك إلى الموقع؛ والمربع المجاور له يبدّل لغة هذه الصفحة.",
      bc02: "حاسبتان: 🐻 صيد الدببة و🪓 انتقام الفايكنغ. اضغط للتبديل؛ أرقامك تُحفظ في الاثنتين.",
      bc03: "قواتك: اكتب كم لديك من المشاة والفرسان والرماة حسب المستوى. تُجمع الإجماليات تلقائياً.",
      bc04: "حجم فرقتك: حجم فرقة واحدة بدون أبطال. في الأسفل: تعزيز قدرة النشر الذي تستخدمه ومنصب المشير.",
      bc05: "فالورا: اختر مستوى الأفضلية الوحشية — كل مستوى يضيف 3,000 إلى فرقتك أنت في صيد الدببة.",
      bc06: "كم فرقة: هل تفتح حشداً بنفسك، وكم فرقة أخرى ترسل. − و＋ يغيّران العدد. إذا فتحت حشداً فاختر كيف يُملأ: مثل البقية، بنسبتك الخاصة، أو بجندي مشاة واحد فقط.",
      bc07: "بطاقة لكل فرقة: النسبة % الكبيرة لكل نوع هي ما تضبطه في اللعبة؛ وعدد القوات تحتها. − و＋ يحددان عدد الأبطال في تلك الفرقة.",
      bc08: "كم تستخدم الفرق من قواتك. الأحمر يعني أن الخطة تحتاج أكثر مما تملك.",
      bc09: "⚙️ ضبط دقيق: النسب المستخدمة، وأقصى قوات في الفرقة الواحدة.",
      bc10: "📋 نسخ يضع الفرق في حافظتك، سطر لكل فرقة، جاهزة للدردشة.",
      bc11: "🔗 ينسخ رابط التبويب المفتوح. أرسله لأي شخص فيفتح على ذلك التبويب.",
      kc01: "中文 / EN يبدّلان اللغة.",
      kc02: "الخطوة 1: اختر الحدث — مشروع الضابط A / B، مسابقة التسلح 1 / 2، أقوى حاكم، شجار التحالفات. النسبة = نقاط KvK المفقودة لكل نقطة حدث؛ الأقل أرخص.",
      kc03: "لأقوى حاكم وشجار التحالفات اختر اليوم أيضًا — لكل يوم نقاطه وعتباته ومكافآته.",
      kc04: "مستوى مركز المدينة لديك يحدد العتبات وكميات المكافآت الصحيحة.",
      kc05: "الخطوة 2: ما تخطط لإنفاقه — صف لكل مورد يمنح نقاطًا، الأرخص أولًا. اكتب الكمية؛ فتتحدث نقاط الحدث ونقاط KvK أثناء الكتابة.",
      kc06: "الخطوة 3: مكافآت المراحل — العتبة من شاشة لعبتك، ثم كل مكافأة وكميتها؛ تتحوّل البطاقة إلى الأخضر عندما تبلغها نقاطك. + إضافة مكافأة يضيف صفًا، × يحذفه.",
      kc07: "الخطوة 4: المركز المتوقع يضيف مكافأة الترتيب (الجواهر، التسريعات، المفاتيح) — ولا تُحتسب إلا من 4,000 نقطة.",
      kc08: "1 جوهرة = ? نقطة KvK: كيف تُقدَّر قيمة الجواهر — روليت الأبطال + الشظايا، أو الروليت فقط، أو لا تُحتسب.",
      kc09: "النتيجة: نقاط الحدث، نقاط KvK المفقودة، قيمة المكافآت والصافي — أخضر = يستحق، أحمر = تخسر نقاط KvK. وتحتها: المراحل المحققة، وما تحصل عليه، وأرخص طريق إلى المرحلة التالية.",
      kc10: "مسح هذا الحدث يعيد ضبط الإنفاق والعتبات والمكافآت والمركز لهذا الحدث فقط.",
      kp01: "اللغة، والعودة إلى دليل KvK.",
      kp02: "الخطوة 1: المجموع الشخصي (المجموع وحده هو المهم) أو دفعة يومية (العناصر التي تمنح نقاطًا في عدة أيام تذهب إلى اليوم الذي تريد دفعه).",
      kp03: "دفعة يومية: الحد الأدنى من النقاط في اليوم. الأيام بلا هدف لا تحصل على عناصر 'يمكن استخدامه'؛ وكلها فارغة = توزيع بالتساوي.",
      kp04: "التسريعات حسب النوع، بصيغة d / h / m. سأستخدمه = ستنفقه على أي حال؛ يمكن استخدامه = لا بأس بإنفاقه من أجل النقاط. المربعات 1–5 تبيّن في أي الأيام يمنح نقاطًا.",
      kp05: "الموارد: الذهب الخالص، الميثريل، العتاد، شظايا الأبطال، الروليت، الشعارات، المخطوطات، علامات الترويض، نقاط السحر / الحيوان الأليف / العتاد — لكل منها نقاطه وأيامه. ومرة أخرى سأستخدمه ويمكن استخدامه.",
      kp06: "القوات (اليوم 4): الدرجة التي تدربها وعددها؛ الترقية لا تمنح إلا الفرق بين الدرجتين.",
      kp07: "الخطوة 4: عناصر تمنح نقاطًا مستوى بمستوى — سحر الحاكم، الحيوانات الأليفة، عتاد الحاكم، صياغة الإتقان. أضف صفوفًا من → إلى × قطعة؛ 'ما أملكه' يتوقف عن الحساب عندما ينفد أحد المواد؛ → سأستخدمه / → يمكن استخدامه يكتب النقاط في الخطوة 2.",
      kp08: "النتيجة: النقاط لكل يوم مع شريط (سأستخدمه / يمكن استخدامه / الهدف)، وهل يبلغ كل يوم هدفه، وما تبقى من 'يمكن استخدامه' من دون استخدام.",
      kp09: "مسح الكل يفرغ كل الحقول؛ ويبقى الوضع كما هو.",
      bk01: "اللغة، والعودة إلى دليل KvK؛ ولقطات الشاشة تغيّر لغتها أيضًا.",
      bk02: "اختر المنصب: رئيس الوزراء (البناء / البحث / التدريب +10%) أو المستشار النبيل (التدريب +50%، السعة +200). الخطوتان 4–5 تتغيران معه.",
      bk03: "1 — في شاشة المدينة اضغط الأحداث، أعلى اليمين.",
      bk04: "2 — تبويب معركة القلعة (أيقونة القلعة)، ثم 3 — التفاصيل بجانب التعيين.",
      bk05: "4 — في تبويب الوزراء، اضغط على المنصب الذي تريده.",
      bk06: "5 — اختر فترة واضغط الزر على اليمين لحجزها؛ الزر الصغير بجانب التاريخ يبدّل التوقيت المحلي ⇄ UTC. للإلغاء، افتح النافذة نفسها مرة أخرى.",
      bk07: "نصائح: حجز واحد لكل منصب في المرة الواحدة؛ وكل فترة تعرض عدد اللاعبين الذين تقدموا بالفعل.",
      sq01: "اللغة، والعودة إلى الأدلة.",
      sq02: "1 — اضغط على صورتك الرمزية (أعلى اليسار)، 2 — الفرقة في الأسفل، 3 — التشكيلات في معاينة القوات.",
      sq03: "4 — اضغط على بطاقات الأبطال واختر أبطال هذه الفرقة.",
      sq04: "5 — إذا أُعطيت كمية للقوات، اكتب العدد الدقيق في كل صف؛ وإذا أُعطيت نسبة فقط، اضغط زر النسبة في الأسفل وأدخل النسب المئوية.",
      sq05: "6 — حفظ، اختر الخانة وسمّها؛ 7 — احفظ حسب كمية القوات (العدد) أو نسبة القوات (تتناسب مع قواتك)؛ 8 — تأكيد.",
      sq06: "نصائح: القفل على الخانة الأخيرة يعني أنها لم تُفتح بعد؛ بالتساوي يملأ الأنواع الثلاثة بالتساوي؛ سحب الكل يفرغ الخانة.", ask: "هل أرافقك في هذه الصفحة؟", yes: "🐦 أرني", no: "لا شكرًا",
      },
  };
  const tl = (k) => (TOOL[lang()] || TOOL.en)[k] || TOOL.en[k];
  const TOOL_STEPS = {
    "bear-calculator": [{ s: "#bc_home", k: "bc01" }, { s: "#bt_tabs", k: "bc02" }, { s: "#bt_link", k: "bc11" }, { s: "#bt_troops", k: "bc03" }, { s: "#bt_cap", k: "bc04" }, { s: "#bt_val", k: "bc05" }, { s: "#bt_set", k: "bc06" },
      { s: "#bt_out", k: "bc07" }, { s: "#bt_use", k: "bc08" }, { s: "#bt_hAdv", k: "bc09" }, { s: "#bt_copy", k: "bc10" }],
  };   // the booking and squad guides are plain step-by-step pictures: nothing to explain, so no tour there
  async function runToolTour(only) {
    if (busy || !PAGE) return; busy = true; hush(); clearTarget(); tour = PAGE; ["point", "fly", "idle"].forEach(preload);
    const r = await walk(only || TOOL_STEPS[PAGE] || [], (st) => tl(st.k));
    if (!only && !(r && r.stopped)) ls.set("nxs-sparrow-tool-" + PAGE, "1");   // whole tour of this tool page finished once → not offered again by itself
    clearTarget(); tour = null; busy = false; await goHome(); hush();
  }
  if (IS_TOOL) setInterval(() => { if (root.hidden || !TOOL_STEPS[PAGE]) return; try { callButtonsFor(TOOL_STEPS[PAGE], (sub) => runToolTour(sub)); } catch (e) {} }, 1500);
  function toolAsk() {
    say(`<b>${esc(tl("ask"))}</b><div class="sp-opts"><button type="button" class="sp-main" data-a="ttour">${esc(tl("yes"))}</button><button type="button" data-a="tno">${esc(tl("no"))}</button></div>`);
    redraw = toolAsk; clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { if (!busy) hush(); }, 6000);
  }
  async function startTool() {
    booted = true;
    if (ls.get(LS) === "off") { showToggle(true); return; }
    root.hidden = false; pos = perchPoint(); place(); faceIn(); await play("idle", { squash: false }); state = "menu";
    if (TOOL_STEPS[PAGE] && !ls.get("nxs-sparrow-tool-" + PAGE) && !sessionStorage.getItem("nxs-sparrow-tool-" + PAGE)) { try { sessionStorage.setItem("nxs-sparrow-tool-" + PAGE, "1"); } catch (e) {} const c = play("hi"); toolAsk(); if (await c) play("idle", { squash: false }); }
  }
  bubble.addEventListener("click", (e) => { const b = e.target.closest("button[data-a=ttour], button[data-a=tno]"); if (!b) return; hush(); if (b.dataset.a === "ttour") runToolTour(); });
  /* 🤕 the All Out pop-up gag — its own little actor, separate from the regular sparrow: the pop-up is an extra, and the bird that
     flies in with it is an extra too. It lives inside the pop-up overlay (so it goes away with it), flies in from the right, is hit
     by the rock as it reaches the middle (the clip), lies dazed on top of the box and thinks about the NAP — until Confirm.
     Meanwhile the regular sparrow sits out of sight and carries on exactly as usual once the pop-up is gone. */
  const safeBottom = () => { const v = parseFloat(getComputedStyle(root).getPropertyValue("--sp-sab")); return isNaN(v) ? 0 : v; };
  let popupCut = null;
  function gagIn(overlay) {
    const box = overlay.querySelector(".popup-box"); if (!box) return;
    const actor = document.createElement("div"); actor.className = "sp-gag"; const img = document.createElement("img"); img.alt = ""; actor.appendChild(img); overlay.appendChild(actor);
    const think = document.createElement("div"); think.className = "sp-bubble sp-think sp-top"; think.hidden = true; think.dir = "auto"; overlay.appendChild(think);
    const timers = [], urls = []; let raf = 0, gone = false;
    const url = (blob) => { const u = URL.createObjectURL(blob); urls.push(u); return u; };
    const done = () => { gone = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); urls.forEach((u) => URL.revokeObjectURL(u)); };
    new MutationObserver((_, ob) => { if (!overlay.isConnected) { ob.disconnect(); done(); } }).observe(document.body, { childList: true });
    const fit = (name) => { const m = META[name]; img.style.width = (m.w * SIZE) + "px"; img.style.height = (m.h * SIZE) + "px"; img.style.marginLeft = (-m.anchor[0] * SIZE) + "px"; img.style.marginTop = (-m.anchor[1] * SIZE) + "px"; };
    const at = (x, y) => { actor.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
    (async () => {
      const [fly, hurt] = await Promise.all([preload("fly"), preload("hurt")]); if (gone || !fly || !META.fly) return;
      const br = box.getBoundingClientRect(), fw = META.fly.w * SIZE;
      const tx = Math.min(innerWidth - fw * 0.6, Math.max(fw * 0.6, br.left + br.width / 2)), ty = br.top - 8, x0 = innerWidth + fw, y0 = ty - 90;
      fit("fly"); img.src = url(fly); at(x0, y0); actor.style.visibility = "visible";
      const D = 1400, HIT = hurt && META.hurt ? D - 600 : D, t0 = performance.now(); let hitDone = false;
      const hitNow = () => { hitDone = true; if (hurt && META.hurt) { fit("hurt"); img.src = url(hurt); } /* the clip rests on its own last frame (held for hours, plays once): no late swap that lets the rock come again */ };
      await new Promise((res) => { const f = (now) => { if (gone) return res(); const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 1.5);
        at(x0 + (tx - x0) * e, y0 + 90 * e - Math.sin(Math.PI * k) * 40); if (!hitDone && now - t0 >= HIT) hitNow(); if (k < 1) raf = requestAnimationFrame(f); else res(); }; raf = requestAnimationFrame(f); });
      if (gone) return; if (!hitDone) hitNow();
      timers.push(setTimeout(() => {   // the thought, once it's down
        if (gone) return;
        think.innerHTML = `<div>${esc(t("napThink"))}</div>`; think.hidden = false;
        const bw = think.offsetWidth, bh = think.offsetHeight, hh = META.hurt ? META.hurt.h * SIZE : 90;
        let left = Math.max(8, Math.min(innerWidth - bw - 8, tx - bw / 2)), top = ty - hh - bh - 18, up = false;   // above the bird, never over the box
        if (top < safeTop() + 8) {
          if (br.bottom + 12 + bh <= innerHeight - safeBottom() - 8) { up = true; top = br.bottom + 12; }   // no room above: below the box
          else top = safeTop() + 8;   // no room anywhere: over the bird, still never over the message
        }
        think.style.left = left + "px"; think.style.top = top + "px"; think.classList.toggle("sp-up", up); think.style.setProperty("--sp-tail", Math.max(14, Math.min(bw - 26, tx - left - 6)) + "px");
      }, META.hurt ? 3800 : 300));
    })();
  }
  if (!IS_OFFICER && !IS_TOOL) {
    if (NAP_PREVIEW) { try { window.isEventActive = () => true; } catch (e) {} }   // the pop-up shows even outside All Out
    setTimeout(() => { preload("fly"); preload("hurt"); }, 1200);   // fetched early, so the gag never has to wait for its clip
    const seePopup = () => {
      const ov = document.querySelector(".popup-overlay"); if (!ov || ov.spSeen || ov.querySelector(".sp-gag")) return; ov.spSeen = true;
      if (!ov.dataset.gag) return;   // only the All Out pop-up gets the bird flying in and its All Out thought; every other pop-up (⚔️ "which Legion are you in?" …) is plain
      // the regular sparrow just waits at its perch, behind the pop-up's dimmed backdrop, until it's called after the jump
      try { gagIn(ov); } catch (e) {}
      if (popupCut) popupCut();   // the regular sparrow drops whatever it was saying; it starts over after the jump
    };
    new MutationObserver(seePopup).observe(document.body, { childList: true });
    setTimeout(seePopup, 800);   // the pop-up may already be there when the sparrow loads (language remembered → no picker)
  }
  /* a guide was opened while the sparrow was helping to find a page → fly to its title and point at it */
  async function onGuideOpened() {
    if (state !== "page" || busy) return;
    const title = document.querySelector("#doc .doc-title"); if (!title) return;
    busy = true; hush();
    if (window.NXSAI && NXSAI.panel) NXSAI.panel.hidden = true;
    await wait(250);
    title.scrollIntoView({ block: "center", behavior: REDUCED ? "auto" : "smooth" }); await wait(450);
    const p = pointAt(title); if (!(await flyTo(p.x, p.y))) { busy = false; return; }
    setFacing(p.side === "r" || (p.side === "top" && p.x > p.cx) ? "l" : "r");   // face the thing it points at
    highlight(title); const c = play("point"); say(esc(t("here"))); state = "menu"; busy = false; armIdle();
    if (await c) { play("idle", { squash: false }); }
  }
  bird.addEventListener("click", async () => {
    if (busy || tour) return;
    if (!bubble.hidden && bubble.querySelector(".sp-opts")) { hush(); clearTarget(); return; }   // a tap on the sparrow tucks its menu away
    if (IS_OFFICER) { officerAsk(); return; }
    if (IS_TOOL) { const c = play("hi"); toolAsk(); if (await c) play("idle", { squash: false }); return; }
    if (typeof langChosen !== "undefined" && !langChosen) return;   // language picker is up: stay asleep
    if (state === "sleep") { busy = true; sleepZ(false); await play("wake"); busy = false; }
    greet();
  });
  /* officer message hint on the main site: fly to 📋 and point */
  async function msgHint() {
    const ob = document.getElementById("officerBtn"); const u = me(); const m = messageFor(u);
    if (!ob || ob.hidden || !m || isRead(m)) return false;
    busy = true; await goHome(); await play("hi"); say(esc(t("msg")), { foot: false }); await wait(1800); hush();
    const p = pointAt(ob); if (!(await flyTo(p.x, p.y))) { busy = false; return false; } setFacing(p.side === "r" || (p.side === "top" && p.x > p.cx) ? "l" : "r"); highlight(ob); await play("point"); say(esc(t("msg")));
    await play("idle", { squash: false }); busy = false; state = "menu"; armIdle(); return true;
  }

  async function start() {
    if (ls.get(LS) === "off") { showToggle(true); return; }
    booted = true;
    root.hidden = false;
    const site = typeof langChosen !== "undefined";
    pos = perchPoint(); place(); faceIn();
    const picker = () => site && !langChosen;
    let wakeGen = 0, waiting = false;
    const popupDue = () => { try { return typeof shouldShowEventPopup === "function" && shouldShowEventPopup(); } catch (e) { return false; } };
    const wakeUp = async () => {
      const g = ++wakeGen; let saw = false; waiting = true;
      for (let i = 0; i < 30 && popupDue() && !document.querySelector(".popup-overlay"); i++) await wait(300);   // the event pop-up is about to show: don't greet underneath it
      while (document.querySelector(".popup-overlay")) { saw = true; await wait(300); }   // pop-up up (with its own bird): wait until it's confirmed…
      if (saw) await wait(900);   // …and the page has jumped to the guide
      waiting = false; if (g !== wakeGen) return;
      sleepZ(false); busy = true; await play("wake"); busy = false; if (g !== wakeGen) return;
      if (PREVIEW) { busy = true; await playMessage(MESSAGES[PREVIEW === "nia" ? 0 : 1], true); busy = false; state = "menu"; armIdle(); return; }   // 👀 preview of a personal message
      if (!(await msgHint())) greet();
    };
    popupCut = () => {
      if (waiting || picker() || state === "sleep") return;   // already waiting for it, or asleep under the language picker
      ++wakeGen; clearTimeout(idleTimer); cancelStep(); stopFlight(); hush(); clearTarget(); tour = null; busy = false;
      pos = perchPoint(); place(); faceIn(); state = "menu"; wakeUp();
    };
    const doze = async () => { clearTimeout(idleTimer); cancelStep(); stopFlight(); hush(); clearTarget(); tour = null; busy = false; pos = perchPoint(); place(); faceIn(); await play("sleep", { squash: false }); sleepZ(true); state = "sleep"; };
    if (picker()) await doze(); else { await play("idle", { squash: false }); state = "menu"; await wakeUp(); }
    // 🌐 the language picker can come back any time ("Change language"): sleep while it is up, wake and greet again (in the new language) when a language is picked
    let wasPicker = picker();
    setInterval(async () => {
      const now = picker();
      if (now && !wasPicker) { wasPicker = true; await doze(); }
      else if (!now && wasPicker && !document.querySelector(".popup-overlay")) { wasPicker = false; await wakeUp(); }
    }, 400);
  }
  /* ---------- officer page: greeting once per visit, or the personal message from Sparrow ---------- */
  /* 🐦 section inside the AI chat on the officer page: one chip per tab the user can see, plus 💌 (the chat itself still goes to the AI) */
  function addOfficerAISection() {
    const g = document.getElementById("aiGreet"); if (!g) return;
    const old = g.querySelector(".sp-ai-sec"); if (old) old.remove();
    const tabs = [...document.querySelectorAll(".tabs a[data-tab]")].filter((a) => !a.hidden && OTOURS[a.dataset.tab]);
    const mine = latestFor(viewer());
    const d = document.createElement("div"); d.className = "sp-ai-sec";
    d.innerHTML = `<div class="ai-grp">🐦 ${esc(ot("pick"))}</div><div class="ai-chips">${tabs.map((a) => `<button type="button" class="ai-chip" data-otour="${a.dataset.tab}">${esc(ot(a.dataset.tab))}</button>`).join("")}${mine ? `<button type="button" class="ai-chip" data-omsg="1">${esc(ot("msgs"))}</button>` : ""}</div>`;
    const hint = g.querySelector(".ai-hint"); if (hint) hint.before(d); else g.appendChild(d);
  }
  /* 👀 the officer page's own controls, top to bottom — the things no 🐦 button explains (each card has its own 🐦) */
  const OTOP = [{ s: "#main .shbar > a.btn", k: "ob01" }, { s: "#langBtn", k: "ob02" }, { s: "#themeBtn", k: "ob03" }, { s: "#copyUrlBtn", k: "ob04" }, { s: "#reloadBtn", k: "ob05" },
    { s: "#meBox", k: "ob06" }, { s: "#main nav.tabs", k: "ob07" }, { s: ".sp-call", k: "ob08" }, { s: ".ai-fab", k: "ob09" }];
  async function officerTopTour() {
    if (busy) return; busy = true; hush(); clearTarget(); tour = "top";
    try { addCallButtons(); } catch (e) {} try { window.scrollTo({ top: 0 }); } catch (e) {} await wait(250);
    const r = await walk(OTOP, (st) => t(st.k)); ls.set("nxs-sparrow-callhint", "1");
    clearTarget(); tour = null; busy = false; await goHome(); return r;
  }
  async function officerAsk() {
    clearTarget(); await goHome(); if (!flying) { pos = perchPoint(); place(); faceIn(); }
    const c = play("hi");
    const ask = () => say(`<b>${esc(t("tourQo"))}</b><div class="sp-opts"><button type="button" class="sp-main" data-a="otq">${esc(t("tourYes"))}</button><button type="button" data-a="otn">${esc(t("tourNo"))}</button></div>`);
    ask(); redraw = ask; state = "menu"; clearTimeout(bubbleTimer);
    if (await c) play("idle", { squash: false });
  }
  async function officerMenu() {
    if (!window.NXSAI) return;
    NXSAI.open(); addOfficerAISection();
    const sec = document.querySelector(".sp-ai-sec"); if (!sec) return;
    sec.scrollIntoView({ block: "center" }); await wait(300);
    const p = pointAt(sec); if (!(await flyTo(p.x, p.y))) return; setFacing(p.side === "r" || (p.side === "top" && p.x > p.cx) ? "l" : "r"); highlight(sec);
    const c = play("point"); say(esc(t("howA")), { foot: false }); clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { hush(); clearTarget(); goHome(); /* nothing more to show → back to the perch, out of the way */ }, 4000);
    if (await c) play("idle", { squash: false });
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-otour], [data-omsg]"); if (!b || !IS_OFFICER) return;
    e.preventDefault(); if (window.NXSAI && NXSAI.panel) NXSAI.panel.hidden = true; hush(); clearTarget();
    if (b.dataset.otour) runOfficerTour(b.dataset.otour);
    else if (!busy) { const m = latestFor(viewer()); if (m) { busy = true; await playMessage(m, !!OFFICER.previewAs); busy = false; } }
  });
  window.addEventListener("nxs-perms", () => { if (IS_OFFICER) addOfficerAISection(); });
  window.addEventListener("nxs-ai-lang", () => { if (IS_OFFICER) addOfficerAISection(); });
  /* walk a list of steps: {s: selector|fn, k: text key, e: editor-only, pre: do this first}. txt(key) gives the wording; applies(step) filters.
     Steps whose element isn't on screen are skipped quietly. Returns false when the user pressed Stop. */
  async function walk(steps, txt, applies) {
    steps = steps.filter((st) => !applies || applies(st));
    const find = (st) => { const el = Q(st.s); return el && shown(el) ? el : null; };
    let shownAny = false, stopped = false;
    /* the tour follows the page as it is laid out right now — top to bottom, and left to right inside a row (right to left in Arabic) —
       on a phone and on a computer alike (Sherry 2026-12-17: "in order, not flying all over the place"). A step that opens something (pre)
       stays where it was written; the steps between two such steps are put in the order they sit on the screen. */
    steps = steps.slice();
    const sortRun = (a) => { try { let b = a; while (b < steps.length && !steps[b].pre) b++;
      const rtl = document.documentElement.dir === "rtl", at = [];
      for (let i = a; i < b; i++) { const el = find(steps[i]); if (el) { const r = el.getBoundingClientRect(); at.push({ i, st: steps[i], y: r.top + window.scrollY, x: rtl ? -r.right : r.left }); } }
      if (at.length < 2) return;
      const byY = at.slice().sort((p, q) => p.y - q.y || p.i - q.i); let row = 0, y0 = byY[0].y;
      byY.forEach((p) => { if (p.y > y0 + 28) { row++; y0 = p.y; } p.row = row; });
      byY.sort((p, q) => p.row - q.row || p.x - q.x || p.i - q.i);
      at.forEach((p, n) => { steps[p.i] = byY[n].st; }); } catch (e) {} };
    if (steps.length && !steps[0].pre) sortRun(0);
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      if (st.pre) { try { selfNav(); await st.pre(); } catch (e) {} await wait(450); }
      const el = await waitFor(() => find(st), st.pre ? 1800 : 250);
      if (st.pre) sortRun(i + 1);
      if (!el) continue;   // not on this page right now (view-only, nothing to open, empty list…) → next
      shownAny = true;
      const more = steps.slice(i + 1).some((s2) => s2.pre || find(s2));
      const r = await step(el, () => txt(st), !more); if (r === "stop") { stopped = true; break; }
    }
    return { shownAny, stopped };
  }
  async function runOfficerTour(tab, only) {
    if (busy) return; busy = true; hush(); clearTarget(); tour = tab;
    const end = async () => { clearTarget(); tour = null; busy = false; try { if (!only && OEXIT[tab]) OEXIT[tab](); } catch (e) {} await goHome(); hush(); };
    const a = Q(`.tabs a[data-tab="${tab}"]`); if (!a) { await end(); return; }
    if (!only) {
      a.scrollIntoView({ block: "center", behavior: REDUCED ? "auto" : "smooth" }); await wait(300);
      const p = pointAt(a); if (!(await flyTo(p.x, p.y))) { busy = false; tour = null; return; } setFacing(p.side === "r" || (p.side === "top" && p.x > p.cx) ? "l" : "r"); highlight(a); play("point"); await wait(700);
      if (!a.classList.contains("on")) { selfNav(); a.click(); await wait(600); }
    }
    const steps = only || OTOURS[tab];
    const r = await walk(steps, (st) => otStep(tab, st.k), (st) => stepApplies(tab, st));
    if (!r.shownAny && steps.length && !r.stopped) { const h = Q(`#pg-${tab} h1`); await step(h && shown(h) ? h : a, () => otStep(tab, steps[0].k), true); }   // nothing rendered yet (no data) → at least say what the tab is for
    await end();
  }
  /* 🐦 one "call Little Sparrow" button per card: tap → the sparrow walks through just that card's steps. Generic: steps + how to run a subset */
  function callButtonsFor(steps, run, scope) {
    const seen = new Set();
    steps.forEach((st) => {
      if (st.pre || typeof st.s === "function") return;   // steps that open something belong to the card they open from; the card itself carries the button
      const el = Q(st.s); if (!el || !shown(el) || (scope && !scope.contains(el))) return;
      let card = el.closest(".card, details, .tm-page, .tm-note, .tm-alerts, .tm-quick, #tmAdd, section.step, aside, .lvc, .mcard, .km-card, .km-layers, .km-c, .km-info");
      if (card && card.classList.contains("km-card")) card = Q("#km_layers") || card;   // the map itself has no room for a 🐦: the layer chips' button covers layers + zoom + map
      if (!card || seen.has(card)) return; seen.add(card);   // a lone control outside any card (the map's + −, a header button) gets no 🐦 of its own
      if ([...document.querySelectorAll(".sp-call")].some((x) => x.spCard === card)) return;   // already has one (a re-rendered card loses it and gets a fresh one)
      const head = card.querySelector(":scope > h1, :scope > h2, :scope > .top h2, :scope > summary, :scope > .top h1, :scope > h3, :scope > .tm-top > b, :scope > b, :scope > .mhead, :scope > .hd");
      const b = document.createElement("button"); b.type = "button"; b.className = "sp-call"; b.textContent = "🐦"; b.title = t("call"); b.setAttribute("aria-label", t("call")); b.spCard = card;
      const within = (e2) => card === e2 || card.contains(e2) || (card.id === "km_layers" && !!e2.closest(".km-card"));
      b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); hush(); run(steps.filter((s2) => { const e2 = Q(s2.s); return e2 && within(e2); })); };
      if (head) head.appendChild(b); else { b.style.cssText = "float:inline-end;margin:0 0 4px 6px"; card.prepend(b); }
    });
  }
  /* 🐦 a small "call Little Sparrow" button on every card of the officer page: tap → the sparrow walks through just that card's buttons */
  function addCallButtons() {
    const tab = (location.hash.match(/^#([a-z]+)/) || [])[1]; const steps = OTOURS[tab]; if (!steps) return;
    callButtonsFor(steps, (sub) => runOfficerTour(tab, sub), Q(`#pg-${tab}`));
  }
  let tmHinted = !!ls.get("nxs-sparrow-callhint");
  setInterval(() => {
    if (root.hidden) return;
    const view = document.querySelector(".tm-view"); if (!view || view.hidden) return;
    const mk = (id) => { const b = document.createElement("button"); b.type = "button"; b.className = "sp-call"; b.textContent = "🐦"; b.title = t("call"); b.setAttribute("aria-label", t("call")); b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); hush(); runTour(id); }; return b; };
    const top = view.querySelector(".tm-top > b"); if (top && !top.querySelector(".sp-call")) top.appendChild(mk("tmr"));
    const al = view.querySelector(".tm-alerts > b"); if (al && !al.querySelector(".sp-call")) { const b = mk("rem"); b.spCard = al.parentElement; al.appendChild(b); }
    try { callButtonsFor(TM_STEPS.filter((st) => st.k !== "tm01" && st.k !== "tm02" && st.k !== "tm21"), (sub) => runTour("tmr", sub), view); } catch (e) {}
    // first time the timers panel is open this session: show what the 🐦 is for
    const cb = view.querySelector(".tm-top .sp-call");
    if (cb && !tmHinted && !busy && !tour && state !== "sleep") {
      tmHinted = true; ls.set("nxs-sparrow-callhint", "1");
      (async () => {
        busy = true; hush(); clearTarget(); cb.scrollIntoView({ block: "center" }); await wait(350);
        const p = pointAt(cb); if (!(await flyTo(p.x, p.y))) { busy = false; return; }
        setFacing(p.side === "r" || (p.side === "top" && p.x > p.cx) ? "l" : "r"); highlight(cb); const c = play("point"); say(esc(t("callBtn")), { foot: false }); await c;
        await play("idle", { squash: false }); await showFor(4000); hush(); clearTarget(); busy = false; await goHome();
      })();
    }
  }, 1500);
  if (IS_OFFICER) {
    setInterval(() => { if (root.hidden) return; try { addCallButtons(); } catch (e) {} }, 1500);
    window.addEventListener("hashchange", () => { if (tour && Date.now() > selfNavUntil) cancelStep(); });
    // 👁️ "Preview as" another officer (👥 tab): the sparrow delivers that officer's message, so Sparrow can see what they will see (nothing is marked read)
    let lastPv = null;
    window.addEventListener("nxs-perms", async () => {
      const pv = OFFICER.previewAs || null; if (pv === lastPv) return; lastPv = pv;
      if (!pv || root.hidden) return;
      const m = broadcastFor({ id: pv }) || messageFor({ id: pv }); if (!m) return;
      for (let i = 0; i < 40 && busy; i++) await wait(500);   /* the greeting may still be playing right after the page reloads into the preview */
      if (busy || OFFICER.previewAs !== pv) return;
      await wait(600); busy = true; await playMessage(m, true); busy = false;
    });
  }
  async function startOfficer() {
    if (ls.get(LS) === "off") { showToggle(true); return; }
    booted = true;
    const gate = document.getElementById("gate");
    await new Promise((r) => { const tick = setInterval(() => { if ((!gate || gate.hidden) && OFFICER.user) { clearInterval(tick); r(); } }, 500); });
    root.hidden = false; pos = perchPoint(); place(); faceIn(); state = "menu";   // (not "off": the resize re-perch and the watchdog only run for a live bird)
    const u = OFFICER.user, m = messageFor(u), bc = broadcastFor(u);
    // 📣 the message for everyone, before anything else: it comes back on every visit until the person ticks ✅ on its last line (the login remembers that)
    if (bc && OFFICER.msgVer === bc.v && !isRead(bc)) markRead(bc);
    const shownNow = (x) => { try { return sessionStorage.getItem("nxs-sparrow-msgshown") === msgKey(x); } catch (e) { return false; } };
    if (bc && !isRead(bc) && !shownNow(bc)) { await playMessage(bc); return; }
    // 💌 shown once per person, not once per browser: the login remembers it too (a browser that forgot, or another device, used to play it again)
    if (m && OFFICER.msgRead && !isRead(m)) markRead(m);
    if (m && isRead(m) && !OFFICER.msgRead && OFFICER.msgSeen) OFFICER.msgSeen();
    if (m && !isRead(m) && !(bc && !isRead(bc)) && !shownNow(m)) { await playMessage(m); return; }
    if (sessionStorage.getItem("nxs-sparrow-greeted")) { await play("idle", { squash: false }); return; }
    try { sessionStorage.setItem("nxs-sparrow-greeted", "1"); } catch (e) {}
    const c = play("hi"); say(esc(t("oGreet").replace("{name}", u.name || "")), { foot: false }); await c;
    const h0 = location.hash, y0 = window.scrollY;
    await play("idle", { squash: false }); await wait(5000); hush();
    // …then "Want a quick tour of the officer pages?" — only the FIRST time on this device, and not once the officer is already
    // working (changed tab or scrolled): it used to pop up over the page every visit (Sherry 2026-11-16). Tapping the sparrow still offers the tour.
    if (ls.get("nxs-sparrow-otour") || location.hash !== h0 || Math.abs(window.scrollY - y0) > 40) { ls.set("nxs-sparrow-otour", "1"); return; }
    ls.set("nxs-sparrow-otour", "1");
    await officerAsk();
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { if (state === "menu" && !busy && !tour) hush(); }, 15000);   // unanswered → goes away by itself
  }
  async function playMessage(m, preview) {
    busy = true; if (IS_OFFICER && !targetEl && !flying) { pos = perchPoint(); place(); faceIn(); }
    try { sessionStorage.setItem("nxs-sparrow-msgshown", msgKey(m)); } catch (e) {}   // plays by itself once per visit, and again next visit until the reader ticks ✅ (💌 in the sparrow's menu replays it any time)
    m.lines.forEach(([clip]) => preload(clip)); preload("heart"); await play("pop");
    let i = 0, done = false, turn = 0, moving = false;
    const showLine = async () => {
      const [clip, text, sel] = m.lines[i], last = i === m.lines.length - 1, my = ++turn;
      const el = sel && document.querySelector(sel), there = el && shown(el);
      moving = true;
      if (there) {   // this line is about something on the page → fly over and point at it
        hush(); el.scrollIntoView({ block: "center", behavior: REDUCED ? "auto" : "smooth" }); await wait(450); if (my !== turn) return;
        const p = pointAt(el); await flyTo(p.x, p.y); if (my !== turn) return;
        setFacing(p.side === "r" || (p.side === "top" && p.x > p.cx) ? "l" : "r"); highlight(el);
      } else if (targetEl) { hush(); clearTarget(); await goHome(); if (my !== turn) return; }
      moving = false;
      say(`<div class="sp-msg" dir="auto">${esc(text)}</div><div class="sp-from">${esc((m.l && T[m.l] && T[m.l].from) || t("from"))} · ${i + 1}/${m.lines.length}</div>
        <div class="sp-nav"><button type="button" data-n="-1" ${i ? "" : "disabled"}>‹</button>${last ? `<button type="button" class="sp-main" data-m="got">${esc(IS_OFFICER ? (m.l && T[m.l] && T[m.l].gotAll) || t("gotAll") : t("got"))}</button>` : `<button type="button" class="sp-main" data-n="1">›</button>`}</div>`, { foot: false });
      bubble.querySelectorAll("[data-n]").forEach((b) => b.onclick = () => go(+b.dataset.n));
      const g = bubble.querySelector("[data-m=got]"); if (g) g.onclick = () => { done = true; };
      const c = play(clip); if (await c) play("idle", { squash: false });
    };
    const go = (d) => { const n = i + d; if (n < 0 || n >= m.lines.length) return; i = n; showLine(); };
    let x0 = null;   // 👈👉 swipe between lines
    const ts = (e) => { x0 = e.touches[0].clientX; }, te = (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); };
    bubble.addEventListener("touchstart", ts, { passive: true }); bubble.addEventListener("touchend", te);
    await showLine();
    await new Promise((r) => { const tick = setInterval(() => { if (done || (bubble.hidden && !flying && !moving)) { clearInterval(tick); r(); } }, 150); });
    bubble.removeEventListener("touchstart", ts); bubble.removeEventListener("touchend", te);
    turn++; if (targetEl) { hush(); clearTarget(); await goHome(); }
    if (!preview && (done || !IS_OFFICER)) { markRead(m); if (IS_OFFICER && done) { if (m.v) { if (OFFICER.msgVerSeen) OFFICER.msgVerSeen(m.v); } else if (OFFICER.msgSeen) OFFICER.msgSeen(); } }   // ✅ ticked → read, for every device
    hush(); if (done) await play("heart"); await play("idle", { squash: false }); busy = false;
  }

  /* ---------- boot ---------- */
  async function boot() {
    try { META = await (await fetch(IMG + "meta.json")).json(); } catch (e) { return; }
    (IS_OFFICER || IS_TOOL ? ["idle", "hi", "point", "fly"] : ["sleep", "wake", "idle", "hi", "fly", "point"]).forEach(preload);   // the rest load when first played
    document.body.append(root, bubble);
    const first = (typeof langChosen !== "undefined" && !langChosen) ? "sleep" : "idle";   // a small still shows at once; the clip replaces it when it has loaded
    layout(first, front); front.src = IMG + first + "_end.webp"; cur = first;
    // re-perch a moment after the viewport settles (not during an iOS rubber-band bounce or a toolbar animation, or the bird would hop around)
    let rpT = null; const rePerch = () => { placeBubble(); clearTimeout(rpT); rpT = setTimeout(() => { if (!busy && !flying && !zoomed() && state !== "off" && root.hidden === false && !targetEl) { pos = perchPoint(); place(); faceIn(); } placeBubble(); }, 350); };
    if (window.visualViewport) visualViewport.addEventListener("scroll", rePerch);   // iOS keyboard: the page slides up under it
    window.addEventListener("resize", rePerch);
    document.addEventListener("focusout", () => { setTimeout(rePerch, 250); setTimeout(rePerch, 900); });   // once the keyboard has finished sliding away, too
    document.addEventListener("focusin", () => { setTimeout(rePerch, 300); setTimeout(rePerch, 900); });   // keyboard opening   // keyboard closed → settle back on the button
    if (window.visualViewport) visualViewport.addEventListener("resize", rePerch);   // iOS: the browser bar folding away moves the Ask AI button → the bird follows
    const f = fab(); if (f) new MutationObserver(() => { if (!busy && !flying && !targetEl) { pos = perchPoint(); place(); faceIn(); } }).observe(f, { attributes: true, attributeFilter: ["style", "class"] });
    // navigating to another guide mid-tour: drop the tour (the thing being pointed at may be gone) instead of carrying on somewhere odd
    window.addEventListener("hashchange", () => { if (tour) { cancelStep(); } setTimeout(onGuideOpened, 300); });
    document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".ai-panel .guide-link-btn, .guide-row button")) setTimeout(onGuideOpened, 400); }, true);
    new MutationObserver(() => { if (toggleBtn) toggleBtn.title = t("show"); if (!bubble.hidden && redraw) { const r = redraw; r(); } document.querySelectorAll(".sp-call").forEach((b) => { b.title = t("call"); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    if (IS_OFFICER) { addOfficerAISection(); startOfficer(); } else if (IS_TOOL) startTool(); else { addAISection(); start(); }
  }
  window.NXSSparrow = { play, flyTo, say, hush, start, off: turnOff, on: turnOn, messages: MESSAGES, tour: (id) => IS_OFFICER ? runOfficerTour(id) : runTour(id), state: () => ({ busy, tour, state }), active: () => ls.get(LS) !== "off" && !REDUCED };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
