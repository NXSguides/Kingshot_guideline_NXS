/* NXS officer page — post tab (loaded by officer-x7k2p9.html; registers OFFICER_PAGES.post) */
(function () {
const ROOT = document.getElementById('pg-post');
/* ===== settings ===== */
const KEY_PATH = "data/post-key.json";            // encrypted GitHub key (safe to be public)
const SOURCE_PATH = "data/announcements-source.md";
const PUB_PATH = "data/announcements.json";            // translated, what the site shows
const FIX_PATH = "data/announcements-fixes.json";      // one-language fixes made by hand
const CACHE_PATH = "data/announcements-cache.json";    // stored translations (the translator skips anything already here)
// repo is worked out from the site address (owner.github.io/repo/), with a fallback
const { owner: OWNER, name: REPO, branch: BRANCH } = OFFICER.repo;
const LS = "nxs-post-v1";

const T = { ko: {"txTable": "표 안에 직접 쓴 메모 번역 중… {n}/{t}", "title": "공지 올리기", "subtitle": "한 번만 작성하면 사이트가 12개 언어로 자동 번역해요.", "home": "홈", "unlockTitle": "간부 비밀번호를 입력하세요", "password": "비밀번호", "remember": "이 기기에서 기억하기", "unlock": "잠금 해제", "wrongPw": "비밀번호가 틀렸습니다. Sherry에게 간부 비밀번호를 요청하세요.", "setupTitle": "최초 설정 (사이트 관리자 전용)", "setupIntro": "한 번만 하면 됩니다. 그 후에는 간부들이 여기서 정한 비밀번호만 있으면 돼요.", "setupSteps": ["GitHub에서 Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token을 여세요.", "Resource owner: 사이트를 소유한 조직. Repository access: Only select repositories → 이 사이트의 저장소.", "Permissions → Repository permissions → Contents: Read and write. Expiration: 허용되는 가장 긴 기간. Generate를 누른 뒤 토큰을 복사하세요.", "아래에 토큰을 붙여넣고 간부 비밀번호를 정하세요 (10자 이상)."], "token": "GitHub 토큰", "newPw": "간부 비밀번호", "newPw2": "비밀번호 다시 입력", "setupGo": "설정 저장", "pwShort": "비밀번호는 10자 이상이어야 합니다.", "pwMismatch": "두 비밀번호가 서로 다릅니다.", "setupOk": "설정 저장 완료 ✅ 간부들에게 이 페이지 링크와 비밀번호를 알려 주세요.", "writeTitle": "작성", "fName": "이름", "fLang": "작성 언어", "fLangNote": "(자신의 언어로 쓰세요 — 자동으로 번역됩니다)", "fTitle": "제목", "fBody": "내용", "fBodyNote": "(**텍스트** = 굵게; 링크는 그대로 작동; 사진은 아래 버튼 사용)", "addImg": "사진 추가", "addImgNote": "내용에서 커서가 있는 위치에 들어갑니다.", "uploadingImg": "사진 업로드 중…", "fLink": "가이드 버튼", "fLinkNote": "(선택)", "noGuide": "— 없음 —", "fmtText": "텍스트", "fmtB": "굵게", "fmtI": "기울임", "fmtU": "밑줄", "fmtS": "취소선", "fmtHl": "형광펜", "fmtH1": "큰 제목", "fmtH2": "제목", "fmtUl": "글머리 기호", "fmtOl": "번호 목록", "fmtQ": "인용 상자", "fmtIn": "들여쓰기 (Tab)", "fmtOut": "내어쓰기 (Shift+Tab)", "fmtHr": "구분선", "fmtFont": "글꼴 (영문 글자용; 한글 등은 기본 글꼴)", "col_gold": "금색", "col_orange": "주황", "col_red": "빨강", "col_green": "초록", "col_blue": "파랑", "col_purple": "보라", "demoBtn": "예시", "demoNote": "작은 참새가 예시를 넣었어요 — 아래 미리보기가 각 기능의 결과예요. 원래 쓰던 글은 저장해 뒀어요.", "demoBack": "내 글 되돌리기", "demoPub": "아직 작은 참새의 예시예요 — 먼저 공지를 직접 써 주세요.", "fStyle": "모양", "stPlain": "기본", "stColumn": "🐦 칼럼 (게시판이 아니라 사이트 오른쪽 상자에 표시)", "stScroll": "📜 두루마리", "stTheme": "두루마리 · {n}", "flagAuto": "깃발 색: 테마 기본", "fStyleNote": "(두루마리는 언어마다 글 길이에 맞춰 늘어나요)", "fExp": "자동 삭제", "fExpNote": "(공지가 사이트에서 저절로 사라집니다)", "expNever": "안 함 — 내가 삭제할 때까지 유지", "expToday": "오늘이 끝날 때 (00:00 UTC)", "expTomorrow": "내일이 끝날 때 (00:00 UTC)", "expD": "{n}일 후", "expD1": "1일 후", "expPick": "날짜와 시간 선택 (UTC)…", "expAt": "→ {t} UTC", "expTag": "🗑️ {t} UTC 자동 삭제", "expPast": "미래의 시간을 선택하세요.", "preview": "미리보기", "publish": "📢 게시", "needAll": "이름, 제목, 내용을 모두 입력하세요.", "confirmPub": "지금 이 공지를 게시할까요?", "publishing": "전송 중…", "pubOk": "전송 완료 ✅ 약 2–3분 후 번역된 공지가 사이트에 표시됩니다.", "listTitle": "사이트에 올라간 공지", "reload": "새로고침", "listNote": "최신순입니다. 삭제하면 모든 언어에서 사이트에서 사라집니다.", "del": "삭제", "confirmDel": "모든 사람에게서 이 공지를 삭제할까요?", "deleting": "삭제 중…", "delOk": "삭제 완료 ✅ 약 2–3분 후 사이트에서 사라집니다.", "empty": "공지가 없습니다.", "img": "사진 포함", "errNet": "GitHub에 연결할 수 없습니다. 인터넷을 확인하고 다시 시도하세요.", "errAuth": "저장된 GitHub 키가 더 이상 작동하지 않습니다 (만료되었을 수 있어요). Sherry에게 설정을 다시 해 달라고 요청하세요.", "errBusy": "방금 다른 사람이 공지를 변경했습니다. 다시 시도하세요.", "adminMore": "더 보기", "adminMoreNote": "사이트 관리자용입니다.", "forget": "이 기기에서 비밀번호 지우기", "resetup": "설정 다시 하기 (새 토큰 / 새 비밀번호)", "dataKeyBtn": "🔐 간부 데이터 암호화", "dataKeyConfirm": "지금 데이터 키를 만들까요? 만든 직후 GitHub와 Cloudflare에 복사해 넣어야 합니다.", "dataKeyMade": "데이터 키 생성 완료 ✅ 아래 키를 복사해 안전한 곳에 따로 보관한 뒤:\n1. GitHub repo → Settings → Secrets and variables → Actions → New repository secret. 이름: DATA_KEY\n2. Cloudflare → 내 Worker → Settings → Variables and Secrets → Add → Secret. 이름: DATA_KEY\n3. GitHub → Actions → \"Encrypt Officer Data\" → Run workflow", "dataKeyShown": "암호화가 켜져 있습니다. 데이터 키는 다음과 같습니다 (DATA_KEY 시크릿과 같은 값):", "dataKeyNeedPw": "먼저 간부 비밀번호로 이 페이지의 잠금을 해제하세요.", "dataKeyRelock": "현재 비밀번호로 데이터 키를 열 수 없어 설정을 변경하지 않았습니다.", "yes": "예", "no": "취소", "edit": "수정", "editTitle": "공지 수정", "close": "닫기", "editWhat": "변경할 내용", "editAll": "모든 언어 — 원문을 수정하고 다시 번역", "editAllNote": "원문이 위의 작성 칸에 열립니다. 저장하면 12개 언어가 모두 다시 번역되며, 이 공지에서 언어별로 직접 고친 내용은 대체됩니다.", "editAllGo": "작성 칸에서 열기", "editLangNote": "이 언어만 변경됩니다. 다른 언어는 그대로 유지돼요.", "saveFix": "💾 이 언어 저장", "unfix": "자동 번역으로 되돌리기", "needFix": "이름, 제목, 내용을 모두 입력하세요.", "confirmFix": "모든 사람에게 이 언어 버전을 저장할까요?", "savingFix": "저장 중…", "fixOk": "저장 완료 ✅ 약 2–3분 후 사이트에 표시됩니다.", "confirmUnfix": "이 언어의 직접 수정본을 버리고 자동 번역으로 되돌릴까요?", "unfixOk": "완료 ✅ 약 2–3분 후 사이트에 자동 번역이 다시 표시됩니다.", "notYet": "이 공지는 아직 번역 중입니다. 몇 분 후 새로고침을 누르고 다시 시도하세요.", "fixedTip": "직접 수정됨", "translating": "번역 중…", "editing": "수정 중", "cancelEdit": "수정 취소", "saveEdit": "💾 변경 사항 저장", "confirmEdit": "변경 사항을 저장할까요? 모든 언어가 다시 번역되며, 이 공지에서 언어별로 직접 고친 내용은 대체됩니다.", "editOk": "저장 완료 ✅ 약 2–3분 후 사이트에 새 버전이 표시됩니다.", "gone": "그사이 이 공지가 변경되거나 삭제되었습니다. 새로고침을 누르고 다시 시도하세요.", "editPics": "사진만 추가 — 다시 번역하지 않음", "picNote": "사진이 모든 언어에 한 번에 추가됩니다. 텍스트는 그대로 유지되므로 (언어별 직접 수정본 포함) 다시 번역되지 않습니다.", "picWhere": "위치", "picEnd": "맨 아래", "picTop": "맨 위", "picSave": "💾 사진 추가", "picNone": "먼저 사진을 한 장 이상 선택하세요.", "confirmPics": "이 사진들을 모든 언어의 공지에 추가할까요?", "picOk": "추가 완료 ✅ 약 2–3분 후 사이트에 사진이 표시됩니다."},
 ar: {"txTable": "جارٍ ترجمة ملاحظات الجدول… {n}/{t}", "demoBtn": "مثال", "demoNote": "وضع العصفور الصغير مثالًا هنا — المعاينة بالأسفل تُظهر شكل كل علامة. نصك محفوظ.", "demoBack": "استرجاع نصي", "demoPub": "هذا ما زال مثال العصفور الصغير — اكتب إعلانك أولًا.", "fmtText": "نص", "fmtB": "عريض", "fmtI": "مائل", "fmtU": "تسطير", "fmtS": "يتوسطه خط", "fmtHl": "تظليل", "fmtH1": "عنوان كبير", "fmtH2": "عنوان", "fmtUl": "قائمة نقطية", "fmtOl": "قائمة مرقمة", "fmtQ": "مربع اقتباس", "fmtIn": "زيادة المسافة البادئة (Tab)", "fmtOut": "إنقاص المسافة البادئة (Shift+Tab)", "fmtHr": "خط", "fmtFont": "الخط (للحروف اللاتينية؛ العربية تبقى بالخط العادي)", "col_gold": "ذهبي", "col_orange": "برتقالي", "col_red": "أحمر", "col_green": "أخضر", "col_blue": "أزرق", "col_purple": "بنفسجي", "fStyle": "المظهر", "stPlain": "عادي", "stColumn": "🐦 عمود (يظهر في المربع على يمين الموقع، لا في اللوحة)", "stScroll": "📜 لفافة", "stTheme": "لفافة · {n}", "flagAuto": "لون الراية: افتراضي السِّمة", "fStyleNote": "(تطول اللفافة مع النص في كل لغة)", "title": "نشر إعلان", "subtitle": "اكتبه مرة واحدة — يترجمه الموقع تلقائيًا إلى 12 لغة.", "home": "الرئيسية", "unlockTitle": "أدخل كلمة مرور المسؤولين", "password": "كلمة المرور", "remember": "تذكّرها على هذا الجهاز", "unlock": "فتح", "wrongPw": "كلمة مرور خاطئة. اطلب كلمة مرور المسؤولين من Sherry.", "setupTitle": "الإعداد الأول (لمالك الموقع فقط)", "setupIntro": "يتم هذا مرة واحدة فقط. بعد ذلك يحتاج المسؤولون إلى كلمة المرور التي تختارها هنا فقط.", "setupSteps": ["في GitHub، افتح Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.", "Resource owner: المنظمة التي تملك الموقع. Repository access: Only select repositories → مستودع هذا الموقع.", "Permissions → Repository permissions → Contents: Read and write. Expiration: أطول مدة مسموحة. اضغط Generate، ثم انسخ الرمز.", "الصق الرمز أدناه واختر كلمة مرور للمسؤولين (10 أحرف على الأقل)."], "token": "رمز GitHub", "newPw": "كلمة مرور المسؤولين", "newPw2": "أعد كتابة كلمة المرور", "setupGo": "حفظ الإعداد", "pwShort": "يجب أن تتكون كلمة المرور من 10 أحرف على الأقل.", "pwMismatch": "كلمتا المرور غير متطابقتين.", "setupOk": "تم حفظ الإعداد ✅ أعطِ المسؤولين رابط هذه الصفحة وكلمة المرور.", "writeTitle": "كتابة", "fName": "اسمك", "fLang": "اللغة التي تكتب بها", "fLangNote": "(اكتب بلغتك — ستتم ترجمتها)", "fTitle": "العنوان", "fBody": "الرسالة", "fBodyNote": "(**نص** = خط عريض؛ الروابط تعمل كالمعتاد؛ الصور: استخدم الزر أدناه)", "addImg": "إضافة صورة", "addImgNote": "تُدرَج في موضع المؤشر داخل الرسالة.", "uploadingImg": "جارٍ رفع الصور…", "fLink": "زر يؤدي إلى دليل", "fLinkNote": "(اختياري)", "noGuide": "— لا شيء —", "fExp": "حذف تلقائي", "fExpNote": "(يختفي الإعلان من الموقع تلقائيًا)", "expNever": "أبدًا — يبقى حتى أحذفه", "expToday": "عند نهاية اليوم (00:00 UTC)", "expTomorrow": "عند نهاية الغد (00:00 UTC)", "expD": "بعد {n} أيام", "expD1": "بعد يوم واحد", "expPick": "اختر التاريخ والوقت (UTC)…", "expAt": "→ {t} UTC", "expTag": "🗑️ حذف تلقائي {t} UTC", "expPast": "اختر وقتًا في المستقبل.", "preview": "معاينة", "publish": "📢 نشر", "needAll": "يرجى إدخال اسمك والعنوان والرسالة.", "confirmPub": "هل تريد نشر هذا الإعلان الآن؟", "publishing": "جارٍ الإرسال…", "pubOk": "تم الإرسال ✅ يظهر الإعلان المترجم على الموقع خلال 2–3 دقائق تقريبًا.", "listTitle": "الإعلانات على الموقع", "reload": "تحديث", "listNote": "الأحدث أولًا. الحذف يزيله من الموقع بجميع اللغات.", "del": "حذف", "confirmDel": "هل تريد حذف هذا الإعلان للجميع؟", "deleting": "جارٍ الحذف…", "delOk": "تم الحذف ✅ يختفي من الموقع خلال 2–3 دقائق تقريبًا.", "empty": "لا توجد إعلانات.", "img": "يحتوي على صور", "errNet": "تعذّر الاتصال بـ GitHub. تحقق من الإنترنت وحاول مرة أخرى.", "errAuth": "مفتاح GitHub المحفوظ لم يعد يعمل (ربما انتهت صلاحيته). اطلب من Sherry إعادة الإعداد.", "errBusy": "قام شخص آخر للتو بتعديل الإعلانات. يرجى المحاولة مرة أخرى.", "adminMore": "المزيد", "adminMoreNote": "لمالك الموقع.", "forget": "انسَ كلمة المرور على هذا الجهاز", "resetup": "إعادة الإعداد (رمز جديد / كلمة مرور جديدة)", "dataKeyBtn": "🔐 تشفير بيانات المسؤولين", "dataKeyConfirm": "هل تريد إنشاء مفتاح البيانات الآن؟ بعدها مباشرة ستنسخه إلى GitHub وCloudflare.", "dataKeyMade": "تم إنشاء مفتاح البيانات ✅ انسخ المفتاح أدناه واحتفظ بنسخة منه في مكان آمن، ثم:\n1. GitHub repo → Settings → Secrets and variables → Actions → New repository secret. الاسم: DATA_KEY\n2. Cloudflare → الـ Worker الخاص بك → Settings → Variables and Secrets → Add → Secret. الاسم: DATA_KEY\n3. GitHub → Actions → \"Encrypt Officer Data\" → Run workflow", "dataKeyShown": "التشفير مفعّل. هذا هو مفتاح البيانات (نفس قيمة أسرار DATA_KEY):", "dataKeyNeedPw": "افتح هذه الصفحة بكلمة مرور المسؤولين أولًا.", "dataKeyRelock": "تعذّر فتح مفتاح البيانات بكلمة المرور الحالية، لذلك لم يتم تغيير الإعداد.", "yes": "نعم", "no": "إلغاء", "edit": "تعديل", "editTitle": "تعديل إعلان", "close": "إغلاق", "editWhat": "ما الذي تريد تغييره", "editAll": "جميع اللغات — عدّل النص الأصلي وأعد الترجمة", "editAllNote": "يُفتح النص الأصلي في نموذج الكتابة أعلاه. عند الحفظ تُعاد ترجمة اللغات الـ 12 كلها، وتُستبدل أي تصحيحات يدوية للغات منفردة في هذا الإعلان.", "editAllGo": "فتح في نموذج الكتابة", "editLangNote": "تتغير هذه اللغة فقط. تبقى اللغات الأخرى كما هي.", "saveFix": "💾 حفظ هذه اللغة", "unfix": "استخدام الترجمة التلقائية مجددًا", "needFix": "يرجى إدخال اسمك والعنوان والرسالة.", "confirmFix": "هل تريد حفظ هذه اللغة للجميع؟", "savingFix": "جارٍ الحفظ…", "fixOk": "تم الحفظ ✅ يظهر على الموقع خلال 2–3 دقائق تقريبًا.", "confirmUnfix": "هل تريد تجاهل النسخة اليدوية لهذه اللغة واستخدام الترجمة التلقائية مجددًا؟", "unfixOk": "تم ✅ تعود الترجمة التلقائية إلى الموقع خلال 2–3 دقائق تقريبًا.", "notYet": "لا يزال هذا الإعلان قيد الترجمة. اضغط \"تحديث\" بعد بضع دقائق وحاول مرة أخرى.", "fixedTip": "عُدّل يدويًا", "translating": "جارٍ الترجمة…", "editing": "جارٍ التعديل", "cancelEdit": "إيقاف التعديل", "saveEdit": "💾 حفظ التغييرات", "confirmEdit": "هل تريد حفظ التغييرات؟ ستُعاد ترجمة جميع اللغات، وتُستبدل أي تصحيحات يدوية للغات منفردة في هذا الإعلان.", "editOk": "تم الحفظ ✅ تظهر النسخة الجديدة على الموقع خلال 2–3 دقائق تقريبًا.", "gone": "تم تغيير هذا الإعلان أو حذفه في هذه الأثناء. اضغط \"تحديث\" وحاول مرة أخرى.", "editPics": "إضافة صور فقط — دون ترجمة جديدة", "picNote": "تُضاف الصور إلى جميع اللغات دفعة واحدة. يبقى النص كما هو تمامًا (بما في ذلك التصحيحات اليدوية للغات منفردة)، فلا تُعاد أي ترجمة.", "picWhere": "الموضع", "picEnd": "في النهاية", "picTop": "في الأعلى", "picSave": "💾 إضافة الصور", "picNone": "اختر صورة واحدة على الأقل أولًا.", "confirmPics": "هل تريد إضافة هذه الصور إلى الإعلان بجميع اللغات؟", "picOk": "تمت الإضافة ✅ تظهر الصور على الموقع خلال 2–3 دقائق تقريبًا."},
 pt: {"txTable": "Traduzindo as notas da tabela… {n}/{t}", "demoBtn": "Exemplo", "demoNote": "O Pardalzinho colocou um exemplo aqui — a pré-visualização abaixo mostra cada marcação. Seu texto foi guardado.", "demoBack": "Voltar ao meu texto", "demoPub": "Isto ainda é o exemplo do Pardalzinho — escreva o seu anúncio primeiro.", "fmtText": "texto", "fmtB": "Negrito", "fmtI": "Itálico", "fmtU": "Sublinhado", "fmtS": "Tachado", "fmtHl": "Marca-texto", "fmtH1": "Título grande", "fmtH2": "Título", "fmtUl": "Lista com marcadores", "fmtOl": "Lista numerada", "fmtQ": "Caixa de citação", "fmtIn": "Aumentar recuo (Tab)", "fmtOut": "Diminuir recuo (Shift+Tab)", "fmtHr": "Linha", "fmtFont": "Fonte (letras latinas; outras escritas mantêm a fonte normal)", "col_gold": "Dourado", "col_orange": "Laranja", "col_red": "Vermelho", "col_green": "Verde", "col_blue": "Azul", "col_purple": "Roxo", "fStyle": "Aparência", "stPlain": "Simples", "stColumn": "🐦 Coluna (aparece na caixa à direita do site, não no mural)", "stScroll": "📜 Pergaminho", "stTheme": "Pergaminho · {n}", "flagAuto": "Cor do estandarte: padrão do tema", "fStyleNote": "(o pergaminho cresce com o texto em cada idioma)", "title": "Publicar um anúncio", "subtitle": "Escreva uma vez — o site traduz automaticamente para os 12 idiomas.", "home": "Início", "unlockTitle": "Digite a senha dos oficiais", "password": "Senha", "remember": "Lembrar neste aparelho", "unlock": "Desbloquear", "wrongPw": "Senha errada. Peça a senha dos oficiais à Sherry.", "setupTitle": "Primeira configuração (só a dona do site)", "setupIntro": "Faça isso uma vez. Depois, os oficiais só precisam da senha que você escolher aqui.", "setupSteps": ["No GitHub, abra Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.", "Resource owner: a organização dona do site. Repository access: Only select repositories → o repositório deste site.", "Permissions → Repository permissions → Contents: Read and write. Expiration: o maior prazo permitido. Gere e copie o token.", "Cole o token abaixo e escolha uma senha para os oficiais (pelo menos 10 caracteres)."], "token": "Token do GitHub", "newPw": "Senha dos oficiais", "newPw2": "Digite a senha de novo", "setupGo": "Salvar configuração", "pwShort": "A senha precisa de pelo menos 10 caracteres.", "pwMismatch": "As duas senhas são diferentes.", "setupOk": "Configuração salva ✅ Passe o link desta página e a senha para os oficiais.", "writeTitle": "Escrever", "fName": "Seu nome", "fLang": "Idioma em que você está escrevendo", "fLangNote": "(escreva no seu idioma — ele é traduzido)", "fTitle": "Título", "fBody": "Mensagem", "fBodyNote": "(**texto** = negrito; links funcionam normalmente; imagens: use o botão abaixo)", "addImg": "Adicionar imagem", "addImgNote": "Ela entra onde o cursor estiver na mensagem.", "uploadingImg": "Enviando imagens…", "fLink": "Botão para um guia", "fLinkNote": "(opcional)", "noGuide": "— nenhum —", "fExp": "Exclusão automática", "fExpNote": "(o anúncio some do site sozinho)", "expNever": "Nunca — manter até eu excluir", "expToday": "Quando hoje terminar (00:00 UTC)", "expTomorrow": "Quando amanhã terminar (00:00 UTC)", "expD": "Depois de {n} dias", "expD1": "Depois de 1 dia", "expPick": "Escolher data e hora (UTC)…", "expAt": "→ {t} UTC", "expTag": "🗑️ exclusão automática {t} UTC", "expPast": "Escolha um horário no futuro.", "preview": "Prévia", "publish": "📢 Publicar", "needAll": "Preencha seu nome, o título e a mensagem.", "confirmPub": "Publicar este anúncio agora?", "publishing": "Enviando…", "pubOk": "Enviado ✅ O anúncio traduzido aparece no site em cerca de 2–3 minutos.", "listTitle": "Anúncios no site", "reload": "Atualizar", "listNote": "Os mais novos primeiro. Excluir remove do site em todos os idiomas.", "del": "Excluir", "confirmDel": "Excluir este anúncio para todos?", "deleting": "Excluindo…", "delOk": "Excluído ✅ Some do site em cerca de 2–3 minutos.", "empty": "Nenhum anúncio.", "img": "tem imagens", "errNet": "Não foi possível conectar ao GitHub. Confira a internet e tente de novo.", "errAuth": "A chave do GitHub salva não funciona mais (pode ter expirado). Peça à Sherry para refazer a configuração.", "errBusy": "Outra pessoa acabou de mudar os anúncios. Tente de novo.", "adminMore": "Mais", "adminMoreNote": "Para a dona do site.", "forget": "Esquecer a senha neste aparelho", "resetup": "Refazer a configuração (novo token / nova senha)", "dataKeyBtn": "🔐 Criptografia dos dados dos oficiais", "dataKeyConfirm": "Criar a chave de dados agora? Logo depois você vai copiá-la no GitHub e no Cloudflare.", "dataKeyMade": "Chave de dados criada ✅ Copie a chave abaixo, guarde uma cópia num lugar seguro e depois:\n1. Repositório no GitHub → Settings → Secrets and variables → Actions → New repository secret. Nome: DATA_KEY\n2. Cloudflare → seu Worker → Settings → Variables and Secrets → Add → Secret. Nome: DATA_KEY\n3. GitHub → Actions → \"Encrypt Officer Data\" → Run workflow", "dataKeyShown": "A criptografia está ligada. Esta é a chave de dados (o mesmo valor dos secrets DATA_KEY):", "dataKeyNeedPw": "Desbloqueie esta página com a senha dos oficiais primeiro.", "dataKeyRelock": "Não foi possível abrir a chave de dados com a senha atual, então a configuração não foi alterada.", "yes": "Sim", "no": "Cancelar", "edit": "Editar", "editTitle": "Editar um anúncio", "close": "Fechar", "editWhat": "O que mudar", "editAll": "Todos os idiomas — mudar o original e traduzir de novo", "editAllNote": "O original abre no formulário Escrever acima. Ao salvar, os 12 idiomas são traduzidos de novo, e as correções feitas num só idioma neste anúncio são substituídas.", "editAllGo": "Abrir no formulário Escrever", "editLangNote": "Só este idioma muda. Os outros idiomas ficam como estão.", "saveFix": "💾 Salvar este idioma", "unfix": "Usar a tradução automática de novo", "needFix": "Preencha seu nome, o título e a mensagem.", "confirmFix": "Salvar este idioma para todos?", "savingFix": "Salvando…", "fixOk": "Salvo ✅ Aparece no site em cerca de 2–3 minutos.", "confirmUnfix": "Descartar a versão feita à mão deste idioma e usar a tradução automática de novo?", "unfixOk": "Pronto ✅ A tradução automática volta ao site em cerca de 2–3 minutos.", "notYet": "Este anúncio ainda está sendo traduzido. Toque em Atualizar daqui a alguns minutos e tente de novo.", "fixedTip": "editado à mão", "translating": "traduzindo…", "editing": "Editando", "cancelEdit": "Parar de editar", "saveEdit": "💾 Salvar mudanças", "confirmEdit": "Salvar as mudanças? Todos os idiomas são traduzidos de novo, e as correções feitas num só idioma neste anúncio são substituídas.", "editOk": "Salvo ✅ A nova versão aparece no site em cerca de 2–3 minutos.", "gone": "Este anúncio foi mudado ou excluído nesse meio-tempo. Toque em Atualizar e tente de novo.", "editPics": "Só adicionar imagens — sem nova tradução", "picNote": "As imagens entram em todos os idiomas de uma vez. O texto fica exatamente como está (inclusive as correções num só idioma), então nada é traduzido de novo.", "picWhere": "Onde", "picEnd": "No final", "picTop": "No início", "picSave": "💾 Adicionar as imagens", "picNone": "Escolha pelo menos uma imagem primeiro.", "confirmPics": "Adicionar estas imagens ao anúncio em todos os idiomas?", "picOk": "Adicionadas ✅ As imagens aparecem no site em cerca de 2–3 minutos."},

  en: {
    title: "Post an announcement", subtitle: "Write it once — the site translates it into all 12 languages automatically.",
    home: "Home",
    unlockTitle: "Enter the officer password", password: "Password", remember: "Remember on this device", unlock: "Unlock",
    wrongPw: "Wrong password. Ask Sherry for the officer password.",
    setupTitle: "First-time setup (site owner only)",
    setupIntro: "Do this once. After that, officers only need the password you choose here.",
    setupSteps: [
      "On GitHub, open Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.",
      "Resource owner: the organization that owns the site. Repository access: Only select repositories → this site's repository.",
      "Permissions → Repository permissions → Contents: Read and write. Expiration: the longest allowed. Generate, then copy the token.",
      "Paste the token below and choose an officer password (at least 10 characters).",
    ],
    token: "GitHub token", newPw: "Officer password", newPw2: "Type the password again", setupGo: "Save setup",
    pwShort: "The password needs at least 10 characters.", pwMismatch: "The two passwords are different.",
    setupOk: "Setup saved ✅ Give the officers this page's link and the password.",
    writeTitle: "Write", fName: "Your name", fLang: "Language you're writing in",
    fLangNote: "(write in your own language — it gets translated)",
    fTitle: "Title", fBody: "Message",
    fBodyNote: "(select text, then use the buttons: bold, colour, lists, headings…; links work as normal; pictures: use the button below)",
    addImg: "Add picture", addImgNote: "It goes where the cursor is in the message.", txTable: "Translating the table's own notes… {n}/{t}", uploadingImg: "Uploading pictures…",
    fLink: "Button to a guide", fLinkNote: "(optional)", noGuide: "— none —",
    fmtText: "text", fmtB: "Bold", fmtI: "Italic", fmtU: "Underline", fmtS: "Strikethrough", fmtHl: "Highlight", fmtH1: "Big heading", fmtH2: "Heading", fmtUl: "bullets", fmtOl: "Numbered list", fmtQ: "Quote box", fmtIn: "Indent (Tab)", fmtOut: "Outdent (Shift+Tab)", fmtHr: "Line", fmtFont: "Font (Latin letters; other scripts keep the normal font)", col_gold: "Gold", col_orange: "Orange", col_red: "Red", col_green: "Green", col_blue: "Blue", col_purple: "Purple", demoBtn: "Example", demoNote: "Little Sparrow put an example here — the preview below shows how each mark looks. Your own text is saved.", demoBack: "My text back", demoPub: "This is still Little Sparrow's example — write your own announcement first.", fStyle: "Look", stPlain: "Plain", stColumn: "🐦 Column (shown in the box on the right of the site, not on the board)", stScroll: "📜 Scroll", stTheme: "Scroll · {n}", flagAuto: "Banner colour: theme default", fStyleNote: "(the scroll grows with the text in every language; a theme adds the event picture on top)", fExp: "Auto-delete", fExpNote: "(the announcement disappears from the site by itself)",
    expNever: "Never — keep it until I delete it", expToday: "When today ends (00:00 UTC)", expTomorrow: "When tomorrow ends (00:00 UTC)", expD: "After {n} days", expD1: "After 1 day", expPick: "Pick a date & time (UTC)…",
    expAt: "→ {t} UTC", expTag: "🗑️ auto-delete {t} UTC", expPast: "Pick a time in the future.",
    preview: "Preview", publish: "📢 Publish",
    needAll: "Please fill in your name, the title and the message.",
    confirmPub: "Publish this announcement now?",
    publishing: "Sending…",
    pubOk: "Sent ✅ The translated announcement shows up on the site in about 2–3 minutes.",
    listTitle: "Announcements on the site", reload: "Refresh",
    listNote: "Newest first. Deleting removes it from the site in all languages.",
    del: "Delete", confirmDel: "Delete this announcement for everyone?", deleting: "Deleting…", delOk: "Deleted ✅ It disappears from the site in about 2–3 minutes.",
    empty: "No announcements.", img: "has pictures",
    errNet: "Couldn't reach GitHub. Check the internet and try again.",
    errAuth: "The saved GitHub key no longer works (it may have expired). Ask Sherry to redo the setup.",
    errBusy: "Someone else just changed the announcements. Please try again.",
    adminMore: "More", adminMoreNote: "For the site owner.",
    forget: "Forget the password on this device", resetup: "Redo the setup (new token / new password)",
    dataKeyBtn: "🔐 Officer data encryption",
    dataKeyConfirm: "Create the data key now? Right after, you'll copy it into GitHub and Cloudflare.",
    dataKeyMade: "Data key created ✅ Copy the key below, keep a copy somewhere safe, then:\n1. GitHub repo → Settings → Secrets and variables → Actions → New repository secret. Name: DATA_KEY\n2. Cloudflare → your Worker → Settings → Variables and Secrets → Add → Secret. Name: DATA_KEY\n3. GitHub → Actions → \"Encrypt Officer Data\" → Run workflow",
    dataKeyShown: "Encryption is on. This is the data key (same value as the DATA_KEY secrets):",
    dataKeyNeedPw: "Unlock this page with the officer password first.",
    dataKeyRelock: "The data key couldn't be opened with the current password, so the setup was not changed.",
    yes: "Yes", no: "Cancel",
    edit: "Edit", editTitle: "Edit an announcement", close: "Close", editWhat: "What to change",
    editAll: "All languages — change the original and translate again",
    editAllNote: "The original opens in the Write form above. When you save, all 12 languages are translated again, and any one-language fixes on this announcement are replaced.",
    editAllGo: "Open in the Write form",
    editLangNote: "Only this language changes. The other languages stay as they are.",
    saveFix: "💾 Save this language", unfix: "Use the automatic translation again",
    needFix: "Please fill in your name, the title and the message.",
    confirmFix: "Save this language for everyone?", savingFix: "Saving…",
    fixOk: "Saved ✅ It shows on the site in about 2–3 minutes.",
    confirmUnfix: "Throw away the hand-made version of this language and use the automatic translation again?",
    unfixOk: "Done ✅ The automatic translation is back on the site in about 2–3 minutes.",
    notYet: "This announcement is still being translated. Press Refresh in a few minutes and try again.",
    fixedTip: "edited by hand", translating: "translating…",
    editing: "Editing", cancelEdit: "Stop editing", saveEdit: "💾 Save changes",
    confirmEdit: "Save the changes? All languages are translated again, and any one-language fixes on this announcement are replaced.",
    editOk: "Saved ✅ The new version shows on the site in about 2–3 minutes.",
    gone: "This announcement was changed or deleted meanwhile. Press Refresh and try again.",
    editPics: "Add pictures only — no new translation",
    picNote: "The pictures go into every language at once. The text stays exactly as it is (one-language fixes too), so nothing is translated again.",
    picWhere: "Where", picEnd: "At the end", picTop: "At the top", picSave: "💾 Add the pictures",
    picNone: "Choose at least one picture first.", confirmPics: "Add these pictures to the announcement in all languages?",
    picOk: "Added ✅ The pictures show on the site in about 2–3 minutes.",
  },
  zh: {
    title: "發布公告", subtitle: "寫一次就好，網站會自動翻成 12 種語言。",
    home: "回主頁",
    unlockTitle: "輸入幹部密碼", password: "密碼", remember: "在這台裝置記住", unlock: "解鎖",
    wrongPw: "密碼錯誤。請向 Sherry 索取幹部密碼。",
    setupTitle: "第一次設定（只有網站管理者要做）",
    setupIntro: "只要做一次。之後幹部只需要你在這裡設定的密碼。",
    setupSteps: [
      "到 GitHub：Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token。",
      "Resource owner 選網站所屬的組織；Repository access 選 Only select repositories → 這個網站的專案。",
      "Permissions → Repository permissions → Contents 選 Read and write；Expiration 選最長。按 Generate，複製權杖。",
      "把權杖貼在下面，並設定一組幹部密碼（至少 10 個字）。",
    ],
    token: "GitHub 權杖", newPw: "幹部密碼", newPw2: "再輸入一次密碼", setupGo: "儲存設定",
    pwShort: "密碼至少要 10 個字。", pwMismatch: "兩次輸入的密碼不一樣。",
    setupOk: "設定完成 ✅ 把這頁的網址和密碼給幹部就可以了。",
    writeTitle: "撰寫", fName: "你的名字", fLang: "你用哪種語言寫",
    fLangNote: "（用你自己的語言寫就好，會自動翻譯）",
    fTitle: "標題", fBody: "內容",
    fBodyNote: "（選取文字後按上面的按鈕：粗體、顏色、條列、標題…；網址會自動變成連結；圖片用下方按鈕加入）",
    addImg: "加入圖片", addImgNote: "圖片會插在內容裡游標所在的位置。", txTable: "翻譯表格裡自己寫的備註…… {n}/{t}", uploadingImg: "上傳圖片中…",
    fLink: "附上指南按鈕", fLinkNote: "（可不選）", noGuide: "— 不附 —",
    fmtText: "文字", fmtB: "粗體", fmtI: "斜體", fmtU: "底線", fmtS: "刪除線", fmtHl: "螢光筆", fmtH1: "大標題", fmtH2: "小標題", fmtUl: "項目符號", fmtOl: "編號清單", fmtQ: "引言框", fmtIn: "增加縮排（Tab）", fmtOut: "減少縮排（Shift+Tab）", fmtHr: "分隔線", fmtFont: "字體（英文字母適用；中文等其他文字維持原本字體）", col_gold: "金", col_orange: "橘", col_red: "紅", col_green: "綠", col_blue: "藍", col_purple: "紫", demoBtn: "示範", demoNote: "小麻雀放了一份示範在這裡，下面的預覽就是每個功能的成果。你原本寫的已經先存起來了。", demoBack: "還原我的文字", demoPub: "這還是小麻雀的示範喔，先寫你自己的公告再發布。", fStyle: "樣式", stPlain: "一般", stColumn: "🐦 專欄（顯示在網站右邊的框，不在公告區）", stScroll: "📜 捲軸", stTheme: "捲軸・{n}", flagAuto: "旗子顏色：主題預設", fStyleNote: "（捲軸會跟著每種語言的文字長度自動拉長；選主題會在上面加活動圖片）", fExp: "自動刪除", fExpNote: "（時間到公告會自己從網站消失）",
    expNever: "不要 — 留到我手動刪除", expToday: "今天結束時（UTC 00:00）", expTomorrow: "明天結束時（UTC 00:00）", expD: "{n} 天後", expD1: "1 天後", expPick: "自己選日期和時間（UTC）…",
    expAt: "→ UTC {t}", expTag: "🗑️ UTC {t} 自動刪除", expPast: "請選一個未來的時間。",
    preview: "預覽", publish: "📢 發布",
    needAll: "請填寫名字、標題和內容。",
    confirmPub: "確定現在發布這則公告？",
    publishing: "傳送中…",
    pubOk: "已送出 ✅ 大約 2–3 分鐘後，翻譯好的公告就會出現在網站上。",
    listTitle: "網站上目前的公告", reload: "重新整理",
    listNote: "新的在最上面。刪除後，所有語言都會一起從網站上移除。",
    del: "刪除", confirmDel: "確定要刪除這則公告？", deleting: "刪除中…", delOk: "已刪除 ✅ 大約 2–3 分鐘後會從網站上消失。",
    empty: "目前沒有公告。", img: "含圖片",
    errNet: "連不上 GitHub，請檢查網路後再試一次。",
    errAuth: "存的 GitHub 權杖已經不能用了（可能過期）。請 Sherry 重新設定。",
    errBusy: "剛好有人也在改公告，請再試一次。",
    adminMore: "更多", adminMoreNote: "給網站管理者用。",
    forget: "忘記這台裝置上的密碼", resetup: "重新設定（新權杖／新密碼）",
    dataKeyBtn: "🔐 幹部資料加密",
    dataKeyConfirm: "現在建立資料金鑰？建立後要馬上把它貼到 GitHub 和 Cloudflare。",
    dataKeyMade: "資料金鑰已建立 ✅ 複製下面的金鑰，另外存一份在安全的地方，然後：\n1. GitHub repo → Settings → Secrets and variables → Actions → New repository secret，名稱 DATA_KEY\n2. Cloudflare → 你的 Worker → Settings → Variables and Secrets → Add → Secret，名稱 DATA_KEY\n3. GitHub → Actions →「Encrypt Officer Data」→ Run workflow",
    dataKeyShown: "加密已開啟。這是資料金鑰（和兩個 DATA_KEY secret 的值相同）：",
    dataKeyNeedPw: "請先用幹部密碼解鎖這一頁。",
    dataKeyRelock: "目前的密碼打不開資料金鑰，所以沒有變更設定。",
    yes: "確定", no: "取消",
    edit: "修改", editTitle: "修改公告", close: "關閉", editWhat: "要改什麼",
    editAll: "全部語言 — 改原文，再重新翻譯",
    editAllNote: "原文會放回上方的撰寫區。儲存後 12 種語言會全部重新翻譯，這則公告之前單獨修改過的語言也會被換掉。",
    editAllGo: "放到撰寫區修改",
    editLangNote: "只改這個語言，其他語言保持不變。",
    saveFix: "💾 儲存這個語言", unfix: "改回自動翻譯",
    needFix: "請填寫名字、標題和內容。",
    confirmFix: "確定儲存這個語言的版本？", savingFix: "儲存中…",
    fixOk: "已儲存 ✅ 大約 2–3 分鐘後會出現在網站上。",
    confirmUnfix: "確定丟掉這個語言的手動版本，改回自動翻譯？",
    unfixOk: "完成 ✅ 大約 2–3 分鐘後網站會換回自動翻譯。",
    notYet: "這則公告還在翻譯中，請過幾分鐘按「重新整理」再試。",
    fixedTip: "已手動修改", translating: "翻譯中…",
    editing: "正在修改", cancelEdit: "取消修改", saveEdit: "💾 儲存修改",
    confirmEdit: "確定儲存修改？所有語言會重新翻譯，這則公告之前單獨修改過的語言也會被換掉。",
    editOk: "已儲存 ✅ 大約 2–3 分鐘後網站上會換成新版本。",
    gone: "這則公告剛剛被改過或刪掉了，請按「重新整理」再試一次。",
    editPics: "只加圖片 — 不重新翻譯",
    picNote: "圖片會一次加進所有語言。文字完全不變（手動改過的語言也保留），所以不會重新翻譯。",
    picWhere: "放在哪裡", picEnd: "最後面", picTop: "最上面", picSave: "💾 加入圖片",
    picNone: "請先選至少一張圖片。", confirmPics: "確定把這些圖片加到這則公告的所有語言？",
    picOk: "已加入 ✅ 大約 2–3 分鐘後圖片會出現在網站上。",
  },
};

/* ===== helpers ===== */
const $ = (id) => ROOT.querySelector("#" + CSS.escape(id)) || document["getElementById"](id);
const store = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
const save = () => { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} };
window.addEventListener("nxs-officer-pw", (e) => { store.pw = e.detail; });   // saved by the shared password card
/* one language for all officer tabs (set from the main site when you enter, and by the language button on any tab) */
let ui = OFFICER.lang;
for (const [l, o] of Object.entries({"en": {"fAt": "Publish at", "fAtNote": "(leave empty = publish now)", "atClear": "✕ Now", "atWhen": "Goes out about {t} (your time) — on the site within ~10–20 minutes after.", "schedTitle": "Scheduled", "schedNote": "Waiting for their time. Kept encrypted — not on the site and not readable in the public files until they go out.", "schedAt": "⏰ {t}", "schedEdit": "Edit", "schedNow": "🚀 Publish now", "schedDel": "Cancel", "schedOk": "Scheduled — it goes out by itself at that time.", "schedSaved": "Scheduled announcement updated.", "schedPast": "The publish time is in the past — pick a later time or clear it to publish now.", "schedExp": "The auto-delete time is before the publish time.", "schedNeedKey": "Scheduling needs the officer data key (turn on encryption at the bottom of this page).", "schedNoEdit": "This one is already published — clear “Publish at” to save the edit.", "confirmSched": "Schedule this announcement for {t}?", "confirmSchedDel": "Cancel this scheduled announcement? It is deleted.", "confirmSchedNow": "Publish this one right now?", "schedEditing": "⏰ scheduled"}, "zh": {"fAt": "發布時間", "fAtNote": "（留空 = 馬上發）", "atClear": "✕ 馬上發", "atWhen": "大約 {t}（你的時間）發出——之後 10–20 分鐘內上線。", "schedTitle": "排程中", "schedNote": "還在等時間的公告。加密保存——發出前不會出現在網站，公開檔案裡也讀不到。", "schedAt": "⏰ {t}", "schedEdit": "編輯", "schedNow": "🚀 立刻發", "schedDel": "取消", "schedOk": "已排程——時間到會自己發出去。", "schedSaved": "排程中的公告已更新。", "schedPast": "發布時間已經過了——選晚一點的時間，或清掉改成馬上發。", "schedExp": "自動刪除的時間比發布時間還早。", "schedNeedKey": "預約發布需要幹部資料金鑰（在本頁最下面開啟加密）。", "schedNoEdit": "這則已經發布了——把「發布時間」清掉再儲存修改。", "confirmSched": "要預約在 {t} 發布這則公告嗎？", "confirmSchedDel": "要取消這則排程中的公告嗎？會直接刪除。", "confirmSchedNow": "要現在就發布這則嗎？", "schedEditing": "⏰ 排程中"}, "pt": {"fAt": "Publicar em", "fAtNote": "(vazio = publicar agora)", "atClear": "✕ Agora", "atWhen": "Sai por volta de {t} (seu horário) — no site em ~10–20 minutos depois.", "schedTitle": "Agendados", "schedNote": "Esperando a hora. Ficam criptografados — fora do site e ilegíveis nos arquivos públicos até saírem.", "schedAt": "⏰ {t}", "schedEdit": "Editar", "schedNow": "🚀 Publicar agora", "schedDel": "Cancelar", "schedOk": "Agendado — sai sozinho nessa hora.", "schedSaved": "Anúncio agendado atualizado.", "schedPast": "A hora de publicação já passou — escolha uma hora depois ou limpe para publicar agora.", "schedExp": "A exclusão automática é antes da hora de publicação.", "schedNeedKey": "Agendar precisa da chave de dados dos oficiais (ative a criptografia no fim desta página).", "schedNoEdit": "Este já foi publicado — limpe “Publicar em” para salvar a edição.", "confirmSched": "Agendar este anúncio para {t}?", "confirmSchedDel": "Cancelar este anúncio agendado? Ele é apagado.", "confirmSchedNow": "Publicar este agora mesmo?", "schedEditing": "⏰ agendado"}, "ar": {"fAt": "وقت النشر", "fAtNote": "(فارغ = انشر الآن)", "atClear": "✕ الآن", "atWhen": "يُنشر نحو {t} (بتوقيتك) — يظهر في الموقع خلال 10–20 دقيقة بعده.", "schedTitle": "المجدولة", "schedNote": "بانتظار وقتها. تُحفظ مشفّرة — لا تظهر في الموقع ولا تُقرأ في الملفات العامة حتى تُنشر.", "schedAt": "⏰ {t}", "schedEdit": "تعديل", "schedNow": "🚀 انشر الآن", "schedDel": "إلغاء", "schedOk": "تمت الجدولة — يُنشر تلقائيًا في ذلك الوقت.", "schedSaved": "تم تحديث الإعلان المجدول.", "schedPast": "وقت النشر قد مضى — اختر وقتًا لاحقًا أو امسحه للنشر الآن.", "schedExp": "وقت الحذف التلقائي قبل وقت النشر.", "schedNeedKey": "الجدولة تحتاج مفتاح بيانات الضباط (فعّل التشفير أسفل هذه الصفحة).", "schedNoEdit": "هذا الإعلان منشور بالفعل — امسح «وقت النشر» لحفظ التعديل.", "confirmSched": "جدولة هذا الإعلان في {t}؟", "confirmSchedDel": "إلغاء هذا الإعلان المجدول؟ سيُحذف.", "confirmSchedNow": "نشر هذا الإعلان الآن؟", "schedEditing": "⏰ مجدول"}, "ko": {"fAt": "게시 시간", "fAtNote": "(비우면 = 바로 게시)", "atClear": "✕ 바로", "atWhen": "{t}쯤(내 시간) 게시 — 그 뒤 10–20분 안에 사이트에 올라가요.", "schedTitle": "예약됨", "schedNote": "시간을 기다리는 공지. 암호화해서 보관 — 게시 전에는 사이트에도 없고 공개 파일에서도 읽을 수 없어요.", "schedAt": "⏰ {t}", "schedEdit": "수정", "schedNow": "🚀 지금 게시", "schedDel": "취소", "schedOk": "예약됨 — 그 시간에 알아서 게시돼요.", "schedSaved": "예약된 공지를 수정했어요.", "schedPast": "게시 시간이 이미 지났어요 — 더 늦은 시간을 고르거나 비워서 바로 게시하세요.", "schedExp": "자동 삭제 시간이 게시 시간보다 빨라요.", "schedNeedKey": "예약에는 간부 데이터 키가 필요해요(이 페이지 맨 아래에서 암호화를 켜세요).", "schedNoEdit": "이미 게시된 공지예요 — “게시 시간”을 비우고 수정 내용을 저장하세요.", "confirmSched": "이 공지를 {t}에 예약할까요?", "confirmSchedDel": "이 예약 공지를 취소할까요? 삭제돼요.", "confirmSchedNow": "이 공지를 지금 바로 게시할까요?", "schedEditing": "⏰ 예약됨"}})) Object.assign(T[l], o);   // ⏰ scheduled announcements
for (const [l, o] of Object.entries({"en": {"mvUp": "Move up", "mvDown": "Move down", "mvOk": "Order changed — the site follows in a minute or two."}, "zh": {"mvUp": "往上移", "mvDown": "往下移", "mvOk": "順序已更改——網站一兩分鐘後跟上。"}, "pt": {"mvUp": "Mover para cima", "mvDown": "Mover para baixo", "mvOk": "Ordem alterada — o site acompanha em um ou dois minutos."}, "ar": {"mvUp": "تحريك للأعلى", "mvDown": "تحريك للأسفل", "mvOk": "تم تغيير الترتيب — يتبعه الموقع خلال دقيقة أو دقيقتين."}, "ko": {"mvUp": "위로", "mvDown": "아래로", "mvOk": "순서를 바꿨어요 — 사이트는 1~2분 뒤에 반영돼요."}})) Object.assign(T[l], o);   // ↕️ reorder
const tr = (k) => T[ui][k] ?? T.en[k] ?? k;
const esc = OFFICER.util.esc;
let TOKEN = null;
let OFFICER_PW = null;   // kept in memory only, to re-lock the data key when the password changes

function showMsg(id, kind, text) { const el = $(id); el.className = "msg " + kind; el.textContent = text; }
function askYesNo(text) {
  return new Promise((resolve) => {
    const m = document.createElement("div"); m.className = "modal";
    m.innerHTML = `<div class="card"><p style="margin-top:0">${esc(text)}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-a="0">${esc(tr("no"))}</button><button class="btn primary" data-a="1">${esc(tr("yes"))}</button></div></div>`;
    m.onclick = (e) => { const a = e.target.dataset.a; if (a !== undefined || e.target === m) { m.remove(); resolve(a === "1"); } };
    ROOT.appendChild(m);
  });
}

/* UTF-8 <-> base64 */
const b64enc = (bytes) => { let s = ""; const u = new Uint8Array(bytes); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const b64dec = (b64) => Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0));
const utf8ToB64 = (str) => b64enc(new TextEncoder().encode(str));
const b64ToUtf8 = (b64) => new TextDecoder().decode(b64dec(b64));

