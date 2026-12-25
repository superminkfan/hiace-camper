# Карта кода Hiace

Пути приведены для [src/015](src/015/). При правке берите свою копию. Например, `rg -n 'function (positionFor|lie)\(' src/015/controls/sleep.js`.

## Сборка

- [index.html](src/015/index.html) задаёт порядок [стилей](src/015/styles/) и [разметки](src/015/markup/). Здесь остаются три подписи версии, которые меняет `--action start`.
- [controls.js](src/015/controls.js) задаёт порядок [логики](src/015/controls/) и границы замыкания `climate9`. Файлы [tech/](src/015/controls/tech/) используют локальные переменные этого замыкания.
- [build.py](build.py) заменяет строку `/* @include controls/sleep.js */`, `/* @include styles/sleep.css */` или `<!-- @include markup/sleep.html -->` содержимым файла. Добавляйте вставку один раз в нужный входной файл. Вложенных вставок нет.
- После Three.js и [галереи](src/015/gallery.js) в одном скрипте идут `model.js → powertrain.js → suspension.js → chassis.js → controls.js`. Сохраняйте порядок и общую область видимости. В [каталоге фото](data/photos.json) номера с 1, в `choose(i)` индексы с 0.
- [model.js](src/015/model.js) создаёт сцену, камеру, кузов `van` и интерьер `inside`. Единицы — метры, +Z вперёд, +X влево, +Y вверх. У фигур `makeSleeper` локальные размеры в сантиметрах.

## Поиск по задаче

В столбце JS имена без расширения относятся к `controls/*.js`, в столбце интерфейса — к `markup/*.html` или `styles/*.css`. Номер теста указывает на исходный сценарий `tests/NNN.cjs`. У старых сценариев могут отличаться селекторы.

| Задача | JS | Интерфейс | Тест |
| --- | --- | --- | --- |
| Запуск, прямые ссылки, режимы | `startup`, `modes` | `modes`, `base`, `header-actions` | 015 |
| Камера, ввод, зеркала | `camera`, `input`, `mirrors` | `tools` | 015 |
| Кухня и шторки | `model.js` — `setLeaf`, `placeCurtains` | `tools`, `modes` | 015 |
| Места | `views-seats` | `seats` | 003 |
| Сон и зазоры | `sleep`, `modes` | `sleep` | 004 |
| Рост, сравнение постелей | `sleep-people`, `sleep-comparison` | `sleep-people` | 005 |
| Прогулка, полки | `fullscreen`, `walk-places`, `walk-actions`, `walk-movement`, `walk-input` | `fullscreen`, `walk-dialogs` | 006, 008 |
| Чертежи, замеры | `drawings`, `measurements` | `fullscreen`, `measurements` | 006 |
| Свет, фон, стоянка | `lighting`, `weather`, `terrain`, `landscape`, `camp-gear`, `camp-plan`, `awning` | `camp`, `awning` | 007, 008 |
| Климат, обдув | `tech/heat-exchangers`, `tech/climate`, `tech/pipes`, `tech/airflow` | `climate`, `climate-help`, `airflow` | 009, 011 |
| Двигатель | `powertrain.js`, `engine-mount`, `tech/drive` | `drive` | 010 |
| Подвеска, руль, тормоза | `suspension.js`, `chassis.js` | `suspension`, `chassis` | 012, 013 |
| Карточка и оглавление | `tech/inspection`, `tech/sections` | `inspection`, `inspection-list`, `tech-tabs` | 014 |
| Техническая сцена | `tech/scene`, `tech/shell`, `tech/layers`, `tech/refresh`, `tech/camera`, `tech/render`, `tech/input` | `tech`, `tech-view` | 014 |

## Проверки

[Команды для 015](docs/015.md#проверки). Сравнение сборок выполняет Python. Для браузерных тестов нужны Playwright для Node.js и Chrome на macOS или Chromium на других системах. `--action check` проверяет побайтовое совпадение полного выпуска с повторной сборкой.
