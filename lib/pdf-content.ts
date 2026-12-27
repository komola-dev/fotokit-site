import type { ToolContent } from "./tool-content";

/** Тексты под инструментами раздела PDF. «Сжать PDF» и «Изображения в PDF» лежат в tool-content.ts. */
export const PDF_CONTENT = {
  "merge-pdf": {
    howTitle: ["Как объединить PDF", "How to merge PDFs"],
    steps: [
      ["Выберите два или больше PDF. Добавить ещё можно кнопкой «+».", "Choose two or more PDFs. Add more with the + button."],
      ["Расставьте документы по порядку: перетащите карточки или нажимайте стрелки под ними.", "Put the documents in order: drag the cards or use the arrows below them."],
      ["Нажмите «Объединить PDF» и скачайте общий файл.", "Press Merge PDF and download the combined file."],
    ],
    aboutTitle: ["Что сохраняется при склейке", "What merging keeps"],
    about: [
      ["Страницы переносятся как есть: текст можно выделять и искать, картинки не пережимаются, размеры листов остаются своими. В одном файле могут стоять рядом книжные и альбомные страницы.", "Pages are carried over as they are: text stays selectable and searchable, images are not recompressed, and every sheet keeps its size. Portrait and landscape pages can sit side by side."],
      ["Закладки, внутренние ссылки между страницами и заполняемые поля форм в общий файл не переходят. Уже введённые в форму данные обычно остаются видны.", "Bookmarks, internal links between pages and fillable form fields are not carried into the combined file. Data already typed into a form usually stays visible."],
    ],
    faq: [
      { q: ["Сколько файлов можно объединить?", "How many files can I merge?"], a: ["Ограничений нет, всё зависит от памяти устройства. На телефоне большие сканы лучше склеивать частями.", "There is no set limit; it depends on your device memory. On a phone, merge large scans in batches."] },
      { q: ["Нужны только некоторые страницы, что делать?", "What if I need only some pages?"], a: ["Сначала извлеките их инструментом «Разделить PDF», а затем объедините результаты.", "Extract them with Split PDF first, then merge the results."] },
      { q: ["Можно ли добавить фотографию?", "Can I add a photo?"], a: ["Превратите её в PDF инструментом «JPG в PDF», а потом добавьте сюда.", "Turn it into a PDF with JPG to PDF, then add it here."] },
    ],
  },
  "split-pdf": {
    howTitle: ["Как разделить PDF", "How to split a PDF"],
    steps: [
      ["Откройте документ. Появятся миниатюры всех страниц.", "Open the document. Thumbnails of all pages appear."],
      ["Нажмите на нужные страницы или введите номера, например 1-3, 7. Чтобы разрезать весь файл, выберите «Разбить на части».", "Click the pages you need or type numbers such as 1-3, 7. To cut up the whole file, choose Split into parts."],
      ["Нажмите «Разделить PDF». Несколько файлов скачаются архивом.", "Press Split PDF. Several files download as a ZIP."],
    ],
    aboutTitle: ["Два способа разделить документ", "Two ways to split"],
    about: [
      ["«Нужные страницы» подходят, когда из большого отчёта требуется одна глава. Выбранное можно сохранить одним файлом или каждый диапазон отдельно: запись 1-4, 5-9 даст два документа.", "Chosen pages suits you when you need one chapter from a large report. Save the selection as one file or each range separately: 1-4, 5-9 gives two documents."],
      ["«Разбить на части» режет файл через равное число страниц. Поставьте 1, и каждая страница станет отдельным PDF: так удобно разбирать пачку отсканированных квитанций.", "Split into parts cuts the file every so many pages. Set 1 and every page becomes its own PDF, which is handy for a stack of scanned receipts."],
    ],
    faq: [
      { q: ["Останутся ли в новом файле данные других страниц?", "Does the new file contain data from other pages?"], a: ["Нет, в него копируются только выбранные страницы. Но проверьте сами страницы: на них могут быть личные данные.", "No, only the chosen pages are copied. Still, check those pages for personal data."] },
      { q: ["Можно ли поменять порядок страниц?", "Can I change the page order?"], a: ["Да, введите номера в нужном порядке, например 5, 1-3. Для сложных перестановок удобнее «Организовать PDF».", "Yes, type the numbers in the order you want, for example 5, 1-3. Organize PDF is easier for bigger changes."] },
      { q: ["Почему части весят почти как весь документ?", "Why do parts weigh almost as much as the whole?"], a: ["Общие шрифты и картинки попадают в каждую часть. Сожмите результат, если это важно.", "Shared fonts and images go into every part. Compress the result if size matters."] },
    ],
  },
  "remove-pages": {
    howTitle: ["Как удалить страницы из PDF", "How to remove pages from a PDF"],
    steps: [
      ["Загрузите документ и дождитесь миниатюр.", "Upload the document and wait for the thumbnails."],
      ["Нажмите на лишние страницы: они станут бледными, с красной рамкой. Номера можно и ввести вручную.", "Click unwanted pages: they fade and get a red border. You can also type the numbers."],
      ["Нажмите «Удалить страницы» и скачайте новый файл.", "Press Remove pages and download the new file."],
    ],
    aboutTitle: ["Удаление без следов", "Removed for real"],
    about: [
      ["Некоторые программы только прячут страницу, а её содержимое остаётся внутри файла. Здесь документ собирается заново из оставшихся страниц, поэтому текст и картинки удалённых в него не попадают.", "Some programs only hide a page while its content stays inside the file. Here the document is rebuilt from the remaining pages, so text and images of removed ones do not get in."],
      ["Чаще всего так убирают пустые листы после сканера, рекламные вкладыши и лишние приложения к договору. Исходный файл на устройстве не меняется, к нему всегда можно вернуться.", "People mostly use this to drop blank scanner sheets, advertising inserts and extra contract appendices. The original file on your device does not change, so you can always go back to it."],
    ],
    faq: [
      { q: ["Как вернуть страницу, отмеченную по ошибке?", "How do I unmark a page?"], a: ["Нажмите на неё ещё раз. Кнопка «Снять выбор» отменит все отметки.", "Click it again. Clear selection removes all marks."] },
      { q: ["Изменится ли нумерация?", "Does the numbering change?"], a: ["Номера, напечатанные на страницах, останутся прежними. Новые можно поставить инструментом «Номера страниц».", "Numbers printed on the pages stay as they were. Add new ones with Page numbers."] },
      { q: ["Можно ли удалить часть страницы?", "Can I remove part of a page?"], a: ["Нет, инструмент убирает страницы целиком.", "No, the tool removes whole pages only."] },
    ],
  },
  "organize-pdf": {
    howTitle: ["Как изменить порядок страниц", "How to rearrange pages"],
    steps: [
      ["Откройте PDF: каждая страница станет карточкой.", "Open a PDF: every page becomes a card."],
      ["Перетащите страницы на новые места или двигайте их стрелками. Значки под миниатюрой делают копию и убирают страницу.", "Drag pages to new places or move them with the arrows. The icons below a thumbnail copy or drop the page."],
      ["При желании добавьте на страницу текст или таблицу. Выберите PDF, PNG или JPG и нажмите «Применить изменения».", "Add text or a table to a page if you like. Choose PDF, PNG or JPG and press Apply changes."],
    ],
    aboutTitle: ["Когда это нужно", "When it helps"],
    about: [
      ["Сканер с автоподачей часто выдаёт страницы задом наперёд. Кнопка «В обратном порядке» исправляет это одним нажатием. Если листы перепутались, разложите их вручную: на миниатюрах видно, где какой.", "A scanner with a sheet feeder often returns pages back to front. Reverse order fixes that in one click. If sheets got mixed up, arrange them by hand; the thumbnails show which is which."],
      ["Копия страницы полезна для бланков: заполняемый лист можно повторить столько раз, сколько нужно экземпляров.", "Duplicating a page is useful for forms: repeat a sheet as many times as you need copies."],
    ],
    faq: [
      { q: ["Как двигать страницы на телефоне?", "How do I move pages on a phone?"], a: ["Стрелками под миниатюрой: перетаскивание работает не во всех мобильных браузерах.", "Use the arrows below the thumbnail: dragging does not work in every mobile browser."] },
      { q: ["Можно ли вставить страницы из другого PDF?", "Can I insert pages from another PDF?"], a: ["Сначала объедините документы, а затем откройте результат здесь и расставьте страницы.", "Merge the documents first, then open the result here and arrange the pages."] },
      { q: ["Как отменить изменения?", "How do I undo changes?"], a: ["Кнопка «Вернуть как было» восстановит исходный порядок и все убранные страницы.", "Reset brings back the original order and every dropped page."] },
      { q: ["Как добавить на страницу текст или таблицу?", "How do I add text or a table to a page?"], a: ["Откройте вкладку «Текст и таблицы», добавьте объект и перетащите его на место. Нажмите на выбранный объект ещё раз, чтобы заполнить его. Прежний текст документа так не редактируется: новые объекты ложатся поверх страницы и сохраняются картинками.", "Open the Text and tables tab, add an object and drag it into place. Click the selected object again to fill it in. This does not edit the existing document text: new objects go on top of the page and are saved as pictures."] },
    ],
  },
  "extract-images": {
    howTitle: ["Как извлечь картинки из PDF", "How to extract images from a PDF"],
    steps: [
      ["Выберите один или несколько документов.", "Choose one or more documents."],
      ["Укажите, что сохранить: вставленные картинки или страницы целиком, и формат PNG или JPG.", "Pick what to save, embedded images or whole pages, and the format, PNG or JPG."],
      ["Нажмите «Извлечь изображения». Картинки скачаются архивом или по одной.", "Press Extract images. Download them as a ZIP or one by one."],
    ],
    aboutTitle: ["Почему это лучше снимка экрана", "Why it beats a screenshot"],
    about: [
      ["Фотография внутри документа часто крупнее, чем видна на странице. Инструмент достаёт её в полном размере, а снимок экрана сохранил бы только то, что помещается на мониторе.", "A photo inside a document is often larger than it looks on the page. The tool pulls it out at full size, while a screenshot keeps only what fits your monitor."],
      ["Логотип, который стоит на каждой странице, сохранится один раз. Совсем мелкие элементы, до 16 пикселей, пропускаются: обычно это линии и точки оформления.", "A logo repeated on every page is saved once. Tiny elements under 16 pixels are skipped: they are usually decorative lines and dots."],
    ],
    faq: [
      { q: ["Почему диаграмма не извлеклась?", "Why was my chart not extracted?"], a: ["Скорее всего, она нарисована линиями, а не вставлена картинкой. Выберите «Страницы целиком» и обрежьте результат.", "It is probably drawn with lines rather than embedded as a picture. Choose Whole pages and crop the result."] },
      { q: ["PNG или JPG?", "PNG or JPG?"], a: ["PNG сохраняет прозрачность и чёткие края, JPG меньше весит и подходит для фотографий.", "PNG keeps transparency and crisp edges; JPG weighs less and suits photos."] },
      { q: ["Можно ли использовать найденные картинки?", "May I use the images I extract?"], a: ["Права на них принадлежат авторам. Для публикации спросите разрешение.", "The rights belong to their authors. Ask permission before publishing."] },
    ],
  },
  "jpg-to-pdf": {
    howTitle: ["Как сделать PDF из JPG", "How to make a PDF from JPG"],
    steps: [
      ["Выберите фотографии. Подойдут JPG, PNG, WebP и HEIC с iPhone, форматы можно смешивать.", "Choose your photos. JPG, PNG, WebP and iPhone HEIC all work, and you can mix them."],
      ["Расставьте их по порядку и выберите ориентацию: книжную, альбомную или автоматическую.", "Put them in order and pick the orientation: portrait, landscape or automatic."],
      ["Нажмите «Создать PDF» и скачайте документ.", "Press Create PDF and download the document."],
    ],
    aboutTitle: ["Какие настройки выбрать", "Which settings to choose"],
    about: [
      ["Для документов берите A4, книжную ориентацию и узкие поля: такой файл без сюрпризов напечатается на любом принтере. Для альбома или портфолио подойдёт размер «По картинке», тогда вокруг фото не будет белых полос.", "For paperwork choose A4, portrait and small margins: the file prints on any printer without surprises. For an album or portfolio, use Fit image so there are no white bars around the photos."],
      ["Автоматическая ориентация смотрит на каждый снимок отдельно: широкие кадры лягут на альбомный лист, высокие на книжный.", "Automatic orientation looks at each picture: wide shots go on a landscape sheet, tall ones on a portrait sheet."],
    ],
    faq: [
      { q: ["Можно ли сделать отдельный PDF из каждой фотографии?", "Can each photo become its own PDF?"], a: ["Да, снимите галочку «Собрать все картинки в один PDF».", "Yes, untick Merge all images into one PDF."] },
      { q: ["Почему PDF получился тяжёлым?", "Why is the PDF heavy?"], a: ["Снимки сохраняются почти без потерь. Уменьшить файл поможет «Сжать PDF».", "Pictures are kept almost lossless. Use Compress PDF to shrink the file."] },
      { q: ["Распознается ли текст на фото?", "Is text in the photos recognized?"], a: ["Нет, страницы останутся изображениями, искать по словам в них нельзя.", "No, the pages stay images and cannot be searched."] },
    ],
  },
  "html-to-pdf": {
    howTitle: ["Как сохранить текст или HTML в PDF", "How to save text or HTML as PDF"],
    steps: [
      ["Вставьте текст или переключитесь на HTML и вставьте код.", "Paste your text, or switch to HTML and paste code."],
      ["Выберите размер страницы, ориентацию и поля. Готовые страницы сразу видны ниже.", "Choose the page size, orientation and margins. The finished pages show below right away."],
      ["На вкладке «Текст и таблицы» можно добавить таблицы и надписи прямо на лист. Выберите PDF, PNG или JPG и нажмите «Создать документ».", "Use the Text and tables tab to add tables and captions right on the sheet. Choose PDF, PNG or JPG and press Create document."],
    ],
    aboutTitle: ["Чем отличаются два режима", "How the two modes differ"],
    about: [
      ["В режиме «Текст» получается обычный документ: его можно выделять, копировать и искать по словам, а весит он немного. Длинные строки переносятся, новые страницы добавляются сами.", "Text mode makes a regular document: you can select, copy and search it, and it weighs little. Long lines wrap, and new pages are added automatically."],
      ["Режим HTML нужен для таблиц, цветных блоков и своих стилей. Браузер рисует страницу, и она сохраняется картинкой высокой чёткости. Граница листа по возможности проходит между строками.", "HTML mode is for tables, colored blocks and custom styles. The browser draws the page and it is saved as a sharp picture. Page breaks fall between lines where possible."],
    ],
    faq: [
      { q: ["Можно ли вставить адрес сайта?", "Can I enter a website address?"], a: ["Нет, браузер не разрешает читать чужие страницы. Скопируйте код или текст страницы и вставьте его сюда.", "No, browsers do not allow reading other sites. Copy the page code or text and paste it here."] },
      { q: ["Почему не видно картинок из HTML?", "Why are images from my HTML missing?"], a: ["Файлы из интернета не загружаются. Вставьте изображение прямо в код как data:-адрес.", "Files from the internet are not loaded. Embed the image in the code as a data: URL."] },
      { q: ["Поддерживаются ли эмодзи?", "Are emoji supported?"], a: ["Да, но такой текст сохранится картинкой, и выделить его в PDF не получится.", "Yes, but such text is saved as a picture and cannot be selected in the PDF."] },
      { q: ["Как добавить на страницу текст или таблицу?", "How do I add text or a table to a page?"], a: ["Откройте вкладку «Текст и таблицы», добавьте объект и перетащите его на место. Нажмите на выбранный объект ещё раз, чтобы заполнить его. Прежний текст документа так не редактируется: новые объекты ложатся поверх страницы и сохраняются картинками.", "Open the Text and tables tab, add an object and drag it into place. Click the selected object again to fill it in. This does not edit the existing document text: new objects go on top of the page and are saved as pictures."] },
    ],
  },
  "pdf-to-jpg": {
    howTitle: ["Как перевести PDF в JPG", "How to convert PDF to JPG"],
    steps: [
      ["Добавьте один или несколько PDF.", "Add one or more PDFs."],
      ["Выберите JPG или PNG и чёткость: 72, 150 или 300 dpi.", "Choose JPG or PNG and the resolution: 72, 150 or 300 dpi."],
      ["Нажмите «Конвертировать PDF». Страницы можно скачать по одной или все сразу архивом.", "Press Convert PDF. Download pages one by one or all at once as a ZIP."],
    ],
    aboutTitle: ["Какую чёткость выбрать", "Which resolution to choose"],
    about: [
      ["Страница A4 при 72 dpi имеет размер около 595 × 842 пикселей: этого хватит для миниатюры. 150 dpi дают примерно 1240 × 1754, текст хорошо читается на экране. 300 dpi — это 2480 × 3508 пикселей, такой размер нужен для печати.", "An A4 page at 72 dpi is about 595 × 842 pixels, enough for a thumbnail. 150 dpi gives roughly 1240 × 1754, and text reads well on screen. 300 dpi means 2480 × 3508 pixels, the size you need for printing."],
      ["Картинки удобны, когда страницу нужно вставить в презентацию, отправить в мессенджер или загрузить туда, где PDF не принимают.", "Pictures are handy when a page has to go into a presentation, a messenger or a site that does not accept PDF."],
    ],
    faq: [
      { q: ["Можно ли получить только одну страницу?", "Can I get just one page?"], a: ["Да, на экране результата у каждой страницы своя кнопка скачивания.", "Yes, every page has its own download button on the result screen."] },
      { q: ["Почему обработка идёт долго?", "Why does it take a while?"], a: ["Браузер рисует каждую страницу заново. При 300 dpi и сотне страниц это может занять минуту и больше.", "The browser redraws every page. A hundred pages at 300 dpi can take a minute or more."] },
      { q: ["Нужны фото из документа, а не страницы?", "Need photos from the document, not pages?"], a: ["Для этого есть «Извлечь изображения».", "Use Extract images for that."] },
    ],
  },
  "pdf-to-markdown": {
    howTitle: ["Как извлечь текст из PDF", "How to extract text from a PDF"],
    steps: [
      ["Загрузите один или несколько PDF.", "Upload one or more PDFs."],
      ["Выберите Markdown или обычный текст.", "Choose Markdown or plain text."],
      ["Нажмите «Извлечь текст» и скачайте файл .md или .txt.", "Press Extract text and download the .md or .txt file."],
    ],
    aboutTitle: ["Как появляется разметка", "Where the markup comes from"],
    about: [
      ["В самом PDF нет заголовков и абзацев, есть только буквы и их места на листе. Инструмент сравнивает размеры шрифта: крупные строки становятся заголовками, соседние собираются в абзацы, строки с точками и номерами — в списки.", "A PDF itself has no headings or paragraphs, only letters and their positions. The tool compares font sizes: large lines become headings, neighboring lines form paragraphs, and lines with bullets or numbers become lists."],
      ["Лучше всего получаются книги, статьи и отчёты в одну колонку. Таблицы и сложная вёрстка превращаются в простой текст, их нужно проверить и поправить.", "Books, articles and single-column reports work best. Tables and complex layouts turn into plain text and need a check."],
    ],
    faq: [
      { q: ["Почему инструмент пишет, что текста нет?", "Why does it say there is no text?"], a: ["Это скан: страницы в нём — фотографии. Распознавания текста на сайте нет.", "The file is a scan: its pages are photographs. This site does not recognize text in pictures."] },
      { q: ["Что такое Markdown?", "What is Markdown?"], a: ["Это обычный текст с простыми пометками: решётка для заголовка, дефис для списка. Его понимают Notion, Obsidian, GitHub и нейросети.", "Plain text with simple marks: a hash for a heading, a dash for a list. Notion, Obsidian, GitHub and AI tools understand it."] },
      { q: ["Почему вместо букв странные символы?", "Why do I see strange characters?"], a: ["В некоторых PDF шрифт сохранён без таблицы соответствия букв. Восстановить такой текст нельзя.", "Some PDFs store fonts without a character map. Such text cannot be restored."] },
    ],
  },
  "rotate-pdf": {
    howTitle: ["Как повернуть страницы PDF", "How to rotate PDF pages"],
    steps: [
      ["Откройте документ.", "Open the document."],
      ["Нажмите на страницу, чтобы повернуть её на 90°. Кнопки справа поворачивают сразу все.", "Click a page to turn it by 90°. The buttons on the right rotate all pages at once."],
      ["Нажмите «Повернуть PDF» и скачайте файл.", "Press Rotate PDF and download the file."],
    ],
    aboutTitle: ["Поворот сохраняется в файле", "The rotation is saved in the file"],
    about: [
      ["Программы для чтения PDF часто поворачивают страницу только на экране: закроете документ, и она снова ляжет на бок. Здесь новое положение записывается в сам файл, поэтому получатель увидит страницу ровно.", "PDF readers often turn a page only on screen: close the document and it lies on its side again. Here the new position is written to the file, so the recipient sees the page upright."],
      ["Качество не меняется: содержимое не перерисовывается, исправляется лишь указание, какой стороной показывать лист. Поэтому и вес остаётся почти прежним.", "Quality does not change: the content is not redrawn, only the instruction on which way up to show the sheet. That is why the file size stays almost the same."],
    ],
    faq: [
      { q: ["Можно ли повернуть только одну страницу?", "Can I rotate just one page?"], a: ["Да, нажмите на её миниатюру. Остальные не изменятся.", "Yes, click its thumbnail. The others stay as they are."] },
      { q: ["Как повернуть влево?", "How do I turn a page left?"], a: ["Нажмите на страницу три раза или поверните все влево кнопкой справа.", "Click the page three times, or turn all pages left with the button on the right."] },
      { q: ["Можно ли выровнять скан на пару градусов?", "Can I straighten a scan by a few degrees?"], a: ["Нет, PDF поддерживает поворот страницы только на 90°, 180° и 270°.", "No, PDF pages can be rotated only by 90°, 180° and 270°."] },
    ],
  },
  "page-numbers": {
    howTitle: ["Как пронумеровать страницы", "How to number pages"],
    steps: [
      ["Загрузите PDF: справа появятся настройки, слева страница с номером.", "Upload a PDF: settings appear on the right, the page with its number on the left."],
      ["Выберите угол или середину листа, вид номера, размер и цвет.", "Choose a corner or the middle of the sheet, the number style, size and color."],
      ["Нажмите «Добавить номера».", "Press Add numbers."],
    ],
    aboutTitle: ["Титульный лист и приложения", "Cover pages and appendices"],
    about: [
      ["Титул обычно не нумеруют. Поставьте «Нумеровать со страницы» 2, и первый лист останется чистым. Если на второй странице должна стоять цифра 2, укажите её в поле «Первый номер».", "Covers are usually not numbered. Set Start on page to 2 and the first sheet stays clean. If the second page should show 2, enter it in First number."],
      ["Та же настройка помогает, когда документ продолжает другой: начните, например, с 47. Вид «1 / 10» удобен для договоров, по нему сразу понятно, что ни один лист не потерян.", "The same setting helps when a document continues another one: start from 47, for example. The 1 / 10 style suits contracts, because it shows at once that no sheet is missing."],
    ],
    faq: [
      { q: ["Номер накладывается на текст. Что делать?", "The number overlaps the text. What can I do?"], a: ["Уменьшите отступ от края или выберите другой угол. Результат сразу виден на странице слева.", "Reduce the distance from the edge or pick another corner. The page on the left shows the result right away."] },
      { q: ["Можно ли убрать старые номера?", "Can I remove old numbers?"], a: ["Нет, инструмент только добавляет новые.", "No, the tool only adds new ones."] },
      { q: ["Что с перевёрнутыми страницами?", "What about rotated pages?"], a: ["Номер встанет так, как вы видите страницу на экране.", "The number follows the page the way you see it on screen."] },
      { q: ["Как добавить на страницу текст или таблицу?", "How do I add text or a table to a page?"], a: ["Откройте вкладку «Текст и таблицы», добавьте объект и перетащите его на место. Нажмите на выбранный объект ещё раз, чтобы заполнить его. Прежний текст документа так не редактируется: новые объекты ложатся поверх страницы и сохраняются картинками.", "Open the Text and tables tab, add an object and drag it into place. Click the selected object again to fill it in. This does not edit the existing document text: new objects go on top of the page and are saved as pictures."] },
    ],
  },
  "watermark-pdf": {
    howTitle: ["Как добавить водяной знак в PDF", "How to add a watermark to a PDF"],
    steps: [
      ["Откройте документ и введите текст, например «Черновик» или название компании.", "Open the document and type the text, for example Draft or your company name."],
      ["Настройте размер, цвет, угол и непрозрачность. Знак можно поставить по центру или повторить по всей странице.", "Set the size, color, angle and opacity. Place the mark in the center or repeat it across the page."],
      ["Нажмите «Добавить водяной знак».", "Press Add watermark."],
    ],
    aboutTitle: ["Чтобы знак не мешал читать", "Keep the page readable"],
    about: [
      ["Для текстовых документов хватает непрозрачности 15–25%: знак заметен, но строки под ним читаются. На фотографиях и чертежах поднимите её до 40–50%.", "For text documents, 15 to 25% opacity is enough: the mark is visible and the lines below stay readable. On photos and drawings, raise it to 40 or 50%."],
      ["Знак по центру легче закрасить, чем повторяющийся узор. Если отправляете макет или платный материал, выбирайте «По всей странице». Полной защиты не даёт ни один вариант, но копировать чужую работу становится неудобно.", "A centered mark is easier to paint over than a repeating pattern. For a mockup or paid material, choose Tiled. No option gives full protection, but it makes copying your work inconvenient."],
    ],
    faq: [
      { q: ["Можно ли поставить знак не на все страницы?", "Can I stamp only some pages?"], a: ["Да, введите номера в поле «На каких страницах», например 1, 3-5.", "Yes, enter numbers in Which pages, for example 1, 3-5."] },
      { q: ["Останется ли текст документа выделяемым?", "Does the document text stay selectable?"], a: ["Да, страницы не превращаются в картинки, знак ложится поверх.", "Yes, pages are not turned into pictures; the mark goes on top."] },
      { q: ["Можно ли сделать знак в две строки?", "Can the mark have two lines?"], a: ["Да, нажмите Enter в поле текста.", "Yes, press Enter in the text field."] },
      { q: ["Как добавить на страницу текст или таблицу?", "How do I add text or a table to a page?"], a: ["Откройте вкладку «Текст и таблицы», добавьте объект и перетащите его на место. Нажмите на выбранный объект ещё раз, чтобы заполнить его. Прежний текст документа так не редактируется: новые объекты ложатся поверх страницы и сохраняются картинками.", "Open the Text and tables tab, add an object and drag it into place. Click the selected object again to fill it in. This does not edit the existing document text: new objects go on top of the page and are saved as pictures."] },
    ],
  },
  "sign-pdf": {
    howTitle: ["Как подписать PDF", "How to sign a PDF"],
    steps: [
      ["Откройте документ и перейдите на страницу, где нужна подпись.", "Open the document and go to the page that needs a signature."],
      ["Распишитесь мышкой или пальцем, напечатайте имя либо загрузите картинку подписи.", "Sign with a mouse or finger, type your name or upload a picture of your signature."],
      ["Нажмите «Поставить на страницу» и передвиньте подпись на место. Дату, должность или таблицу добавьте на вкладке «Текст и таблицы».", "Press Place on page and move the signature into position. Add a date, job title or table on the Text and tables tab."],
    ],
    aboutTitle: ["Какую силу имеет такая подпись", "What such a signature is worth"],
    about: [
      ["Инструмент вставляет изображение подписи. Его часто хватает для внутренних бланков, заявок и согласований. Для сделок и госорганов могут требовать электронную подпись с сертификатом, это другая технология. Заранее спросите, что примет получатель.", "The tool inserts an image of a signature. That is often enough for internal forms, requests and approvals. Deals and public authorities may require a certificate-based digital signature, which is a different technology. Ask the recipient in advance what they accept."],
      ["Документ и подпись обрабатываются в браузере и никуда не отправляются. После закрытия страницы подпись не сохраняется, в следующий раз её нужно нарисовать снова.", "The document and signature are processed in your browser and are not sent anywhere. The signature is not stored after you close the page, so you draw it again next time."],
    ],
    faq: [
      { q: ["Как подписать несколько страниц?", "How do I sign several pages?"], a: ["Перелистните документ и нажмите «Поставить на страницу» ещё раз. Подписей может быть сколько угодно.", "Go to another page and press Place on page again. You can add as many as you need."] },
      { q: ["Как сделать подпись красивее?", "How do I get a neater signature?"], a: ["Распишитесь пальцем на телефоне: получается ровнее, чем мышкой.", "Sign with your finger on a phone: it comes out smoother than with a mouse."] },
      { q: ["Можно ли подписать документ, где уже есть электронная подпись?", "Can I sign a document that already has a digital signature?"], a: ["Можно, но любое изменение файла делает прежнюю электронную подпись недействительной.", "You can, but any change to the file makes the earlier digital signature invalid."] },
      { q: ["Как добавить на страницу текст или таблицу?", "How do I add text or a table to a page?"], a: ["Откройте вкладку «Текст и таблицы», добавьте объект и перетащите его на место. Нажмите на выбранный объект ещё раз, чтобы заполнить его. Прежний текст документа так не редактируется: новые объекты ложатся поверх страницы и сохраняются картинками.", "Open the Text and tables tab, add an object and drag it into place. Click the selected object again to fill it in. This does not edit the existing document text: new objects go on top of the page and are saved as pictures."] },
    ],
  },
} satisfies Record<string, ToolContent>;
