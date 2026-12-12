// City names the way people say them. A city is found by its name in any of the nine languages, and shown in the language of the page.
import { CITIES, LANGS, type City, type Lang } from './geo.ts';

// English name : ro | hu | bg | de | it | fr | es | pl | other spellings. Empty means the same as in English.
const RAW = `Bucharest:București|Bukarest|Букурещ|Bukarest|Bucarest|Bucarest|Bucarest|Bukareszt
Costinești:||Костинещ
Cluj-Napoca:|Kolozsvár|Клуж-Напока|||||Kluż-Napoka|Cluj,Klausenburg,Клуж
Iași:|Jászvásár|Яш|||||Jassy|Iasi
Timișoara:|Temesvár|Тимишоара||||||Temeswar,Temeschburg
Constanța:|Konstanca|Констанца|Konstanza|Costanza||Constanza|Konstanca|Constantza
Brașov:|Brassó|Брашов|||||Braszów|Kronstadt
Craiova:||Крайова|||||Krajowa
Galați:|Galac|Галац|||||Gałacz
Oradea:|Nagyvárad|Орадя||||||Großwardein
Sibiu:|Nagyszeben|Сибиу|||||Sybin|Hermannstadt
Ploiești:||Плоещ
Bacău:|Bákó|Бакъу
Chișinău:||Кишинев||||Chisináu|Kiszyniów|Kisinyov,Kischinau,Kishinev,Kichinev
Bălți:||Белци||||||Бельцы
Sofia:|Szófia|София||||Sofía||Sofija
Plovdiv:||Пловдив|Plowdiw||||Płowdiw
Varna:|Várna|Варна|Warna||||Warna
Burgas:|Burgasz|Бургас||||||Bourgas
Ruse:|Rusze|Русе|||Roussé|||Rousse
Budapest:Budapesta||Будапеща|||||Budapeszt
Debrecen:Debrețin||Дебрецен|||||Debreczyn
Szeged:Seghedin||Сегед|||||Segedyn
Pécs:||Печ|||||Pecz
Győr:||Дьор
Miskolc:||Мишколц|||||Miszkolc
Belgrade:Belgrad|Belgrád|Белград|Belgrad|Belgrado||Belgrado|Belgrad|Beograd,Београд
Novi Sad:|Újvidék|Нови Сад|||||Nowy Sad|Neusatz
Niš:|Nis|Ниш|||||Nisz
Athens:Atena|Athén|Атина|Athen|Atene|Athènes|Atenas|Ateny|Athina,Αθήνα
Thessaloniki:Salonic|Szaloniki|Солун||Salonicco|Thessalonique|Salónica|Saloniki|Θεσσαλονίκη,Salonika
Patras:|Pátra|Патра||Patrasso||||Patra,Πάτρα
Istanbul:|Isztambul|Истанбул||||Estambul|Stambuł|Istambul
Izmir:||Измир||Smirne||Esmirna
Ankara:||Анкара
Warsaw:Varșovia|Varsó|Варшава|Warschau|Varsavia|Varsovie|Varsovia|Warszawa
Kraków:Cracovia|Krakkó|Краков|Krakau|Cracovia|Cracovie|Cracovia||Cracow
Wrocław:||Вроцлав|Breslau|Breslavia||Breslavia
Gdańsk:||Гданск|Danzig|Danzica
Poznań:||Познан|Posen
Łódź:||Лодз|Lodz
Katowice:||Катовице|Kattowitz
Prague:Praga|Prága|Прага|Prag|Praga||Praga|Praga|Praha
Brno:||Бърно|Brünn
Ostrava:||Острава|||||Ostrawa
Bratislava:|Pozsony|Братислава|||||Bratysława|Pressburg
Košice:|Kassa|Кошице|||||Koszyce
Vienna:Viena|Bécs|Виена|Wien||Vienne|Viena|Wiedeń
Graz:||Грац
Linz:||Линц
Salzburg:||Залцбург||Salisburgo|Salzbourg|Salzburgo
Berlin:||Берлин||Berlino||Berlín
Hamburg:||Хамбург||Amburgo|Hambourg|Hamburgo
Munich:München|München|Мюнхен|München|Monaco di Baviera||Múnich|Monachium|Muenchen
Cologne:Köln|Köln|Кьолн|Köln|Colonia||Colonia|Kolonia|Koeln
Frankfurt:||Франкфурт||Francoforte|Francfort|Fráncfort
Stuttgart:||Щутгарт||Stoccarda
Düsseldorf:||Дюселдорф||||||Duesseldorf
Leipzig:|Lipcse|Лайпциг||Lipsia|||Lipsk
Dresden:Dresda|Drezda|Дрезден||Dresda|Dresde|Dresde|Drezno
Nuremberg:Nürnberg|Nürnberg|Нюрнберг|Nürnberg|Norimberga||Núremberg|Norymberga|Nuernberg
Hanover:Hanovra|Hannover|Хановер|Hannover|Hannover|Hanovre|Hannover|Hanower
Bremen:|Bréma|Бремен||Brema|Brême||Brema
Zurich:Zürich|Zürich|Цюрих|Zürich|Zurigo||Zúrich|Zurych|Zuerich
Geneva:|Genf|Женева|Genf|Ginevra|Genève|Ginebra|Genewa
Basel:|Bázel|Базел||Basilea|Bâle|Basilea|Bazylea
Rome:Roma|Róma|Рим|Rom|Roma||Roma|Rzym
Milan:Milano|Milánó|Милано|Mailand|Milano||Milán|Mediolan
Naples:Napoli|Nápoly|Неапол|Neapel|Napoli||Nápoles|Neapol
Turin:Torino|Torino|Торино||Torino||Turín|Turyn
Bologna:||Болоня|||Bologne|Bolonia|Bolonia
Florence:Florența|Firenze|Флоренция|Florenz|Firenze||Florencia|Florencja
Bari:||Бари
Palermo:||Палермо|||Palerme
Verona:||Верона|||Vérone||Werona
Paris:|Párizs|Париж||Parigi||París|Paryż
Lyon:||Лион||Lione
Marseille:Marsilia||Марсилия||Marsiglia||Marsella|Marsylia
Toulouse:||Тулуза||Tolosa|||Tuluza
Lille:||Лил||Lilla
Bordeaux:||Бордо||||Burdeos
Nice:Nisa|Nizza|Ница|Nizza|Nizza||Niza|Nicea
Nantes:||Нант
Strasbourg:Strasburg||Страсбург|Straßburg|Strasburgo||Estrasburgo|Strasburg
Madrid:||Мадрид|||||Madryt
Barcelona:||Барселона||Barcellona|Barcelone
Valencia:||Валенсия|||Valence||Walencja
Seville:Sevilla|Sevilla|Севиля|Sevilla|Siviglia|Séville|Sevilla|Sewilla
Málaga:Malaga||Малага||Malaga|Malaga||Malaga
Bilbao:||Билбао
Zaragoza:||Сарагоса|Saragossa|Saragozza|Saragosse||Saragossa
Lisbon:Lisabona|Lisszabon|Лисабон|Lissabon|Lisbona|Lisbonne|Lisboa|Lizbona
Porto:||Порто||||Oporto
London:Londra||Лондон||Londra|Londres|Londres|Londyn
Manchester:||Манчестър
Birmingham:||Бирмингам
Leeds:||Лийдс
Glasgow:||Глазгоу
Liverpool:||Ливърпул
Bristol:||Бристол
Newcastle:||Нюкасъл
Cardiff:||Кардиф
Edinburgh:||Единбург||Edimburgo|Édimbourg|Edimburgo|Edynburg
Dublin:||Дъблин||Dublino||Dublín
Cork:||Корк
Amsterdam:|Amszterdam|Амстердам||||Ámsterdam
Rotterdam:||Ротердам||||Róterdam
Utrecht:||Утрехт
Eindhoven:||Айндховен
Brussels:Bruxelles|Brüsszel|Брюксел|Brüssel|Bruxelles|Bruxelles|Bruselas|Bruksela|Brussel
Antwerp:Anvers|Antwerpen|Антверпен|Antwerpen|Anversa|Anvers|Amberes|Antwerpia
Ghent:Gent|Gent|Гент|Gent|Gand|Gand|Gante|Gandawa
Copenhagen:Copenhaga|Koppenhága|Копенхаген|Kopenhagen|Copenaghen|Copenhague|Copenhague|Kopenhaga|København
Aarhus:||Орхус||||||Århus
Stockholm:||Стокхолм||Stoccolma||Estocolmo|Sztokholm
Gothenburg:Göteborg|Göteborg|Гьотеборг|Göteborg|Göteborg|Göteborg|Gotemburgo|Göteborg
Malmö:||Малмьо
Oslo:||Осло
Bergen:||Берген
Helsinki:||Хелзинки
Tampere:||Тампере
Zagreb:|Zágráb|Загреб||Zagabria|||Zagrzeb
Split:||Сплит||Spalato
Ljubljana:||Любляна||Lubiana||Liubliana|Lublana|Laibach
Vilnius:||Вилнюс|||||Wilno
Kaunas:||Каунас|||||Kowno
Riga:||Рига|||||Ryga
Tallinn:||Талин||||Tallin
Tirana:||Тирана||||||Tiranë
Skopje:|Szkopje|Скопие
Sarajevo:|Szarajevó|Сараево|||||Sarajewo
New York:||Ню Йорк||||Nueva York|Nowy Jork|NYC
Los Angeles:||Лос Анджелис||||Los Ángeles
Toronto:||Торонто
São Paulo:||Сао Пауло||San Paolo
Dubai:|Dubaj|Дубай|||Dubaï|Dubái|Dubaj
Seoul:Seul|Szöul|Сеул||Seul|Séoul|Seúl|Seul
Tokyo:|Tokió|Токио|Tokio|||Tokio|Tokio
Sydney:||Сидни||||Sídney`;
const TOWNS = new Map(RAW.split('\n').map(r => { const [en, rest = ''] = r.split(':'); return [en, rest.split('|')] as const; }));

