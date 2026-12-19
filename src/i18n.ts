import type { UpId } from './world.ts';

export type Lang = 'en' | 'ru' | 'el';
export const LANGS: Lang[] = ['en', 'ru', 'el'];
export const LANG_LABEL: Record<Lang, string> = { en: 'EN', ru: 'RU', el: 'ΕΛ' };

const en = {
  title: 'TURTLE PATH', place: 'Lara Beach, Cyprus', tapStart: 'Tap to start', best: 'Best: {n}',
  reached: 'Level reached: {n}', menu: 'Menu',
  lvl: 'Lv. {n}', pause: 'PAUSE', tapResume: 'Tap to continue',
  win: 'SPLASH!', delivered: 'Hatchlings delivered: {n}', noneDelivered: 'No hatchlings made it. Look for nests!',
  heartBack: 'Big family: +1 heart!', heartHint: 'Bring {n} hatchlings to the sea to earn a heart',
  chooseUp: 'Pick an upgrade', cont: 'Tap to continue',
  over: 'OUCH!', savedN: 'Turtles saved: {n}', scoreBest: 'Score: {n}   Best: {b}', newBest: 'New record: {n}!', again: 'Tap to play again',
  babyJoin: 'Follow me!', babyFull: 'Full house! +3', babyLost: 'Lost one!', babyShield: 'It took the hit!',
  near: 'Close! +1', block: 'CLANK! +1', perfect: 'PERFECT! +5', guard: 'Saved!',
  combo: 'Combo ×{n}!', comboLost: 'Combo lost',
  pow: 'POW!',
  tutSteer: 'Slide your finger left and right to steer me!',
  tutNest: 'A nest! Crawl over it and the hatchling will follow us.',
  tutDodge: 'Go around umbrellas. The little ones walk in my footprints.',
  tutShells: 'Shells give points. Take every one without missing to build a combo!',
  tutCrab: 'A crab! Moving creatures snatch hatchlings. TAP to hide us all in our shells!',
  tutGo: 'Bring three hatchlings to the sea and I get a heart back!',
  tutStatic: 'Cats and sand castles stay put. Just go around them.',
  tutRut: 'A rut across the whole beach cannot be avoided. Slide over it inside the shell!',
  tutFox: 'The fox hunts the last hatchling in line. Keep the tail away from it!',
  tutBird: 'See the "!" sign? A bird will dive from that side.',
  tutRecharge: 'The shell needs time to recharge: watch the button in the corner. Hide at the last moment for a bonus!',
  up_heart: 'Thick shell', up_heart_d: '+1 heart',
  up_magnet: 'Magnet', up_magnet_d: 'Nests and shells drift towards you',
  up_quick: 'Quick reflexes', up_quick_d: 'Shell recharges in {n} s',
  up_long: 'Deep breath', up_long_d: 'Shell lasts {n} s',
  up_twins: 'Twins', up_twins_d: 'Each nest gives two hatchlings',
  up_pride: 'Proud parent', up_pride_d: 'Hatchlings score +{n}% at the sea',
  up_guard: 'Nanny', up_guard_d: 'Tail attacks blocked per level: {n}',
  up_dare: 'Daredevil', up_dare_d: 'A close call recharges the shell at once',
  facts: [
    'Two kinds of sea turtles nest in Cyprus: the green turtle and the loggerhead.',
    'Turtles on Lara Beach have been protected since 1978.',
    'Hatchlings emerge at night and crawl towards the brightest horizon, which is the sea.',
    'The sex of hatchlings depends on sand temperature: warmer sand gives more females.',
    'A single nest holds about a hundred eggs.',
    'Females return to lay eggs in the region where they were born.',
    'By estimates, only about one hatchling in a thousand reaches adulthood.',
    'The nesting season in Cyprus lasts roughly from May to August.',
  ],
};

type Dict = typeof en;