/* password -> AES key (PBKDF2), token encrypted with AES-GCM */
const deriveKey = (pw, salt, iter) => OfficerData.pbkdf(pw, salt, iter, ["encrypt", "decrypt"]);   // shared + remembered across the officer tabs
async function encryptToken(token, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 310000;
  const key = await deriveKey(pw, salt, iter);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(token));
  return { v: 1, iter, salt: b64enc(salt), iv: b64enc(iv), data: b64enc(data) };
}
async function decryptToken(blob, pw) {
  const key = await deriveKey(pw, b64dec(blob.salt), blob.iter);
  const data = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64dec(blob.iv) }, key, b64dec(blob.data));
  return new TextDecoder().decode(data);
}

/* GitHub contents API */
const gh = (method, path, body, token = TOKEN) => OFFICER.gh(method, path, body, token);   // shared (js/officer/core.js)
const errText = (e) => tr(e.message === "auth" ? "errAuth" : e.message === "busy" ? "errBusy" : "errNet");

/* read-modify-write of the source file, retried once if someone else changed it meanwhile */
async function editFile(path, change, message) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const f = await gh("GET", path);           // null if the file doesn't exist yet
    const next = change(f ? b64ToUtf8(f.content) : "");
    try { return await gh("PUT", path, { message, content: utf8ToB64(next), sha: f ? f.sha : undefined, branch: BRANCH }); }
    catch (e) { if (e.message !== "busy" || attempt) throw e; }
  }
}
const editSource = (change, message) => editFile(SOURCE_PATH, change, message);
/* a JSON file from the repo (fresh); files over 1 MB come back without content, then read the site's copy */
async function readJson(path) {
  const f = await gh("GET", path);
  if (!f) return null;
  let txt = f.content ? b64ToUtf8(f.content) : "";
  if (!txt.trim() && f.size) txt = await (await fetch(path + "?t=" + Date.now(), { cache: "no-store" })).text();
  try { return txt.trim() ? JSON.parse(txt) : null; } catch (e) { return null; }
}
/* same id the translator gives a block: first 10 hex of sha1(JSON of the parsed block) */
async function blockId(block) {
  const { expires, style, ...rest } = jsyaml.load(block) || {};   // the auto-delete time and the 📜 style aren't part of the id (changing them doesn't re-translate)
  const h = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(JSON.stringify(rest)));
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 10);
}

