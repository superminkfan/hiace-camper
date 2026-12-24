# Карта кода Hiace

Точки входа проверены для [src/014](src/014/). Для новой итерации подставьте её номер. Быстрый поиск по имени функции, например `rg -n 'function (positionFor|lie)\(' src/014/controls.js`.

## Сборка и сцена

- [build.py](build.py) подставляет код в [index.html](src/014/index.html). Здесь же находятся стили, разметка и идентификаторы элементов. Порядок выполнения важен. После Three.js и галереи один скрипт объединяет `model.js → powertrain.js → suspension.js → chassis.js → controls.js`. Имена в общей области видимости.
- [gallery.js](src/014/gallery.js) получает массив из [каталога](data/photos.json). Номер фото начинается с 1, аргумент `choose(i)` с 0. Ключ `--public` подставляет карточки без доступа к файлам WebP. Этот вариант доступен только для отдельного черновика.
- [model.js](src/014/model.js) создаёт `scene`, `camera`, `renderer`, кузов `van`, интерьер `inside` и группы `day`, `night`, `bunk`. Мировые единицы — метры. +Z вперёд по ходу движения, +X влево, +Y вверх. У фигур `makeSleeper` локальные размеры в сантиметрах.
- [controls.js](src/014/controls.js) связывает ввод, состояние и камеру. Ищите `views`, `alternates`, `preset` и `refresh`. Вызов `drawAgain` назначает кадр, `step` приближает `state` к `goal`, `stage` обновляет сцену. В конце файла разбирается начальный `location.hash`.

## Где искать изменение

В таблице имена без файла относятся к `controls.js`. Последний столбец указывает на сценарий в [tests](tests/), который изначально проверял эту функцию.

| Задача | Имена для поиска | Сценарий |
| --- | --- | --- |
| Кухня и шторки | `model.js` — `setLeaf`, `placeCurtains` | `view.cjs` и `verify.cjs` |
| Сиденья | `places`, `sit`, `drawPins` | 003 |
| Сон и зазоры | `beds`, `positionFor`, `lie`, `bedSection`, в модели `bunk`, `folded` | 004 |
| Фигуры, рост | `openFit`, `arrangePeople`, `updateFit`, в модели `makeSleeper` | 005 |
| Прогулка, чертежи | `special6`, `tickWalk`, `drawWalk`, `sheetSpec`, `tapSheet`, `drawSheet` | 006 |
| Свет, стоянка | `applyWeather7`, `syncCamp7`, `boundaries7`, `drawPlot7` | 007 |
| Фон, маркиза, полки | `landscape7`, `changeShade8`, `foldLoft8`, в модели `unfold` | 008 |
| Климат, обдув | `climate9`, `scene9`, `tubes`, `windField`, `rearHeating` | 009, 011 |
| Двигатель | [powertrain.js](src/014/powertrain.js) — `powertrain10`, `calcDrive10`, `dieselCut` | 010 |
| Подвеска | [suspension.js](src/014/suspension.js) — `suspension12`, `solveFront`, `rearPose` | 012 |
| Руль и тормоза | [chassis.js](src/014/chassis.js) — `chassis13`, `steering`, `brakes`, `frontBrake`, `rearBrake` | 013 |
| Карточка осмотра | В HTML `card14`, `index14`. В `climate9` ищите `toggleSection`, `inspection`, `order`, `focusMechanism` | 014 |

## Проверки

`node tests/014.cjs preview/Hiace-014-public.html` проверяет в автономном браузере только техническую сцену. Нужен Playwright для Node.js и Chrome на macOS или Chromium на других системах. Для снимков добавьте путь к отдельной временной папке последним аргументом. Подробности есть в [заметке 014](docs/014.md).

Старые сценарии могут ожидать прежнюю разметку. Сверяйте селекторы и проверяйте затронутый режим отдельно. `--action check` сравнивает байты полного выпуска с повторной сборкой.
