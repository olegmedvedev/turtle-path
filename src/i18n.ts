import type { UpId } from './world.ts';

export type Lang = 'en' | 'ru' | 'el';
export const LANGS: Lang[] = ['en', 'ru', 'el'];
export const LANG_LABEL: Record<Lang, string> = { en: 'EN', ru: 'RU', el: 'ΕΛ' };

const en = {
  title: 'TURTLE PATH', place: 'Lara Beach, Cyprus', tapStart: 'Tap to start', best: 'Best: {n}',
  reached: 'Level reached: {n}',
  lvl: 'Lv. {n}', pause: 'PAUSE', tapResume: 'Tap to continue',
  win: 'SPLASH!', delivered: 'Hatchlings delivered: {n}', noneDelivered: 'No hatchlings made it. Look for nests!',
  chooseUp: 'Pick an upgrade', cont: 'Tap to continue',
  over: 'OUCH!', savedN: 'Turtles saved: {n}', scoreBest: 'Score: {n}   Best: {b}', newBest: 'New record: {n}!', again: 'Tap to play again',
  babyJoin: 'Follow me!', babyFull: 'Full house! +3', babyLost: 'Lost one!', near: 'Close! +1', block: 'CLANK! +2', guard: 'Saved!',
  pow: 'POW!', splash: 'SPLASH!',
  tutSteer: 'Slide your finger left and right to steer me!',
  tutNest: 'A nest! Crawl over it and the hatchling will follow us.',
  tutDodge: 'Go around umbrellas. The little ones walk in my footprints.',
  tutShells: 'Shells give points. Grab several in a row for a combo!',
  tutCrab: 'A crab! Anything that moves can snatch a hatchling. TAP to hide us all in our shells!',
  tutGo: 'That is all. Lead everyone to the sea!',
  tutStatic: 'Cats and sand castles stay put. Just go around them.',
  tutRut: 'A rut across the whole beach cannot be avoided. Slide over it inside the shell!',
  tutFox: 'The fox hunts the last hatchling in line. Keep the tail away from it!',
  up_heart: 'Thick shell', up_heart_d: '+1 heart',
  up_magnet: 'Shell magnet', up_magnet_d: 'Shells drift towards you',
  up_quick: 'Quick reflexes', up_quick_d: 'Shell recharges 25% faster',
  up_long: 'Deep breath', up_long_d: 'Hide in the shell longer',
  up_twins: 'Twins', up_twins_d: 'Each nest gives two hatchlings',
  up_pearl: 'Pearls', up_pearl_d: '+1 point per shell',
  up_guard: 'Nanny', up_guard_d: 'First attack on the tail each level is blocked',
  up_scout: 'Sharp eyes', up_scout_d: 'Earlier warning about birds',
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
  reached: 'Дошёл до уровня: {n}',
  lvl: 'Ур. {n}', pause: 'ПАУЗА', tapResume: 'Нажми, чтобы продолжить',
  win: 'ПЛЮХ!', delivered: 'Малышей доведено: {n}', noneDelivered: 'Никто из малышей не дошёл. Ищи гнёзда!',
  chooseUp: 'Выбери улучшение', cont: 'Нажми, чтобы продолжить',
  over: 'ОЙ!', savedN: 'Спасено черепашат: {n}', scoreBest: 'Очки: {n}   Рекорд: {b}', newBest: 'Новый рекорд: {n}!', again: 'Нажми, чтобы сыграть ещё',
  babyJoin: 'За мной!', babyFull: 'Все в сборе! +3', babyLost: 'Потеряли!', near: 'Близко! +1', block: 'ДЗЫНЬ! +2', guard: 'Спасён!',
  pow: 'БАМ!', splash: 'ПЛЮХ!',
  tutSteer: 'Води пальцем влево и вправо, чтобы вести меня!',
  tutNest: 'Гнездо! Проползи по нему, и малыш пойдёт за нами.',
  tutDodge: 'Зонтики объезжай. Малыши идут точно по моим следам.',
  tutShells: 'Ракушки дают очки. Собери несколько подряд ради комбо!',
  tutCrab: 'Краб! Всё, что движется, может утащить малыша. КОСНИСЬ экрана, и мы спрячемся в панцири!',
  tutGo: 'Вот и всё. Веди всех к морю!',
  tutStatic: 'Кошки и песочные замки стоят на месте. Просто объезжай их.',
  tutRut: 'Колею через весь пляж не объехать. Проскользи по ней в панцире!',
  tutFox: 'Лиса охотится за последним малышом. Уводи хвост от неё!',
  up_heart: 'Толстый панцирь', up_heart_d: '+1 сердце',
  up_magnet: 'Магнит', up_magnet_d: 'Ракушки сами плывут к тебе',
  up_quick: 'Быстрая реакция', up_quick_d: 'Панцирь заряжается на 25% быстрее',
  up_long: 'Глубокий вдох', up_long_d: 'Дольше сидишь в панцире',
  up_twins: 'Двойня', up_twins_d: 'Каждое гнездо даёт двух малышей',
  up_pearl: 'Жемчуг', up_pearl_d: '+1 очко за ракушку',
  up_guard: 'Нянька', up_guard_d: 'Первая атака на хвост за уровень не срабатывает',
  up_scout: 'Зоркий глаз', up_scout_d: 'Птицы предупреждают о себе раньше',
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
  reached: 'Έφτασες στο επίπεδο: {n}',
  lvl: 'Επ. {n}', pause: 'ΠΑΥΣΗ', tapResume: 'Πάτα για να συνεχίσεις',
  win: 'ΠΛΑΤΣ!', delivered: 'Χελωνάκια που έφτασαν: {n}', noneDelivered: 'Κανένα χελωνάκι δεν έφτασε. Ψάξε για φωλιές!',
  chooseUp: 'Διάλεξε αναβάθμιση', cont: 'Πάτα για να συνεχίσεις',
  over: 'ΩΧ!', savedN: 'Χελώνες που σώθηκαν: {n}', scoreBest: 'Πόντοι: {n}   Ρεκόρ: {b}', newBest: 'Νέο ρεκόρ: {n}!', again: 'Πάτα για να ξαναπαίξεις',
  babyJoin: 'Ακολούθα με!', babyFull: 'Όλοι εδώ! +3', babyLost: 'Το χάσαμε!', near: 'Παρά τρίχα! +1', block: 'ΝΤΙΝΓΚ! +2', guard: 'Σώθηκε!',
  pow: 'ΜΠΑΜ!', splash: 'ΠΛΑΤΣ!',
  tutSteer: 'Σύρε το δάχτυλό σου αριστερά και δεξιά για να με οδηγήσεις!',
  tutNest: 'Μια φωλιά! Πέρνα από πάνω της και το χελωνάκι θα μας ακολουθήσει.',
  tutDodge: 'Πήγαινε γύρω από τις ομπρέλες. Τα μικρά πατούν ακριβώς στα ίχνη μου.',
  tutShells: 'Τα κοχύλια δίνουν πόντους. Μάζεψε πολλά στη σειρά για κόμπο!',
  tutCrab: 'Κάβουρας! Ό,τι κινείται μπορεί να αρπάξει ένα χελωνάκι. ΠΑΤΑ για να κρυφτούμε όλοι στα καβούκια μας!',
  tutGo: 'Αυτά είναι όλα. Οδήγησέ τους όλους στη θάλασσα!',
  tutStatic: 'Οι γάτες και τα κάστρα από άμμο δεν κουνιούνται. Απλώς πήγαινε γύρω τους.',
  tutRut: 'Ένα αυλάκι σε όλη την παραλία δεν αποφεύγεται. Γλίστρα από πάνω του μέσα στο καβούκι!',
  tutFox: 'Η αλεπού κυνηγά το τελευταίο χελωνάκι. Κράτα την ουρά μακριά της!',
  up_heart: 'Χοντρό καβούκι', up_heart_d: '+1 καρδιά',
  up_magnet: 'Μαγνήτης', up_magnet_d: 'Τα κοχύλια έρχονται προς εσένα',
  up_quick: 'Γρήγορα αντανακλαστικά', up_quick_d: 'Το καβούκι φορτίζει 25% πιο γρήγορα',
  up_long: 'Βαθιά ανάσα', up_long_d: 'Μένεις περισσότερο στο καβούκι',
  up_twins: 'Δίδυμα', up_twins_d: 'Κάθε φωλιά δίνει δύο χελωνάκια',
  up_pearl: 'Μαργαριτάρια', up_pearl_d: '+1 πόντος ανά κοχύλι',
  up_guard: 'Νταντά', up_guard_d: 'Η πρώτη επίθεση στην ουρά σε κάθε επίπεδο αποκρούεται',
  up_scout: 'Κοφτερό μάτι', up_scout_d: 'Πιο έγκαιρη προειδοποίηση για τα πουλιά',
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
export const upDesc = (id: UpId) => t(`up_${id}_d`);