/* ===== announcement blocks ===== */
const splitBlocks = (md) => md.replace(/\r/g, "").split(/^---$/m).map((s) => s.trim()).filter(Boolean);
const joinBlocks = (blocks) => "---\n" + blocks.join("\n---\n") + "\n";
function makeBlock({ author, lang, title, body, created, expires, style }) {
  const content = body.replace(/\r/g, "").replace(/\t/g, "  ").replace(/^\s*\n/, "").trimEnd();
  const lines = content.split("\n").map((l) => (l.trim() ? "  " + l : ""));
  return [
    `author: ${JSON.stringify(author.trim())}`,
    ...(created ? [`created: ${JSON.stringify(created)}`] : []),   // an edited announcement keeps its first date
    `lang: ${lang}`,
    `title: ${JSON.stringify(title.trim())}`,
    `images: []`,
    ...(expires ? [`expires: ${JSON.stringify(expires)}`] : []),   // auto-delete time (UTC); the hourly clean-up removes it after this
    ...(style ? [`style: ${style}`] : []),   // 📜 "scroll" = shown on a scroll on the site
    `content: |`,
    ...lines,
  ].join("\n");
}
/* ---- auto-delete ---- */
const EXP_OPTS = ["never", "today", "tomorrow", "1", "2", "3", "7", "pick"];
function fillExp() {
  const keep = $("expSel").value || "never";
  $("expSel").innerHTML = EXP_OPTS.map((k) => `<option value="${k}">${esc(k === "never" ? tr("expNever") : k === "today" ? tr("expToday") : k === "tomorrow" ? tr("expTomorrow") : k === "pick" ? tr("expPick") : (k === "1" ? tr("expD1") : tr("expD").replace("{n}", k)))}</option>`).join("");
  $("expSel").value = keep;
  if (!$("expHour").options.length) $("expHour").innerHTML = Array.from({ length: 24 }, (_, h) => `<option value="${h}">${String(h).padStart(2, "0")}:00 UTC</option>`).join("");
  showExp();
}
const expFmt = (iso) => iso.slice(0, 16).replace("T", " ").slice(5).replace("-", "/");
/* the chosen auto-delete time as an ISO string ("" = never) */
function expValue() {
  const k = $("expSel").value, DAYMS = 864e5, today = Math.floor(Date.now() / DAYMS) * DAYMS;
  if (k === "never" || !k) return "";
  if (k === "today") return new Date(today + DAYMS).toISOString();
  if (k === "tomorrow") return new Date(today + 2 * DAYMS).toISOString();
  if (k === "pick") { const d = Date.parse($("expDate").value + "T00:00:00Z"); return isNaN(d) ? "" : new Date(d + (+$("expHour").value) * 36e5).toISOString(); }
  return new Date(Math.round((Date.now() + (+k) * DAYMS) / 36e5) * 36e5).toISOString();   // N days from now, on the hour
}
function showExp() {
  const pick = $("expSel").value === "pick";
  $("expDate").hidden = $("expHour").hidden = !pick;
  const v = expValue(); $("expWhen").textContent = v ? tr("expAt").replace("{t}", expFmt(v)) : "";
}
function setExp(iso) {   // editing: show the saved time
  if (!iso || isNaN(Date.parse(iso))) { $("expSel").value = "never"; return showExp(); }
  const d = new Date(iso); $("expSel").value = "pick"; $("expDate").value = d.toISOString().slice(0, 10); $("expHour").value = String(d.getUTCHours()); showExp();
}
["expSel", "expDate", "expHour"].forEach((id) => $(id).addEventListener("change", showExp));
/* ---- ⏰ publish later (Sherry 2026-11-16) ----
   A scheduled announcement waits in data/ann-scheduled-x7k2p9.json, ENCRYPTED with the officer data key ({ items: [{ id, at, block, title, author }] }),
   so nothing is on the site or readable in the public repo before its time. The translate job (every 10 minutes) moves the due ones into
   the source file (scripts/translate-announcements.js releaseDue) — from then on they are normal announcements. Pictures are uploaded when
   it is scheduled (they need to be in the repo; nothing links to them until it goes out). */
