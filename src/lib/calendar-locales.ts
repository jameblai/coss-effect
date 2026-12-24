/**
 * The languages of `Calendar`, one constant each. Import the ones you use and
 * pass one as `locale`, and only those end up in your bundle:
 *
 * ```ts
 * import { pt } from "#lib/calendar-locales"
 *
 * Calendar(h, { today, locale: pt })
 * ```
 *
 * For another region of a language, change what differs:
 * `{ ...es, tag: "es-MX", weekStartsOn: 0 }`.
 */
import type { CalendarLocale } from "#ui/calendar"

const arLabels =
  "اليوم، #|#، محدد|اختر الشهر|اختر السنة|اذهب إلى الشهر السابق|اذهب إلى الشهر التالي|شريط التنقل|الأسبوع #|رقم الأسبوع"
const deLabels =
  "Heute, #|#, ausgewählt|Monat auswählen|Jahr auswählen|Zum vorherigen Monat|Zum nächsten Monat|Navigationsleiste|Woche #|Wochennummer"
const frLabels =
  "Aujourd'hui, #|#, sélectionné|Choisir le mois|Choisir l'année|Aller au mois précédent|Aller au mois suivant|Barre de navigation|Semaine #|Numéro de semaine"
const nlLabels =
  "Vandaag, #|#, geselecteerd|Kies de maand|Kies het jaar|Ga naar vorige maand|Ga naar volgende maand|Navigatiebalk|Week #|Weeknummer"
const ptLabels =
  "Hoje, #|#, selecionado|Escolha o mês|Escolha o ano|Ir para o mês anterior|Ir para o próximo mês|Barra de navegação|Semana #|Número da semana"

/** Afrikaans. */
export const af: CalendarLocale = {
  tag: "af",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "Vandag, #|#, gekies|Kies die maand|Kies die jaar|Gaan na vorige maand|Gaan na volgende maand|Navigasiebalk|Week #|Weeknommer",
  shortMonths: "Jan|Feb|Mrt|Apr|Mei|Jun|Jul|Aug|Sep|Okt|Nov|Des",
  date: "{weekday}, {day} {monthName} {year}"
}

/** Arabic. */
export const ar: CalendarLocale = {
  tag: "ar",
  weekStartsOn: 6,
  firstWeekContainsDate: 1,
  labels: arLabels,
  shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت"
}

