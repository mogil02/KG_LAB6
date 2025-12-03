class ImageProcessor {
    constructor() {
        this.originalCanvas = document.getElementById('originalCanvas');
        this.processedCanvas = document.getElementById('processedCanvas');
        this.originalCtx = this.originalCanvas.getContext('2d');
        this.processedCtx = this.processedCanvas.getContext('2d');
        
        this.originalImage = null;
        this.currentImage = null;
        this.originalImageData = null;
        this.currentImageData = null;
        
        this.statusElement = document.getElementById('status');
        this.originalInfo = document.getElementById('originalInfo');
        this.processedInfo = document.getElementById('processedInfo');
        
        this.createEmptyImage();
    }
    
    // ==================== ЗАГРУЗКА ИЗОБРАЖЕНИЙ ====================
    
    loadUserImage() {
        const fileInput = document.getElementById('imageUpload');
        if (!fileInput.files[0]) {
            this.updateStatus('Ошибка: выберите файл изображения!');
            return;
        }
        
        const file = fileInput.files[0];
        const reader = new FileReader();
        
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                this.setImageAsCurrent(img);
                this.updateStatus(`Загружено изображение: ${file.name} (${img.width}×${img.height})`);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
    
    setImageAsCurrent(img) {
        // Устанавливаем размер canvas по размеру изображения
        this.originalCanvas.width = this.processedCanvas.width = img.width;
        this.originalCanvas.height = this.processedCanvas.height = img.height;
        
        // Отображаем оригинал
        this.originalCtx.drawImage(img, 0, 0);
        this.currentImage = img;
        this.processedCtx.drawImage(img, 0, 0);
        
        // Сохраняем ImageData
        this.originalImageData = this.originalCtx.getImageData(0, 0, this.originalCanvas.width, this.originalCanvas.height);
        this.currentImageData = this.processedCtx.getImageData(0, 0, this.processedCanvas.width, this.processedCanvas.height);
        
        this.updateImageInfo();
    }
    
    createEmptyImage() {
        // Создаем простое серое изображение 400x300
        const width = 400;
        const height = 300;
        
        this.originalCanvas.width = this.processedCanvas.width = width;
        this.originalCanvas.height = this.processedCanvas.height = height;
        
        // Заполняем серым цветом
        this.originalCtx.fillStyle = '#808080';
        this.originalCtx.fillRect(0, 0, width, height);
        this.processedCtx.fillStyle = '#808080';
        this.processedCtx.fillRect(0, 0, width, height);
        
        // Добавляем текст
        this.originalCtx.fillStyle = '#000000';
        this.originalCtx.font = '20px Arial';
        this.originalCtx.textAlign = 'center';
        this.originalCtx.textBaseline = 'middle';
        this.originalCtx.fillText('Загрузите изображение', width / 2, height / 2);
        
        // Копируем то же на processed canvas
        this.processedCtx.fillStyle = '#000000';
        this.processedCtx.font = '20px Arial';
        this.processedCtx.textAlign = 'center';
        this.processedCtx.textBaseline = 'middle';
        this.processedCtx.fillText('Загрузите изображение', width / 2, height / 2);
        
        // Сохраняем ImageData
        this.originalImageData = this.originalCtx.getImageData(0, 0, width, height);
        this.currentImageData = this.processedCtx.getImageData(0, 0, width, height);
        
        this.updateImageInfo();
        this.updateStatus('Готов к работе. Загрузите изображение.');
    }
    
    // ==================== НАЛОЖЕНИЕ ШУМА ====================
    
    addNoise(noiseType) {
        if (!this.currentImageData || !this.originalImageData) {
            this.updateStatus('Ошибка: сначала загрузите изображение!');
            return;
        }
        
        // Копируем оригинальное изображение для добавления шума
        this.resetToOriginal();
        const data = this.currentImageData.data;
        const width = this.currentImageData.width;
        const height = this.currentImageData.height;
        
        if (noiseType === 'points') {
            const pointsCount = this.currentImageData.width * this.currentImageData.height / 2;
            // Точечный шум:
            for (let i = 0; i < pointsCount; i++) {
                const x = Math.floor(Math.random() * width);
                const y = Math.floor(Math.random() * height);
                const index = (y * width + x) * 4;
                
                // Случайный цвет
                data[index] = Math.floor(Math.random() * 256);     // B
                data[index + 1] = Math.floor(Math.random() * 256); // G
                data[index + 2] = Math.floor(Math.random() * 256); // R
            }
            this.updateStatus('Добавлен точечный шум');
        } 
        else if (noiseType === 'lines') {
            const pointsLines = this.currentImageData.height / 4;
            // Линейный шум: случайные горизонтальные линии
            for (let i = 0; i < pointsLines; i++) {
                const y = Math.floor(Math.random() * height);
                const colorR = Math.floor(Math.random() * 256);
                const colorG = Math.floor(Math.random() * 256);
                const colorB = Math.floor(Math.random() * 256);
                
                for (let x = 0; x < width; x++) {
                    const index = (y * width + x) * 4;
                    data[index] = colorB;     // B
                    data[index + 1] = colorG; // G
                    data[index + 2] = colorR; // R
                }
            }
            this.updateStatus('Добавлен линейный шум');
        } 
        else if (noiseType === 'circles') {
            // Шум окружностями: концентрические белые окружности
            const centerX = Math.floor(width / 2);
            const centerY = Math.floor(height / 2);
            const maxRadius = Math.min(width, height) / 2;
            
            // Рисуем концентрические окружности с шагом 10 пикселей
            for (let r = 5; r < maxRadius; r += 10) {
                // Проходим по всем углам от 0 до 360 градусов с шагом 2 градуса
                for (let angle = 0; angle < 360; angle += 2) {
                    const rad = angle * Math.PI / 180;
                    const x = Math.floor(centerX + r * Math.cos(rad));
                    const y = Math.floor(centerY + r * Math.sin(rad));
                    
                    if (x >= 0 && x < width && y >= 0 && y < height) {
                        const index = (y * width + x) * 4;
                        // Белый цвет
                        data[index] = 255;     // B
                        data[index + 1] = 255; // G
                        data[index + 2] = 255; // R
                    }
                }
            }
            this.updateStatus('Добавлен шум окружностями (концентрические белые окружности)');
        }
        
        this.updateProcessedCanvas();
    }
    
    // ==================== ФИЛЬТРЫ ШУМОПОДАВЛЕНИЯ ====================
    
    applyUniformFilter() {
        const size = parseInt(document.getElementById('filterSize').value);
        this.applyUniformFilterWithSize(size);
    }
    
    applyUniformFilterWithSize(size) {
        if (!this.currentImageData || !this.originalImageData) {
            this.updateStatus('Ошибка: сначала загрузите изображение!');
            return;
        }
        
        const data = this.currentImageData.data;
        const width = this.currentImageData.width;
        const height = this.currentImageData.height;
        const half = Math.floor(size / 2);
        const weight = 1.0 / (size * size);
        
        // Создаем массив для результата
        const resultData = new Uint8ClampedArray(data.length);
        
        // Обрабатываем только внутреннюю область (исключаем границы)
        for (let y = half; y < height - half; y++) {
            for (let x = half; x < width - half; x++) {
                let sumB = 0, sumG = 0, sumR = 0;
                
                // Проходим по всем пикселям в окрестности size x size
                for (let ky = -half; ky <= half; ky++) {
                    for (let kx = -half; kx <= half; kx++) {
                        const index = ((y + ky) * width + (x + kx)) * 4;
                        sumB += data[index] * weight;     // B
                        sumG += data[index + 1] * weight; // G
                        sumR += data[index + 2] * weight; // R
                    }
                }
                
                const resultIndex = (y * width + x) * 4;
                resultData[resultIndex] = this.clamp(sumB);     // B
                resultData[resultIndex + 1] = this.clamp(sumG); // G
                resultData[resultIndex + 2] = this.clamp(sumR); // R
                resultData[resultIndex + 3] = 255; // Alpha
            }
        }
        
        // Обрабатываем границы - просто копируем исходные значения
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (y < half || y >= height - half || x < half || x >= width - half) {
                    const index = (y * width + x) * 4;
                    const srcIndex = index;
                    resultData[index] = data[srcIndex];
                    resultData[index + 1] = data[srcIndex + 1];
                    resultData[index + 2] = data[srcIndex + 2];
                    resultData[index + 3] = 255;
                }
            }
        }
        
        this.currentImageData = new ImageData(resultData, width, height);
        this.updateProcessedCanvas();
        this.updateStatus(`Применен равномерный фильтр ${size}×${size}`);
    }
    
    applyMedianFilter() {
        const size = parseInt(document.getElementById('filterSize').value);
        this.applyMedianFilterWithSize(size);
    }
    
    applyMedianFilterWithSize(size) {
        if (!this.currentImageData || !this.originalImageData) {
            this.updateStatus('Ошибка: сначала загрузите изображение!');
            return;
        }
        
        const data = this.currentImageData.data;
        const width = this.currentImageData.width;
        const height = this.currentImageData.height;
        const half = Math.floor(size / 2);
        
        // Создаем массив для результата
        const resultData = new Uint8ClampedArray(data.length);
        
        // Обрабатываем только внутреннюю область
        for (let y = half; y < height - half; y++) {
            for (let x = half; x < width - half; x++) {
                const valuesB = [];
                const valuesG = [];
                const valuesR = [];
                
                // Собираем все пиксели из окрестности size x size
                for (let ky = -half; ky <= half; ky++) {
                    for (let kx = -half; kx <= half; kx++) {
                        const index = ((y + ky) * width + (x + kx)) * 4;
                        valuesB.push(data[index]);     // B
                        valuesG.push(data[index + 1]); // G
                        valuesR.push(data[index + 2]); // R
                    }
                }
                
                // Сортируем значения
                valuesB.sort((a, b) => a - b);
                valuesG.sort((a, b) => a - b);
                valuesR.sort((a, b) => a - b);
                
                // Вычисляем индекс медианного элемента
                const medianIndex = Math.floor(valuesB.length / 2);
                
                const resultIndex = (y * width + x) * 4;
                resultData[resultIndex] = valuesB[medianIndex];     // B
                resultData[resultIndex + 1] = valuesG[medianIndex]; // G
                resultData[resultIndex + 2] = valuesR[medianIndex]; // R
                resultData[resultIndex + 3] = 255; // Alpha
            }
        }
        
        // Обрабатываем границы - просто копируем исходные значения
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (y < half || y >= height - half || x < half || x >= width - half) {
                    const index = (y * width + x) * 4;
                    const srcIndex = index;
                    resultData[index] = data[srcIndex];
                    resultData[index + 1] = data[srcIndex + 1];
                    resultData[index + 2] = data[srcIndex + 2];
                    resultData[index + 3] = 255;
                }
            }
        }
        
        this.currentImageData = new ImageData(resultData, width, height);
        this.updateProcessedCanvas();
        this.updateStatus(`Применен медианный фильтр ${size}×${size}`);
    }
    
    // ==================== МЕТОДЫ ПОВЫШЕНИЯ РЕЗКОСТИ ====================
    
    applySharpenLaplacian() {
        if (!this.currentImageData || !this.originalImageData) {
            this.updateStatus('Ошибка: сначала загрузите изображение!');
            return;
        }
        
        const data = this.currentImageData.data;
        const width = this.currentImageData.width;
        const height = this.currentImageData.height;
        const strength = 1.0;
        
        // Создаем массив для результата
        const resultData = new Uint8ClampedArray(data.length);
        
        // Обрабатываем только внутреннюю область (исключаем границы в 1 пиксель)
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                let sumB = 0, sumG = 0, sumR = 0;
                
                // Проходим по ядру 3x3
                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        let weight = 0;
                        
                        // Центральный элемент усиливается
                        if (ky === 0 && kx === 0) {
                            weight = 4 + strength; // Усиление центра
                        }
                        // Соседние по вертикали и горизонтали вычитаются
                        else if (Math.abs(ky) + Math.abs(kx) === 1) {
                            weight = -1; // Отрицательные веса
                        }
                        // Угловые элементы игнорируются (вес = 0)
                        
                        const index = ((y + ky) * width + (x + kx)) * 4;
                        sumB += data[index] * weight;     // B
                        sumG += data[index + 1] * weight; // G
                        sumR += data[index + 2] * weight; // R
                    }
                }
                
                const resultIndex = (y * width + x) * 4;
                resultData[resultIndex] = this.clamp(sumB);     // B
                resultData[resultIndex + 1] = this.clamp(sumG); // G
                resultData[resultIndex + 2] = this.clamp(sumR); // R
                resultData[resultIndex + 3] = 255; // Alpha
            }
        }
        
        // Обрабатываем границы - просто копируем исходные значения
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (y < 1 || y >= height - 1 || x < 1 || x >= width - 1) {
                    const index = (y * width + x) * 4;
                    const srcIndex = index;
                    resultData[index] = data[srcIndex];
                    resultData[index + 1] = data[srcIndex + 1];
                    resultData[index + 2] = data[srcIndex + 2];
                    resultData[index + 3] = 255;
                }
            }
        }
        
        this.currentImageData = new ImageData(resultData, width, height);
        this.updateProcessedCanvas();
        this.updateStatus('Применен метод повышения резкости: Лапласиан');
    }
    
    applyUnsharpMask() {
        if (!this.currentImageData || !this.originalImageData) {
            this.updateStatus('Ошибка: сначала загрузите изображение!');
            return;
        }
        
        const data = this.currentImageData.data;
        const width = this.currentImageData.width;
        const height = this.currentImageData.height;
        
        // ШАГ 1: СОЗДАЕМ РАЗМЫТУЮ КОПИЮ ИЗОБРАЖЕНИЯ
        const size = 5;
        const half = Math.floor(size / 2);
        const weight = 1.0 / (size * size);
        
        const blurredData = new Uint8ClampedArray(data.length);
        
        // Применяем равномерный фильтр для размытия
        for (let y = half; y < height - half; y++) {
            for (let x = half; x < width - half; x++) {
                let sumB = 0, sumG = 0, sumR = 0;
                
                // Усредняем пиксели в окрестности
                for (let ky = -half; ky <= half; ky++) {
                    for (let kx = -half; kx <= half; kx++) {
                        const index = ((y + ky) * width + (x + kx)) * 4;
                        sumB += data[index] * weight;     // B
                        sumG += data[index + 1] * weight; // G
                        sumR += data[index + 2] * weight; // R
                    }
                }
                
                const resultIndex = (y * width + x) * 4;
                blurredData[resultIndex] = this.clamp(sumB);     // B
                blurredData[resultIndex + 1] = this.clamp(sumG); // G
                blurredData[resultIndex + 2] = this.clamp(sumR); // R
                blurredData[resultIndex + 3] = 255; // Alpha
            }
        }
        
        // Обрабатываем границы размытого изображения
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (y < half || y >= height - half || x < half || x >= width - half) {
                    const index = (y * width + x) * 4;
                    blurredData[index] = data[index];
                    blurredData[index + 1] = data[index + 1];
                    blurredData[index + 2] = data[index + 2];
                    blurredData[index + 3] = 255;
                }
            }
        }
        
        // ШАГ 2: СОЗДАЕМ МАСКУ (РАЗНИЦА МЕЖДУ ОРИГИНАЛОМ И РАЗМЫТЫМ)
        const maskData = new Uint8ClampedArray(data.length);
        
        for (let i = 0; i < data.length; i += 4) {
            maskData[i] = this.clamp(data[i] - blurredData[i]);         // B
            maskData[i + 1] = this.clamp(data[i + 1] - blurredData[i + 1]); // G
            maskData[i + 2] = this.clamp(data[i + 2] - blurredData[i + 2]); // R
            maskData[i + 3] = 255; // Alpha
        }
        
        // ШАГ 3: ДОБАВЛЯЕМ УСИЛЕННУЮ МАСКУ К ОРИГИНАЛУ
        const strength = 1.5;
        const resultData = new Uint8ClampedArray(data.length);
        
        for (let i = 0; i < data.length; i += 4) {
            resultData[i] = this.clamp(data[i] + strength * maskData[i]);         // B
            resultData[i + 1] = this.clamp(data[i + 1] + strength * maskData[i + 1]); // G
            resultData[i + 2] = this.clamp(data[i + 2] + strength * maskData[i + 2]); // R
            resultData[i + 3] = 255; // Alpha
        }
        
        this.currentImageData = new ImageData(resultData, width, height);
        this.updateProcessedCanvas();
        this.updateStatus('Применен метод повышения резкости: Контурная резкость (Unsharp Mask)');
    }
    
    // ==================== СПЕЦЭФФЕКТ ВОЛНЫ ====================
    
    applyWaveEffect() {
        if (!this.currentImageData || !this.originalImageData) {
            this.updateStatus('Ошибка: сначала загрузите изображение!');
            return;
        }
        
        const data = this.currentImageData.data;
        const width = this.currentImageData.width;
        const height = this.currentImageData.height;
        
        // Создаем массив для результата
        const resultData = new Uint8ClampedArray(data.length);
        
        // Амплитуда волн 
        const amplitude = this.currentImageData.height / 100;
        // Частота волн 
        const frequency = this.currentImageData.width / 10;
        
        // Проходим по всем пикселям результата
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {

                // Горизонтальное искажение зависит от вертикальной координаты
                const srcX = Math.floor(x + amplitude * Math.sin(2 * Math.PI * y / frequency));
                // Вертикальное искажение зависит от горизонтальной координаты
                const srcY = Math.floor(y + amplitude * Math.cos(2 * Math.PI * x / frequency));
                
                // Ограничиваем координаты границами изображения
                const clampedX = Math.max(0, Math.min(width - 1, srcX));
                const clampedY = Math.max(0, Math.min(height - 1, srcY));
                
                // Берем пиксель из искаженных координат
                const srcIndex = (clampedY * width + clampedX) * 4;
                const resultIndex = (y * width + x) * 4;
                
                resultData[resultIndex] = data[srcIndex];         // B
                resultData[resultIndex + 1] = data[srcIndex + 1]; // G
                resultData[resultIndex + 2] = data[srcIndex + 2]; // R
                resultData[resultIndex + 3] = 255; // Alpha
            }
        }
        
        this.currentImageData = new ImageData(resultData, width, height);
        this.updateProcessedCanvas();
        this.updateStatus('Применен спецэффект: Волны');
    }
    
    // ==================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ====================
    
    resetToOriginal() {
        if (!this.originalImageData) {
            this.updateStatus('Ошибка: нет исходного изображения!');
            return;
        }
        
        // Копируем оригинальное изображение
        this.currentImageData = new ImageData(
            new Uint8ClampedArray(this.originalImageData.data),
            this.originalImageData.width,
            this.originalImageData.height
        );
        
        this.updateProcessedCanvas();
        this.updateStatus('Сброс к исходному изображению');
    }
    
    saveResult() {
        if (!this.currentImageData) {
            this.updateStatus('Ошибка: нет изображения для сохранения!');
            return;
        }
        
        // Создаем временный canvas для сохранения
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.currentImageData.width;
        tempCanvas.height = this.currentImageData.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.putImageData(this.currentImageData, 0, 0);
        
        // Создаем ссылку для скачивания
        const link = document.createElement('a');
        link.download = 'output_lab6.jpg';
        link.href = tempCanvas.toDataURL('image/jpeg', 0.9);
        link.click();
        
        this.updateStatus('Результат сохранен как output_lab6.jpg');
    }
    
    updateProcessedCanvas() {
        this.processedCtx.putImageData(this.currentImageData, 0, 0);
        this.updateImageInfo();
    }
    
    updateImageInfo() {
        if (this.originalImageData && this.currentImageData) {
            this.originalInfo.textContent = `Исходное: ${this.originalImageData.width}×${this.originalImageData.height}`;
            this.processedInfo.textContent = `Обработанное: ${this.currentImageData.width}×${this.currentImageData.height}`;
        }
    }
    
    updateStatus(message) {
        this.statusElement.textContent = message;
        console.log(message);
    }
    
    clamp(value) {
        return Math.max(0, Math.min(255, Math.round(value)));
    }
}

// Глобальный объект для доступа из HTML
let imageProcessor;