const SCHED_PATH = "data/ann-scheduled-x7k2p9.json";
let SCHED = [], editingSched = null;   // editingSched = id of the scheduled item now in the Write form
const atFmt = (iso) => new Date(iso).toLocaleString(({ zh: "zh-TW", pt: "pt-BR", ar: "ar-u-nu-latn", ko: "ko-KR" }[OFFICER.lang] || "en-GB"), { month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" });
function atValue() { const v = $("pubAt").value; if (!v) return ""; const d = new Date(v); return isNaN(d) ? "" : d.toISOString(); }
function setAt(iso) { const d = iso ? new Date(iso) : null; $("pubAt").value = d && !isNaN(d) ? new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ""; showAt(); }
function showAt() { const v = atValue(); $("pubAtWhen").textContent = v ? tr("atWhen").replace("{t}", atFmt(v)) : ""; $("pubAtClear").hidden = !v;
  if (typeof showEditing === "function") showEditing(); }
async function schedRead() {
  const f = await gh("GET", SCHED_PATH); if (!f) return { sha: undefined, items: [] };
  let obj = null; try { obj = await OfficerData.open(JSON.parse(b64ToUtf8(f.content))); } catch (e) { throw new Error(e.message === "locked" ? "nokey" : "net"); }
  return { sha: f.sha, items: obj && Array.isArray(obj.items) ? obj.items : [] };
}
async function schedWrite(change, message) {
  if (!OfficerData.ready()) throw new Error("nokey");
  for (let attempt = 0; attempt < 2; attempt++) {
    const cur = await schedRead(), next = change(cur.items);
    try { await gh("PUT", SCHED_PATH, { message, content: utf8ToB64(JSON.stringify(await OfficerData.seal({ items: next })) + "\n"), sha: cur.sha, branch: BRANCH }); SCHED = next; return; }
    catch (e) { if (e.message !== "busy" || attempt) throw e; }
  }
}
function renderSched() {
  const L = [...SCHED].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  $("po_schedCard").hidden = !L.length;
  $("po_sched").innerHTML = L.map((x) => `<div class="ann"><div><b dir="auto">${esc(x.title || "—")}</b> <span class="muted">${esc(x.author || "")} · ${esc(tr("schedAt").replace("{t}", atFmt(x.at)))}</span></div>
    <div class="acts"><button class="btn" data-sed="${esc(x.id)}">${esc(tr("schedEdit"))}</button><button class="btn" data-snow="${esc(x.id)}">${esc(tr("schedNow"))}</button><button class="btn danger" data-sdel="${esc(x.id)}">${esc(tr("schedDel"))}</button></div></div>`).join("");
}
async function loadSched() {
  try { SCHED = OfficerData.ready() ? (await schedRead()).items : []; } catch (e) { SCHED = []; }
  renderSched();
}
const schedErr = (e) => e.message === "nokey" ? tr("schedNeedKey") : errText(e);
/* a scheduled item goes into the source file now (🚀, or its time was cleared while editing) */
async function schedRelease(x) {
  const block = String(x.block).replace(/^created: .*\n/m, "");
  await editSource((md) => md.replace(/\r/g, "").trimEnd().replace(/\n?---$/, "") + "\n---\n" + block + "\n", `New announcement: ${x.title || ""}`.slice(0, 120));
  await schedWrite((items) => items.filter((y) => y.id !== x.id), "Scheduled announcement published");
}
function schedToForm(x) {
  let d = {}; try { d = jsyaml.load(x.block) || {}; } catch (e) {}
  let body = String(d.content || "").replace(/\s+$/, ""), g = "";
  const m = body.match(/\n*\[\[link:([\w-]+)\]\]$/); if (m && GUIDES[m[1]]) { g = m[1]; body = body.slice(0, m.index); }
  editing = null; editingSched = x.id;
  $("author").value = d.author || ""; $("srcLang").value = d.lang || "en"; $("annTitle").value = d.title || ""; $("body").value = body; $("guide").value = g;
  setExp(d.expires); setStyle(d.style); setAt(x.at); renderPreview();
  $("annTitle").scrollIntoView({ behavior: "smooth", block: "center" });
}
function fullBody() {
  const g = $("guide").value;
  return $("body").value.trimEnd() + (g ? `\n\n[[link:${g}]]` : "");
}

/* preview: same look as the site (game terms, bold, guide buttons) */
function term(id, lang) { const m = GLOSSARY[id]; return m ? (m[lang] || m.en || id) : null; }
function markup(title, body, lang) {
  const html = esc(body)
    .replace(/\{(\w+)\}/g, (m, id) => (term(id, lang) ? esc(term(id, lang)) : m))
    .replace(/\[\[link:([\w-]+)\]\]/g, (m, id) => GUIDES[id] ? `<span class="chip">${GUIDES[id].emoji} ${esc(GUIDES[id].name[lang] || GUIDES[id].name.en)} ›</span>` : "")
    .replace(/\[\[img:([\w./-]+)\]\]/g, (m, src) => `<img src="${pendingImgs[src] ? pendingImgs[src].url : picImgs[src] ? picImgs[src].url : esc(src)}" alt="">`)
    .replace(/\[\[table:([\w./-]+\.json)\]\]/g, (m, src) => `<div class="ann-bt" data-btlang="${esc(lang || "en")}" data-src="${pendingImgs[src] ? pendingImgs[src].url : esc(src)}"></div>`)   // ⚔️🔱 battle table (js/battle-table.js), in the language being previewed
    .replace(/\[\[video:([\w./-]+\.mp4)\]\]/g, (m, src) => `<video src="${esc(src)}" controls playsinline preload="metadata" style="display:block;max-width:100%;max-height:50vh"></video>`)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const fmt = typeof annFormat === "function" ? annFormat(html) : html;   // ✍️ the same formatting the site shows
  return (`<b>${esc(title)}</b>\n` + fmt).trim() || "…";
}
function renderPreview() {
  const st = styleValue();
  if (!st || st === "column" || typeof annThemeHtml !== "function") { $("preview").innerHTML = markup($("annTitle").value, fullBody(), $("srcLang").value); return; }
  const t = $("annTitle").value.trim(), body = markup("", fullBody(), $("srcLang").value).replace(/^<b><\/b>\n?/, "");
  $("preview").innerHTML = annThemeHtml(st, esc(t), `<div class="ann-text" style="white-space:pre-wrap" dir="auto">${body.replace(/\n[ \t]*\n\s*/g, "<span class=\"sc2-gap\"></span>")}</div>`);
}
/* the look menu: plain + every scroll theme in js/ann-themes.js */
function fillStyles() {
  const keep = $("annStyle").value;
  $("annStyle").innerHTML = `<option value="">${esc(tr("stPlain"))}</option>` + (typeof ANN_THEMES === "object" ? Object.entries(ANN_THEMES).map(([k, t]) =>
    `<option value="${k}">${esc(t.emoji + " " + (k === "scroll" ? tr("stScroll").replace(/^📜\s*/, "") : tr("stTheme").replace("{n}", t.name[ui] || t.name.en)))}</option>`).join("") : "") + `<option value="column">${esc(tr("stColumn"))}</option>`;
  $("annStyle").value = keep;
  const kf = $("annFlag").value;
  $("annFlag").innerHTML = `<option value="">${esc(tr("flagAuto"))}</option>` + (typeof ANN_FLAGS === "object" ? Object.entries(ANN_FLAGS).map(([k, n]) => `<option value="${k}">${esc(n[ui] || n.en)}</option>`).join("") : "");
  $("annFlag").value = kf; $("annFlag").hidden = !$("annStyle").value || $("annStyle").value === "column";
}
/* the style saved on the announcement: "viking", or "viking.yellow" when a banner colour is picked */
const styleValue = () => { const s = $("annStyle").value, f = $("annFlag").value; if (s === "column") return s;   /* 🐦 Sparrow's column: not a scroll look, no banner colour */
  return /^[a-z-]+$/.test(s) ? s + (s && /^[a-z]+$/.test(f) ? "." + f : "") : ""; };
function setStyle(v) { if (v === "column") { $("annStyle").value = v; $("annFlag").value = ""; $("annFlag").hidden = true; return; }
  const p = typeof annStyleParts === "function" && v ? annStyleParts(v) : null; $("annStyle").value = p ? p.key : ""; $("annFlag").value = p && p.own ? p.flag : ""; $("annFlag").hidden = !p; }
$("annStyle").addEventListener("change", () => { $("annFlag").hidden = !$("annStyle").value || $("annStyle").value === "column"; renderPreview(); });
$("annFlag").addEventListener("change", renderPreview);

/* ===== pictures: shrunk on the phone, given a safe automatic file name, uploaded when publishing ===== */
let pendingImgs = {};   // path -> { blob, url }
let imgCounter = 0;
function shrink(file, maxSide = 1600) {
  return new Promise((resolve, reject) => {
    const img = new Image(); const src = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(src);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("image"))), "image/jpeg", 0.88);
    };
    img.onerror = () => reject(new Error("image"));
    img.src = src;
  });
}
/* ✍️ formatting toolbar: wraps the selected text (or the selected lines) in the marks annFormat() understands */
const FMT_WRAP = { b: ["**", "**"], i: ["*", "*"], u: ["__", "__"], s: ["~~", "~~"], hl: ["==", "=="] };
const FMT_LINE = { h1: "# ", h2: "## ", q: "> " };
const LIST_MARK = /^([ \t]*)(?:[-•◦▪◆◇★☆✔➤►✦–○●]|\*(?!\*)|\d{1,3}[.)]|[a-zA-Z][.)])[ \t]+/;
function fmtApply(kind, arg) {
  const ta = $("body"); let a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a; const v = ta.value;
  if (FMT_WRAP[kind] || kind === "c" || kind === "f") {
    const [open, close] = kind === "c" ? [`[[c:${arg}]]`, "[[/c]]"] : kind === "f" ? [`[[f:${arg}]]`, "[[/f]]"] : FMT_WRAP[kind];
    const sel = v.slice(a, b) || tr("fmtText");
    ta.value = v.slice(0, a) + open + sel + close + v.slice(b);
    ta.setSelectionRange(a + open.length, a + open.length + sel.length);
  } else if (kind === "hr") { insertAtCursor("---"); }
  else {   // line tools work on every selected line
    const s = v.lastIndexOf("\n", a - 1) + 1, eRaw = v.indexOf("\n", b > a && v[b - 1] === "\n" ? b - 1 : b), e = eRaw < 0 ? v.length : eRaw;
    const lines = v.slice(s, e).split("\n");
    const indentOf = (l) => (l.match(/^[ \t]*/) || [""])[0], bare = (l) => l.replace(LIST_MARK, "").replace(/^(#{1,2}\s+|>\s?)/, "").replace(/^[ \t]+/, "");
    let out;
    if (kind === "in") out = lines.map((l) => "  " + l);
    else if (kind === "out") out = lines.map((l) => l.replace(/^( {1,2}|\t)/, ""));
    else if (kind === "ul" || kind === "ol") {
      const on = lines.every((l) => kind === "ol" ? /^[ \t]*\d{1,3}[.)]\s+/.test(l) : l.replace(/^[ \t]*/, "").startsWith(arg + " "));
      let n = 0;
      out = lines.map((l) => on ? indentOf(l) + bare(l) : indentOf(l) + (kind === "ol" ? `${++n}. ` : arg + " ") + bare(l));   // same again = off
    } else if (FMT_LINE[kind]) {
      const on = lines.every((l) => l.startsWith(FMT_LINE[kind]));
      out = lines.map((l) => on ? l.slice(FMT_LINE[kind].length) : FMT_LINE[kind] + bare(l));
    } else return;
    const txt = out.join("\n"); ta.value = v.slice(0, s) + txt + v.slice(e); ta.setSelectionRange(s, s + txt.length);
  }
  ta.focus(); renderPreview();
}
$("fmtBar").addEventListener("click", (e) => { const btn = e.target.closest("button[data-fmt]"); if (btn) { e.preventDefault(); fmtApply(btn.dataset.fmt); } });
$("fmtBar").addEventListener("mousedown", (e) => { if (e.target.closest("button")) e.preventDefault(); });   // keep the selection in the text box
$("fmtColor").addEventListener("change", (e) => { if (e.target.value) fmtApply("c", e.target.value); e.target.value = ""; });
$("fmtFont").addEventListener("change", (e) => { if (e.target.value) fmtApply("f", e.target.value); e.target.value = ""; });
$("fmtBullet").addEventListener("change", (e) => { if (e.target.value) fmtApply("ul", e.target.value); e.target.value = ""; });
/* 🐦 Little Sparrow's example: fills the form with every formatting mark so the preview shows what each one does.
   The officer's own text is kept and comes back with ↩️; publishing the example by mistake is blocked. */
const DEMO = {"en": {"title": "🐦 Little Sparrow's example", "body": "# Big heading (H1)\n## Small heading (H2)\n**Bold**, *italic*, __underline__, ~~strikethrough~~ and ==highlighter==.\n🎨 [[c:gold]]Gold[[/c]], [[c:blue]]blue[[/c]], [[c:green]]green[[/c]] and [[c:purple]]purple[[/c]] text.\nAa [[f:royal]]Royal[[/f]] · [[f:medieval]]Medieval[[/f]] · [[f:hand]]Handwritten[[/f]] · [[f:bold]]BOLD POSTER[[/f]]\n\n★ A bullet with the symbol you pick\n  ✔ One level in (⇥ or Tab)\n    ➤ And one more\n- Plain \"-\" bullets\n  - change symbol on each level\n1. Numbered list\n2. Second step\n  a. Sub-step\n\n> Quote box — for the one thing nobody may miss.\n---\nTimes like 22:00 UTC turn into everyone's own time. Links work too: https://tinyurl.com/NXS2189"}, "zh": {"title": "🐦 小麻雀的示範", "body": "# 大標題（H1）\n## 小標題（H2）\n**粗體**、*斜體*、__底線__、~~刪除線~~ 和 ==螢光筆==。\n🎨 [[c:gold]]金色[[/c]]、[[c:blue]]藍色[[/c]]、[[c:green]]綠色[[/c]]、[[c:purple]]紫色[[/c]]的字。\nAa [[f:royal]]Royal[[/f]] · [[f:medieval]]Medieval[[/f]] · [[f:hand]]Handwritten[[/f]] · [[f:bold]]BOLD POSTER[[/f]]（字體只換英文字母）\n\n★ 用你選的符號當列點\n  ✔ 往內縮一層（⇥ 或 Tab）\n    ➤ 再縮一層\n- 用「-」打的列點\n  - 每一層會自動換符號\n1. 編號清單\n2. 第二步\n  a. 小步驟\n\n> 引言框：放大家絕對不能漏看的那句話。\n---\n像 22:00 UTC 這樣的時間會自動換成每個人自己的時間。網址也會變成連結：https://tinyurl.com/NXS2189"}, "ko": {"title": "🐦 작은 참새의 예시", "body": "# 큰 제목 (H1)\n## 작은 제목 (H2)\n**굵게**, *기울임*, __밑줄__, ~~취소선~~ 그리고 ==형광펜==.\n🎨 [[c:gold]]금색[[/c]], [[c:blue]]파랑[[/c]], [[c:green]]초록[[/c]], [[c:purple]]보라[[/c]] 글씨.\nAa [[f:royal]]Royal[[/f]] · [[f:medieval]]Medieval[[/f]] · [[f:hand]]Handwritten[[/f]] · [[f:bold]]BOLD POSTER[[/f]] (글꼴은 영문만)\n\n★ 고른 기호로 만든 글머리\n  ✔ 한 단계 들여쓰기 (⇥ 또는 Tab)\n    ➤ 한 단계 더\n- \"-\"로 쓴 글머리\n  - 단계마다 기호가 바뀌어요\n1. 번호 목록\n2. 두 번째 단계\n  a. 세부 단계\n\n> 인용 상자 — 꼭 봐야 할 한 줄.\n---\n22:00 UTC 같은 시간은 각자의 현지 시간으로 바뀌어요. 링크도 돼요: https://tinyurl.com/NXS2189"}, "ar": {"title": "🐦 مثال العصفور الصغير", "body": "# عنوان كبير (H1)\n## عنوان صغير (H2)\n**عريض**، *مائل*، __تسطير__، ~~يتوسطه خط~~ و==تظليل==.\n🎨 نص [[c:gold]]ذهبي[[/c]] و[[c:blue]]أزرق[[/c]] و[[c:green]]أخضر[[/c]] و[[c:purple]]بنفسجي[[/c]].\nAa [[f:royal]]Royal[[/f]] · [[f:medieval]]Medieval[[/f]] · [[f:hand]]Handwritten[[/f]] · [[f:bold]]BOLD POSTER[[/f]] (الخطوط للحروف اللاتينية فقط)\n\n★ نقطة بالرمز الذي تختاره\n  ✔ مستوى واحد للداخل (⇥ أو Tab)\n    ➤ ومستوى آخر\n- نقاط \"-\" العادية\n  - يتغير رمزها في كل مستوى\n1. قائمة مرقمة\n2. الخطوة الثانية\n  a. خطوة فرعية\n\n> مربع اقتباس — للجملة التي لا يجب أن يفوتها أحد.\n---\nالأوقات مثل 22:00 UTC تتحول إلى توقيت كل شخص. الروابط تعمل أيضًا: https://tinyurl.com/NXS2189"}, "pt": {"title": "🐦 Exemplo do Pardalzinho", "body": "# Título grande (H1)\n## Título pequeno (H2)\n**Negrito**, *itálico*, __sublinhado__, ~~tachado~~ e ==marca-texto==.\n🎨 Texto [[c:gold]]dourado[[/c]], [[c:blue]]azul[[/c]], [[c:green]]verde[[/c]] e [[c:purple]]roxo[[/c]].\nAa [[f:royal]]Royal[[/f]] · [[f:medieval]]Medieval[[/f]] · [[f:hand]]Handwritten[[/f]] · [[f:bold]]BOLD POSTER[[/f]]\n\n★ Marcador com o símbolo que você escolher\n  ✔ Um nível para dentro (⇥ ou Tab)\n    ➤ E mais um\n- Marcadores \"-\" simples\n  - mudam de símbolo a cada nível\n1. Lista numerada\n2. Segundo passo\n  a. Subpasso\n\n> Caixa de citação — para o que ninguém pode perder.\n---\nHorários como 22:00 UTC viram o horário local de cada um. Links funcionam: https://tinyurl.com/NXS2189"}};
let demoKeep = null;
const demoOf = () => DEMO[ui] || DEMO.en;
$("fmtDemo").onclick = () => {
  if (!demoKeep) demoKeep = { title: $("annTitle").value, body: $("body").value };
  $("annTitle").value = demoOf().title; $("body").value = demoOf().body;
  $("fmtDemoNote").hidden = false; renderPreview();
  $("preview").scrollIntoView({ behavior: "smooth", block: "start" });
};
function demoBack() { if (demoKeep) { $("annTitle").value = demoKeep.title; $("body").value = demoKeep.body; } demoKeep = null; $("fmtDemoNote").hidden = true; renderPreview(); }
$("fmtDemoBack").onclick = demoBack;
const isDemo = () => Object.values(DEMO).some((d) => d.body.trim() === $("body").value.trim());
/* 📋 pasting from ChatGPT, Word, Google Docs or a web page: the formatting comes along (turned into the marks above).
   ChatGPT's own copy button already gives these marks (Markdown), so plain-text pastes are left alone. */
function htmlToMarks(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const walk = (n, depth) => {
    if (n.nodeType === 3) return n.nodeValue.replace(/\s+/g, " ");
    if (n.nodeType !== 1) return "";
    const tag = n.tagName.toLowerCase(), st = (n.getAttribute("style") || "").toLowerCase();
    if (/^(script|style|meta|title|head)$/.test(tag)) return "";
    const kids = (d = depth) => [...n.childNodes].map((c) => walk(c, d)).join("");
    const wrap = (t, m) => t.trim() ? t.match(/^\s*/)[0] + m + t.trim() + m + t.match(/\s*$/)[0] : t;   // keep the spaces outside the marks
    switch (tag) {
      case "br": return "\n";
      case "hr": return "\n---\n";
      case "h1": return `\n# ${kids().trim()}\n`;
      case "h2": case "h3": case "h4": case "h5": case "h6": return `\n## ${kids().trim()}\n`;
      case "strong": case "b": return wrap(kids(), "**");
      case "em": case "i": return wrap(kids(), "*");
      case "u": case "ins": return wrap(kids(), "__");
      case "s": case "del": case "strike": return wrap(kids(), "~~");
      case "mark": return wrap(kids(), "==");
      case "code": return n.closest("pre") ? kids() : "`" + kids() + "`";
      case "pre": return "\n" + n.textContent + "\n";
      case "a": { const h = n.getAttribute("href") || "", t = kids().trim(); return /^https?:/.test(h) && t && t !== h ? `[${t}](${h})` : (t || h); }
      case "blockquote": return "\n" + kids().trim().split("\n").map((l) => "> " + l).join("\n") + "\n";
      case "ul": case "ol": {
        let i = Number(n.getAttribute("start")) || 1;
        return "\n" + [...n.children].filter((li) => li.tagName === "LI").map((li) => {
          const sub = [...li.childNodes].filter((c) => !/^(UL|OL)$/.test(c.nodeName)).map((c) => walk(c, depth + 1)).join("").replace(/\s*\n\s*/g, " ").trim();
          const nested = [...li.children].filter((c) => /^(UL|OL)$/.test(c.tagName)).map((c) => walk(c, depth + 1)).join("");
          return "  ".repeat(depth) + (tag === "ol" ? `${i++}. ` : "- ") + sub + nested.replace(/\n+$/, "");
        }).join("\n") + "\n";
      }
      case "p": case "div": case "section": case "article": case "li": case "tr": return "\n" + kids() + "\n";
      case "td": case "th": return kids().trim() + " | ";
      default: {
        let t = kids();
        if (/font-weight:\s*(bold|[6-9]00)/.test(st)) t = wrap(t, "**");   // Google Docs uses styles instead of <b>
        if (/font-style:\s*italic/.test(st)) t = wrap(t, "*");
        return t;
      }
    }
  };
  return walk(doc.body, 0).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
$("body").addEventListener("paste", (e) => {
  const html = e.clipboardData && e.clipboardData.getData("text/html");
  if (!html || !/<(strong|b|em|i|u|h[1-6]|ul|ol|li|blockquote|mark|s|del|code)\b|font-weight/i.test(html)) return;   // plain text → normal paste
  e.preventDefault();
  const ta = $("body"), a = ta.selectionStart, b = ta.selectionEnd, txt = htmlToMarks(html);
  ta.value = ta.value.slice(0, a) + txt + ta.value.slice(b); ta.setSelectionRange(a + txt.length, a + txt.length);
  renderPreview();
});
/* Tab / Shift+Tab on list lines = indent / outdent, like Word */
$("body").addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  const ta = e.target, s = ta.value.lastIndexOf("\n", ta.selectionStart - 1) + 1;
  if (!LIST_MARK.test(ta.value.slice(s, ta.value.indexOf("\n", s) < 0 ? undefined : ta.value.indexOf("\n", s)))) return;
  e.preventDefault(); fmtApply(e.shiftKey ? "out" : "in");
});
function fillFmt() {
  $("fmtColor").innerHTML = `<option value="">🎨</option>` + (typeof ANN_COLORS === "object" ? ANN_COLORS.map((c) => `<option value="${c}" class="af-${c}">● ${esc(tr("col_" + c))}</option>`).join("") : "");
  $("fmtBullet").innerHTML = `<option value="">• ≡</option>` + (typeof ANN_BULLETS === "object" ? ANN_BULLETS.map((m) => `<option value="${m}">${m} ${esc(tr("fmtUl"))}</option>`).join("") : "");
  $("fmtBullet").title = tr("fmtUl");
  $("fmtFont").innerHTML = `<option value="">Aa</option>` + (typeof ANN_FONTS === "object" ? Object.entries(ANN_FONTS).map(([k, f]) => `<option value="${k}">${esc(f.name[ui] || f.name.en)}</option>`).join("") : "");
  $("fmtFont").title = tr("fmtFont");
  const tips = { b: "fmtB", i: "fmtI", u: "fmtU", s: "fmtS", hl: "fmtHl", h1: "fmtH1", h2: "fmtH2", ol: "fmtOl", q: "fmtQ", hr: "fmtHr", in: "fmtIn", out: "fmtOut" };
  $("fmtBar").querySelectorAll("button[data-fmt]").forEach((b) => { b.title = tr(tips[b.dataset.fmt]); b.setAttribute("aria-label", b.title); });
}
function insertAtCursor(text) {
  const ta = $("body"), a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
  const before = ta.value.slice(0, a), after = ta.value.slice(b);
  const pre = before && !before.endsWith("\n") ? "\n" : "", post = after.startsWith("\n") ? "" : "\n";
  ta.value = before + pre + text + post + after;
  const pos = (before + pre + text + post).length; ta.setSelectionRange(pos, pos); ta.focus();
}
$("imgPick").onchange = async (e) => {
  const files = [...e.target.files]; e.target.value = "";
  const d = new Date(), stamp = d.toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-");
  for (const f of files) {
    try {
      const blob = await shrink(f);
      const path = `figures/ann/${stamp}-${++imgCounter}.jpg`;
      pendingImgs[path] = { blob, url: URL.createObjectURL(blob) };
      insertAtCursor(`[[img:${path}]]`);
    } catch (err) { showMsg("pubMsg", "err", "⚠️ " + f.name); }
  }
  renderPreview();
};