/** Arabic (Algeria). */
export const arDZ: CalendarLocale = {
  tag: "ar-DZ",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: arLabels,
  shortMonths: "جانـ|فيفـ|مارس|أفريل|مايـ|جوانـ|جويـ|أوت|سبتـ|أكتـ|نوفـ|ديسـ",
  shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت",
  date: "{weekday}, {monthName} {ordinal}, {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Arabic (Egypt). */
export const arEG: CalendarLocale = {
  tag: "ar-EG",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: arLabels,
  shortMonths: "ينا|فبر|مارس|أبريل|مايو|يونـ|يولـ|أغسـ|سبتـ|أكتـ|نوفـ|ديسـ",
  shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت"
}

/** Arabic (Morocco). */
export const arMA: CalendarLocale = {
  tag: "ar-MA",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: arLabels,
  shortMonths: "ينا|فبر|مارس|أبريل|ماي|يونـ|يولـ|غشت|شتنـ|أكتـ|نونـ|دجنـ",
  weekdays: "الأحد|الإثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت",
  shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت",
  date: "{weekday}, {monthName} {ordinal}, {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Arabic (Saudi Arabia). */
export const arSA: CalendarLocale = {
  tag: "ar-SA",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: arLabels,
  shortMonths: "ينا|فبر|مارس|أبريل|مايو|يونـ|يولـ|أغسـ|سبتـ|أكتـ|نوفـ|ديسـ",
  shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت",
  date: "{weekday}, {monthName} {ordinal}, {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Arabic (Tunisia). */
export const arTN: CalendarLocale = {
  tag: "ar-TN",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: arLabels,
  shortWeekdays: "أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت"
}

/** Azerbaijani. */
export const az: CalendarLocale = {
  tag: "az",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Bu gün, #|#, seçilmiş|Ayı seçin|İli seçin|Əvvəlki aya keç|Növbəti aya keç|Naviqasiya paneli|Həftə #|Həftə nömrəsi",
  months: "Yanvar|Fevral|Mart|Aprel|May|İyun|İyul|Avqust|Sentyabr|Oktyabr|Noyabr|Dekabr",
  shortMonths: "Yan|Fev|Mar|Apr|May|İyun|İyul|Avq|Sen|Okt|Noy|Dek",
  weekdays: "Bazar|Bazar ertəsi|Çərşənbə axşamı|Çərşənbə|Cümə axşamı|Cümə|Şənbə",
  shortWeekdays: "B.|B.e|Ç.a|Ç.|C.a|C.|Ş.",
  date: "{weekday}, {ordinal} {monthName} {year} il",
  ordinals: "1-inci|2-nci|3-üncü|4-üncü|5-inci|6-ncı|7-nci|8-inci|9-uncu|10-uncu|11-inci|12-nci|13-üncü|14-üncü|15-inci|16-ncı|17-nci|18-inci|19-uncu|20-nci|21-inci|22-nci|23-üncü|24-üncü|25-inci|26-ncı|27-nci|28-inci|29-uncu|30-uncu|31-inci"
}

/** Belarusian. */
export const be: CalendarLocale = {
  tag: "be",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Сёння, #|#, абрана|Абярыце месяц|Абярыце год|Перайсці да папярэдняга месяца|Перайсці да наступнага месяца|Панэль навігацыі|Тыдзень #|Нумар тыдня",
  months: "студзень|люты|сакавік|красавік|май|чэрвень|ліпень|жнівень|верасень|кастрычнік|лістапад|снежань",
  shortMonths: "студз.|лют.|сак.|крас.|май|чэрв.|ліп.|жн.|вер.|кастр.|ліст.|снеж.",
  weekdays: "нядзеля|панядзелак|аўторак|серада|чацвер|пятніца|субота",
  shortWeekdays: "нд|пн|аў|ср|чц|пт|сб",
  date: "{weekday}, {day} {month} {year} г.",
  dateMonths: "студзеня|лютага|сакавіка|красавіка|мая|чэрвеня|ліпеня|жніўня|верасня|кастрычніка|лістапада|снежня"
}

/** Belarusian (Taraskievica orthography). */
export const beTarask: CalendarLocale = {
  tag: "be-tarask",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Сёньня, #|#, абрана|Выберыце месяц|Выберыце год|Перайсьці да папярэдняга месяца|Перайсьці да наступнага месяца|Панэль навігацыі|Тыдзень #|Нумар тыдня",
  months: "студзень|люты|сакавік|красавік|травень|чэрвень|ліпень|жнівень|верасень|кастрычнік|лістапад|сьнежань",
  shortMonths: "студз.|лют.|сак.|крас.|трав.|чэрв.|ліп.|жн.|вер.|кастр.|ліст.|сьнеж.",
  weekdays: "нядзеля|панядзелак|аўторак|серада|чацьвер|пятніца|субота",
  shortWeekdays: "нд|пн|аў|ср|чц|пт|сб",
  date: "{weekday}, {day} {month} {year} г.",
  dateMonths: "студзеня|лютага|сакавіка|красавіка|траўня|чэрвеня|ліпеня|жніўня|верасня|кастрычніка|лістапада|сьнежня"
}

/** Bulgarian. */
export const bg: CalendarLocale = {
  tag: "bg",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Днес, #|#, избрано|Изберете месец|Изберете година|Към предишния месец|Към следващия месец|Лента за навигация|Седмица #|Номер на седмица",
  shortMonths: "яну|фев|мар|апр|май|юни|юли|авг|сеп|окт|ное|дек",
  date: "{weekday}, {day2} {monthName} {year}"
}

/** Bangla. */
export const bn: CalendarLocale = {
  tag: "bn",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "আজ, #|#, নির্বাচিত|মাস নির্বাচন করুন|বছর নির্বাচন করুন|পূর্ববর্তী মাসে যান|পরবর্তী মাসে যান|নেভিগেশন বার|সপ্তাহ #|সপ্তাহ নম্বর",
  months: "জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর",
  shortMonths: "জানু|ফেব্রু|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্ট|অক্টো|নভে|ডিসে",
  weekdays: "রবিবার|সোমবার|মঙ্গলবার|বুধবার|বৃহস্পতিবার |শুক্রবার|শনিবার",
  shortWeekdays: "রবি|সোম|মঙ্গল|বুধ|বৃহ|শুক্র|শনি",
  date: "{weekday}, {monthName} {ordinal}, {year}",
  ordinals: "১লা|২রা|৩রা|৪ঠা|৫ই|৬ই|৭ই|৮ই|৯ই|১০ই|১১ই|১২ই|১৩ই|১৪ই|১৫ই|১৬ই|১৭ই|১৮ই|১৯শে|২০শে|২১শে|২২শে|২৩শে|২৪শে|২৫শে|২৬শে|২৭শে|২৮শে|২৯শে|৩০শে|৩১শে"
}

/** Bosnian. */
export const bs: CalendarLocale = {
  tag: "bs",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Danas, #|#, odabrano|Odaberite mjesec|Odaberite godinu|Idi na prethodni mjesec|Idi na sljedeći mjesec|Navigacijska traka|Sedmica #|Broj sedmice",
  months: "januar|februar|mart|april|maj|juni|juli|avgust|septembar|oktobar|novembar|decembar",
  shortMonths: "jan|feb|mar|apr|maj|jun|jul|avg|sep|okt|nov|dec",
  weekdays: "nedjelja|ponedjeljak|utorak|srijeda|četvrtak|petak|subota",
  shortWeekdays: "ned|pon|uto|sre|čet|pet|sub",
  date: "{weekday}, {ordinal} {monthName} {year}.",
  ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
}

/** Catalan. */
export const ca: CalendarLocale = {
  tag: "ca",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Avui, #|#, seleccionat|Tria el mes|Tria l'any|Ves al mes anterior|Ves al mes següent|Barra de navegació|Setmana #|Número de setmana",
  shortWeekdays: "dg.|dl.|dt.|dm.|dj.|dv.|ds.",
  date: "{weekday}, {day} de {monthName} {year}"
}

/** Central Kurdish. */
export const ckb: CalendarLocale = {
  tag: "ckb",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "ئەمڕۆ، #|#، هەڵبژێرا|مانگ هەڵبژێرە|ساڵ هەڵبژێرە|بڕۆ بۆ مانگی پێشوو|بڕۆ بۆ مانگی داهاتوو|شریتی ڕاڕەوێژ|هەفتە #|ژمارەی هەفتە",
  months: "کانوونی دووەم|شوبات|ئادار|نیسان|مایس|حوزەیران|تەمموز|ئاب|ئەیلول|تشرینی یەکەم|تشرینی دووەم|کانوونی یەکەم",
  shortMonths: "کان-دوو|شوب|ئاد|نیس|مایس|حوز|تەم|ئاب|ئەل|تش-یەک|تش-دوو|کان-یەک",
  weekdays: "یەک شەمە|دوو شەمە|سێ شەمە|چوار شەمە|پێنج شەمە|هەینی|شەمە",
  shortWeekdays: "یە-شە|دوو-شە|سێ-شە|چو-شە|پێ-شە|هەی|شە",
  date: "{weekday}, {monthName} {ordinal}, {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Czech. */
export const cs: CalendarLocale = {
  tag: "cs",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Dnes, #|#, vybráno|Vyberte měsíc|Vyberte rok|Přejít na předchozí měsíc|Přejít na další měsíc|Navigační panel|Týden #|Číslo týdne",
  date: "{weekday}, {ordinal} {month} {year}",
  ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
}

/** Welsh. */
export const cy: CalendarLocale = {
  tag: "cy",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "Heddiw, #|#, wedi'i ddewis|Dewiswch y mis|Dewiswch y flwyddyn|Ewch i'r mis blaenorol|Ewch i'r mis nesaf|Bar llywio|Wythnos #|Rhif yr wythnos",
  months: "Ionawr|Chwefror|Mawrth|Ebrill|Mai|Mehefin|Gorffennaf|Awst|Medi|Hydref|Tachwedd|Rhagfyr",
  shortMonths: "Ion|Chwe|Maw|Ebr|Mai|Meh|Gor|Aws|Med|Hyd|Tach|Rhag",
  weekdays: "dydd Sul|dydd Llun|dydd Mawrth|dydd Mercher|dydd Iau|dydd Gwener|dydd Sadwrn",
  shortWeekdays: "Su|Ll|Ma|Me|Ia|Gw|Sa",
  date: "{weekday}, {day} {monthName} {year}"
}

/** Danish. */
export const da: CalendarLocale = {
  tag: "da",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "I dag, #|#, valgt|Vælg måned|Vælg år|Gå til forrige måned|Gå til næste måned|Navigationslinje|Uge #|Ugenummer"
}

/** German. */
export const de: CalendarLocale = {
  tag: "de",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: deLabels
}

/** Austrian German. */
export const deAT: CalendarLocale = {
  tag: "de-AT",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: deLabels
}

/** Greek. */
export const el: CalendarLocale = {
  tag: "el",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Σήμερα, #|#, επιλεγμένο|Επιλέξτε μήνα|Επιλέξτε έτος|Μετάβαση στον προηγούμενο μήνα|Μετάβαση στον επόμενο μήνα|Γραμμή πλοήγησης|Εβδομάδα #|Αριθμός εβδομάδας",
  months: "Ιανουάριος|Φεβρουάριος|Μάρτιος|Απρίλιος|Μάιος|Ιούνιος|Ιούλιος|Αύγουστος|Σεπτέμβριος|Οκτώβριος|Νοέμβριος|Δεκέμβριος",
  shortMonths: "Ιαν|Φεβ|Μάρ|Απρ|Μάι|Ιούν|Ιούλ|Αύγ|Σεπ|Οκτ|Νοέ|Δεκ",
  shortWeekdays: "Κυ|Δε|Τρ|Τε|Πέ|Πα|Σά",
  date: "{weekday}, {day} {month} {year}"
}

/** Australian English. */
export const enAU: CalendarLocale = {
  tag: "en-AU",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec",
  date: "{weekday}, {day} {monthName} {year}"
}

/** Canadian English. */
export const enCA: CalendarLocale = {
  tag: "en-CA",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  date: "{weekday}, {monthName} {ordinal}, {year}"
}

/** British English. */
export const enGB: CalendarLocale = {
  tag: "en-GB",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec"
}

/** English (Ireland). */
export const enIE: CalendarLocale = {
  tag: "en-IE",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec",
  date: "{weekday}, {day} {monthName} {year}"
}

/** English (India). */
export const enIN: CalendarLocale = {
  tag: "en-IN",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec"
}

/** English (New Zealand). */
export const enNZ: CalendarLocale = {
  tag: "en-NZ",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec"
}

/** American English. */
export const enUS: CalendarLocale = {
  tag: "en-US",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  date: "{weekday}, {monthName} {ordinal}, {year}"
}

/** English (South Africa). */
export const enZA: CalendarLocale = {
  tag: "en-ZA",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  shortMonths: "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec",
  date: "{weekday}, {day2} {monthName} {year}"
}

/** Esperanto. */
export const eo: CalendarLocale = {
  tag: "eo",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Hodiaŭ, #|#, elektita|Elektu la monaton|Elektu la jaron|Iru al la antaŭa monato|Iru al la sekva monato|Naviga breto|Semajno #|Semajna numero",
  months: "januaro|februaro|marto|aprilo|majo|junio|julio|aŭgusto|septembro|oktobro|novembro|decembro",
  shortMonths: "jan|feb|mar|apr|maj|jun|jul|aŭg|sep|okt|nov|dec",
  weekdays: "dimanĉo|lundo|mardo|merkredo|ĵaŭdo|vendredo|sabato",
  shortWeekdays: "di|lu|ma|me|ĵa|ve|sa",
  date: "{weekday}, {ordinal} de {monthName} {year}",
  ordinals: "1-a|2-a|3-a|4-a|5-a|6-a|7-a|8-a|9-a|10-a|11-a|12-a|13-a|14-a|15-a|16-a|17-a|18-a|19-a|20-a|21-a|22-a|23-a|24-a|25-a|26-a|27-a|28-a|29-a|30-a|31-a"
}

/** Spanish. */
export const es: CalendarLocale = {
  tag: "es",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Hoy, #|#, seleccionado|Elegir el mes|Elegir el año|Ir al mes anterior|Ir al mes siguiente|Barra de navegación|Semana #|Número de semana",
  shortMonths: "ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic"
}

/** Estonian. */
export const et: CalendarLocale = {
  tag: "et",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Täna, #|#, valitud|Vali kuu|Vali aasta|Mine eelmisele kuule|Mine järgmisele kuule|Navigeerimisriba|Nädal #|Nädala number"
}

/** Basque. */
export const eu: CalendarLocale = {
  tag: "eu",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Gaur, #|#, hautatua|Hautatu hilabetea|Hautatu urtea|Joan aurreko hilabetera|Joan hurrengo hilabetera|Nabigazio barra|Astea #|Aste zenbakia",
  months: "urtarrila|otsaila|martxoa|apirila|maiatza|ekaina|uztaila|abuztua|iraila|urria|azaroa|abendua",
  shortMonths: "urt|ots|mar|api|mai|eka|uzt|abu|ira|urr|aza|abe",
  weekdays: "igandea|astelehena|asteartea|asteazkena|osteguna|ostirala|larunbata",
  shortWeekdays: "ig|al|as|az|og|or|lr",
  date: "{weekday}, {year}ko {monthName}ren {day}a {year}ren"
}

/** Persian (Iran). */
export const faIR: CalendarLocale = {
  tag: "fa-IR",
  weekStartsOn: 6,
  firstWeekContainsDate: 1,
  labels: "امروز، #|#، انتخاب شده|ماه را انتخاب کنید|سال را انتخاب کنید|رفتن به ماه قبل|رفتن به ماه بعد|نوار ناوبری|هفته #|شماره هفته",
  months: "ژانویه|فوریه|مارس|آپریل|می|جون|جولای|آگوست|سپتامبر|اکتبر|نوامبر|دسامبر",
  shortMonths: "ژانـ|فور|مارس|آپر|می|جون|جولـ|آگو|سپتـ|اکتـ|نوامـ|دسامـ",
  shortWeekdays: "1ش|2ش|3ش|4ش|5ش|ج|ش",
  date: "{weekday} {ordinal} {monthName} {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Finnish. */
export const fi: CalendarLocale = {
  tag: "fi",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Tänään, #|#, valittu|Valitse kuukausi|Valitse vuosi|Siirry edelliseen kuukauteen|Siirry seuraavaan kuukauteen|Navigointipalkki|Viikko #|Viikkonumero"
}

/** French. */
export const fr: CalendarLocale = {
  tag: "fr",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: frLabels
}

/** Canadian French. */
export const frCA: CalendarLocale = {
  tag: "fr-CA",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: frLabels,
  shortMonths: "janv.|févr.|mars|avr.|mai|juin|juil.|août|sept.|oct.|nov.|déc."
}

/** Swiss French. */
export const frCH: CalendarLocale = {
  tag: "fr-CH",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: frLabels,
  date: "{weekday} {day} {monthName} {year}"
}

/** Western Frisian. */
export const fy: CalendarLocale = {
  tag: "fy",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Hjoed, #|#, selektearre|Kies de moanne|Kies it jier|Nei foarige moanne|Nei folgjende moanne|Navigaasjebalke|Wike #|Wikenûmer",
  months: "jannewaris|febrewaris|maart|april|maaie|juny|july|augustus|septimber|oktober|novimber|desimber",
  shortMonths: "jan.|feb.|mrt.|apr.|mai.|jun.|jul.|aug.|sep.|okt.|nov.|des.",
  weekdays: "snein|moandei|tiisdei|woansdei|tongersdei|freed|sneon",
  shortWeekdays: "si|mo|ti|wo|to|fr|so",
  date: "{weekday} {day} {monthName} {year}"
}

/** Scottish Gaelic. */
export const gd: CalendarLocale = {
  tag: "gd",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "An-diugh, #|#, air a thaghadh|Tagh am mìos|Tagh am bliadhna|Rach gu mìos roimhe|Rach gu mìos an ath mhìos|Bàr seòlaidh|Seachdain #|Àireamh seachdain",
  months: "Am Faoilleach|An Gearran|Am Màrt|An Giblean|An Cèitean|An t-Ògmhios|An t-Iuchar|An Lùnastal|An t-Sultain|An Dàmhair|An t-Samhain|An Dùbhlachd",
  shortMonths: "Faoi|Gear|Màrt|Gibl|Cèit|Ògmh|Iuch|Lùn|Sult|Dàmh|Samh|Dùbh",
  weekdays: "Didòmhnaich|Diluain|Dimàirt|Diciadain|Diardaoin|Dihaoine|Disathairne",
  shortWeekdays: "Dò|Lu|Mà|Ci|Ar|Ha|Sa",
  date: "{weekday}, {monthName} {ordinal}, {year}",
  ordinals: "1d|2na|3mh|4mh|5mh|6mh|7mh|8mh|9mh|10mh|11mh|12na|13mh|14mh|15mh|16mh|17mh|18mh|19mh|20mh|21d|22na|23mh|24mh|25mh|26mh|27mh|28mh|29mh|30mh|31d"
}

/** Galician. */
export const gl: CalendarLocale = {
  tag: "gl",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Hoxe, #|#, seleccionado|Escoller o mes|Escoller o ano|Ir ao mes anterior|Ir ao mes seguinte|Barra de navegación|Semana #|Número de semana",
  months: "xaneiro|febreiro|marzo|abril|maio|xuño|xullo|agosto|setembro|outubro|novembro|decembro",
  shortMonths: "xan|feb|mar|abr|mai|xun|xul|ago|set|out|nov|dec",
  weekdays: "domingo|luns|martes|mércores|xoves|venres|sábado",
  shortWeekdays: "do|lu|ma|me|xo|ve|sa",
  date: "{weekday}, {day} de {monthName} {year}"
}

/** Gujarati. */
export const gu: CalendarLocale = {
  tag: "gu",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "આજે, #|#, પસંદ કરાયેલ|મહિનો પસંદ કરો|વર્ષ પસંદ કરો|પાછલા મહિને જાઓ|આગલા મહિને જાઓ|નેવિગેશન બાર|અઠવાડિયું #|અઠવાડિયાનો નંબર",
  months: "જાન્યુઆરી|ફેબ્રુઆરી|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઇ|ઓગસ્ટ|સપ્ટેમ્બર|ઓક્ટોબર|નવેમ્બર|ડિસેમ્બર",
  shortMonths: "જાન્યુ|ફેબ્રુ|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઈ|ઑગસ્ટ|સપ્ટે|ઓક્ટો|નવે|ડિસે",
  shortWeekdays: "ર|સો|મં|બુ|ગુ|શુ|શ",
  date: "{weekday}, {ordinal} {monthName}, {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Hebrew. */
export const he: CalendarLocale = {
  tag: "he",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "היום, #|#, נבחר|בחר את החודש|בחר את השנה|עבור לחודש הקודם|עבור לחודש הבא|סרגל ניווט|שבוע #|מספר שבוע",
  shortWeekdays: "א׳|ב׳|ג׳|ד׳|ה׳|ו׳|ש׳"
}

/** Hindi. */
export const hi: CalendarLocale = {
  tag: "hi",
  weekStartsOn: 0,
  firstWeekContainsDate: 4,
  labels: "आज, #|#, चयनित|महीना चुनें|वर्ष चुनें|पिछले महीने पर जाएं|अगले महीने पर जाएं|नेविगेशन बार|सप्ताह #|सप्ताह संख्या",
  shortMonths: "जन|फ़र|मार्च|अप्रैल|मई|जून|जुल|अग|सित|अक्टू|नव|दिस",
  shortWeekdays: "र|सो|मं|बु|गु|शु|श",
  date: "{weekday}, {ordinal} {monthName}, {year}",
  ordinals: "१|२|३|४|५|६|७|८|९|१०|११|१२|१३|१४|१५|१६|१७|१८|१९|२०|२१|२२|२३|२४|२५|२६|२७|२८|२९|३०|३१"
}

/** Croatian. */
export const hr: CalendarLocale = {
  tag: "hr",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Danas, #|#, odabrano|Odaberite mjesec|Odaberite godinu|Prijeđi na prethodni mjesec|Prijeđi na sljedeći mjesec|Navigacijska traka|Tjedan #|Broj tjedna",
  shortWeekdays: "ned|pon|uto|sri|čet|pet|sub",
  date: "{weekday}, {ordinal} {month} {year}.",
  dateMonths: "siječnja|veljače|ožujka|travnja|svibnja|lipnja|srpnja|kolovoza|rujna|listopada|studenog|prosinca",
  ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
}

/** Haitian Creole. */
export const ht: CalendarLocale = {
  tag: "ht",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Jodi a, #|#, chwazi|Chwazi mwa a|Chwazi ane a|Ale nan mwa anvan|Ale nan pwochen mwa|Ba navigasyon|Semèn #|Nimewo semèn",
  months: "janvye|fevrye|mas|avril|me|jen|jiyè|out|septanm|oktòb|novanm|desanm",
  shortMonths: "janv.|fevr.|mas|avr.|me|jen|jiyè|out|sept.|okt.|nov.|des.",
  weekdays: "dimanch|lendi|madi|mèkredi|jedi|vandredi|samdi",
  shortWeekdays: "di|le|ma|mè|je|va|sa",
  date: "{weekday} {day} {monthName} {year}"
}

/** Hungarian. */
export const hu: CalendarLocale = {
  tag: "hu",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Ma, #|#, kiválasztva|Válassza ki a hónapot|Válassza ki az évet|Ugrás az előző hónapra|Ugrás a következő hónapra|Navigációs sáv|Hét #|Hét száma",
  shortWeekdays: "V|H|K|Sze|Cs|P|Szo"
}

/** Armenian. */
export const hy: CalendarLocale = {
  tag: "hy",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Այսօր, #|#, ընտրված|Ընտրեք ամիսը|Ընտրեք տարին|Անցնել նախորդ ամսին|Անցնել հաջորդ ամսին|Նավիգացիայի վահանակ|Շաբաթ #|Շաբաթվա համարը",
  months: "հունվար|փետրվար|մարտ|ապրիլ|մայիս|հունիս|հուլիս|օգոստոս|սեպտեմբեր|հոկտեմբեր|նոյեմբեր|դեկտեմբեր",
  shortMonths: "հուն|փետ|մար|ապր|մայ|հուն|հուլ|օգս|սեպ|հոկ|նոյ|դեկ",
  weekdays: "կիրակի|երկուշաբթի|երեքշաբթի|չորեքշաբթի|հինգշաբթի|ուրբաթ|շաբաթ",
  shortWeekdays: "կր|եր|եք|չք|հգ|ուր|շբ",
  date: "{day} {monthName}, {year}, {weekday}"
}

/** Indonesian. */
export const id: CalendarLocale = {
  tag: "id",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Hari ini, #|#, dipilih|Pilih bulan|Pilih tahun|Ke bulan sebelumnya|Ke bulan berikutnya|Bilah navigasi|Minggu #|Nomor minggu",
  shortMonths: "Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agt|Sep|Okt|Nov|Des",
  shortWeekdays: "Min|Sen|Sel|Rab|Kam|Jum|Sab"
}

/** Icelandic. */
export const is: CalendarLocale = {
  tag: "is",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Í dag, #|#, valið|Veldu mánuð|Veldu árið|Farðu í fyrri mánuð|Farðu í næsta mánuð|Leiðarstika|Vika #|Vikunúmer",
  months: "janúar|febrúar|mars|apríl|maí|júní|júlí|ágúst|september|október|nóvember|desember",
  shortMonths: "jan.|feb.|mars|apríl|maí|júní|júlí|ágúst|sept.|okt.|nóv.|des.",
  weekdays: "sunnudagur|mánudagur|þriðjudagur|miðvikudagur|fimmtudagur|föstudagur|laugardagur",
  shortWeekdays: "Su|Má|Þr|Mi|Fi|Fö|La",
  date: "{weekday}, {ordinal} {monthName} {year}",
  ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
}

/** Italian. */
export const it: CalendarLocale = {
  tag: "it",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Oggi, #|#, selezionato|Scegli il mese|Scegli l’anno|Vai al mese precedente|Vai al mese successivo|Barra di navigazione|Settimana #|Numero settimana",
  shortWeekdays: "dom|lun|mar|mer|gio|ven|sab"
}

/** Italian (Switzerland). */
export const itCH: CalendarLocale = {
  tag: "it-CH",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Oggi, #|#, selezionato|Scegli il mese|Scegli l'anno|Vai al mese precedente|Vai al mese successivo|Barra di navigazione|Settimana #|Numero settimana",
  shortWeekdays: "dom|lun|mar|mer|gio|ven|sab",
  date: "{weekday} {ordinal} {monthName} {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Japanese. */
export const ja: CalendarLocale = {
  tag: "ja",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "今日、#|#、選択済み|月を選択|年を選択|前の月へ|次の月へ|ナビゲーションバー|第#週|週番号"
}

/** Japanese (Hiragana). */
export const jaHira: CalendarLocale = {
  tag: "ja-Hira",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "きょう、#|#、せんたくずみ|つきをえらぶ|としをえらぶ|まえのつきへ|つぎのつきへ|なびげえしょんばあ|しゅう #|しゅうばんごう",
  months: "1がつ|2がつ|3がつ|4がつ|5がつ|6がつ|7がつ|8がつ|9がつ|10がつ|11がつ|12がつ",
  shortMonths: "1がつ|2がつ|3がつ|4がつ|5がつ|6がつ|7がつ|8がつ|9がつ|10がつ|11がつ|12がつ",
  weekdays: "にちようび|げつようび|かようび|すいようび|もくようび|きんようび|どようび",
  shortWeekdays: "にち|げつ|か|すい|もく|きん|ど",
  date: "{year}ねん{monthName}{ordinal}{weekday}",
  ordinals: "1にち|2にち|3にち|4にち|5にち|6にち|7にち|8にち|9にち|10にち|11にち|12にち|13にち|14にち|15にち|16にち|17にち|18にち|19にち|20にち|21にち|22にち|23にち|24にち|25にち|26にち|27にち|28にち|29にち|30にち|31にち"
}

/** Georgian. */
export const ka: CalendarLocale = {
  tag: "ka",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "დღეს, #|#, მონიშნული|აირჩიეთ თვე|აირჩიეთ წელი|გადასვლა წინა თვეზე|გადასვლა შემდეგ თვეზე|ნავიგაციის ზოლი|კვირა #|კვირის ნომერი",
  months: "იანვარი|თებერვალი|მარტი|აპრილი|მაისი|ივნისი|ივლისი|აგვისტო|სექტემბერი|ოქტომბერი|ნოემბერი|დეკემბერი",
  shortMonths: "იან|თებ|მარ|აპრ|მაი|ივნ|ივლ|აგვ|სექ|ოქტ|ნოე|დეკ",
  weekdays: "კვირა|ორშაბათი|სამშაბათი|ოთხშაბათი|ხუთშაბათი|პარასკევი|შაბათი",
  shortWeekdays: "კვი|ორშ|სამ|ოთხ|ხუთ|პარ|შაბ",
  date: "{weekday}, {ordinal} {monthName}, {year}",
  ordinals: "1-ლი|2-ე|3-ე|4-ე|5-ე|6-ე|7-ე|8-ე|9-ე|10-ე|11-ე|12-ე|13-ე|14-ე|15-ე|16-ე|17-ე|18-ე|19-ე|20-ე|21-ე|22-ე|23-ე|24-ე|25-ე|26-ე|27-ე|28-ე|29-ე|30-ე|31-ე"
}

/** Kazakh. */
export const kk: CalendarLocale = {
  tag: "kk",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Бүгін, #|#, таңдалған|Айды таңдаңыз|Жылды таңдаңыз|Алдыңғы айға өту|Келесі айға өту|Навигация жолағы|Апта #|Апта нөмірі",
  months: "қаңтар|ақпан|наурыз|сәуір|мамыр|маусым|шілде|тамыз|қыркүйек|қазан|қараша|желтоқсан",
  shortMonths: "қаң|ақп|нау|сәу|мам|мау|шіл|там|қыр|қаз|қар|жел",
  weekdays: "жексенбі|дүйсенбі|сейсенбі|сәрсенбі|бейсенбі|жұма|сенбі",
  shortWeekdays: "жс|дс|сс|ср|бс|жм|сб",
  date: "{weekday}, {ordinal} {monthName} {year} ж.",
  ordinals: "1-ші|2-ші|3-ші|4-ші|5-ші|6-шы|7-ші|8-ші|9-шы|10-шы|11-ші|12-ші|13-ші|14-ші|15-ші|16-шы|17-ші|18-ші|19-шы|20-шы|21-ші|22-ші|23-ші|24-ші|25-ші|26-шы|27-ші|28-ші|29-шы|30-шы|31-ші"
}

/** Khmer. */
export const km: CalendarLocale = {
  tag: "km",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "ថ្ងៃ​នេះ, #|#, បាន​ជ្រើស|ជ្រើសខែ|ជ្រើសឆ្នាំ|ទៅខែមុន|ទៅខែក្រោយ|របាររុករក|សប្ដាហ៍ #|លេខសប្ដាហ៍",
  months: "មករា|កុម្ភៈ|មីនា|មេសា|ឧសភា|មិថុនា|កក្កដា|សីហា|កញ្ញា|តុលា|វិច្ឆិកា|ធ្នូ",
  shortMonths: "មករា|កុម្ភៈ|មីនា|មេសា|ឧសភា|មិថុនា|កក្កដា|សីហា|កញ្ញា|តុលា|វិច្ឆិកា|ធ្នូ",
  weekdays: "អាទិត្យ|ចន្ទ|អង្គារ|ពុធ|ព្រហស្បតិ៍|សុក្រ|សៅរ៍",
  shortWeekdays: "អា|ច|អ|ព|ព្រ|សុ|ស",
  date: "{weekday} {ordinal} {monthName} {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Kannada. */
export const kn: CalendarLocale = {
  tag: "kn",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "ಇಂದು, #|#, ಆಯ್ಕೆ ಮಾಡಿದ|ತಿಂಗಳ ಆಯ್ಕೆ|ವರ್ಷ ಆಯ್ಕೆಮಾಡಿ|ಹಿಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಗಿ|ಮುಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಗಿ|ನವಿಗೇಶನ್ ಪಟ್ಟೆ|ವಾರ #|ವಾರ ಸಂಖ್ಯೆ"
}

/** Korean. */
export const ko: CalendarLocale = {
  tag: "ko",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "오늘, #|#, 선택됨|월 선택|연도 선택|이전 달로 이동|다음 달로 이동|탐색 모음|주 #|주 번호"
}

/** Luxembourgish. */
export const lb: CalendarLocale = {
  tag: "lb",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Haut, #|#, ausgewielt|Mount auswielen|Joer auswielen|Op de virdrun Mount|Op de nächste Mount|Navigatiounsbar|Woch #|Wochennummer",
  months: "Januar|Februar|Mäerz|Abrëll|Mee|Juni|Juli|August|September|Oktober|November|Dezember",
  shortMonths: "Jan|Feb|Mäe|Abr|Mee|Jun|Jul|Aug|Sep|Okt|Nov|Dez",
  weekdays: "Sonndeg|Méindeg|Dënschdeg|Mëttwoch|Donneschdeg|Freideg|Samschdeg",
  shortWeekdays: "So|Mé|Dë|Më|Do|Fr|Sa",
  date: "{weekday}, {ordinal} {monthName} {year}",
  ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
}

/** Lithuanian. */
export const lt: CalendarLocale = {
  tag: "lt",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Šiandien, #|#, pasirinkta|Pasirinkite mėnesį|Pasirinkite metus|Pereiti į ankstesnį mėnesį|Pereiti į kitą mėnesį|Naršymo juosta|Savaitė #|Savaitės numeris",
  shortMonths: "saus.|vas.|kov.|bal.|geg.|birž.|liep.|rugp.|rugs.|spal.|lapkr.|gruod.",
  shortWeekdays: "Sk|Pr|An|Tr|Kt|Pn|Št",
  date: "{year} m. {month} {day} d., {weekday}",
  dateWeekdays: "sekmadienį|pirmadienį|antradienį|trečiadienį|ketvirtadienį|penktadienį|šeštadienį"
}

/** Latvian. */
export const lv: CalendarLocale = {
  tag: "lv",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Šodien, #|#, izvēlēts|Izvēlieties mēnesi|Izvēlieties gadu|Uz iepriekšējo mēnesi|Uz nākamo mēnesi|Navigācijas josla|Nedēļa #|Nedēļas numurs",
  weekdays: "svētdiena|pirmdiena|otrdiena|trešdiena|ceturtdiena|piektdiena|sestdiena",
  shortWeekdays: "Sv|P|O|T|C|Pk|S",
  date: "{weekday}, {year}. gada {ordinal} {month}",
  dateMonths: "janvārī|februārī|martā|aprīlī|maijā|jūnijā|jūlijā|augustā|septembrī|oktobrī|novembrī|decembrī",
  dateWeekdays: "svētdienā|pirmdienā|otrdienā|trešdienā|ceturtdienā|piektdienā|sestdienā",
  ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
}

/** Macedonian. */
export const mk: CalendarLocale = {
  tag: "mk",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Денес, #|#, избрано|Изберете месец|Изберете година|Оди на претходниот месец|Оди на следниот месец|Лента за навигација|Недела #|Број на недела",
  months: "јануари|февруари|март|април|мај|јуни|јули|август|септември|октомври|ноември|декември",
  shortMonths: "јан|фев|мар|апр|мај|јун|јул|авг|септ|окт|ноем|дек",
  weekdays: "недела|понеделник|вторник|среда|четврток|петок|сабота",
  shortWeekdays: "не|по|вт|ср|че|пе|са",
  date: "{weekday}, {day2} {monthName} {year}"
}

/** Mongolian. */
export const mn: CalendarLocale = {
  tag: "mn",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Өнөөдөр, #|#, сонгогдсон|Сараа сонгоно уу|Жилээ сонгоно уу|Өмнөх сар руу очих|Дараагийн сар руу очих|Навигацийн самбар|Долоо хоног #|Долоо хонгийн дугаар",
  shortMonths: "1-р сар|2-р сар|3-р сар|4-р сар|5-р сар|6-р сар|7-р сар|8-р сар|9-р сар|10-р сар|11-р сар|12-р сар",
  weekdays: "Ням|Даваа|Мягмар|Лхагва|Пүрэв|Баасан|Бямба",
  shortWeekdays: "Ня|Да|Мя|Лх|Пү|Ба|Бя",
  date: "{year} оны {month}ын {ordinal}, {weekday} гараг",
  dateMonths: "нэгдүгээр сар|хоёрдугаар сар|гуравдугаар сар|дөрөвдүгээр сар|тавдугаар сар|зургаадугаар сар|долоодугаар сар|наймдугаар сар|есдүгээр сар|аравдугаар сар|арваннэгдүгээр сар|арван хоёрдугаар сар",
  dateWeekdays: "ням|даваа|мягмар|лхагва|пүрэв|баасан|бямба",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Malay. */
export const ms: CalendarLocale = {
  tag: "ms",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Hari ini, #|#, dipilih|Pilih bulan|Pilih tahun|Pergi ke bulan sebelumnya|Pergi ke bulan seterusnya|Bar navigasi|Minggu #|Nombor minggu",
  shortWeekdays: "Ahd|Isn|Sel|Rab|Kha|Jum|Sab"
}

/** Maltese. */
export const mt: CalendarLocale = {
  tag: "mt",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Illum, #|#, magħżul|Agħżel ix-xahar|Agħżel is-sena|Mur għax-xahar ta' qabel|Mur għax-xahar li jmiss|Bar tan-navigazzjoni|Ġimgħa #|Numru tal-ġimgħa",
  months: "Jannar|Frar|Marzu|April|Mejju|Ġunju|Lulju|Awwissu|Settembru|Ottubru|Novembru|Diċembru",
  shortMonths: "Jan|Fra|Mar|Apr|Mej|Ġun|Lul|Aww|Set|Ott|Nov|Diċ",
  weekdays: "Il-Ħadd|It-Tnejn|It-Tlieta|L-Erbgħa|Il-Ħamis|Il-Ġimgħa|Is-Sibt",
  shortWeekdays: "Ħa|Tn|Tl|Er|Ħa|Ġi|Si",
  date: "{weekday}, {day} {monthName} {year}"
}

/** Norwegian Bokmål. */
export const nb: CalendarLocale = {
  tag: "nb",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "I dag, #|#, valgt|Velg måned|Velg år|Gå til forrige måned|Gå til neste måned|Navigasjonslinje|Uke #|Ukenummer",
  shortMonths: "jan.|feb.|mars|apr.|mai|juni|juli|aug.|sep.|okt.|nov.|des."
}

/** Dutch. */
export const nl: CalendarLocale = {
  tag: "nl",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: nlLabels,
  shortMonths: "jan.|feb.|mrt.|apr.|mei|jun.|jul.|aug.|sep.|okt.|nov.|dec."
}

/** Flemish. */
export const nlBE: CalendarLocale = {
  tag: "nl-BE",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: nlLabels,
  shortMonths: "jan.|feb.|mrt.|apr.|mei|jun.|jul.|aug.|sep.|okt.|nov.|dec."
}

/** Norwegian Nynorsk. */
export const nn: CalendarLocale = {
  tag: "nn",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "I dag, #|#, vald|Vel månad|Vel år|Gå til førre månad|Gå til neste månad|Navigasjonslinje|Veke #|Vekenummer",
  months: "januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember",
  shortMonths: "jan.|feb.|mars|apr.|mai|juni|juli|aug.|sep.|okt.|nov.|des.",
  weekdays: "sundag|måndag|tysdag|onsdag|torsdag|fredag|laurdag",
  shortWeekdays: "su|må|ty|on|to|fr|lau",
  date: "{weekday} {ordinal} {monthName} {year}",
  ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
}

/** Occitan. */
export const oc: CalendarLocale = {
  tag: "oc",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Uèi, #|#, seleccionat|Causissètz lo mes|Causissètz l'annada|Anar al mes precedent|Anar al mes que ven|Barra de navigacion|Setmana #|Numèro de setmana",
  months: "genièr|febrièr|març|abril|mai|junh|julhet|agost|setembre|octòbre|novembre|decembre",
  shortMonths: "gen.|febr.|març|abr.|mai|junh|jul.|ag.|set.|oct.|nov.|dec.",
  weekdays: "dimenge|diluns|dimars|dimècres|dijòus|divendres|dissabte",
  shortWeekdays: "dg.|dl.|dm.|dc.|dj.|dv.|ds.",
  date: "{weekday} {day} de {monthName} {year}"
}

/** Polish. */
export const pl: CalendarLocale = {
  tag: "pl",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Dziś, #|#, zaznaczony|Wybierz miesiąc|Wybierz rok|Przejdź do poprzedniego miesiąca|Przejdź do następnego miesiąca|Pasek nawigacyjny|Tydzień #|Numer tygodnia",
  shortWeekdays: "nie|pon|wto|śro|czw|pią|sob"
}

/** Portuguese (Portugal). */
export const pt: CalendarLocale = {
  tag: "pt",
  weekStartsOn: 0,
  firstWeekContainsDate: 4,
  labels: ptLabels,
  shortMonths: "jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez",
  shortWeekdays: "dom|seg|ter|qua|qui|sex|sáb"
}

/** Brazilian Portuguese. */
export const ptBR: CalendarLocale = {
  tag: "pt-BR",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: ptLabels,
  shortMonths: "jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez",
  shortWeekdays: "dom|seg|ter|qua|qui|sex|sab"
}

/** Romanian. */
export const ro: CalendarLocale = {
  tag: "ro",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Astăzi, #|#, selectat|Alege luna|Alege anul|Mergi la luna anterioară|Mergi la luna următoare|Bară de navigare|Săptămâna #|Numărul săptămânii",
  shortMonths: "ian|feb|mar|apr|mai|iun|iul|aug|sep|oct|noi|dec"
}

/** Russian. */
export const ru: CalendarLocale = {
  tag: "ru",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Сегодня, #|#, выбрано|Выберите месяц|Выберите год|Перейти к предыдущему месяцу|Перейти к следующему месяцу|Панель навигации|Неделя #|Номер недели",
  shortMonths: "янв.|фев.|март|апр.|май|июнь|июль|авг.|сент.|окт.|нояб.|дек."
}

/** Northern Sami. */
export const se: CalendarLocale = {
  tag: "se",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Odne, #|#, válljejuvvon|Vállje mánnu|Vállje jahki|Mana ovddit mánu|Mana boahtte mánu|Navigasuvnnabár|Vahkku #|Vahkku lohku",
  months: "ođđajagemánnu|guovvamánnu|njukčamánnu|cuoŋománnu|miessemánnu|geassemánnu|suoidnemánnu|borgemánnu|čakčamánnu|golggotmánnu|skábmamánnu|juovlamánnu",
  shortMonths: "ođđa|guov|njuk|cuo|mies|geas|suoi|borg|čakč|golg|skáb|juov",
  weekdays: "sotnabeaivi|vuossárga|maŋŋebárga|gaskavahkku|duorastat|bearjadat|lávvardat",
  shortWeekdays: "sotn|vuos|maŋ|gask|duor|bear|láv",
  date: "{weekday} {monthName} {ordinal} b. {year}",
  ordinals: "1.|2.|3.|4.|5.|6.|7.|8.|9.|10.|11.|12.|13.|14.|15.|16.|17.|18.|19.|20.|21.|22.|23.|24.|25.|26.|27.|28.|29.|30.|31."
}

/** Slovak. */
export const sk: CalendarLocale = {
  tag: "sk",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Dnes, #|#, vybraté|Vyberte mesiac|Vyberte rok|Prejsť na predchádzajúci mesiac|Prejsť na ďalší mesiac|Navigačný panel|Týždeň #|Číslo týždňa"
}

/** Slovenian. */
export const sl: CalendarLocale = {
  tag: "sl",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Danes, #|#, izbrano|Izberite mesec|Izberite leto|Pojdi na prejšnji mesec|Pojdi na naslednji mesec|Navigacijska vrstica|Teden #|Številka tedna",
  shortWeekdays: "ned.|pon.|tor.|sre.|čet.|pet.|sob.",
  date: "{weekday}, {day2}. {monthName} {year}"
}

/** Albanian. */
export const sq: CalendarLocale = {
  tag: "sq",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Sot, #|#, zgjedhur|Zgjidhni muajin|Zgjidhni vitin|Shko te muaji i mëparshëm|Shko te muaji tjetër|Shiriti i navigimit|Java #|Numri i javës",
  months: "Janar|Shkurt|Mars|Prill|Maj|Qershor|Korrik|Gusht|Shtator|Tetor|Nëntor|Dhjetor",
  shortMonths: "Jan|Shk|Mar|Pri|Maj|Qer|Kor|Gus|Sht|Tet|Nën|Dhj",
  weekdays: "Dielë|Hënë|Martë|Mërkurë|Enjte|Premte|Shtunë",
  shortWeekdays: "Di|Hë|Ma|Më|En|Pr|Sh",
  date: "{weekday}, {monthName} {ordinal}, {year}",
  ordinals: "1-rë|2-të|3-të|4t|5-të|6-të|7-të|8-të|9-të|10-të|11-të|12-të|13-të|14-të|15-të|16-të|17-të|18-të|19-të|20-të|21-të|22-të|23-të|24-të|25-të|26-të|27-të|28-të|29-të|30-të|31-të"
}

/** Serbian. */
export const sr: CalendarLocale = {
  tag: "sr",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Данас, #|#, изабрано|Изаберите месец|Изаберите годину|Идите на претходни месец|Идите на следећи месец|Навигациона трака|Недеља #|Број недеље"
}

/** Serbian (Latin). */
export const srLatn: CalendarLocale = {
  tag: "sr-Latn",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Danas, #|#, izabrano|Izaberite mesec|Izaberite godinu|Idite na prethodni mesec|Idite na sledeći mesec|Navigaciona traka|Nedelja #|Broj nedelje",
  shortWeekdays: "ned|pon|uto|sre|čet|pet|sub"
}

/** Swedish. */
export const sv: CalendarLocale = {
  tag: "sv",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "Idag, #|#, vald|Välj månad|Välj år|Gå till föregående månad|Gå till nästa månad|Navigationsfält|Vecka #|Veckonummer"
}

/** Tamil. */
export const ta: CalendarLocale = {
  tag: "ta",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "இன்று, #|#, தேர்ந்தெடுக்கப்பட்டது|மாதத்தை தேர்வு செய்யவும்|ஆண்டை தேர்வு செய்யவும்|முந்தைய மாதத்துக்கு செல்லவும்|அடுத்த மாதத்துக்கு செல்லவும்|வழிசெலுத்தல் பட்டை|வாரம் #|வார எண்",
  shortWeekdays: "ஞா|தி|செ|பு|வி|வெ|ச"
}

/** Telugu. */
export const te: CalendarLocale = {
  tag: "te",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "ఈ రోజు, #|#, ఎంచుకోబడింది|నెలను ఎంచుకోండి|సంవత్సరాన్ని ఎంచుకోండి|మునుపటి నెలకు వెళ్లండి|తదుపరి నెలకు వెళ్లండి|నావిగేషన్ పట్టీ|వారం #|వారం సంఖ్య"
}

/** Thai. */
export const th: CalendarLocale = {
  tag: "th",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "วันนี้, #|#, เลือกแล้ว|เลือกเดือน|เลือกปี|ไปเดือนก่อนหน้า|ไปเดือนถัดไป|แถบนำทาง|สัปดาห์ #|หมายเลขสัปดาห์",
  weekdays: "อาทิตย์|จันทร์|อังคาร|พุธ|พฤหัสบดี|ศุกร์|เสาร์",
  shortWeekdays: "อา.|จ.|อ.|พ.|พฤ.|ศ.|ส."
}

/** Turkish. */
export const tr: CalendarLocale = {
  tag: "tr",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Bugün, #|#, seçili|Ayı seçin|Yılı seçin|Önceki aya git|Sonraki aya git|Gezinme çubuğu|Hafta #|Hafta numarası",
  shortWeekdays: "Pz|Pt|Sa|Ça|Pe|Cu|Ct"
}

/** Uyghur. */
export const ug: CalendarLocale = {
  tag: "ug",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "بۈگۈن، #|#، تاللانغان|ئاي تاللاڭ|يىل تاللاڭ|ئالدىنقى ئايغا يۆتكەڭ|كېيىنكى ئايغا يۆتكەڭ|يولباشچى بالداق|ھەپتە #|ھەپتە نومۇرى",
  months: "يانۋار|فېۋىرال|مارت|ئاپرىل|ماي|ئىيۇن|ئىيول|ئاۋغۇست|سىنتەبىر|ئۆكتەبىر|نويابىر|دىكابىر",
  shortMonths: "يانۋار|فېۋىرال|مارت|ئاپرىل|ماي|ئىيۇن|ئىيول|ئاۋغۇست|سىنتەبىر|ئۆكتەبىر|نويابىر|دىكابىر",
  weekdays: "يەكشەنبە|دۈشەنبە|سەيشەنبە|چارشەنبە|پەيشەنبە|جۈمە|شەنبە",
  shortWeekdays: "ي|د|س|چ|پ|ج|ش",
  date: "{weekday}, {monthName} {ordinal}, {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Ukrainian. */
export const uk: CalendarLocale = {
  tag: "uk",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Сьогодні, #|#, вибрано|Виберіть місяць|Виберіть рік|Перейти до попереднього місяця|Перейти до наступного місяця|Панель навігації|Тиждень #|Номер тижня",
  shortMonths: "січ.|лют.|берез.|квіт.|трав.|черв.|лип.|серп.|верес.|жовт.|листоп.|груд.",
  weekdays: "неділя|понеділок|вівторок|середа|четвер|п’ятниця|субота",
  date: "{weekday}, {ordinal} {month} {year} р.",
  ordinals: "1-е|2-е|3-є|4-е|5-е|6-е|7-е|8-е|9-е|10-е|11-е|12-е|13-е|14-е|15-е|16-е|17-е|18-е|19-е|20-е|21-е|22-е|23-є|24-е|25-е|26-е|27-е|28-е|29-е|30-е|31-е"
}

/** Uzbek. */
export const uz: CalendarLocale = {
  tag: "uz",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Bugun, #|#, tanlangan|Oyni tanlang|Yilni tanlang|Oldingi oyga o'ting|Keyingi oyga o'ting|Navigatsiya paneli|Hafta #|Hafta raqami",
  months: "Yanvar|Fevral|Mart|Aprel|May|Iyun|Iyul|Avgust|Sentabr|Oktabr|Noyabr|Dekabr",
  shortMonths: "Yan|Fev|Mar|Apr|May|Iyun|Iyul|Avg|Sen|Okt|Noy|Dek",
  weekdays: "Yakshanba|Dushanba|Seshanba|Chorshanba|Payshanba|Juma|Shanba",
  shortWeekdays: "Ya|Du|Se|Cho|Pa|Ju|Sha",
  date: "{weekday}, {ordinal} {monthName}, {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Uzbek (Cyrillic). */
export const uzCyrl: CalendarLocale = {
  tag: "uz-Cyrl",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Бугун, #|#, танланган|Ойни танланг|Йилни танланг|Олдинги ойга ўтинг|Кейинги ойга ўтинг|Навигация панели|Ҳафта #|Ҳафта рақами",
  months: "январ|феврал|март|апрел|май|июн|июл|август|сентабр|октабр|ноябр|декабр",
  shortWeekdays: "як|ду|се|чо|па|жу|ша",
  date: "{weekday}, {ordinal} {monthName}, {year}",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Vietnamese. */
export const vi: CalendarLocale = {
  tag: "vi",
  weekStartsOn: 1,
  firstWeekContainsDate: 1,
  labels: "Hôm nay, #|#, đã chọn|Chọn tháng|Chọn năm|Đến tháng trước|Đến tháng tiếp theo|Thanh điều hướng|Tuần #|Số tuần",
  months: "Tháng Một|Tháng Hai|Tháng Ba|Tháng Tư|Tháng Năm|Tháng Sáu|Tháng Bảy|Tháng Tám|Tháng Chín|Tháng Mười|Tháng Mười Một|Tháng Mười Hai",
  shortMonths: "Thg 1|Thg 2|Thg 3|Thg 4|Thg 5|Thg 6|Thg 7|Thg 8|Thg 9|Thg 10|Thg 11|Thg 12",
  shortWeekdays: "CN|Th 2|Th 3|Th 4|Th 5|Th 6|Th 7",
  date: "{weekday}, ngày {ordinal} {month} năm {year}",
  dateMonths: "tháng 01|tháng 02|tháng 03|tháng 04|tháng 05|tháng 06|tháng 07|tháng 08|tháng 09|tháng 10|tháng 11|tháng 12",
  ordinals: "1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31"
}

/** Chinese (China). */
export const zhCN: CalendarLocale = {
  tag: "zh-CN",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "今天，#|#，已选择|选择月份|选择年份|前往上个月|前往下个月|导航栏|第 # 周|周数",
  shortWeekdays: "日|一|二|三|四|五|六",
  date: "{year}年{month}月{ordinal} {weekday}",
  ordinals: "1日|2日|3日|4日|5日|6日|7日|8日|9日|10日|11日|12日|13日|14日|15日|16日|17日|18日|19日|20日|21日|22日|23日|24日|25日|26日|27日|28日|29日|30日|31日"
}

/** Chinese (Hong Kong SAR China). */
export const zhHK: CalendarLocale = {
  tag: "zh-HK",
  weekStartsOn: 0,
  firstWeekContainsDate: 1,
  labels: "今日，#|#，已選擇|選擇月份|選擇年份|前往上個月|前往下個月|導覽列|第 # 週|週數",
  shortWeekdays: "日|一|二|三|四|五|六",
  date: "{year}年{month}月{ordinal} {weekday}",
  ordinals: "1日|2日|3日|4日|5日|6日|7日|8日|9日|10日|11日|12日|13日|14日|15日|16日|17日|18日|19日|20日|21日|22日|23日|24日|25日|26日|27日|28日|29日|30日|31日"
}

/** Chinese (Taiwan). */
export const zhTW: CalendarLocale = {
  tag: "zh-TW",
  weekStartsOn: 1,
  firstWeekContainsDate: 4,
  labels: "今天，#|#，已選取|選擇月份|選擇年份|前往上個月|前往下個月|導覽列|第 # 週|週數",
  shortWeekdays: "日|一|二|三|四|五|六",
  date: "{year}年{month}月{ordinal} {weekday}",
  ordinals: "1日|2日|3日|4日|5日|6日|7日|8日|9日|10日|11日|12日|13日|14日|15日|16日|17日|18日|19日|20日|21日|22日|23日|24日|25日|26日|27日|28日|29日|30日|31日"
}
