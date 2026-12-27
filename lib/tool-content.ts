import { PDF_CONTENT } from "./pdf-content";
import type { ToolSlug } from "./tools";

/** [по-русски, по-английски] */
export type T2 = [ru: string, en: string];

export interface ToolContent {
  howTitle: T2;
  steps: T2[];
  aboutTitle: T2;
  about: T2[];
  faq: { q: T2; a: T2 }[];
}

/** Тексты под инструментами. Если меняете поведение инструмента, проверьте и его описание здесь. */
export const TOOL_CONTENT: Record<ToolSlug, ToolContent> = {
  ...PDF_CONTENT,
  "compress-image": {
    howTitle: ["Как сжать изображение", "How to compress an image"],
    steps: [
      ["Добавьте файлы JPG, PNG или WebP. Можно сразу несколько.", "Add JPG, PNG or WebP files. Several at once is fine."],
      ["Выберите уровень сжатия или задайте качество ползунком.", "Pick a compression level or set the quality with the slider."],
      ["Нажмите «Сжать» и скачайте результат. На экране будет видно, насколько файлы стали легче.", "Press Compress and download the result. You will see how much lighter the files became."],
    ],
    aboutTitle: ["Какое качество выбрать", "Which quality to choose"],
    about: [
      ["Для сайта, почты и мессенджеров обычно хватает среднего уровня: на экране разница почти незаметна, а файл становится в несколько раз легче. Слабое сжатие подойдёт для печати и портфолио, сильное — когда важен каждый килобайт.", "Medium is usually enough for websites, email and messengers: the difference is hard to see on a screen, while the file gets several times lighter. Light suits print and portfolios, and Strong is for when every kilobyte counts."],
      ["JPG и WebP сжимаются за счёт мелких деталей, которые глаз почти не замечает. PNG устроен иначе: инструмент сокращает число цветов до 256 или меньше и сохраняет прозрачность. Поэтому логотипы, схемы и снимки экрана в PNG сжимаются особенно хорошо, а фотографии лучше хранить в JPG.", "JPG and WebP lose fine detail that the eye barely notices. PNG works differently: the tool reduces the number of colors to 256 or fewer and keeps transparency. That is why PNG logos, diagrams and screenshots shrink especially well, while photos are better kept as JPG."],
    ],
    faq: [
      { q: ["Изменится ли размер картинки в пикселях?", "Will the pixel dimensions change?"], a: ["Нет, меняется только вес файла. Чтобы уменьшить ширину и высоту, используйте инструмент «Изменить размер».", "No, only the file size changes. To reduce width and height, use Resize image."] },
      { q: ["Почему файл почти не стал легче?", "Why did the file barely shrink?"], a: ["Скорее всего, его уже сжимали раньше. Если новая версия получилась бы тяжелее, инструмент вернёт исходный файл без изменений.", "It was probably compressed before. If the new version would be heavier, the tool returns the original file unchanged."] },
      { q: ["Можно ли сжимать один файл несколько раз?", "Can I compress the same file repeatedly?"], a: ["Можно, но каждый раз JPG и WebP теряют немного качества. Лучше взять оригинал и сразу выбрать более сильный уровень.", "You can, but JPG and WebP lose a little quality each time. It is better to take the original and choose a stronger level."] },
    ],
  },
  "upscale-image": {
    howTitle: ["Как увеличить изображение", "How to upscale an image"],
    steps: [
      ["Загрузите одну или несколько картинок.", "Upload one or more pictures."],
      ["Выберите, во сколько раз увеличить: 2, 3 или 4. Новый размер в пикселях показан сразу.", "Choose 2, 3 or 4 times. The new pixel size is shown right away."],
      ["Оставьте включённой резкость, если картинка выглядит мягкой, и нажмите «Увеличить».", "Keep sharpening on if the picture looks soft, then press Upscale."],
    ],
    aboutTitle: ["Чего ждать от увеличения", "What to expect from upscaling"],
    about: [
      ["Инструмент добавляет пиксели, плавно рассчитывая их цвет по соседним. Картинка становится больше без «квадратиков», а резкость делает края чётче. Это полезно, когда сайт или типография требуют минимальный размер.", "The tool adds pixels and calculates their color smoothly from the neighbors. The picture gets larger without visible squares, and sharpening makes edges crisper. This helps when a website or print shop requires a minimum size."],
      ["Деталей, которых не было в исходнике, инструмент не придумывает. Смазанное лицо или нечитаемый текст чётче не станут. Чем крупнее и резче оригинал, тем лучше результат.", "The tool does not invent detail that was missing in the source. A blurry face or unreadable text will not become clear. The larger and sharper the original, the better the result."],
    ],
    faq: [
      { q: ["Какой размер нужен для печати?", "What size do I need for print?"], a: ["Для печати с плотностью 300 точек на дюйм снимок 10 × 15 см должен быть примерно 1200 × 1800 пикселей, лист A4 — 2480 × 3508.", "At 300 dots per inch, a 10 × 15 cm photo needs about 1200 × 1800 pixels, and an A4 sheet needs 2480 × 3508."] },
      { q: ["Почему появилась ошибка о слишком большой картинке?", "Why do I get an error about the picture being too large?"], a: ["Браузер ограничивает размер: до 16 384 пикселей по стороне и до 150 мегапикселей. На телефонах предел ниже. Выберите меньшее увеличение.", "Browsers limit the size to 16,384 pixels per side and 150 megapixels, and phones allow less. Choose a smaller factor."] },
      { q: ["Чем это отличается от нейросетей?", "How is this different from AI upscalers?"], a: ["Нейросеть дорисовывает правдоподобные детали, которых не было. Здесь содержание снимка не меняется, поэтому способ подходит для документов и схем.", "An AI model draws plausible details that were not there. Here the content of the picture stays the same, which suits documents and diagrams."] },
    ],
  },
  "remove-background": {
    howTitle: ["Как удалить фон", "How to remove a background"],
    steps: [
      ["Загрузите фотографию. Нейросеть сразу начнёт искать на ней главный объект.", "Upload a photo. The AI starts looking for the main object right away."],
      ["Подождите, пока идёт обработка. В первый раз загружается модель, около 56 МБ, потом она берётся из памяти браузера.", "Wait while it works. The first time it loads the model, about 56 MB, and then reuses it from the browser cache."],
      ["При желании поправьте края ластиком или кистью «Вернуть». Выберите PNG, JPG или WebP и нажмите «Скачать изображение».", "Refine the edges with Erase or Restore if you like. Choose PNG, JPG or WebP and press Download image."],
    ],
    aboutTitle: ["ИИ или «По цвету»", "AI or By color"],
    about: [
      ["Нейросеть понимает, где объект, а где всё остальное, поэтому справляется со сложным фоном: улицей, комнатой, природой. Белая рубашка на белой стене или тёмные детали внутри предмета остаются на месте. Лучше всего получаются люди, животные и отдельные предметы, снятые целиком.", "The AI understands what is the object and what is everything else, so it copes with complex backgrounds: a street, a room, nature. A white shirt against a white wall or dark details inside an object usually stay in place. People, animals and single objects shown in full work best."],
      ["Способ «По цвету» работает иначе: он убирает область одного цвета, начиная от краёв. Это быстро и точно для логотипов, подписей, печатей и схем, где нейросеть может не понять, что считать объектом.", "By color works differently: it removes an area of one color starting from the edges. It is fast and precise for logos, signatures, stamps and diagrams, where the AI may not know what counts as the object."],
    ],
    faq: [
      { q: ["Отправляется ли фото на сервер?", "Is my photo sent to a server?"], a: ["Нет. Нейросеть загружается в браузер и работает на вашем устройстве. Из интернета скачивается только сама модель.", "No. The AI model is loaded into your browser and runs on your device. Only the model itself is downloaded from the internet."] },
      { q: ["Почему обработка идёт долго?", "Why does it take a while?"], a: ["Вычисления выполняет ваше устройство. На компьютере это обычно 5–20 секунд на фото, на телефоне дольше. Для однотонного фона выберите «По цвету»: результат появится сразу.", "Your own device does the computing. On a computer it usually takes 5 to 20 seconds per photo, longer on a phone. For a solid background, choose By color and the result appears at once."] },
      { q: ["Что делать, если вырезалось лишнее?", "What if too much was removed?"], a: ["Выберите кисть «Вернуть» и проведите по нужному месту: появится исходная картинка. Остатки фона уберёт ластик. Волосы, мех и прозрачные предметы чаще других требуют доработки.", "Choose Restore and paint over the area to bring the original back. Use Erase for leftovers. Hair, fur and transparent objects need touch-ups most often."] },
      { q: ["Какой формат выбрать?", "Which format should I choose?"], a: ["PNG сохраняет прозрачность без потерь и подходит почти всегда. WebP тоже прозрачный, но легче, он удобен для сайтов. JPG выбирайте, когда нужен белый, чёрный или другой сплошной фон, например для маркетплейса.", "PNG keeps transparency without loss and suits almost any case. WebP is transparent too but lighter, which is handy for websites. Choose JPG when you need a white, black or other solid background, for example for a marketplace."] },
    ],
  },
  "compress-pdf": {
    howTitle: ["Как сжать PDF", "How to compress a PDF"],
    steps: [
      ["Добавьте один или несколько PDF. Страницы можно полистать прямо на карточке.", "Add one or more PDFs. You can flip through the pages right on the card."],
      ["Выберите уровень сжатия. При желании удалите метаданные.", "Choose a compression level. Remove metadata if you like."],
      ["Нажмите «Сжать PDF» и скачайте документ.", "Press Compress PDF and download the document."],
    ],
    aboutTitle: ["За счёт чего уменьшается файл", "What makes the file smaller"],
    about: [
      ["Больше всего места в PDF обычно занимают фотографии и сканы. Слабое сжатие уменьшает их до 150 DPI и убирает лишние данные, а страницы не трогает: текст остаётся чётким, его можно выделять и искать.", "Photos and scans usually take up most of a PDF. Light compression reduces them to 150 DPI and removes unused data without touching the pages, so text stays sharp, selectable and searchable."],
      ["Рекомендуемый (120 DPI) и максимальный (96 DPI) уровни дополнительно рисуют каждую страницу как картинку JPG и отдают вариант, который легче. Для сканов это обычно ничего не меняет, а в документе с настоящим текстом выделить его может уже не получиться. Максимальный уровень подходит, когда почта или портал строго ограничивает размер.", "The recommended (120 DPI) and maximum (96 DPI) levels also draw every page as a JPG picture and give you whichever version is lighter. For scans this usually changes nothing, but in a document with real text you may no longer be able to select it. Use the maximum level when an email service or portal has a strict size limit."],
    ],
    faq: [
      { q: ["Почему PDF почти не уменьшился?", "Why did my PDF barely shrink?"], a: ["Вероятно, в нём только текст или картинки уже сжаты. Слабый уровень также не трогает изображения в CMYK, JPEG 2000 и факсовых форматах: для них выберите рекомендуемый или максимальный.", "It probably contains only text, or its images are already compressed. The light level also skips images in CMYK, JPEG 2000 and fax formats: choose recommended or maximum for those."] },
      { q: ["Можно ли сжать PDF с паролем?", "Can I compress a password-protected PDF?"], a: ["Нет. Сначала снимите защиту в программе, где файл был создан.", "No. Remove the protection first in the program that created the file."] },
      { q: ["Что будет с электронной подписью?", "What happens to a digital signature?"], a: ["Она станет недействительной, потому что содержимое файла изменится. Подписывайте документ после сжатия.", "It becomes invalid because the file changes. Sign the document after compressing it."] },
    ],
  },
  "meme-generator": {
    howTitle: ["Как сделать мем", "How to make a meme"],
    steps: [
      ["Загрузите свою картинку.", "Upload your picture."],
      ["Введите текст сверху, снизу или в обоих местах. Он сразу появится на картинке.", "Type the top text, the bottom text or both. It appears on the picture right away."],
      ["Подберите размер и цвета, выберите формат PNG или JPG и нажмите «Создать мем».", "Adjust the size and colors, choose PNG or JPG and press Generate meme."],
    ],
    aboutTitle: ["Как сделать подпись читаемой", "How to keep captions readable"],
    about: [
      ["Классический вид мема — белые заглавные буквы с чёрной обводкой. Такая подпись видна и на светлом, и на тёмном фоне, поэтому эти настройки стоят по умолчанию. Обычно используется шрифт Impact, а если его нет на устройстве, похожий узкий шрифт.", "The classic meme look is white capital letters with a black outline. It stays readable on light and dark backgrounds, so it is the default. The font is usually Impact, or a similar narrow one if your device does not have it."],
      ["Лучше всего работают короткие фразы: сверху завязка, снизу развязка. Длинный текст сам переносится на новую строку, но закрывает больше картинки. Чтобы разбить строку в нужном месте, нажмите Enter.", "Short phrases work best: the setup at the top and the punchline at the bottom. Long text wraps by itself but covers more of the picture. Press Enter to break a line where you want."],
    ],
    faq: [
      { q: ["Останется ли на картинке логотип сервиса?", "Will the picture carry a service logo?"], a: ["Нет, на картинке будет только ваш текст.", "No, only your text is added."] },
      { q: ["Можно ли сделать несколько мемов сразу?", "Can I make several memes at once?"], a: ["Да, но подпись будет одинаковой на всех загруженных картинках. Для разных подписей обрабатывайте их по одной.", "Yes, but every uploaded picture gets the same caption. For different captions, process them one at a time."] },
      { q: ["Можно ли использовать GIF?", "Can I use a GIF?"], a: ["Можно, но анимация не сохранится: инструмент возьмёт первый кадр.", "Yes, but the animation is lost: the tool takes the first frame."] },
    ],
  },
  "photo-editor": {
    howTitle: ["Как отредактировать фото", "How to edit a photo"],
    steps: [
      ["Загрузите снимок. Изменения будут видны на нём сразу.", "Upload a photo. Changes show on it right away."],
      ["На вкладке «Цвет» выберите фильтр или настройте яркость и контраст, на вкладке «Кадр» обрежьте и поверните снимок, а на вкладке «Текст и фигуры» добавьте надписи, стрелки или таблицу.", "Pick a filter or adjust brightness and contrast on the Color tab, crop and rotate on the Frame tab, and add captions, arrows or a table on the Text, shapes tab."],
      ["Выберите PNG, JPG, WebP или PDF и нажмите «Скачать изображение».", "Choose PNG, JPG, WebP or PDF and press Download image."],
    ],
    aboutTitle: ["С чего начать обработку", "Where to start"],
    about: [
      ["Начните с яркости: снимок не должен быть ни серым, ни пересвеченным. Затем добавьте немного контраста и в конце поправьте цвет. Небольшие сдвиги в 5–15 единиц обычно выглядят естественнее, чем крайние значения.", "Start with brightness, so the photo is neither dull nor washed out. Then add a little contrast and fix the color last. Small shifts of 5 to 15 usually look more natural than extreme values."],
      ["Теплота помогает исправить освещение: снимок с синевой сделайте теплее, а с желтизной от ламп — холоднее. Фильтр и ползунки можно сочетать, например взять чёрно-белый фильтр и поднять контраст.", "Warmth helps correct the light: warm up a bluish photo and cool down one that is yellow from lamps. You can combine a filter with sliders, for example black and white with extra contrast."],
    ],
    faq: [
      { q: ["Можно ли обработать серию фото одинаково?", "Can I give a series of photos the same look?"], a: ["Да. Загрузите их вместе: фильтр и цвет применятся ко всем снимкам. Кадр у каждого свой, а надписи можно повторить на всех фото одной кнопкой.", "Yes. Upload them together: the filter and color apply to every photo. Each keeps its own frame, and one button copies captions to all of them."] },
      { q: ["Изменится ли мой исходный файл?", "Will my original file change?"], a: ["Нет, инструмент создаёт новую копию. Оригинал останется на устройстве как был.", "No, the tool creates a new copy. The original stays on your device as it was."] },
      { q: ["В каком формате сохраняется результат?", "What format is the result?"], a: ["В PNG, JPG, WebP или PDF на выбор. Для JPG, WebP и PDF можно задать качество: чем оно ниже, тем легче файл. Точный размер виден до скачивания.", "PNG, JPG, WebP or PDF, your choice. JPG, WebP and PDF have a quality setting: the lower it is, the lighter the file. You see the exact size before downloading."] },
      { q: ["Как изменить надпись?", "How do I edit a caption?"], a: ["Нажмите на неё один раз, чтобы выбрать, и ещё раз, чтобы править текст прямо на фото. Шрифт, цвет и обводка меняются на панели. Ошибочный шаг отменяет кнопка «Отменить» или Ctrl+Z.", "Click it once to select it and once more to edit the text right on the photo. The font, color and outline are in the panel. Undo or Ctrl+Z reverts a step."] },
    ],
  },
  "resize-image": {
    howTitle: ["Как изменить размер изображения", "How to resize an image"],
    steps: [
      ["Загрузите одну или несколько картинок.", "Upload one or more pictures."],
      ["В полях уже стоит исходный размер. Введите свою ширину или высоту, выберите готовый размер или процент от оригинала.", "The fields show the original size. Enter your own width or height, pick a ready size or choose a percentage."],
      ["Нажмите «Изменить размер» и скачайте файлы.", "Press Resize and download the files."],
    ],
    aboutTitle: ["Пиксели или проценты", "Pixels or percent"],
    about: [
      ["Пиксели нужны, когда размер известен заранее: например, форма на сайте принимает фото шириной 800 пикселей. Проценты удобнее, когда нужно просто уменьшить пачку разных снимков вдвое.", "Use pixels when you know the exact size, for example when a form accepts photos 800 pixels wide. Percent is handier when you just need to halve a batch of different photos."],
      ["По умолчанию пропорции сохраняются: вы задаёте одну сторону, вторая рассчитывается сама. Готовые размеры, например для YouTube или фото 3×4, имеют свои пропорции. Выберите, что делать с разницей: обрезать края, добавить поля или растянуть картинку. Результат сразу виден на превью.", "Proportions are kept by default: you set one side and the other is calculated. Ready sizes, such as YouTube or an ID photo, have their own ratio. Choose what to do with the difference: crop the edges, add margins or stretch the picture. The preview shows the result right away."],
    ],
    faq: [
      { q: ["Станет ли файл легче?", "Will the file get lighter?"], a: ["При уменьшении обычно да, и заметно: если вдвое сократить обе стороны, пикселей станет вчетверо меньше.", "Usually yes, and noticeably: halving both sides leaves a quarter of the pixels."] },
      { q: ["Потеряется ли качество?", "Will quality suffer?"], a: ["При уменьшении картинка остаётся чёткой. При увеличении она станет мягче, потому что новых деталей взять неоткуда.", "Pictures stay sharp when reduced. When enlarged they become softer, because there is no new detail to add."] },
      { q: ["Зачем настройка «Не увеличивать»?", "What is “Do not enlarge” for?"], a: ["Она помогает с разными снимками: большие уменьшатся до заданного размера, а маленькие останутся как есть.", "It helps with mixed photos: large ones shrink to the given size, and small ones stay as they are."] },
    ],
  },
  "crop-image": {
    howTitle: ["Как обрезать изображение", "How to crop an image"],
    steps: [
      ["Загрузите картинку.", "Upload a picture."],
      ["Потяните рамку за края или выберите готовые пропорции. Точные размеры можно ввести числами.", "Drag the edges of the frame or choose a ratio. You can also type exact sizes."],
      ["Нажмите «Обрезать» и скачайте результат.", "Press Crop and download the result."],
    ],
    aboutTitle: ["Какие пропорции выбрать", "Which ratio to choose"],
    about: [
      ["Квадрат 1:1 подходит для аватаров и карточек товаров, 4:5 — для вертикальных публикаций в ленте, 9:16 — для историй и коротких видео, 16:9 — для обложек видео и презентаций. Для печати фотографий 10 × 15 см берите 3:2 или 2:3.", "Square 1:1 suits avatars and product cards, 4:5 is for vertical feed posts, 9:16 for stories and short videos, and 16:9 for video covers and slides. For 10 × 15 cm photo prints, use 3:2 or 2:3."],
      ["Чтобы кадр выглядел лучше, поставьте главный предмет на пересечение линий сетки внутри рамки, а не точно в центр. Для портрета оставьте немного места в ту сторону, куда смотрит человек.", "For a better composition, place the main subject where the grid lines cross rather than in the exact center. In portraits, leave some space on the side the person is looking toward."],
    ],
    faq: [
      { q: ["Ухудшится ли качество?", "Does cropping reduce quality?"], a: ["Оставшаяся часть сохраняет исходное разрешение. Пикселей в картинке станет меньше, потому что лишнее отрезано.", "The part you keep retains its original resolution. The picture has fewer pixels because the rest is cut off."] },
      { q: ["Можно ли обрезать несколько картинок сразу?", "Can I crop several pictures at once?"], a: ["Да. У каждой своя рамка, а в свободном режиме её можно применить ко всем одной кнопкой.", "Yes. Each has its own frame, and in free mode one button applies the frame to all."] },
      { q: ["Можно ли вернуть отрезанное?", "Can I get the cropped part back?"], a: ["Из готового файла нельзя. Оригинал при этом не меняется, поэтому обрезать его можно заново.", "Not from the finished file. Your original does not change, so you can crop it again."] },
    ],
  },
  "rotate-image": {
    howTitle: ["Как повернуть изображение", "How to rotate an image"],
    steps: [
      ["Загрузите снимки.", "Upload your photos."],
      ["Поверните все сразу кнопками справа или по одному кнопкой на карточке.", "Rotate them all with the buttons on the right, or one at a time with the button on the card."],
      ["При необходимости отразите картинку и нажмите «Повернуть».", "Flip the picture if needed and press Rotate."],
    ],
    aboutTitle: ["Почему фото оказывается на боку", "Why photos end up sideways"],
    about: [
      ["Телефон часто сохраняет снимок в одном положении, а поворот записывает отдельной пометкой в файле. Одни программы её читают, другие нет, поэтому фото выглядит правильно в галерее и лежит на боку на сайте.", "Phones often save the photo in one position and record the rotation as a separate note in the file. Some programs read it and others do not, so a photo looks right in the gallery but lies on its side on a website."],
      ["Инструмент учитывает эту пометку и поворачивает сами пиксели. После сохранения снимок будет выглядеть одинаково везде. Иногда достаточно загрузить фото и сохранить его без поворота.", "The tool applies this note and turns the pixels themselves. After saving, the photo looks the same everywhere. Sometimes it is enough to upload the photo and save it without rotating."],
    ],
    faq: [
      { q: ["Чем поворот отличается от отражения?", "What is the difference between rotating and flipping?"], a: ["Поворот меняет положение картинки, как если бы вы крутили лист бумаги. Отражение показывает её как в зеркале, и текст на ней станет нечитаемым.", "Rotating turns the picture like a sheet of paper. Flipping mirrors it, so any text in it becomes unreadable."] },
      { q: ["Можно ли повернуть на произвольный угол?", "Can I rotate by any angle?"], a: ["Нет, доступны повороты на 90° и 180°. Они не добавляют пустых углов и не требуют обрезки.", "No, only 90° and 180° are available. They add no empty corners and need no cropping."] },
      { q: ["Как исправить зеркальное селфи?", "How do I fix a mirrored selfie?"], a: ["Нажмите «По горизонтали» в блоке «Отразить». Надписи и причёска окажутся на своих местах.", "Press Horizontally in the Flip section. Text and hair parting will return to the correct side."] },
    ],
  },
  "convert-to-png": {
    howTitle: ["Как преобразовать файл в PNG", "How to convert a file to PNG"],
    steps: [
      ["Добавьте картинки JPG, WebP, HEIC, GIF, AVIF или BMP. Разные форматы можно загрузить вместе.", "Add JPG, WebP, HEIC, GIF, AVIF or BMP pictures. You can mix formats."],
      ["Нажмите «Конвертировать». Настройки не нужны.", "Press Convert. There is nothing to set up."],
      ["Скачайте PNG: один файл сразу или несколько архивом.", "Download the PNG: one file directly or several as a ZIP."],
    ],
    aboutTitle: ["Когда выбирать PNG", "When to choose PNG"],
    about: [
      ["PNG сжимает картинку без потерь: её можно открывать, править и сохранять сколько угодно раз, и качество не изменится. Поэтому в нём удобно держать логотипы, схемы, снимки экрана и заготовки для дизайна. Прозрачные места остаются прозрачными.", "PNG compresses without loss: you can open, edit and save it any number of times and the quality stays the same. That makes it handy for logos, diagrams, screenshots and design drafts. Transparent areas stay transparent."],
      ["Для обычных фотографий PNG подходит хуже: файл получается в несколько раз тяжелее JPG, а на вид почти не отличается. Если снимок нужен для сайта или письма, выбирайте JPG или WebP.", "PNG is less suitable for ordinary photos: the file is several times heavier than a JPG and looks almost the same. For a website or an email, choose JPG or WebP."],
    ],
    faq: [
      { q: ["Можно ли уменьшить готовый PNG?", "Can I make the PNG smaller?"], a: ["Да, передайте его в инструмент «Сжать изображение» кнопкой на экране результата. Он сократит число цветов, и файл станет заметно легче.", "Yes, send it to Compress image with the button on the result screen. It reduces the number of colors, and the file becomes noticeably lighter."] },
      { q: ["Сохранится ли анимация?", "Is animation kept?"], a: ["Нет, из анимированного GIF или WebP берётся первый кадр.", "No, the first frame of an animated GIF or WebP is used."] },
      { q: ["Можно ли преобразовать фото с iPhone?", "Can I convert iPhone photos?"], a: ["Да, файлы HEIC поддерживаются. Некоторые новые варианты этого формата браузер может не прочитать, тогда попробуйте Safari.", "Yes, HEIC files are supported. Browsers may fail to read some newer variants of the format; try Safari in that case."] },
    ],
  },
  "convert-to-jpg": {
    howTitle: ["Как преобразовать файл в JPG", "How to convert a file to JPG"],
    steps: [
      ["Добавьте файлы PNG, WebP, HEIC, GIF, AVIF или BMP. Разные форматы можно загрузить вместе.", "Add PNG, WebP, HEIC, GIF, AVIF or BMP files. You can mix formats."],
      ["Задайте качество и цвет, который заменит прозрачные места.", "Set the quality and the color that replaces transparent areas."],
      ["Нажмите «Конвертировать» и скачайте JPG.", "Press Convert and download the JPG."],
    ],
    aboutTitle: ["Когда нужен JPG", "When you need JPG"],
    about: [
      ["JPG открывается почти на любом устройстве и принимается большинством сайтов, поэтому его часто требуют в анкетах, на госпорталах и в типографиях. iPhone по умолчанию снимает в HEIC, а картинки из интернета часто сохраняются в WebP: и то и другое поддерживают не все программы.", "JPG opens on almost any device and is accepted by most websites, so application forms, government portals and print shops often require it. iPhones shoot in HEIC by default, and pictures from the web are often saved as WebP. Not every program supports these."],
      ["Для фотографий качества 85–92% обычно достаточно. Логотипы, снимки экрана и картинки с мелким текстом лучше оставить в PNG: в JPG вокруг букв появляется заметная рябь.", "A quality of 85 to 92% is usually enough for photos. Logos, screenshots and pictures with small text are better left as PNG, because JPG adds visible noise around letters."],
    ],
    faq: [
      { q: ["Что будет с прозрачным фоном?", "What happens to a transparent background?"], a: ["JPG не поддерживает прозрачность, поэтому пустые места заполнятся выбранным цветом. По умолчанию он белый.", "JPG has no transparency, so empty areas are filled with the color you choose. It is white by default."] },
      { q: ["Почему мой HEIC не открылся?", "Why did my HEIC not open?"], a: ["Некоторые новые варианты HEIC браузеры не читают. Попробуйте Safari или отправьте фото с iPhone в формате JPG.", "Browsers cannot read some newer HEIC variants. Try Safari or export the photo from your iPhone as JPG."] },
      { q: ["Сохранится ли анимация GIF?", "Is GIF animation kept?"], a: ["Нет, JPG хранит только один кадр. Инструмент возьмёт первый.", "No, a JPG holds a single frame. The tool takes the first one."] },
    ],
  },
  "convert-from-jpg": {
    howTitle: ["Как преобразовать JPG в другой формат", "How to convert JPG to another format"],
    steps: [
      ["Загрузите файлы JPG.", "Upload JPG files."],
      ["Выберите формат: PNG, WebP, GIF или PDF, и настройте его параметры.", "Choose PNG, WebP, GIF or PDF and set its options."],
      ["Нажмите «Конвертировать» и скачайте результат.", "Press Convert and download the result."],
    ],
    aboutTitle: ["Какой формат выбрать", "Which format to choose"],
    about: [
      ["WebP подходит для сайтов: при похожем качестве он обычно легче JPG. PNG удобен, если вы собираетесь дальше редактировать картинку, потому что при повторном сохранении он не теряет качество. PDF нужен, чтобы собрать снимки в документ и отправить одним файлом.", "WebP suits websites: at similar quality it is usually lighter than JPG. PNG is handy if you plan to keep editing, because it loses nothing when saved again. PDF lets you collect photos into one document."],
      ["GIF хранит не больше 256 цветов, поэтому для обычных фотографий подходит плохо. Зато из нескольких JPG можно собрать анимацию: расположите карточки по порядку и задайте время показа кадра.", "GIF holds at most 256 colors, so it is a poor choice for regular photos. But you can build an animation from several JPGs: arrange the cards in order and set the frame duration."],
    ],
    faq: [
      { q: ["Станет ли фото лучше в PNG?", "Will the photo look better as PNG?"], a: ["Нет. PNG сохранит то, что есть в JPG, но не вернёт потерянные детали. Файл при этом станет тяжелее.", "No. PNG keeps what the JPG contains but cannot restore lost detail. The file also gets larger."] },
      { q: ["Появится ли прозрачный фон?", "Will the background become transparent?"], a: ["Нет, сама смена формата фон не убирает. Для этого есть инструмент «Удалить фон».", "No, changing the format does not remove the background. Use Remove background for that."] },
      { q: ["Почему не сохраняется WebP?", "Why does WebP fail to save?"], a: ["Некоторые версии Safari не умеют создавать WebP. Выберите PNG или откройте сайт в другом браузере.", "Some versions of Safari cannot create WebP. Choose PNG or open the site in another browser."] },
    ],
  },
  "html-to-image": {
    howTitle: ["Как превратить HTML или текст в картинку", "How to turn HTML or text into a picture"],
    steps: [
      ["Выберите режим «HTML» или «Текст» и вставьте содержимое.", "Choose HTML or Text and paste your content."],
      ["Задайте ширину, чёткость, фон и формат. Результат виден сразу под полем ввода.", "Set the width, resolution, background and format. The result shows right below the input."],
      ["Нажмите «Создать изображение» и скачайте файл.", "Press Create image and download the file."],
    ],
    aboutTitle: ["Для чего это нужно", "What it is good for"],
    about: [
      ["Режим текста пригодится для цитат, объявлений и заметок, которые нужно отправить картинкой. Режим HTML удобен для карточек, таблиц, превью статей и фрагментов писем: оформление задаётся обычным CSS.", "Text mode is useful for quotes, announcements and notes you want to share as a picture. HTML mode suits cards, tables, article previews and email fragments, styled with regular CSS."],
      ["Высота рассчитывается по содержимому, поэтому задавать нужно только ширину. Для экранов с высокой плотностью и печати выберите чёткость 2× или 3×: вёрстка не изменится, а пикселей станет больше.", "The height follows the content, so you only set the width. For high-density screens and print, choose 2× or 3×: the layout stays the same but has more pixels."],
    ],
    faq: [
      { q: ["Почему не видны картинки по ссылкам?", "Why are linked images missing?"], a: ["Инструмент ничего не загружает из интернета. Вставьте изображения прямо в код в виде data:-адресов.", "The tool loads nothing from the internet. Embed images in the code as data: URLs."] },
      { q: ["Работает ли JavaScript?", "Does JavaScript run?"], a: ["Нет, скрипты удаляются. Отображаются только HTML и CSS.", "No, scripts are removed. Only HTML and CSS are rendered."] },
      { q: ["Можно ли сделать снимок сайта по адресу?", "Can I capture a website by its address?"], a: ["Нет, адрес страницы не подойдёт. Нужно вставить сам HTML-код.", "No, a page address will not work. You need to paste the HTML itself."] },
    ],
  },
  "images-to-pdf": {
    howTitle: ["Как собрать изображения в PDF", "How to turn images into a PDF"],
    steps: [
      ["Добавьте фото или сканы: JPG, PNG, WebP, HEIC и другие.", "Add photos or scans: JPG, PNG, WebP, HEIC and others."],
      ["Перетащите карточки в нужном порядке. Каждая станет страницей.", "Drag the cards into order. Each becomes a page."],
      ["Выберите размер, ориентацию и поля, затем нажмите «Создать PDF».", "Choose the page size, orientation and margins, then press Create PDF."],
    ],
    aboutTitle: ["Как подготовить документ", "How to prepare a document"],
    about: [
      ["Для бумаг, которые будут печатать, выбирайте A4 и узкие поля. При автоматической ориентации горизонтальные снимки попадут на альбомные страницы, а вертикальные — на книжные. Вариант «По картинке» подойдёт для альбома или портфолио: страница примет размер снимка.", "For papers that will be printed, choose A4 with small margins. With automatic orientation, horizontal photos go on landscape pages and vertical ones on portrait pages. Fit image suits an album or portfolio: the page takes the size of the photo."],
      ["Фотографируйте документы при ровном свете и строго сверху. Лишние края заранее уберите инструментом «Обрезать изображение». Если PDF получился тяжёлым, уменьшите его в инструменте «Сжать PDF».", "Photograph documents in even light from directly above. Trim extra edges beforehand with Crop image. If the PDF turns out heavy, reduce it with Compress PDF."],
    ],
    faq: [
      { q: ["Можно ли сделать отдельный PDF для каждой картинки?", "Can I make a separate PDF for each image?"], a: ["Да. Снимите галочку «Собрать все картинки в один PDF», и файлы скачаются ZIP-архивом.", "Yes. Untick “Merge all images into one PDF”, and the files download as a ZIP."] },
      { q: ["Можно ли будет искать текст в скане?", "Will text in a scan be searchable?"], a: ["Нет, страницы останутся изображениями. Инструмент не распознаёт текст.", "No, the pages remain images. The tool does not recognize text."] },
      { q: ["Сколько картинок можно добавить?", "How many images can I add?"], a: ["Сервис не ограничивает число. Предел зависит от памяти устройства: на телефоне большие альбомы лучше собирать частями.", "We set no limit. It depends on your device's memory, so build large albums in parts on a phone."] },
    ],
  },
  "watermark-image": {
    howTitle: ["Как добавить водяной знак", "How to add a watermark"],
    steps: [
      ["Загрузите одну или несколько картинок.", "Upload one or more pictures."],
      ["Введите текст или выберите файл логотипа.", "Type the text or choose a logo file."],
      ["Настройте положение, размер, прозрачность и наклон, затем нажмите «Добавить водяной знак».", "Set the position, size, opacity and rotation, then press Add watermark."],
    ],
    aboutTitle: ["Как защитить снимок и не испортить его", "How to protect a photo without spoiling it"],
    about: [
      ["Небольшая подпись в углу выглядит аккуратно, но её легко отрезать. Мозаика на всю картинку защищает надёжнее и подходит для примеров работ, которые вы показываете до оплаты. Для мозаики обычно хватает непрозрачности 15–30%.", "A small mark in the corner looks neat but is easy to crop out. Tiling over the whole picture protects better and suits previews you show before payment. An opacity of 15 to 30% is usually enough for tiles."],
      ["Размер знака считается от размера снимка, поэтому в серии с разными разрешениями он выглядит одинаково. Для логотипа лучше взять PNG с прозрачным фоном: иначе вокруг него будет прямоугольник.", "The mark is sized relative to the photo, so it looks consistent across a series with different resolutions. For a logo, use a PNG with a transparent background, otherwise a rectangle will surround it."],
    ],
    faq: [
      { q: ["Можно ли потом убрать водяной знак?", "Can the watermark be removed later?"], a: ["Он становится частью картинки, поэтому храните оригинал без знака.", "It becomes part of the picture, so keep the original without it."] },
      { q: ["Гарантирует ли знак защиту от копирования?", "Does it guarantee protection from copying?"], a: ["Нет, но он показывает автора и усложняет использование снимка без разрешения.", "No, but it shows who the author is and makes unauthorized use harder."] },
      { q: ["Можно ли поставить знак сразу на много фото?", "Can I mark many photos at once?"], a: ["Да. Загрузите все снимки вместе: настройки применятся к каждому, а результат скачается архивом.", "Yes. Upload them together: the settings apply to each, and the result downloads as a ZIP."] },
    ],
  },
  "blur-image": {
    howTitle: ["Как размыть лицо или область на фото", "How to blur a face or area in a photo"],
    steps: [
      ["Загрузите картинку.", "Upload a picture."],
      ["Обведите мышью или пальцем всё, что нужно скрыть. Области можно двигать и растягивать.", "Drag with a mouse or finger over everything you want to hide. Areas can be moved and resized."],
      ["Выберите размытие или пиксели, задайте силу и нажмите «Размыть».", "Choose blur or pixelate, set the strength and press Blur."],
    ],
    aboutTitle: ["Что стоит скрывать", "What to hide"],
    about: [
      ["Перед публикацией проверьте, нет ли на снимке лиц посторонних людей, номеров машин, адресов, штрихкодов, билетов, банковских карт и экранов с перепиской. Обратите внимание на отражения в стёклах и зеркалах.", "Before publishing, check the photo for strangers' faces, license plates, addresses, barcodes, tickets, bank cards and screens with messages. Look at reflections in glass and mirrors too."],
      ["Для лиц обычно хватает средней силы и овальной формы. Для текста и цифр ставьте силу ближе к максимуму и берите область с запасом: слабо размытый короткий номер иногда можно восстановить. Самые важные данные надёжнее обрезать совсем.", "Medium strength and an oval shape are usually enough for faces. For text and numbers, set the strength close to maximum and select a wider area: a lightly blurred short number can sometimes be recovered. It is safer to crop out the most sensitive data."],
    ],
    faq: [
      { q: ["Находит ли инструмент лица сам?", "Does the tool find faces by itself?"], a: ["Нет, области нужно выделить вручную. Зато так можно скрыть что угодно, не только лица.", "No, you select areas by hand. This way you can hide anything, not just faces."] },
      { q: ["Можно ли убрать размытие из готового файла?", "Can the blur be removed from the saved file?"], a: ["Исходных пикселей в нём нет, отменить размытие нельзя. Но при слабой силе содержимое можно угадать, поэтому не экономьте на ней.", "The original pixels are not in it, so the blur cannot be undone. With low strength the content may still be guessed, so set it high."] },
      { q: ["Видит ли кто-нибудь мои фото?", "Does anyone see my photos?"], a: ["Нет. Снимок обрабатывается в вашем браузере и не отправляется на сервер.", "No. The photo is processed in your browser and is not sent to a server."] },
    ],
  },
};