/* picture handed over from the Ranking tab ("Use in a new announcement") */
async function takeCarriedImage() {
  let url = null, map = null; try { url = sessionStorage.getItem("nxs-carry-img"); map = sessionStorage.getItem("nxs-carry-map"); sessionStorage.removeItem("nxs-carry-img"); sessionStorage.removeItem("nxs-carry-map"); } catch (e) {}
  if (!url) return;
  // the title comes along too (the plan's name with its event): the ⚔️ battle-announcement settings are read from it, so they are on from the start
  try { const ct = sessionStorage.getItem("nxs-carry-title"); sessionStorage.removeItem("nxs-carry-title"); if (ct && !$("annTitle").value.trim()) { $("annTitle").value = ct; showEditing(); } } catch (e) {}
  // the event map goes right under the table (it's already on the site, so no upload)
  let mapTag = map && /^figures\/[\w./-]+$/.test(map) ? `\n[[img:${map}]]` : "";
  // 🔱 a map drawn on the officer page (our corner labelled) comes as a picture: uploaded with the announcement like the table
  if (map && /^data:image\//.test(map)) { try { const mb = await (await fetch(map)).blob();
    const mp = `figures/ann/${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-")}-${++imgCounter}.jpg`;
    pendingImgs[mp] = { blob: mb, url: URL.createObjectURL(mb) }; mapTag = `\n[[img:${mp}]]`; } catch (e) {} }
  // ⚔️🔱 the same table as data, so the site shows it in every reader's language (js/battle-table.js); the picture stays English for Discord
  let tabTag = ""; try { const tj = sessionStorage.getItem("nxs-carry-table"); sessionStorage.removeItem("nxs-carry-table");
    if (tj && JSON.parse(tj)) { const tpath = `data/ann/${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-")}-${++imgCounter}.json`;
      const tb = new Blob([tj], { type: "application/json" }); pendingImgs[tpath] = { blob: tb, url: URL.createObjectURL(tb) }; tabTag = `\n[[table:${tpath}]]`; } } catch (e) {}
  const blob = await (await fetch(url)).blob();
  const f = new File([blob], "table.png", { type: blob.type });
  const shrunk = await shrink(f, 2000);
  const stamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-");
  const path = `figures/ann/${stamp}-${++imgCounter}.jpg`;
  pendingImgs[path] = { blob: shrunk, url: URL.createObjectURL(shrunk) };
  insertAtCursor(`[[img:${path}]]` + tabTag + mapTag); renderPreview();
}

/* ===== list ===== */
let shownBlocks = [], shownIds = [], pubById = {}, fixes = {};
const langLabel = (code) => (LANGS.find((l) => l.code === code) || { label: code }).label;
async function loadList() {
  $("po_list").innerHTML = `<p class="muted">…</p>`;
  try {
    const [f, pub, fx] = await Promise.all([gh("GET", SOURCE_PATH), readJson(PUB_PATH), readJson(FIX_PATH)]);
    const blocks = splitBlocks(b64ToUtf8(f.content));
    shownBlocks = blocks;
    shownIds = await Promise.all(blocks.map((b) => blockId(b).catch(() => "")));
    pubById = {}; (Array.isArray(pub) ? pub : []).forEach((a) => { pubById[a.id] = a; });
    fixes = fx && typeof fx === "object" ? fx : {};
    const rows = blocks.map((b, i) => { let d = {}; try { d = jsyaml.load(b) || {}; } catch (e) {} return { i, d, id: shownIds[i] }; }).reverse();
    $("po_list").innerHTML = rows.length ? rows.map(({ i, d, id }) => `
      <div class="ann"><div><b dir="auto">${esc(d.title || "—")}</b>
        <span class="muted">${esc(d.author || "")}${(d.images || []).length ? " · 🖼️ " + esc(tr("img")) : ""}${pubById[id] ? "" : " · ⏳ " + esc(tr("translating"))}${d.expires && !isNaN(Date.parse(d.expires)) ? " · " + esc(tr("expTag").replace("{t}", expFmt(new Date(d.expires).toISOString()))) : ""}</span>
        ${Object.keys(fixes[id] || {}).map((l) => `<span class="badge" title="${esc(tr("fixedTip"))}">✏️ ${esc(langLabel(l))}</span>`).join("")}</div>
        <div class="acts"><button class="btn" data-mv="${i}|1" title="${esc(tr("mvUp"))}" aria-label="${esc(tr("mvUp"))}"${i === blocks.length - 1 ? " disabled" : ""}>▲</button><button class="btn" data-mv="${i}|-1" title="${esc(tr("mvDown"))}" aria-label="${esc(tr("mvDown"))}"${i === 0 ? " disabled" : ""}>▼</button><button class="btn" data-edit="${i}">${esc(tr("edit"))}</button>
        <button class="btn danger" data-del="${i}">${esc(tr("del"))}</button></div></div>`).join("")
      : `<p class="muted">${esc(tr("empty"))}</p>`;
    if (!$("editCard").hidden && cur) fillEditLang();
  } catch (e) { $("po_list").innerHTML = ""; showMsg("listMsg", "err", errText(e)); }
}
async function deleteBlock(i) {
  const target = shownBlocks[i];
  if (!(await askYesNo(tr("confirmDel")))) return;
  showMsg("listMsg", "info", tr("deleting"));
  try {
    await editSource((md) => {
      const b = splitBlocks(md); const at = b.indexOf(target);
      if (at < 0) throw new Error("busy"); // the list changed meanwhile — refresh and try again
      b.splice(at, 1); return joinBlocks(b);
    },
      "Delete announcement via post page");
    showMsg("listMsg", "ok", tr("delOk")); loadList();
  } catch (e) { showMsg("listMsg", "err", errText(e)); }
}

/* ===== edit ===== */
let cur = null;        // the announcement open in the Edit card: { i, id, block, d }
let editing = null;    // whole-announcement edit in the Write form: { block, created, title }
function fillEditLang() {
  const keep = $("editLang").value || store.fixLang || "all";
  $("editLang").innerHTML = `<option value="all">${esc(tr("editAll"))}</option><option value="pics">🖼️ ${esc(tr("editPics"))}</option>` +
    LANGS.map((l) => `<option value="${l.code}">${esc(l.label)}${fixes[cur.id] && fixes[cur.id][l.code] ? " ✏️" : ""}</option>`).join("");
  $("editLang").value = keep;
}
function openEdit(i) {
  const block = shownBlocks[i]; let d = {}; try { d = jsyaml.load(block) || {}; } catch (e) {}
  cur = { i, id: shownIds[i], block, d };
  $("editWhich").textContent = d.title || "—";
  $("fixBy").value = store.author || "";
  $("editMsg").className = "msg";
  fillEditLang(); showEditLang();
  $("editCard").hidden = false; $("editCard").scrollIntoView({ behavior: "smooth", block: "start" });
}
function showEditLang() {
  const lang = $("editLang").value, all = lang === "all", pics = lang === "pics";
  $("editAllBox").hidden = !all; $("editOneBox").hidden = all || pics; $("editPicBox").hidden = !pics; $("editMsg").className = "msg";
  if (pics) { if (!pubById[cur.id]) { $("editPicBox").hidden = true; showMsg("editMsg", "info", tr("notYet")); } else renderPicPreview(); return; }
  if (all) return;
  const a = pubById[cur.id];
  if (!a || !a.title) { $("editOneBox").hidden = true; showMsg("editMsg", "info", tr("notYet")); return; }
  const fx = fixes[cur.id] && fixes[cur.id][lang];
  $("fixTitle").value = (fx && fx.title) ?? (a.title[lang] || "");
  $("fixBody").value = (fx && fx.content) ?? ((a.content || {})[lang] || "");
  $("fixUndo").hidden = !fx;
  $("fixTitle").dir = $("fixBody").dir = lang === "ar" ? "rtl" : "auto";
  renderFixPreview();
}
function renderFixPreview() { $("fixPreview").innerHTML = markup($("fixTitle").value, $("fixBody").value, $("editLang").value); }
/* change one language's entry in the fixes file (value null = remove it); also drops fixes of announcements that no longer exist */
async function writeFix(id, lang, value, message) {
  const live = new Set(shownIds);
  await editFile(FIX_PATH, (txt) => {
    let o = {}; try { o = txt.trim() ? JSON.parse(txt) : {}; } catch (e) { o = {}; }
    for (const k of Object.keys(o)) if (!live.has(k) && k !== id) delete o[k];
    o[id] = o[id] || {};
    if (value) o[id][lang] = value; else delete o[id][lang];
    if (!Object.keys(o[id]).length) delete o[id];
    return JSON.stringify(o, null, 1) + "\n";
  }, message);
}
/* check the announcement is still the same in the source before changing it */
async function stillThere(block) {
  const f = await gh("GET", SOURCE_PATH);
  return splitBlocks(b64ToUtf8(f.content)).includes(block);
}
$("editLang").onchange = () => { if (!["all", "pics"].includes($("editLang").value)) { store.fixLang = $("editLang").value; save(); } showEditLang(); };
$("editClose").onclick = () => { $("editCard").hidden = true; cur = null; };
["fixTitle", "fixBody"].forEach((id) => $(id).addEventListener("input", renderFixPreview));
$("fixSave").onclick = async () => {
  const lang = $("editLang").value, by = $("fixBy").value.trim(), title = $("fixTitle").value.trim(), content = $("fixBody").value.replace(/\r/g, "").trimEnd();
  if (!by || !title || !content.trim()) { showMsg("editMsg", "err", tr("needFix")); return; }
  if (!(await askYesNo(tr("confirmFix")))) return;
  store.author = store.author || by; save();
  const btn = $("fixSave"); btn.disabled = true; showMsg("editMsg", "info", tr("savingFix"));
  try {
    if (!(await stillThere(cur.block))) { showMsg("editMsg", "err", tr("gone")); btn.disabled = false; return; }
    await writeFix(cur.id, lang, { title, content, by, at: new Date().toISOString() }, `Fix ${lang} of announcement: ${cur.d.title || ""}`.slice(0, 120));
    showMsg("editMsg", "ok", tr("fixOk"));
    fixes[cur.id] = fixes[cur.id] || {}; fixes[cur.id][lang] = { title, content, by };
    $("fixUndo").hidden = false; loadList();
  } catch (e) { showMsg("editMsg", "err", errText(e)); }
  btn.disabled = false;
};
$("fixUndo").onclick = async () => {
  const lang = $("editLang").value;
  if (!(await askYesNo(tr("confirmUnfix")))) return;
  showMsg("editMsg", "info", tr("savingFix"));
  try {
    await writeFix(cur.id, lang, null, `Undo ${lang} fix of announcement: ${cur.d.title || ""}`.slice(0, 120));
    if (fixes[cur.id]) delete fixes[cur.id][lang];
    showEditLang(); showMsg("editMsg", "ok", tr("unfixOk")); loadList();
  } catch (e) { showMsg("editMsg", "err", errText(e)); }
};
/* whole announcement: put the original back into the Write form */
$("editAllGo").onclick = () => {
  const d = cur.d; let body = String(d.content || "").replace(/\s+$/, ""), g = "";
  const m = body.match(/\n*\[\[link:([\w-]+)\]\]$/);
  if (m && GUIDES[m[1]]) { g = m[1]; body = body.slice(0, m.index); }
  editingSched = null; setAt("");
  editing = { block: cur.block, created: d.created || (pubById[cur.id] && pubById[cur.id].createdAt) || "", title: d.title || "", author: d.author || "" };
  $("author").value = d.author || ""; $("srcLang").value = d.lang || "en";
  $("annTitle").value = d.title || ""; $("body").value = body; $("guide").value = g; setExp(d.expires); setStyle(d.style);
  $("editCard").hidden = true; cur = null;
  showEditing(); renderPreview();
  $("annTitle").scrollIntoView({ behavior: "smooth", block: "center" });
};
function showEditing() {
  legPaint();   // ⚔️ battle announcement line (from the title)
  const sx = editingSched && SCHED.find((x) => x.id === editingSched);
  $("editBanner").hidden = !editing && !sx;
  if (editing) $("editBannerTitle").textContent = editing.title;
  else if (sx) $("editBannerTitle").textContent = tr("schedEditing") + " · " + (sx.title || "");
  $("publishBtn").textContent = editing || sx ? tr("saveEdit") : atValue() ? "⏰ " + tr("schedTitle") : (legNow() ? "⚔️ " : $("secChk") && $("secChk").checked ? "🔒 " : "") + tr("publish");
}
$("cancelEdit").onclick = () => {
  editing = null; editingSched = null; setAt(""); $("annTitle").value = ""; $("body").value = ""; $("guide").value = ""; setExp(""); setStyle(""); demoKeep = null; $("fmtDemoNote").hidden = true;
  $("author").value = store.author || ""; $("srcLang").value = store.lang || "en";
  showEditing(); renderPreview();
};