const ru: Dict = {
  title: 'ЧЕРЕПАШИЙ ПУТЬ', place: 'Пляж Лара, Кипр', tapStart: 'Нажми, чтобы начать', best: 'Рекорд: {n}',
  reached: 'Дошёл до уровня: {n}', menu: 'Меню',
  lvl: 'Ур. {n}', pause: 'ПАУЗА', tapResume: 'Нажми, чтобы продолжить',
  win: 'ПЛЮХ!', delivered: 'Малышей доведено: {n}', noneDelivered: 'Никто из малышей не дошёл. Ищи гнёзда!',
  heartBack: 'Большая семья: +1 сердце!', heartHint: 'Доведи {n} малышей до моря и получишь сердце',
  chooseUp: 'Выбери улучшение', cont: 'Нажми, чтобы продолжить',
  over: 'ОЙ!', savedN: 'Спасено черепашат: {n}', scoreBest: 'Очки: {n}   Рекорд: {b}', newBest: 'Новый рекорд: {n}!', again: 'Нажми, чтобы сыграть ещё',
  babyJoin: 'За мной!', babyFull: 'Все в сборе! +3', babyLost: 'Потеряли!', babyShield: 'Малыш спас!',
  near: 'Близко! +1', block: 'ДЗЫНЬ! +1', perfect: 'ИДЕАЛЬНО! +5', guard: 'Спасён!',
  combo: 'Комбо ×{n}!', comboLost: 'Комбо сорвано',
  pow: 'БАМ!',
  tutSteer: 'Води пальцем влево и вправо, чтобы вести меня!',
  tutNest: 'Гнездо! Проползи по нему, и малыш пойдёт за нами.',
  tutDodge: 'Зонтики объезжай. Малыши идут точно по моим следам.',
  tutShells: 'Ракушки дают очки. Собирай все подряд, не пропуская, и получишь комбо!',
  tutCrab: 'Краб! Всё, что движется, утаскивает малышей. КОСНИСЬ экрана, и мы спрячемся в панцири!',
  tutGo: 'Доведи троих малышей до моря, и ко мне вернётся сердце!',
  tutStatic: 'Кошки и песочные замки стоят на месте. Просто объезжай их.',
  tutRut: 'Колею через весь пляж не объехать. Проскользи по ней в панцире!',
  tutFox: 'Лиса охотится за последним малышом. Уводи хвост от неё!',
  tutBird: 'Видишь знак «!»? С этой стороны спикирует птица.',
  tutRecharge: 'Панцирю нужно время на перезарядку: следи за кнопкой в углу. Спрячься в последний момент и получишь бонус!',
  up_heart: 'Толстый панцирь', up_heart_d: '+1 сердце',
  up_magnet: 'Магнит', up_magnet_d: 'Гнёзда и ракушки сами плывут к тебе',
  up_quick: 'Быстрая реакция', up_quick_d: 'Панцирь заряжается за {n} с',
  up_long: 'Глубокий вдох', up_long_d: 'Панцирь держится {n} с',
  up_twins: 'Двойня', up_twins_d: 'Каждое гнездо даёт двух малышей',
  up_pride: 'Гордый родитель', up_pride_d: 'Малыши у моря дают на {n}% больше очков',
  up_guard: 'Нянька', up_guard_d: 'Отбитых атак на хвост за уровень: {n}',
  up_dare: 'Сорвиголова', up_dare_d: 'Проход вплотную сразу заряжает панцирь',
  facts: [
    'На Кипре гнездятся два вида морских черепах: зелёная и логгерхед.',
    'Черепах на пляже Лара охраняют с 1978 года.',
    'Черепашата вылупляются ночью и ползут туда, где горизонт светлее, то есть к морю.',
    'Пол черепашат зависит от температуры песка: в тёплом песке рождается больше самок.',
    'В одной кладке около сотни яиц.',
    'Самки возвращаются откладывать яйца в те же края, где родились сами.',
    'По оценкам, до взрослого возраста доживает лишь один черепашонок из тысячи.',
    'Сезон гнездования на Кипре длится примерно с мая по август.',
  ],
};

