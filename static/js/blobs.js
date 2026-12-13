// === Ambient Blobs ===
// Блобы берут цвета от текущего --accent, создавая гармоничную палитру
function startBlobAnimation() {
    const blobs = document.querySelectorAll('.blob');
    if (!blobs.length) return;

    function randomBetween(min, max) {
        return Math.random() * (max - min) + min;
    }

    function animateBlob(blob) {
        // Случайная позиция (допускаем выход за границы для мягкости)
        const x = randomBetween(-15, 85);
        const y = randomBetween(-15, 85);

        // Случайный размер
        const size = randomBetween(30, 60);

        // Случайная длительность перехода
        const duration = randomBetween(10, 18);

        // Читаем текущий акцентный цвет из CSS-переменной
        const rootStyles = getComputedStyle(document.documentElement);
        const accent = rootStyles.getPropertyValue('--accent').trim();

        // Парсим HSL и создаем вариации вокруг акцента
        // Если --accent ещё не установлен как hsl, fallback на фиксированные оттенки
        let hue = 210; // дефолтный синий
        const hslMatch = accent.match(/hsl\((\d+)/);
        if (hslMatch) {
            hue = parseInt(hslMatch[1], 10);
        }

        // Сдвигаем hue каждого блоба относительно акцента
        const blobHue = (hue + randomBetween(-60, 60) + 360) % 360;
        const color = `hsl(${blobHue}, 70%, 55%)`;

        // Применяем стили — CSS transition делает магию плавности
        blob.style.transition = `all ${duration}s ease-in-out`;
        blob.style.left = `${x}vw`;
        blob.style.top = `${y}vh`;
        blob.style.width = `${size}vmin`;
        blob.style.height = `${size}vmin`;
        blob.style.backgroundColor = color;

        // Планируем следующее движение
        setTimeout(() => animateBlob(blob), duration * 1000);
    }

    // Запускаем с небольшой задержкой между блобами, чтобы не двигались синхронно
    blobs.forEach((blob, index) => {
        setTimeout(() => animateBlob(blob), index * 1500);
    });
}

// Запуск после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    startBlobAnimation();
});