/* ===== add pictures only: one commit changes the original + the stored translations, so nothing is translated again ===== */
let picImgs = {};      // path -> { blob, url } waiting to be added
const picPos = () => (ROOT.querySelector('input[name="picPos"]:checked') || {}).value || "end";
/* put the picture lines at the top or the end (before a trailing guide button) of one text */
function withPics(text, paths, pos) {
  const lines = paths.map((p) => `[[img:${p}]]`).join("\n");
  let t = String(text || "").replace(/\s+$/, "");
  if (pos === "top") return lines + "\n\n" + t;
  const m = t.match(/\n*(\[\[link:[\w-]+\]\])$/);
  if (m) return t.slice(0, m.index) + "\n\n" + lines + "\n\n" + m[1];
  return t + "\n\n" + lines;
}
function renderPicPreview() {
  const a = pubById[cur.id]; if (!a) return;
  const l = a.title && a.title[ui] != null ? ui : (cur.d.lang || "en");
  $("picPreview").innerHTML = markup(a.title[l] || "", withPics((a.content || {})[l] || "", Object.keys(picImgs), picPos()), l);
}
$("picPick").onchange = async (e) => {
  const files = [...e.target.files]; e.target.value = "";
  const stamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-");
  for (const f of files) {
    try { const blob = await shrink(f); const path = `figures/ann/${stamp}-${++imgCounter}.jpg`; picImgs[path] = { blob, url: URL.createObjectURL(blob) }; }
    catch (err) { showMsg("editMsg", "err", "⚠️ " + f.name); }
  }
  renderPicPreview();
};
ROOT.querySelectorAll('input[name="picPos"]').forEach((r) => r.addEventListener("change", renderPicPreview));
/* GitHub git-data API (several files in ONE commit) */
async function git(method, path, body) {
  let res;
  try {
    res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/git/${path}`, {
      method, headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json" },
      body: body ? JSON.stringify(body) : undefined, cache: "no-store",
    });
  } catch (e) { throw new Error("net"); }
  if (res.status === 401 || res.status === 403) throw new Error("auth");
  if (res.status === 409 || res.status === 422) throw new Error("busy");
  if (!res.ok) throw new Error("net");
  return res.json();
}
async function readText(path) {   // a text file from the repo ("" if missing); files over 1 MB come from the site's copy
  const f = await gh("GET", path);
  if (!f) return "";
  if (f.content) return b64ToUtf8(f.content);
  return f.size ? await (await fetch(path + "?t=" + Date.now(), { cache: "no-store" })).text() : "";
}
$("picSave").onclick = async () => {
  const paths = Object.keys(picImgs);
  if (!paths.length) { showMsg("editMsg", "err", tr("picNone")); return; }
  if (!(await askYesNo(tr("confirmPics")))) return;
  const pos = picPos(), btn = $("picSave"); btn.disabled = true; showMsg("editMsg", "info", tr("uploadingImg"));
  try {
    // the pictures become blobs first (they don't change anything until the commit)
    const imgShas = {};
    for (const p of paths) imgShas[p] = (await git("POST", "blobs", { content: b64enc(await picImgs[p].blob.arrayBuffer()), encoding: "base64" })).sha;
    showMsg("editMsg", "info", tr("savingFix"));
    let done = false;
    for (let attempt = 0; attempt < 3 && !done; attempt++) {
      const ref = await git("GET", "ref/heads/" + BRANCH);
      const head = ref.object.sha;
      const commit = await git("GET", "commits/" + head);
      const [srcF, cacheTxt, fixTxt] = await Promise.all([gh("GET", SOURCE_PATH), readText(CACHE_PATH), readText(FIX_PATH)]);
      const blocks = splitBlocks(b64ToUtf8(srcF.content));
      const at = blocks.indexOf(cur.block);
      if (at < 0) throw new Error("gone");
      const cache = cacheTxt.trim() ? JSON.parse(cacheTxt) : {};
      const old = cache[cur.id];
      if (!old || !old.content) throw new Error("notYet");
      const d = cur.d;
      const block = makeBlock({ author: d.author || "", lang: d.lang || "en", title: d.title || "", body: withPics(d.content, paths, pos), created: d.created || old.createdAt || "", expires: d.expires || "", style: d.style || "" });
      const newId = await blockId(block);
      blocks[at] = block;
      const entry = JSON.parse(JSON.stringify(old));
      for (const l of Object.keys(entry.content)) entry.content[l] = withPics(entry.content[l], paths, pos);
      entry.images = [...(entry.images || [])];
      const nextCache = {}; for (const [k, v] of Object.entries(cache)) nextCache[k === cur.id ? newId : k] = k === cur.id ? entry : v;
      const files = [
        { path: SOURCE_PATH, content: joinBlocks(blocks) },
        { path: CACHE_PATH, content: JSON.stringify(nextCache, null, 2) },
      ];
      if (fixTxt.trim()) {
        const fx = JSON.parse(fixTxt);
        if (fx[cur.id]) {
          const moved = JSON.parse(JSON.stringify(fx[cur.id]));
          for (const v of Object.values(moved)) if (v && typeof v.content === "string") v.content = withPics(v.content, paths, pos);
          delete fx[cur.id]; fx[newId] = moved;
          files.push({ path: FIX_PATH, content: JSON.stringify(fx, null, 1) + "\n" });
        }
      }
      const tree = await git("POST", "trees", { base_tree: commit.tree.sha, tree: [
        ...files.map((f) => ({ path: f.path, mode: "100644", type: "blob", content: f.content })),
        ...paths.map((p) => ({ path: p, mode: "100644", type: "blob", sha: imgShas[p] })),
      ] });
      const c = await git("POST", "commits", { message: `Add pictures to announcement: ${d.title || ""}`.slice(0, 120), tree: tree.sha, parents: [head] });
      try { await git("PATCH", "refs/heads/" + BRANCH, { sha: c.sha }); done = true; }
      catch (e) { if (e.message !== "busy") throw e; }   // someone else committed meanwhile: start again from the new state
    }
    if (!done) throw new Error("busy");
    Object.values(picImgs).forEach((x) => URL.revokeObjectURL(x.url)); picImgs = {};
    showMsg("editMsg", "ok", tr("picOk")); $("editPicBox").hidden = true; loadList();
  } catch (e) { showMsg("editMsg", "err", e.message === "gone" ? tr("gone") : e.message === "notYet" ? tr("notYet") : errText(e)); }
  btn.disabled = false;
};

/* ===== screens ===== */
let keyBlob = null;
function applyTexts() {
  if (typeof GUIDES === "undefined") return;
  document.documentElement.lang = HTML_LANG(ui);
  [...ROOT.querySelectorAll("[data-t]"), ...document.querySelectorAll("#po_owner [data-t]")].forEach((el) => {
    const v = tr(el.dataset.t);
    el.textContent = v;
  });
  fillExp(); fillStyles(); fillFmt(); showAt(); renderSched();
  $("setupSteps").innerHTML = tr("setupSteps").map((s) => `<li>${esc(s)}</li>`).join("");
  const g = $("guide").value;
  $("guide").innerHTML = `<option value="">${esc(tr("noGuide"))}</option>` + Object.keys(GUIDES).filter((k) => !GUIDES[k].hidden)
    .map((k) => `<option value="${k}">${GUIDES[k].emoji} ${esc(GUIDES[k].name[ui] || GUIDES[k].name.en)}</option>`).join("");
  $("guide").value = g;
  if (typeof showEditing === "function") showEditing();
  if (cur) fillEditLang();
}
function showApp() { $("setupCard").hidden = true; $("po_app").hidden = false; draftRestore().finally(() => { renderPreview(); loadList(); loadSched(); loadSec(); takeCarriedImage(); takeMapSwap(); takeTabSwap(); }); }
/* ===== 💾 unsent draft (Sherry 2026-11-28: "重新整理整個公告頁面會消失…你能不能有暫存檔") =====
   The Write form is kept on THIS device while you type: the text fields in localStorage, the pictures / battle tables still waiting
   to be uploaded in IndexedDB. A reload or closing the tab brings it back; publishing (or clearing the form) removes it. Not kept
   while an existing or scheduled announcement is open for editing — that one is still on the server. Kept 7 days. */
const DRAFT_LS = "nxs-post-draft-v1", DRAFT_DAYS = 7, LASTPUB_LS = "nxs-post-lastpub-v1";
/* a picture already in the repo (uploaded by a try that failed later, or by a draft that came back after it was sent — Sherry 2026-11-29:
   the second try then failed every time with "GitHub was busy") is fine as it is: the file names are unique, so the same name = the same picture */
async function putImg(path, b64, message) {
  try { await gh("PUT", path, { message, content: b64, branch: BRANCH }); }
  catch (e) { let f = null; try { f = await gh("GET", path); } catch (x) {} if (!f) throw e; }
}
const pubKey = (title, body) => String(title || "").trim() + "\n" + String(body || "").trim();
function markPublished(title, body) { try { localStorage.setItem(LASTPUB_LS, pubKey(title, body)); } catch (e) {} }
for (const [l, o] of Object.entries({ en: { draftBack: "💾 Your unsent draft is back (saved on this device)." }, zh: { draftBack: "💾 已恢復你還沒發出的草稿（存在這台裝置）。" },
  pt: { draftBack: "💾 Seu rascunho não enviado voltou (salvo neste aparelho)." }, ar: { draftBack: "💾 عادت مسودتك غير المرسلة (محفوظة على هذا الجهاز)." },
  ko: { draftBack: "💾 보내지 않은 초안을 되돌렸어요 (이 기기에 저장됨)." } })) Object.assign(T[l] = T[l] || {}, o);
const draftDb = () => new Promise((ok, no) => { const r = indexedDB.open("nxs-post-draft", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const draftTx = async (mode, fn) => { const db = await draftDb(); return new Promise((ok, no) => { const tx = db.transaction("f", mode), st = tx.objectStore("f"); const out = fn(st); tx.oncomplete = () => { db.close(); ok(out && out.result); }; tx.onerror = () => { db.close(); no(tx.error); }; }); };
let draftTimer = null, draftFiles = "";
function draftEmpty() { return !$("annTitle").value.trim() && !$("body").value.trim(); }
function draftSave() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(async () => {
    if (editing || editingSched || $("po_app").hidden) return;
    if (draftEmpty()) return draftClear();
    const body = fullBody(), files = Object.keys(pendingImgs).filter((p) => body.includes(`[[img:${p}]]`) || body.includes(`[[table:${p}]]`) || body.includes(`[[video:${p}]]`));
    const d = { t: Date.now(), title: $("annTitle").value, body: $("body").value, guide: $("guide").value, lang: $("srcLang").value, exp: expValue(), style: styleValue(), at: atValue(), sec: $("secChk").checked, files };
    try { localStorage.setItem(DRAFT_LS, JSON.stringify(d)); } catch (e) {}
    const key = files.join("|"); if (key === draftFiles) return;   // the pictures only change now and then
    try { await draftTx("readwrite", (st) => { st.clear(); files.forEach((p) => st.put(pendingImgs[p].blob, p)); }); draftFiles = key; } catch (e) {}
  }, 600);
}
function draftClear() {
  clearTimeout(draftTimer); draftFiles = "";
  try { localStorage.removeItem(DRAFT_LS); } catch (e) {}
  draftTx("readwrite", (st) => st.clear()).catch(() => {});
}
async function draftRestore() {
  let d = null; try { d = JSON.parse(localStorage.getItem(DRAFT_LS)); } catch (e) {}
  if (!d || !(d.title || d.body)) return;
  if (Date.now() - (d.t || 0) > DRAFT_DAYS * 864e5) return draftClear();
  let last = ""; try { last = localStorage.getItem(LASTPUB_LS) || ""; } catch (e) {}
  if (last && last === pubKey(d.title, d.body)) return draftClear();   // already sent (e.g. from another open tab) — not a draft
  if (editing || editingSched || !draftEmpty()) return;
  for (const p of d.files || []) {
    try { const blob = await draftTx("readonly", (st) => st.get(p)); if (blob) pendingImgs[p] = { blob, url: URL.createObjectURL(blob) }; } catch (e) {}
  }
  draftFiles = (d.files || []).filter((p) => pendingImgs[p]).join("|");
  $("annTitle").value = d.title || ""; $("body").value = d.body || ""; $("guide").value = d.guide || "";
  if (d.lang) $("srcLang").value = d.lang;
  setExp(d.exp); setStyle(d.style); setAt(d.at); $("secChk").checked = !!d.sec;
  if (typeof showEditing === "function") showEditing();
  showMsg("pubMsg", "info", tr("draftBack"));
}
["annTitle", "body", "guide", "srcLang", "expSel", "expDate", "expHour", "annStyle", "annFlag", "pubAt", "secChk"].forEach((id) => { const el = $(id); if (el) { el.addEventListener("input", draftSave); el.addEventListener("change", draftSave); } });


async function tryUnlock(pw, silent, retried) {
  try { TOKEN = await decryptToken(keyBlob, pw); }
  catch (e) {
    // the key file remembered in this tab may be outdated (password changed) → try a fresh copy once
    if (!retried) { const fresh = await OfficerData.postKey(true); if (fresh && JSON.stringify(fresh) !== JSON.stringify(keyBlob)) { keyBlob = fresh; return tryUnlock(pw, silent, true); } }
    if (!silent) showMsg("lockMsg", "err", tr("wrongPw")); return false;
  }
  OFFICER_PW = pw; await OfficerData.unlock(pw);
  if ($("remember").checked || silent) { store.pw = pw; save(); }
  showApp(); return true;
}

async function init() {
  applyTexts();
  $("srcLang").innerHTML = LANGS.map((l) => `<option value="${l.code}">${l.label}</option>`).join("");
  $("srcLang").value = store.lang || "en";
  $("author").value = store.author || "";
  keyBlob = await OfficerData.postKey();
  if (!keyBlob) { $("setupCard").hidden = false; return; }   // first-time setup (no key file yet)
  TOKEN = OFFICER.token; OFFICER_PW = OFFICER.pw;   // the shared password card already opened the key file
  showApp();
}

/* ===== events ===== */
function setLang(l) { ui = l; store.ui = ui; save(); applyTexts(); showEditing(); if (!$("po_app").hidden) { renderPreview(); loadList(); renderSec(); } };
["annTitle", "body", "guide", "srcLang"].forEach((id) => $(id).addEventListener("input", renderPreview));
$("srcLang").onchange = () => { if (!editing) { store.lang = $("srcLang").value; save(); } renderPreview(); };
$("author").onchange = () => { if (!editing) { store.author = $("author").value.trim(); save(); } };
$("reloadBtn").onclick = () => { loadList(); loadSched(); };
$("pubAt").addEventListener("change", showAt); $("pubAt").addEventListener("input", showAt);
$("pubAtClear").onclick = () => setAt("");
$("po_sched").onclick = async (e) => {
  const ed = e.target.closest("[data-sed]"), nw = e.target.closest("[data-snow]"), dl = e.target.closest("[data-sdel]");
  const x = SCHED.find((y) => y.id === ((ed || nw || dl || {}).dataset || {})[ed ? "sed" : nw ? "snow" : "sdel"]); if (!x) return;
  if (ed) return schedToForm(x);
  if (!(await askYesNo(tr(nw ? "confirmSchedNow" : "confirmSchedDel")))) return;
  showMsg("schedMsg", "info", tr("publishing"));
  try {
    if (nw) await schedRelease(x); else await schedWrite((items) => items.filter((y) => y.id !== x.id), "Scheduled announcement cancelled");
    if (editingSched === x.id) $("cancelEdit").onclick();
    showMsg("schedMsg", "ok", nw ? tr("pubOk") : ""); renderSched(); if (nw) loadList();
  } catch (err) { showMsg("schedMsg", "err", schedErr(err)); }
};
/* ↕️ our own order (Sherry 2026-11-16): the site shows the source file's blocks last-first, so ▲ / ▼ swap two blocks in that file.
   The blocks themselves don't change → same ids, nothing is translated again. A new announcement still lands on top. */
async function moveBlock(i, d) {
  const a = shownBlocks[i], b = shownBlocks[i + d]; if (!a || !b) return;
  showMsg("listMsg", "info", tr("publishing"));
  try {
    await editSource((md) => { const L = splitBlocks(md), x = L.indexOf(a), y = L.indexOf(b); if (x < 0 || y < 0) throw new Error("gone"); L[x] = b; L[y] = a; return joinBlocks(L); }, "Reorder announcements");
    showMsg("listMsg", "ok", tr("mvOk")); await loadList();
  } catch (e) { showMsg("listMsg", "err", e.message === "gone" ? tr("gone") : errText(e)); }
}
$("po_list").onclick = (e) => {
  const mv = e.target.closest("[data-mv]"); if (mv) { const [i, d] = mv.dataset.mv.split("|").map(Number); return moveBlock(i, d); }
  const b = e.target.closest("[data-del]"); if (b) return deleteBlock(Number(b.dataset.del));
  const ed = e.target.closest("[data-edit]"); if (ed) openEdit(Number(ed.dataset.edit));
};


/* ===== 🔒 link-only announcements (Sherry 2026-11-19) =====
   Written in the same form; with 🔒 ticked it is NOT put in the repo: it is saved on our Worker and translated there, and only opens through
   its link (#s/<id>). The list below the public one gives the link again and deletes it (the link then stops working). */
for (const [l, o] of Object.entries({"en": {"secChk": "🔒 Link only (confidential)", "secNote": "It never appears on the site. Only people who open the link you copy can read it, in any language. Delete it and the link stops working. Anyone who has the link can pass it on.", "secTitle": "Link-only announcements", "secListNote": "These are not on the site. Copy the link and send it to the people who should read it.", "secEmpty": "None yet.", "secCopy": "🔗 Copy link", "secCopied": "Link copied ✅", "secMore": "🌐 Finish translating", "secLangs": "{n} / {t} languages", "secDel": "Delete", "secConfirmDel": "Delete this announcement? Its link stops working at once.", "secDelOk": "Deleted ✅ The link no longer opens anything.", "secConfirmPub": "Publish this as a link-only announcement? It will not appear on the site.", "secSaving": "Saving…", "secTr": "Translating… {n} / {t} (keep this page open)", "secOk": "Done ✅ The link is copied — it is also in the list below.", "secOkPart": "Saved ✅ {n} of {t} languages are translated; press 🌐 in the list below to finish the rest. The link works already.", "secNoPics": "A link-only announcement cannot have pictures, tables or videos: those are public files. Take them out first.", "secNoSched": "A link-only announcement cannot be scheduled or edited yet. Clear the time, or untick 🔒.", "secNoRight": "Only officers who may post announcements can use this.", "secLogin": "Log in with Discord on the officer page first.", "secErr": "Could not reach the server — try again.", "secTooMany": "There are already 40 link-only announcements. Delete an old one first."}, "zh": {"secChk": "🔒 機密：只有拿到連結的人看得到", "secNote": "不會出現在網站上。只有打開你複製的連結的人看得到，12 種語言都可以切換。刪掉後連結就失效。拿到連結的人可以再轉給別人。", "secTitle": "機密公告（只有連結）", "secListNote": "這些不在網站上。複製連結，傳給該看的人。", "secEmpty": "目前沒有。", "secCopy": "🔗 複製連結", "secCopied": "連結已複製 ✅", "secMore": "🌐 補完翻譯", "secLangs": "{n} / {t} 種語言", "secDel": "刪除", "secConfirmDel": "確定刪除這則公告？連結會立刻失效。", "secDelOk": "已刪除 ✅ 連結已經打不開了。", "secConfirmPub": "確定發布成機密公告？它不會出現在網站上。", "secSaving": "儲存中…", "secTr": "翻譯中… {n} / {t}（請不要關掉這一頁）", "secOk": "完成 ✅ 連結已複製，下面的清單裡也有。", "secOkPart": "已儲存 ✅ 翻好了 {n} / {t} 種語言；剩下的請在下面清單按 🌐 補完。連結現在就能用。", "secNoPics": "機密公告不能放圖片、表格或影片：那些是公開的檔案。請先拿掉。", "secNoSched": "機密公告目前不能排程或修改。請清掉時間，或取消勾選 🔒。", "secNoRight": "只有可以發公告的幹部能用這個功能。", "secLogin": "請先在幹部頁用 Discord 登入。", "secErr": "連不上伺服器，請再試一次。", "secTooMany": "機密公告已經有 40 則了，請先刪掉舊的。"}, "pt": {"secChk": "🔒 Só pelo link (confidencial)", "secNote": "Nunca aparece no site. Só quem abrir o link que você copiar pode ler, em qualquer idioma. Apague e o link para de funcionar. Quem tem o link pode repassá-lo.", "secTitle": "Anúncios só pelo link", "secListNote": "Estes não estão no site. Copie o link e envie para quem deve ler.", "secEmpty": "Nenhum ainda.", "secCopy": "🔗 Copiar link", "secCopied": "Link copiado ✅", "secMore": "🌐 Terminar a tradução", "secLangs": "{n} / {t} idiomas", "secDel": "Apagar", "secConfirmDel": "Apagar este anúncio? O link para de funcionar na hora.", "secDelOk": "Apagado ✅ O link não abre mais nada.", "secConfirmPub": "Publicar como anúncio só pelo link? Ele não vai aparecer no site.", "secSaving": "Salvando…", "secTr": "Traduzindo… {n} / {t} (deixe esta página aberta)", "secOk": "Pronto ✅ O link foi copiado — também está na lista abaixo.", "secOkPart": "Salvo ✅ {n} de {t} idiomas traduzidos; aperte 🌐 na lista abaixo para terminar. O link já funciona.", "secNoPics": "Um anúncio só pelo link não pode ter imagens, tabelas ou vídeos: são arquivos públicos. Tire-os primeiro.", "secNoSched": "Um anúncio só pelo link ainda não pode ser agendado nem editado. Limpe o horário ou desmarque 🔒.", "secNoRight": "Só oficiais que podem publicar anúncios podem usar isto.", "secLogin": "Entre com o Discord na página dos oficiais primeiro.", "secErr": "Não foi possível falar com o servidor — tente de novo.", "secTooMany": "Já existem 40 anúncios só pelo link. Apague um antigo primeiro."}, "ar": {"secChk": "🔒 بالرابط فقط (سرّي)", "secNote": "لا يظهر في الموقع أبدًا. لا يقرؤه إلا من يفتح الرابط الذي تنسخه، وبأي لغة. احذفه فيتوقف الرابط عن العمل. من يملك الرابط يستطيع إرساله لغيره.", "secTitle": "إعلانات بالرابط فقط", "secListNote": "هذه ليست في الموقع. انسخ الرابط وأرسله لمن يجب أن يقرأه.", "secEmpty": "لا يوجد شيء بعد.", "secCopy": "🔗 نسخ الرابط", "secCopied": "تم نسخ الرابط ✅", "secMore": "🌐 إكمال الترجمة", "secLangs": "{n} / {t} لغة", "secDel": "حذف", "secConfirmDel": "حذف هذا الإعلان؟ سيتوقف رابطه عن العمل فورًا.", "secDelOk": "تم الحذف ✅ الرابط لم يعد يفتح شيئًا.", "secConfirmPub": "نشر هذا كإعلان بالرابط فقط؟ لن يظهر في الموقع.", "secSaving": "جارٍ الحفظ…", "secTr": "جارٍ الترجمة… {n} / {t} (أبقِ هذه الصفحة مفتوحة)", "secOk": "تم ✅ نُسخ الرابط — وهو أيضًا في القائمة أدناه.", "secOkPart": "تم الحفظ ✅ تُرجمت {n} من {t} لغة؛ اضغط 🌐 في القائمة أدناه لإكمال الباقي. الرابط يعمل الآن.", "secNoPics": "الإعلان بالرابط فقط لا يمكن أن يحتوي صورًا أو جداول أو فيديو: هذه ملفات عامة. أزلها أولًا.", "secNoSched": "الإعلان بالرابط فقط لا يمكن جدولته أو تعديله بعد. امسح الوقت أو ألغِ علامة 🔒.", "secNoRight": "هذه الميزة للضباط الذين يحق لهم نشر الإعلانات فقط.", "secLogin": "سجّل الدخول عبر Discord في صفحة الضباط أولًا.", "secErr": "تعذّر الوصول إلى الخادم — حاول مرة أخرى.", "secTooMany": "يوجد بالفعل 40 إعلانًا بالرابط فقط. احذف واحدًا قديمًا أولًا."}, "ko": {"secChk": "🔒 링크 전용 (기밀)", "secNote": "사이트에는 절대 나오지 않아요. 복사한 링크를 연 사람만 읽을 수 있고, 어느 언어로든 볼 수 있어요. 삭제하면 링크가 바로 막혀요. 링크를 가진 사람은 다른 사람에게 넘길 수 있어요.", "secTitle": "링크 전용 공지", "secListNote": "이 공지들은 사이트에 없어요. 링크를 복사해서 읽어야 할 사람에게 보내세요.", "secEmpty": "아직 없어요.", "secCopy": "🔗 링크 복사", "secCopied": "링크를 복사했어요 ✅", "secMore": "🌐 번역 마저 하기", "secLangs": "{n} / {t}개 언어", "secDel": "삭제", "secConfirmDel": "이 공지를 삭제할까요? 링크가 바로 막혀요.", "secDelOk": "삭제했어요 ✅ 링크는 이제 열리지 않아요.", "secConfirmPub": "링크 전용 공지로 올릴까요? 사이트에는 나오지 않아요.", "secSaving": "저장 중…", "secTr": "번역 중… {n} / {t} (이 페이지를 열어 두세요)", "secOk": "완료 ✅ 링크를 복사했어요 — 아래 목록에도 있어요.", "secOkPart": "저장했어요 ✅ {t}개 중 {n}개 언어가 번역됐어요. 나머지는 아래 목록의 🌐를 누르세요. 링크는 지금 바로 쓸 수 있어요.", "secNoPics": "링크 전용 공지에는 사진, 표, 영상을 넣을 수 없어요: 그것들은 공개 파일이에요. 먼저 빼 주세요.", "secNoSched": "링크 전용 공지는 아직 예약하거나 수정할 수 없어요. 시간을 지우거나 🔒 체크를 해제하세요.", "secNoRight": "공지를 올릴 수 있는 간부만 쓸 수 있어요.", "secLogin": "먼저 간부 페이지에서 Discord로 로그인하세요.", "secErr": "서버에 연결할 수 없어요 — 다시 시도하세요.", "secTooMany": "링크 전용 공지가 이미 40개예요. 오래된 것을 먼저 삭제하세요."}})) Object.assign(T[l], o);
const SEC_ALL = ["en", "zh", "ko", "de", "fr", "pt", "tr", "id", "ru", "th", "ar", "es"];
let secItems = [];
/* 🗺️ a new 🔱 map handed over from the roster for an announcement that is already up (Sherry 2026-12-26): only the map changes */
for (const [l, o] of Object.entries({"en": {"mapPick": "🗺️ New map from the roster: choose the 🔱 announcement it goes into. Only the map changes; the text, the table and the link stay.", "mapHere": "🗺️ Put the new map here", "mapUp": "🗺️ Upload a map", "tabPick": "📋 New table from the roster ({n}): choose the announcement it goes into. Only the table changes; the title, the map and the link stay.", "tabNone": "No battle announcement of this event is up right now, so there is nothing to update. Publish it as a new announcement instead.", "tabHere": "📋 Put the new table here", "tabAsk": "Replace the battle table in this announcement? The link stays the same.", "tabOk": "Table replaced ✅ The new one shows on the site in about 2–3 minutes.", "tabNo": "This announcement has no battle table to replace.", "mapCancel": "Cancel", "mapAsk": "Replace the map in this announcement? Only the map changes.", "mapOk": "Map replaced ✅ A new picture shows on the site in about 2–3 minutes.", "mapNone": "No 🔱 Tri-Alliance Clash announcement is up right now, so there is nothing to put the map in.", "mapNo": "This announcement has no map right under its table, so nothing was changed."}, "zh": {"mapPick": "🗺️ 名冊送來了新地圖：選要換進去的 🔱 公告。只換地圖，文字、表格和連結都不變。", "mapHere": "🗺️ 換成新地圖", "mapUp": "🗺️ 上傳地圖", "tabPick": "📋 名冊送來了新表格（{n}）：選要換進去的公告。只換表格，標題、地圖和連結都不變。", "tabNone": "現在沒有這個活動上線中的戰鬥公告，所以沒有東西可以更新。請改用發新公告。", "tabHere": "📋 換成新表格", "tabAsk": "要換掉這則公告的戰鬥表格嗎？連結不會變。", "tabOk": "表格已換好 ✅ 新的大約 2–3 分鐘後會出現在網站上。", "tabNo": "這則公告裡沒有可以換的戰鬥表格。", "mapCancel": "取消", "mapAsk": "要換掉這則公告的地圖嗎？只會換地圖。", "mapOk": "地圖已換好 ✅ 新圖片大約 2–3 分鐘後會出現在網站上。", "mapNone": "現在沒有上線中的 🔱 三盟爭霸公告，所以沒有地方可以換地圖。", "mapNo": "這則公告的表格下面沒有地圖，所以沒有改任何東西。"}, "pt": {"mapPick": "🗺️ Novo mapa vindo da lista: escolha o anúncio 🔱 onde ele entra. Só o mapa muda; o texto, a tabela e o link ficam.", "mapHere": "🗺️ Colocar o novo mapa aqui", "mapUp": "🗺️ Enviar um mapa", "tabPick": "📋 Nova tabela vinda da lista ({n}): escolha o anúncio onde ela entra. Só a tabela muda; o título, o mapa e o link ficam.", "tabNone": "Não há nenhum anúncio de batalha deste evento no ar agora, então não há o que atualizar. Publique como um novo anúncio.", "tabHere": "📋 Colocar a nova tabela aqui", "tabAsk": "Trocar a tabela de batalha deste anúncio? O link continua o mesmo.", "tabOk": "Tabela trocada ✅ A nova aparece no site em cerca de 2–3 minutos.", "tabNo": "Este anúncio não tem tabela de batalha para trocar.", "mapCancel": "Cancelar", "mapAsk": "Trocar o mapa deste anúncio? Só o mapa muda.", "mapOk": "Mapa trocado ✅ Uma imagem nova aparece no site em cerca de 2–3 minutos.", "mapNone": "Não há nenhum anúncio do 🔱 Confronto Tri-Aliança no ar agora, então não há onde colocar o mapa.", "mapNo": "Este anúncio não tem mapa logo abaixo da tabela, então nada foi alterado."}, "ar": {"mapPick": "🗺️ خريطة جديدة من القائمة: اختر إعلان 🔱 الذي توضع فيه. تتغيّر الخريطة فقط؛ النص والجدول والرابط تبقى.", "mapHere": "🗺️ ضع الخريطة الجديدة هنا", "mapUp": "🗺️ رفع خريطة", "tabPick": "📋 جدول جديد من القائمة ({n}): اختر الإعلان الذي يوضع فيه. يتغيّر الجدول فقط؛ العنوان والخريطة والرابط تبقى.", "tabNone": "لا يوجد إعلان معركة لهذا الحدث منشور الآن، فلا شيء لتحديثه. انشره كإعلان جديد.", "tabHere": "📋 ضع الجدول الجديد هنا", "tabAsk": "استبدال جدول المعركة في هذا الإعلان؟ الرابط يبقى كما هو.", "tabOk": "تم استبدال الجدول ✅ يظهر الجديد على الموقع خلال 2–3 دقائق تقريبًا.", "tabNo": "لا يوجد في هذا الإعلان جدول معركة لاستبداله.", "mapCancel": "إلغاء", "mapAsk": "استبدال خريطة هذا الإعلان؟ تتغيّر الخريطة فقط.", "mapOk": "تم استبدال الخريطة ✅ تظهر الصورة الجديدة على الموقع خلال 2–3 دقائق تقريبًا.", "mapNone": "لا يوجد إعلان 🔱 صراع التحالف الثلاثي منشور الآن، فلا مكان لوضع الخريطة.", "mapNo": "لا توجد خريطة تحت جدول هذا الإعلان مباشرة، فلم يتغيّر شيء."}, "ko": {"mapPick": "🗺️ 명단에서 새 지도가 왔어요: 넣을 🔱 공지를 고르세요. 지도만 바뀌고 글, 표, 링크는 그대로예요.", "mapHere": "🗺️ 새 지도로 바꾸기", "mapUp": "🗺️ 지도 올리기", "tabPick": "📋 명단에서 새 표가 왔어요 ({n}): 넣을 공지를 고르세요. 표만 바뀌고 제목, 지도, 링크는 그대로예요.", "tabNone": "지금 올라가 있는 이 이벤트의 전투 공지가 없어서 바꿀 것이 없어요. 새 공지로 올려 주세요.", "tabHere": "📋 새 표로 바꾸기", "tabAsk": "이 공지의 전투 표를 바꿀까요? 링크는 그대로예요.", "tabOk": "표를 바꿨어요 ✅ 새 표는 약 2–3분 뒤 사이트에 보입니다.", "tabNo": "이 공지에는 바꿀 전투 표가 없어요.", "mapCancel": "취소", "mapAsk": "이 공지의 지도를 바꿀까요? 지도만 바뀝니다.", "mapOk": "지도를 바꿨어요 ✅ 새 그림은 약 2–3분 뒤 사이트에 보입니다.", "mapNone": "지금 올라가 있는 🔱 삼대 연맹전 공지가 없어서 지도를 넣을 곳이 없어요.", "mapNo": "이 공지에는 표 바로 아래에 지도가 없어서 아무것도 바꾸지 않았어요."}})) Object.assign(T[l] = T[l] || {}, o);
/* 📋 a new battle table handed over from the roster for an announcement that is already up (Sherry 2026-12-26) — see takeTabSwap */
let tabSwap = null;
function takeTabSwap() {
  try { const m = sessionStorage.getItem("nxs-carry-tabswap"); sessionStorage.removeItem("nxs-carry-tabswap"); const j = m && JSON.parse(m); if (j && j.img && j.table) tabSwap = j; } catch (e) {}
  if (!tabSwap) return;
  renderSec(); const c = $("po_secCard"); if (c && !c.hidden) c.scrollIntoView({ behavior: "smooth", block: "start" });
}
let mapSwap = null;
function takeMapSwap() {
  try { const m = sessionStorage.getItem("nxs-carry-mapswap"); sessionStorage.removeItem("nxs-carry-mapswap"); if (m) mapSwap = m; } catch (e) {}
  if (!mapSwap) return;
  renderSec(); const c = $("po_secCard"); if (c && !c.hidden) c.scrollIntoView({ behavior: "smooth", block: "start" });
}
async function sapi(op, extra = {}) {
  const r = await fetch(AUTH_API + "/secret", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...OFFICER.authBody(), op, ...extra }) });
  const j = await r.json().catch(() => ({ error: "network" }));
  if (j.token) { try { localStorage.setItem(DISCORD_LS, j.token); } catch (e) {} }
  if (!r.ok || j.error) throw Object.assign(new Error(j.error || "HTTP " + r.status), { code: j.error });
  return j;
}
const secErr = (e) => tr({ view_only: "secNoRight", logged_out: "secLogin", no_pictures: "secNoPics", too_many: "secTooMany" }[e && e.code] || "secErr");
const secLink = (id) => new URL("./", location.href).href.replace(/[?#].*$/, "") + "#s/" + id;
async function secCopy(id) {
  const url = secLink(id);
  try { await navigator.clipboard.writeText(url); }
  catch (e) { const ta = document.createElement("textarea"); ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e2) {} ta.remove(); }
}
function renderSec() {
  const sw = mapSwap ? `<div class="msg info" id="po_mapSwap" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><img src="${esc(mapSwap)}" alt="" style="width:96px;border-radius:6px"><span style="flex:1;min-width:180px">${esc(tr(secItems.some((x) => x.ev === "tac") ? "mapPick" : "mapNone"))}</span><button class="btn small" data-secmapx="1">${esc(tr("mapCancel"))}</button></div>` : "";
  const ts = tabSwap ? `<div class="msg info" id="po_tabSwap" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><img src="${esc(tabSwap.img)}" alt="" style="width:120px;border-radius:6px"><span style="flex:1;min-width:180px">${esc(tr(secItems.some((x) => x.ev === tabSwap.ev) ? "tabPick" : "tabNone").replace("{n}", tabSwap.name || "—"))}</span><button class="btn small" data-sectabx="1">${esc(tr("mapCancel"))}</button></div>` : "";
  $("po_sec").innerHTML = sw + ts + (secItems.length ? secItems.map((x) => `
    <div class="ann"><div><b dir="auto">${x.ev ? "⚔️ " : ""}${esc(x.title || "—")}</b>
      <span class="muted">${esc(x.author || "")} · ${esc(tr("secLangs").replace("{n}", x.langs.length).replace("{t}", SEC_ALL.length))}${x.exp ? " · " + esc(tr("expTag").replace("{t}", expFmt(new Date(x.exp).toISOString()))) : ""}</span></div>
      <div class="acts">${tabSwap && x.ev === tabSwap.ev ? `<button class="btn${!tabSwap.lg || !x.lg || x.lg === tabSwap.lg ? " primary" : ""}" data-sectab="${esc(x.id)}">${esc(tr("tabHere"))}</button>` : ""}${mapSwap && x.ev === "tac" ? `<button class="btn primary" data-secmap="${esc(x.id)}">${esc(tr("mapHere"))}</button>` : ""}${x.ev ? `<button class="btn" data-secmapup="${esc(x.id)}">${esc(tr("mapUp"))}</button>` : ""}<button class="btn" data-seccopy="${esc(x.id)}">${esc(tr("secCopy"))}</button>${x.langs.length < SEC_ALL.length ? `<button class="btn" data-secmore="${esc(x.id)}">${esc(tr("secMore"))}</button>` : ""}
      <button class="btn danger" data-secdel="${esc(x.id)}">${esc(tr("secDel"))}</button></div></div>`).join("") : `<p class="muted">${esc(tr("secEmpty"))}</p>`);
}
async function loadSec() {
  try { secItems = (await sapi("list")).list || []; $("po_secCard").hidden = false; renderSec(); }
  catch (e) { if (e.code === "view_only") { $("po_secCard").hidden = true; return; } $("po_sec").innerHTML = ""; showMsg("secMsg", "err", secErr(e)); }
}
/* every language still missing, three at a time; the Worker does one language per call */
async function secTranslate(item, msgId) {
  let cur = item; const todo = SEC_ALL.filter((l) => !cur.langs.includes(l));
  const show = () => showMsg(msgId, "info", tr("secTr").replace("{n}", cur.langs.length).replace("{t}", SEC_ALL.length));
  show();
  const run = async () => { for (;;) { const l = todo.shift(); if (!l) return; try { const j = await sapi("tr", { id: item.id, to: l }); if (j.item && j.item.langs.length >= cur.langs.length) cur = j.item; show(); } catch (e) { if (e.code === "gone") { todo.length = 0; return; } } } };
  await Promise.all([run(), run(), run()]);
  try { const j = await sapi("list"); secItems = j.list || []; cur = secItems.find((x) => x.id === item.id) || cur; renderSec(); } catch (e) {}
  return cur;
}
/* ⚔️🔱 a battle table's own lines — building notes, Stay-behind text, the Tanks text, extra reminders — are not in data/battle-terms.js, so they stayed
   English on the site (Sherry 2026-12-13). Before the table is uploaded, the lines the word list can't translate are translated once (Worker, one
   language per call) and stored in the file as tx; js/battle-table.js shows them in the reader's language. A failure only leaves them in English. */
const TX_LANGS = ["zh", "ko", "de", "fr", "pt", "tr", "id", "ru", "th", "ar", "es"];
async function txTables(paths, msgId) {
  for (const path of paths.filter((p) => /^data\/ann\/.+\.json$/.test(p))) {
    try {
      const T = JSON.parse(await pendingImgs[path].blob.text()); if (!T || typeof T !== "object") continue;
      if (window.BattleTable && BattleTable.load) await BattleTable.load();
      const L = [], add = (t) => String(t || "").split(/\r?\n/).forEach((l) => { l = l.replace(/[ \t]+/g, " ").trim(); if (/\p{L}{2}/u.test(l) && !L.includes(l)) L.push(l); });
      (Array.isArray(T.stages) ? T.stages : String(T.stages || "").split(/[,，]/)).forEach(add); Object.values(T.cols || {}).forEach(add); add(T.rem); add(T.tankNote); (Array.isArray(T.jobs) ? T.jobs : []).forEach((j) => j && add(j.note)); (Array.isArray(T.roles) ? T.roles : []).forEach((r) => r && add(r.t)); (Array.isArray(T.secNotes) ? T.secNotes : []).forEach(add);
      (T.groups || []).forEach((g) => { add(g.note); add(g.tl); ["att", "def", "join"].forEach((k) => (g[k] || []).forEach((x) => { if (x && typeof x === "object") add(x.t); })); });
      const need = L.filter((l) => TX_LANGS.some((lg) => BattleTable.missing(l, lg).length)).slice(0, 80);
      if (!need.length) continue;
      const tx = {}; let n = 0; const todo = TX_LANGS.slice();
      showMsg(msgId, "info", tr("txTable").replace("{n}", 0).replace("{t}", TX_LANGS.length));
      const run = async () => { for (;;) { const lg = todo.shift(); if (!lg) return;
        try { const j = await sapi("txlines", { to: lg, lines: need }); tx[lg] = {}; need.forEach((l, i) => { if (j.lines && j.lines[i]) tx[lg][l] = j.lines[i]; }); } catch (e) {}
        showMsg(msgId, "info", tr("txTable").replace("{n}", ++n).replace("{t}", TX_LANGS.length)); } };
      await Promise.all([run(), run(), run()]);
      if (Object.keys(tx).length) { T.tx = tx; pendingImgs[path].blob = new Blob([JSON.stringify(T)], { type: "application/json" }); }
    } catch (e) { console.error(e); }
  }
}
async function secPublish({ author, title, expires, leg }) {
  if (!(await askYesNo(tr(leg ? "legConfirm" : "secConfirmPub")))) return false;
  const btn = $("publishBtn"); btn.disabled = true; showMsg("pubMsg", "info", tr("secSaving"));
  try {
    /* pictures / battle tables / videos (Sherry 2026-11-28: "你根本不用管資料隱密的問題 重點是在於短時間內擋掉人而已"): uploaded to the repo
       like any announcement's; only the text stays on the Worker. The files are public, just not listed anywhere. */
    const used = Object.keys(pendingImgs).filter((path) => fullBody().includes(`[[img:${path}]]`) || fullBody().includes(`[[table:${path}]]`) || fullBody().includes(`[[video:${path}]]`));
    if (used.length) {
      await txTables(used, "pubMsg");
      showMsg("pubMsg", "info", tr("uploadingImg"));
      for (const path of used) {
        const b64 = b64enc(await pendingImgs[path].blob.arrayBuffer());
        await putImg(path, b64, `Add picture for a link-only announcement`);
      }
    }
    const j = await sapi("save", { title, text: fullBody(), author, lang: $("srcLang").value, style: styleValue(), exp: expires, ...(leg ? { ev: leg.ev, lg: leg.lg } : {}) });
    store.author = author; save();
    secItems = [j.item, ...secItems]; renderSec();
    /* saved = sent: the form and the draft go now, not after the 12 translations (Sherry 2026-11-29 — leaving during them kept the sent text as a draft) */
    markPublished($("annTitle").value, $("body").value);
    $("annTitle").value = ""; $("body").value = ""; $("guide").value = ""; setExp(""); setStyle(""); $("secChk").checked = false; demoKeep = null; $("fmtDemoNote").hidden = true;
    Object.values(pendingImgs).forEach((x) => URL.revokeObjectURL(x.url)); pendingImgs = {}; draftClear(); renderPreview(); showEditing();
    const done = await secTranslate(j.item, "pubMsg");
    if (!leg) await secCopy(j.item.id);   // ⚔️ a battle announcement needs no link
    showMsg("pubMsg", "ok", leg && done.langs.length >= SEC_ALL.length ? tr("legOk") : done.langs.length >= SEC_ALL.length ? tr("secOk") : tr("secOkPart").replace("{n}", done.langs.length).replace("{t}", SEC_ALL.length));
    btn.disabled = false; return true;
  } catch (e) { showMsg("pubMsg", "err", secErr(e)); btn.disabled = false; return false; }
}
$("po_sec").onclick = async (e) => {
  if (e.target.closest("[data-secmapx]")) { mapSwap = null; return renderSec(); }
  if (e.target.closest("[data-sectabx]")) { tabSwap = null; return renderSec(); }
  /* 🗺️ a map picture of the officers' own (Sherry 2026-12-26: a route map drawn by an officer) goes into a battle announcement that is up: same swap as the roster's map */
  const mu = e.target.closest("[data-secmapup]"); if (mu) {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
    inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f || !(await askYesNo(tr("mapAsk")))) return;
      mu.disabled = true; showMsg("secMsg", "info", tr("uploadingImg"));
      try {
        const pic = await shrink(f, 2000), to = `figures/ann/${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-")}-${++imgCounter}.jpg`;
        await putImg(to, b64enc(await pic.arrayBuffer()), "New map for a battle announcement");
        const j = await sapi("swapmap", { id: mu.dataset.secmapup, to });
        secItems = secItems.map((x) => (x.id === j.item.id ? j.item : x)); renderSec(); showMsg("secMsg", "ok", tr("mapOk"));
      } catch (er) { mu.disabled = false; showMsg("secMsg", "err", er && er.code === "no_map" ? tr("mapNo") : secErr(er)); }
    };
    inp.click(); return;
  }
  const tb = e.target.closest("[data-sectab]"); if (tb) {
    if (!tabSwap || !(await askYesNo(tr("tabAsk")))) return;
    tb.disabled = true; showMsg("secMsg", "info", tr("uploadingImg"));
    try {
      const stamp = () => `${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-")}-${++imgCounter}`;
      /* the table data: its lines are translated the same way as at a first publication (txTables reads and rewrites pendingImgs) */
      const tpath = `data/ann/${stamp()}.json`, tblob = new Blob([JSON.stringify(tabSwap.table)], { type: "application/json" });
      pendingImgs[tpath] = { blob: tblob, url: URL.createObjectURL(tblob) };
      await txTables([tpath], "secMsg"); showMsg("secMsg", "info", tr("uploadingImg"));
      const pic = await shrink(new File([await (await fetch(tabSwap.img)).blob()], "table.png", { type: "image/png" }), 2000), ipath = `figures/ann/${stamp()}.jpg`;
      await putImg(ipath, b64enc(await pic.arrayBuffer()), "New battle table for a battle announcement");
      await putImg(tpath, b64enc(await pendingImgs[tpath].blob.arrayBuffer()), "New battle table for a battle announcement");
      delete pendingImgs[tpath];
      const j = await sapi("swaptable", { id: tb.dataset.sectab, img: ipath, table: tpath });
      secItems = secItems.map((x) => (x.id === j.item.id ? j.item : x)); tabSwap = null; renderSec(); showMsg("secMsg", "ok", tr("tabOk"));
    } catch (er) { tb.disabled = false; showMsg("secMsg", "err", er && er.code === "no_table" ? tr("tabNo") : secErr(er)); }
    return;
  }
  const mp = e.target.closest("[data-secmap]"); if (mp) {
    if (!mapSwap || !(await askYesNo(tr("mapAsk")))) return;
    mp.disabled = true; showMsg("secMsg", "info", tr("uploadingImg"));
    try {
      let to = mapSwap;
      if (/^data:image\//.test(to)) { const blob = await (await fetch(to)).blob();
        to = `figures/ann/${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-")}-${++imgCounter}.jpg`;
        await putImg(to, b64enc(await blob.arrayBuffer()), "New map for a battle announcement"); }
      const j = await sapi("swapmap", { id: mp.dataset.secmap, to });
      secItems = secItems.map((x) => (x.id === j.item.id ? j.item : x)); mapSwap = null; renderSec(); showMsg("secMsg", "ok", tr("mapOk"));
    } catch (er) { mp.disabled = false; showMsg("secMsg", "err", er && er.code === "no_map" ? tr("mapNo") : secErr(er)); }
    return;
  }
  const c = e.target.closest("[data-seccopy]"); if (c) { await secCopy(c.dataset.seccopy); return showMsg("secMsg", "ok", tr("secCopied")); }
  const m = e.target.closest("[data-secmore]"); if (m) { const x = secItems.find((y) => y.id === m.dataset.secmore); if (!x) return; m.disabled = true; const d = await secTranslate(x, "secMsg"); return showMsg("secMsg", d.langs.length >= SEC_ALL.length ? "ok" : "info", tr("secLangs").replace("{n}", d.langs.length).replace("{t}", SEC_ALL.length)); }
  const d = e.target.closest("[data-secdel]"); if (d) {
    if (!(await askYesNo(tr("secConfirmDel")))) return;
    try { secItems = (await sapi("del", { id: d.dataset.secdel })).list || []; renderSec(); showMsg("secMsg", "ok", tr("secDelOk")); } catch (er) { showMsg("secMsg", "err", secErr(er)); }
  }
};
$("secReload").onclick = () => loadSec();
/* ===== ⚔️ battle announcements (Sherry 2026-12-17) =====
   ELR had to pass the link-only link on one by one: the game's group mail puts "(group info)" in front of what members copy. So a Swordland
   Showdown / Tri-Alliance Clash announcement is recognised by its TITLE (the event and "Legion n") and published the link-only way (never in the
   repo), but open to everyone on the site until the event ends; the site asks each visitor once whether they are in that Legion. No lock. */