/** Small letters without marks, so that "Bucuresti", "BUCUREȘTI" and "București" are the same. */
export const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[łøđıßæ]/g, x => ({ ł: 'l', ø: 'o', đ: 'd', ı: 'i', ß: 'ss', æ: 'ae' })[x]!).replace(/[-.’']/g, ' ').replace(/\s+/g, ' ');
/** The name of a city in the language of the page. An unknown name stays as it is. */
export const town = (name: string, lang: Lang) => TOWNS.get(name)?.[LANGS.indexOf(lang) - 1] || name;
const NAMES = CITIES.map(c => [...new Set([c.name, ...(TOWNS.get(c.name) ?? []).flatMap(x => x.split(','))].filter(Boolean).map(fold))]);
/** The city whose name in any language is exactly this. */
export const sameTown = (q: string) => { const f = fold(q.trim()); return f ? CITIES.find(c => NAMES[c.i].includes(f)) : undefined; };
/** Cities whose name starts with these letters, then those that only contain them. */
export const findTowns = (q: string): City[] => { const f = fold(q.trim()), starts = (c: City) => NAMES[c.i].some(x => x.startsWith(f)); return f ? [...CITIES.filter(starts), ...CITIES.filter(c => !starts(c) && NAMES[c.i].some(x => x.includes(f)))] : []; };