const el: Dict = {
  title: 'Ο ΔΡΟΜΟΣ ΤΗΣ ΧΕΛΩΝΑΣ', place: 'Παραλία Λάρα, Κύπρος', tapStart: 'Πάτα για να ξεκινήσεις', best: 'Ρεκόρ: {n}',
  reached: 'Έφτασες στο επίπεδο: {n}', menu: 'Μενού',
  lvl: 'Επ. {n}', pause: 'ΠΑΥΣΗ', tapResume: 'Πάτα για να συνεχίσεις',
  win: 'ΠΛΑΤΣ!', delivered: 'Χελωνάκια που έφτασαν: {n}', noneDelivered: 'Κανένα χελωνάκι δεν έφτασε. Ψάξε για φωλιές!',
  heartBack: 'Μεγάλη οικογένεια: +1 καρδιά!', heartHint: 'Φέρε {n} χελωνάκια στη θάλασσα για μια καρδιά',
  chooseUp: 'Διάλεξε αναβάθμιση', cont: 'Πάτα για να συνεχίσεις',
  over: 'ΩΧ!', savedN: 'Χελώνες που σώθηκαν: {n}', scoreBest: 'Πόντοι: {n}   Ρεκόρ: {b}', newBest: 'Νέο ρεκόρ: {n}!', again: 'Πάτα για να ξαναπαίξεις',
  babyJoin: 'Ακολούθα με!', babyFull: 'Όλοι εδώ! +3', babyLost: 'Το χάσαμε!', babyShield: 'Σε έσωσε!',
  near: 'Παρά τρίχα! +1', block: 'ΝΤΙΝΓΚ! +1', perfect: 'ΤΕΛΕΙΟ! +5', guard: 'Σώθηκε!',
  combo: 'Κόμπο ×{n}!', comboLost: 'Χάθηκε το κόμπο',
  pow: 'ΜΠΑΜ!',
  tutSteer: 'Σύρε το δάχτυλό σου αριστερά και δεξιά για να με οδηγήσεις!',
  tutNest: 'Μια φωλιά! Πέρνα από πάνω της και το χελωνάκι θα μας ακολουθήσει.',
  tutDodge: 'Πήγαινε γύρω από τις ομπρέλες. Τα μικρά πατούν στα ίχνη μου.',
  tutShells: 'Τα κοχύλια δίνουν πόντους. Μάζεψέ τα όλα χωρίς να χάσεις κανένα για κόμπο!',
  tutCrab: 'Κάβουρας! Ό,τι κινείται αρπάζει χελωνάκια. ΠΑΤΑ για να κρυφτούμε στα καβούκια μας!',
  tutGo: 'Φέρε τρία χελωνάκια στη θάλασσα και θα πάρω πίσω μια καρδιά!',
  tutStatic: 'Οι γάτες και τα κάστρα από άμμο δεν κουνιούνται. Απλώς πήγαινε γύρω τους.',
  tutRut: 'Ένα αυλάκι σε όλη την παραλία δεν αποφεύγεται. Γλίστρα από πάνω του μέσα στο καβούκι!',
  tutFox: 'Η αλεπού κυνηγά το τελευταίο χελωνάκι. Κράτα την ουρά μακριά της!',
  tutBird: 'Βλέπεις το «!»; Από εκείνη την πλευρά θα βουτήξει ένα πουλί.',
  tutRecharge: 'Το καβούκι θέλει χρόνο να φορτίσει: κοίτα το κουμπί στη γωνία. Κρύψου την τελευταία στιγμή για μπόνους!',
  up_heart: 'Χοντρό καβούκι', up_heart_d: '+1 καρδιά',
  up_magnet: 'Μαγνήτης', up_magnet_d: 'Οι φωλιές και τα κοχύλια έρχονται προς εσένα',
  up_quick: 'Γρήγορα αντανακλαστικά', up_quick_d: 'Το καβούκι φορτίζει σε {n} δ.',
  up_long: 'Βαθιά ανάσα', up_long_d: 'Το καβούκι κρατά {n} δ.',
  up_twins: 'Δίδυμα', up_twins_d: 'Κάθε φωλιά δίνει δύο χελωνάκια',
  up_pride: 'Περήφανος γονιός', up_pride_d: 'Τα χελωνάκια δίνουν +{n}% πόντους στη θάλασσα',
  up_guard: 'Νταντά', up_guard_d: 'Επιθέσεις στην ουρά που αποκρούονται ανά επίπεδο: {n}',
  up_dare: 'Ριψοκίνδυνος', up_dare_d: 'Ένα παρά τρίχα φορτίζει αμέσως το καβούκι',
  facts: [
    'Στην Κύπρο φωλιάζουν δύο είδη θαλάσσιων χελωνών: η πράσινη και η καρέτα.',
    'Οι χελώνες στην παραλία Λάρα προστατεύονται από το 1978.',
    'Τα χελωνάκια εκκολάπτονται τη νύχτα και σέρνονται προς τον πιο φωτεινό ορίζοντα, δηλαδή τη θάλασσα.',
    'Το φύλο των νεοσσών εξαρτάται από τη θερμοκρασία της άμμου: η ζεστή άμμος δίνει περισσότερα θηλυκά.',
    'Κάθε φωλιά έχει περίπου εκατό αυγά.',
    'Οι θηλυκές επιστρέφουν για να γεννήσουν στην περιοχή όπου γεννήθηκαν.',
    'Εκτιμάται ότι μόνο ένα στα χίλια χελωνάκια φτάνει στην ενηλικίωση.',
    'Η περίοδος ωοτοκίας στην Κύπρο διαρκεί περίπου από τον Μάιο έως τον Αύγουστο.',
  ],
};

const DICTS: Record<Lang, Dict> = { en, ru, el };
export type Key = Exclude<keyof Dict, 'facts'>;

let lang: Lang = 'en';
export const getLang = () => lang;
export function setLang(l: Lang) { lang = l; document.documentElement.lang = l; }
export function detectLang(): Lang {
  const sys = navigator.language.slice(0, 2);
  return sys === 'ru' || sys === 'el' ? sys : 'en';
}
export function t(key: Key, vars: Record<string, string | number> = {}) {
  return DICTS[lang][key].replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name]));
}
export const fact = (i: number) => DICTS[lang].facts[i % DICTS[lang].facts.length];
export const upName = (id: UpId) => t(`up_${id}`);
// n is the value the upgrade will have after this pick, so the card shows a real number
export const upDesc = (id: UpId, n: number) => t(`up_${id}_d`, { n });