for (const [l, o] of Object.entries({
  en: { legStartL: "⏱️ This Legion's battle starts (UTC):", legWhen: "🗑️ Deleted by itself 1 hour after the start: {t} UTC ({l} your time).", legNeed: "Set when this Legion's battle starts (date and time, UTC) so the announcement can delete itself 1 hour later — or pick an auto-delete time above.", legNoStart: "No start time yet: set it and this announcement deletes itself 1 hour after the battle starts.", legHead: "⚔️ Battle announcement: {ev} · {lg}", legAll: "every Legion", legL: "Legion {n}", legNote: "Read from the title. Everyone who opens the site is asked once whether they are in this Legion and taken to it — no link to send. It is not kept on the site: it disappears when the event ends ({t} UTC), or when you delete it. Untick for an ordinary announcement.", legOk: "Published ✅ It is on the site for everyone until the event ends.", legConfirm: "Publish this as a battle announcement? Everyone who opens the site can read it until the event ends." },
  zh: { legStartL: "⏱️ 這個軍團的開戰時間（UTC）：", legWhen: "🗑️ 開戰 1 小時後自動刪除：UTC {t}（你的時間 {l}）。", legNeed: "請填這個軍團的開戰時間（日期和時間，UTC），公告才能在 1 小時後自動刪除；或在上面選一個自動刪除時間。", legNoStart: "還沒填開戰時間：填了之後，這則公告會在開戰 1 小時後自動刪除。", legHead: "⚔️ 作戰公告：{ev} · {lg}", legAll: "所有軍團", legL: "軍團{n}", legNote: "從標題判斷的。每個打開網站的人都會被問一次是不是這個軍團，然後直接帶到這則公告，不用傳連結。它不會留在網站上：活動結束（UTC {t}）或你刪掉它就消失。一般公告請取消勾選。", legOk: "已發布 ✅ 活動結束前，打開網站的人都看得到。", legConfirm: "要發布成作戰公告嗎？活動結束前，打開網站的人都看得到。" },
  pt: { legStartL: "⏱️ Início da batalha desta Legião (UTC):", legWhen: "🗑️ Apagado sozinho 1 hora após o início: {t} UTC ({l} no seu horário).", legNeed: "Informe quando começa a batalha desta Legião (data e hora, UTC) para o anúncio se apagar 1 hora depois — ou escolha acima um horário para apagar.", legNoStart: "Ainda sem horário de início: informe e este anúncio se apaga 1 hora após o início da batalha.", legHead: "⚔️ Anúncio de batalha: {ev} · {lg}", legAll: "todas as Legiões", legL: "Legião {n}", legNote: "Lido do título. Quem abrir o site recebe uma pergunta, uma vez, se está nesta Legião e é levado ao anúncio — sem link para enviar. Não fica no site: desaparece quando o evento termina ({t} UTC) ou quando você o apaga. Desmarque para um anúncio comum.", legOk: "Publicado ✅ Está no site para todos até o evento terminar.", legConfirm: "Publicar como anúncio de batalha? Quem abrir o site pode ler até o evento terminar." },
  ar: { legStartL: "⏱️ بداية معركة هذه الكتيبة (UTC):", legWhen: "🗑️ يُحذف تلقائياً بعد ساعة من البداية: {t} UTC ({l} بتوقيتك).", legNeed: "حدّد موعد بداية معركة هذه الكتيبة (التاريخ والوقت، UTC) ليُحذف الإعلان بعد ساعة — أو اختر وقت الحذف التلقائي في الأعلى.", legNoStart: "لا يوجد وقت بداية بعد: حدّده وسيُحذف هذا الإعلان بعد ساعة من بداية المعركة.", legHead: "⚔️ إعلان معركة: {ev} · {lg}", legAll: "كل الكتائب", legL: "الكتيبة {n}", legNote: "قُرئ من العنوان. كل من يفتح الموقع يُسأل مرة واحدة هل هو في هذه الكتيبة ثم يُنقل إلى الإعلان — لا حاجة لإرسال رابط. لا يبقى في الموقع: يختفي عند انتهاء الفعالية ({t} UTC) أو عند حذفه. أزل العلامة لإعلان عادي.", legOk: "تم النشر ✅ يظهر في الموقع للجميع حتى انتهاء الفعالية.", legConfirm: "هل تنشره كإعلان معركة؟ كل من يفتح الموقع يستطيع قراءته حتى انتهاء الفعالية." },
  ko: { legStartL: "⏱️ 이 군단의 전투 시작 (UTC):", legWhen: "🗑️ 시작 1시간 뒤 자동 삭제: {t} UTC (내 시간 {l}).", legNeed: "이 군단의 전투 시작 시간(날짜와 시간, UTC)을 넣어야 공지가 1시간 뒤에 자동으로 삭제돼요 — 아니면 위에서 자동 삭제 시간을 고르세요.", legNoStart: "아직 시작 시간이 없어요: 넣으면 이 공지는 전투 시작 1시간 뒤에 자동으로 삭제돼요.", legHead: "⚔️ 전투 공지: {ev} · {lg}", legAll: "모든 군단", legL: "군단 {n}", legNote: "제목에서 읽었어요. 사이트를 여는 모든 사람에게 이 군단인지 한 번 묻고 바로 공지로 데려가요 — 링크를 보낼 필요가 없어요. 사이트에 남지 않아요: 이벤트가 끝나면({t} UTC) 또는 삭제하면 사라져요. 일반 공지라면 체크를 해제하세요.", legOk: "게시됨 ✅ 이벤트가 끝날 때까지 사이트에서 누구나 볼 수 있어요.", legConfirm: "전투 공지로 게시할까요? 이벤트가 끝날 때까지 사이트를 여는 누구나 읽을 수 있어요." },
})) Object.assign(T[l] || (T[l] = {}), o);
/* var, not const / let: showEditing() runs during start-up, before this part of the file, and calls legPaint() */
var LEG_EV = { ss: { id: "swordland-showdown", en: "Swordland Showdown", zh: "聖劍爭奪", ko: "성검 쟁탈", pt: "Confronto entre Espadas", ar: "مواجهة أرض السيوف" },
  tac: { id: "tri-alliance-clash", en: "Tri-Alliance Clash", zh: "三盟爭霸", ko: "삼대 연맹전", pt: "Confronto Tri-Aliança", ar: "صراع التحالف الثلاثي" } };
/* the event and the Legion, from the title: "SS Legion 1", "聖劍 軍團2", "TAC L2", "성검 쟁탈 군단 1" … "Legion 1/2" or no number = every Legion */
function legOf(title) {
  const s = String(title || "");
  const ev = /swordland|\bSS\b|聖劍|圣剑|성검|espadas|السيوف/i.test(s) ? "ss" : /tri[-\s]?alliance|\bTAC\b|三盟|삼대\s*연맹|tri[-\s]?alian[çc]a|التحالف الثلاثي/i.test(s) ? "tac" : "";
  if (!ev) return null;
  const N = { "一": 1, "二": 2, "三": 3 };
  const m = s.match(/(?:legion|legi[aã]o|軍團|军团|군단|الكتيبة)\s*#?\s*([1-9一二三])(\s*[\/&+,、和]\s*[1-9一二三])?/i) || s.match(/第\s*([1-9一二三])\s*(?:軍團|军团)/) || s.match(/([1-9])\s*군단/) || s.match(/\bL\s?([1-9])\b(\s*[\/&+,]\s*L?\s?[1-9])?/);
  return { ev, lg: m && !m[2] ? (N[m[1]] || +m[1]) : 0 };
}
/* when the event ends: the end of its running week, else of its next one (the public schedule in data/events-x7k2p9.json); 7 days if that cannot be read */
var LEG_SCHED = null;
fetch("data/events-x7k2p9.json", { cache: "no-store" }).then((r) => r.json()).then((j) => { LEG_SCHED = (j && j.sched) || {}; showEditing(); }).catch(() => { LEG_SCHED = {}; });
function legEnd(ev) {
  const sc = LEG_SCHED && LEG_SCHED[LEG_EV[ev].id], D = 864e5, now = Date.now();
  const a = sc ? Date.parse(sc.anchor + "T00:00:00Z") : NaN;
  if (!sc || isNaN(a) || !(sc.periodDays > 0) || !(sc.activeDays > 0)) return new Date(Math.ceil((now + 7 * D) / 36e5) * 36e5).toISOString();
  const k = Math.max(0, Math.floor((now - a) / (sc.periodDays * D)));
  let end = a + k * sc.periodDays * D + sc.activeDays * D; if (end <= now) end += sc.periodDays * D;
  return new Date(end).toISOString();
}
var legSeen = "";   // the detection the tick was last set for: a new one ticks the box again, the officer's untick is kept while it stays the same
function legFound() { return editing || editingSched || atValue() ? null : legOf($("annTitle").value); }
function legNow() { const g = legFound(); return g && $("legChk") && $("legChk").checked ? g : null; }
/* ⏱️ when this Legion's battle starts (Sherry 2026-12-27: the 12/26 plans were still up after the battle — "設定好這個軍團是什麼時候開始，一個小時後直接被刪掉"):
   the announcement deletes itself 1 hour after it. An auto-delete time picked by hand above still wins. */
function legStart() { const d = $("legDate") && $("legDate").value, t = $("legTime") && $("legTime").value; const ms = d && t ? Date.parse(d + "T" + t + ":00Z") : NaN; return isNaN(ms) ? 0 : ms; }
function legOwn() { return $("expSel").value !== "never" ? expValue() : ""; }
function legExp(g) { const st = legStart(); return legOwn() || (st ? new Date(st + 36e5).toISOString() : legEnd(g.ev)); }
function legPaint() {   // called by showEditing(), which every change of the form already runs
  const box = $("legBox"); if (!box || !LEG_EV) return;
  const g = legFound();
  box.hidden = !g; box.style.display = g ? "flex" : "none";
  const key = g ? g.ev + g.lg : ""; if (key !== legSeen) { legSeen = key; $("legChk").checked = !!g; }
  if (g) {
    const E = LEG_EV[g.ev];
    $("legHead").textContent = tr("legHead").replace("{ev}", E[ui] || E.en).replace("{lg}", g.lg ? tr("legL").replace("{n}", g.lg) : tr("legAll"));
    $("legNote").textContent = tr("legNote").replace("{t}", expFmt(legExp(g)));
  }
  const row = $("legTimeRow"); if (row) {
    const on = !!(g && $("legChk").checked); row.hidden = !on; row.style.display = on ? "flex" : "none";
    if (on) { $("legStartL").textContent = tr("legStartL"); if (!$("legDate").value) $("legDate").value = new Date().toISOString().slice(0, 10);
      const st = legStart(), end = st ? new Date(st + 36e5) : null;
      $("legWhen").textContent = legOwn() ? "" : end ? tr("legWhen").replace("{t}", expFmt(end.toISOString())).replace("{l}", end.toLocaleString(undefined, { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })) : tr("legNoStart"); }
  }
}
["annTitle", "expSel", "expDate", "expHour", "pubAt", "legChk", "legDate", "legTime"].forEach((id) => { const el = $(id); if (el) { el.addEventListener("input", showEditing); el.addEventListener("change", showEditing); } });
showEditing();
$("legChk").onchange = () => showEditing();
$("secChk").onchange = () => showEditing();

$("publishBtn").onclick = async () => {
  const author = $("author").value.trim(), title = $("annTitle").value.trim(), body = $("body").value.trim();
  if (!author || !title || !body) { showMsg("pubMsg", "err", tr("needAll")); return; }
  if (isDemo()) { showMsg("pubMsg", "err", tr("demoPub")); return; }   // 🐦 the example is not an announcement
  const expires = expValue();
  if ($("expSel").value !== "never" && (!expires || Date.parse(expires) <= Date.now())) { showMsg("pubMsg", "err", tr("expPast")); return; }
  const at = atValue();   // ⏰ publish later
  const leg = legNow();   // ⚔️ a battle announcement: saved the link-only way, open to everyone until the event ends
  if (leg && !legOwn() && !legStart()) { showMsg("pubMsg", "err", tr("legNeed")); return; }
  if (leg && Date.parse(legExp(leg)) <= Date.now()) { showMsg("pubMsg", "err", tr("expPast")); return; }
  if (leg) { await secPublish({ author, title, expires: legExp(leg), leg }); showEditing(); return; }
  if ($("secChk").checked) {   // 🔒 link only: never into the repo
    if (at || editing || editingSched) { showMsg("pubMsg", "err", tr("secNoSched")); return; }
    await secPublish({ author, title, expires }); return;
  }
  if (at && editing) { showMsg("pubMsg", "err", tr("schedNoEdit")); return; }
  if (at && Date.parse(at) <= Date.now()) { showMsg("pubMsg", "err", tr("schedPast")); return; }
  if (at && expires && Date.parse(expires) <= Date.parse(at)) { showMsg("pubMsg", "err", tr("schedExp")); return; }
  if (at && !OfficerData.ready()) { showMsg("pubMsg", "err", tr("schedNeedKey")); return; }
  if (!(await askYesNo(at ? tr("confirmSched").replace("{t}", atFmt(at)) : tr(editing ? "confirmEdit" : "confirmPub")))) return;
  if (!editing) { store.author = author; save(); }
  const btn = $("publishBtn"); btn.disabled = true; showMsg("pubMsg", "info", tr("publishing"));
  try {
    // 1) upload the pictures that are still in the message
    const used = Object.keys(pendingImgs).filter((path) => fullBody().includes(`[[img:${path}]]`) || fullBody().includes(`[[table:${path}]]`));   // pictures + ⚔️🔱 battle tables
    if (used.length) {
      await txTables(used, "pubMsg");
      showMsg("pubMsg", "info", tr("uploadingImg"));
      for (const path of used) {
        const b64 = b64enc(await pendingImgs[path].blob.arrayBuffer());
        await putImg(path, b64, `Add picture for announcement: ${title}`.slice(0, 120));
      }
    }
    // 2) add the announcement
    const block = makeBlock({ author, lang: $("srcLang").value, title, body: fullBody(), created: editing ? editing.created : "", expires, style: styleValue() });
    jsyaml.load(block); // safety check: must be valid before it reaches the site
    if (at) {           // ⏰ wait (encrypted) until its time; an edited scheduled one keeps its id
      const id = editingSched || Date.now().toString(36), was = !!editingSched;
      await schedWrite((items) => [...items.filter((y) => y.id !== id), { id, at, block, title, author }], was ? "Scheduled announcement edited" : "Announcement scheduled");
      editingSched = null; showMsg("pubMsg", "ok", tr(was ? "schedSaved" : "schedOk"));
    } else if (editingSched) {   // its time was cleared: publish it now
      await schedRelease({ id: editingSched, block, title });
      editingSched = null; showMsg("pubMsg", "ok", tr("pubOk"));
    } else if (editing) {
      // replace the old block in place, so it keeps its spot in the list
      const old = editing.block;
      await editSource((md) => {
        const b = splitBlocks(md); const at = b.indexOf(old);
        if (at < 0) throw new Error("gone");
        b[at] = block; return joinBlocks(b);
      }, `Edit announcement: ${title}`.slice(0, 120));
      editing = null; $("author").value = store.author || ""; $("srcLang").value = store.lang || "en"; showEditing();
      showMsg("pubMsg", "ok", tr("editOk"));
    } else {
      await editSource((md) => md.replace(/\r/g, "").trimEnd().replace(/\n?---$/, "") + "\n---\n" + block + "\n", `New announcement: ${title}`.slice(0, 120));
      showMsg("pubMsg", "ok", tr("pubOk"));
    }
    markPublished($("annTitle").value, $("body").value);
    $("annTitle").value = ""; $("body").value = ""; $("guide").value = ""; setExp(""); setStyle(""); setAt(""); renderSched(); demoKeep = null; $("fmtDemoNote").hidden = true;
    Object.values(pendingImgs).forEach((x) => URL.revokeObjectURL(x.url)); pendingImgs = {}; draftClear();
    renderPreview(); loadList();
  } catch (e) { showMsg("pubMsg", "err", e.message === "nokey" ? tr("schedNeedKey") : e.message === "gone" ? tr("gone") : e.message === "net" || e.message === "auth" || e.message === "busy" ? errText(e) : String(e.message || e)); }
  btn.disabled = false;
};

$("setupBtn").onclick = async () => {
  const tok = $("tok").value.trim(), p1 = $("pw1").value, p2 = $("pw2").value;
  if (p1.length < 10) return showMsg("setupMsg", "err", tr("pwShort"));
  if (p1 !== p2) return showMsg("setupMsg", "err", tr("pwMismatch"));
  try {
    await gh("GET", SOURCE_PATH, null, tok); // checks the token can read the repo
    // officer data key: re-lock it with the new password (before switching passwords)
    const dk = await OfficerData.fetchKeyFile();
    if (dk) {
      const raw = OFFICER_PW ? await OfficerData.unwrap(dk, OFFICER_PW) : null;
      if (!raw) return showMsg("setupMsg", "err", tr("dataKeyRelock"));
      const oldDk = await gh("GET", OfficerData.KEY_FILE, null, tok);
      await gh("PUT", OfficerData.KEY_FILE, { message: "Re-lock officer data key with the new password", content: utf8ToB64(JSON.stringify(await OfficerData.wrap(raw, p1), null, 1) + "\n"), sha: oldDk ? oldDk.sha : undefined, branch: BRANCH }, tok);
    }
    const blob = await encryptToken(tok, p1);
    const old = await gh("GET", KEY_PATH, null, tok);
    await gh("PUT", KEY_PATH, { message: "Set up announcement posting", content: utf8ToB64(JSON.stringify(blob, null, 1) + "\n"), sha: old ? old.sha : undefined, branch: BRANCH }, tok);
    keyBlob = blob; TOKEN = tok; store.pw = p1; save(); OFFICER_PW = p1; await OfficerData.unlock(p1);
    showMsg("setupMsg", "ok", tr("setupOk"));
    setTimeout(showApp, 1500);
  } catch (e) { showMsg("setupMsg", "err", errText(e)); }
};
$("forgetBtn").onclick = () => { delete store.pw; save(); location.reload(); };
$("resetupBtn").onclick = () => { $("po_app").hidden = true; $("setupCard").hidden = false; if (location.hash.slice(1) !== "post") location.hash = "post"; };
$("dataKeyBtn").onclick = async () => {
  const out = $("dataKeyOut"); out.hidden = true;
  if (!OFFICER_PW || !TOKEN) return showMsg("dataKeyMsg", "err", tr("dataKeyNeedPw"));
  try {
    const dk = await OfficerData.fetchKeyFile();
    if (dk) {                                     // already on → show the key again
      const raw = await OfficerData.unwrap(dk, OFFICER_PW);
      if (!raw) return showMsg("dataKeyMsg", "err", tr("dataKeyRelock"));
      showMsg("dataKeyMsg", "ok", tr("dataKeyShown")); out.textContent = OfficerData.enc(raw); out.hidden = false; return;
    }
    if (!(await askYesNo(tr("dataKeyConfirm")))) return;
    const raw = crypto.getRandomValues(new Uint8Array(32));
    await gh("PUT", OfficerData.KEY_FILE, { message: "Turn on officer data encryption", content: utf8ToB64(JSON.stringify(await OfficerData.wrap(raw, OFFICER_PW), null, 1) + "\n"), branch: BRANCH });
    await OfficerData.unlock(OFFICER_PW);
    showMsg("dataKeyMsg", "ok", tr("dataKeyMade")); out.textContent = OfficerData.enc(raw); out.hidden = false;
  } catch (e) { showMsg("dataKeyMsg", "err", errText(e)); }
};



/* guide names come from the small data/content-core.js (49 KB), not the whole data/content.js (1.9 MB: on a phone the tab stayed empty, Sherry 2026-12-13);
   a script that fails to load no longer leaves the tab blank — the page still opens */
/* {tokens} in the preview: the game words of English + the language being written in (one language file each, ~100 KB, loaded when picked) */
const langFile = (l) => loadScripts(["data/content-" + (/^[a-z]{2}$/.test(l) ? l : "en") + ".js"]).catch((e) => console.error(e));
$("srcLang").addEventListener("change", () => langFile($("srcLang").value).then(renderPreview));
OFFICER_PAGES.post = { init: () => loadScripts(["data/content-core.js"]).catch((e) => console.error(e))
  .then(() => Promise.all([langFile("en"), langFile(store.lang || "en"), loadScripts(["https://cdnjs.cloudflare.com/ajax/libs/js-yaml/4.1.0/js-yaml.min.js"]).catch((e) => console.error(e))])).then(init), applyTexts, setLang, onShow: () => { if (!$("po_app").hidden) { takeCarriedImage(); takeMapSwap(); takeTabSwap(); } } };

})();
