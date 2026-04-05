class A4PuzzleMaker {
    constructor() {
        this.image = null;
        this.sheets = [];
        this.gridSize = 2;
        
        this.init();
    }

    init() {
        this.bindEvents();
    }

    bindEvents() {
        const imageInput = document.getElementById('imageInput');
        const generateBtn = document.getElementById('generateBtn');
        const gridSlider = document.getElementById('gridSlider');
        const gridSizeDisplay = document.getElementById('gridSize');

        imageInput.addEventListener('change', (e) => this.handleImageUpload(e));
        generateBtn.addEventListener('click', () => this.generateSheets());
        gridSlider.addEventListener('input', (e) => {
            this.gridSize = parseInt(e.target.value);
            gridSizeDisplay.textContent = `${this.gridSize}x${this.gridSize}`;
        });

        document.getElementById('downloadAllBtn').addEventListener('click', () => this.downloadAll());
        document.getElementById('downloadZipBtn').addEventListener('click', () => this.downloadZip());
    }

    handleImageUpload(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.image = new Image();
                this.image.onload = () => {
                    this.displayOriginal();
                    document.getElementById('generateBtn').disabled = false;
                };
                this.image.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }

    displayOriginal() {
        const preview = document.getElementById('originalPreview');
        preview.innerHTML = `<img src="${this.image.src}" alt="Original Image">`;
    }

    generateSheets() {
        const container = document.getElementById('a4Sheets');
        container.innerHTML = '';

        const totalSheets = this.gridSize * this.gridSize;
        this.sheets = [];

        for (let i = 0; i < totalSheets; i++) {
            const sheet = this.createA4Sheet(i);
            container.appendChild(sheet);
            this.sheets.push(sheet);
        }

        document.getElementById('downloadSection').style.display = 'block';
        container.scrollIntoView({ behavior: 'smooth' });
    }

    createA4Sheet(index) {
        const sheet = document.createElement('div');
        sheet.className = 'a4-sheet';
        sheet.innerHTML = `<div class="sheet-number">Sheet ${index + 1}</div>`;
        
        const canvas = document.createElement('canvas');
        sheet.appendChild(canvas);
        
        this.renderSheet(canvas, index);
        return sheet;
    }

    renderSheet(canvas, index) {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * 2; // High DPI
        canvas.height = rect.height * 2;

        const ctx = canvas.getContext('2d');
        ctx.scale(2, 2);

        const row = Math.floor(index / this.gridSize);
        const col = index % this.gridSize;

        // Calculate crop area
        const cropWidth = this.image.width / this.gridSize;
        const cropHeight = this.image.height / this.gridSize;
        const cropX = col * cropWidth;
        const cropY = row * cropHeight;

        // A4 dimensions (mm to pixels approximation)
        const a4Width = 794;  // 210mm at 96dpi
        const a4Height = 1123; // 297mm at 96dpi

        ctx.drawImage(
            this.image,
            cropX, cropY, cropWidth, cropHeight,
            0, 0, a4Width, a4Height
        );

        // Add alignment guides
        this.addAlignmentGuides(ctx, index);
    }

    addAlignmentGuides(ctx, index) {
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);

        // Top/Bottom guides
        if (index < this.gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, 20);
            ctx.lineTo(794, 20);
            ctx.stroke();
        }
        if (index >= (this.gridSize * (this.gridSize - 1))) {
            ctx.beginPath();
            ctx.moveTo(0, 1103);
            ctx.lineTo(794, 1103);
            ctx.stroke();
        }

        // Left/Right guides
        if (index % this.gridSize === 0) {
            ctx.beginPath();
            ctx.moveTo(20, 0);
            ctx.lineTo(20, 1123);
            ctx.stroke();
        }
        if (index % this.gridSize === this.gridSize - 1) {
            ctx.beginPath();
            ctx.moveTo(774, 0);
            ctx.lineTo(774, 1123);
            ctx.stroke();
        }

        ctx.setLineDash([]);
    }

    async downloadAll() {
        this.sheets.forEach(async (sheet, index) => {
            const canvas = sheet.querySelector('canvas');
            const link = document.createElement('a');
            link.download = `a4-sheet-${index + 1}.png`;
            link.href = canvas.toDataURL();
            link.click();
        });
    }

    async downloadZip() {
        const zip = new JSZip();
        
        for (let i = 0; i < this.sheets.length; i++) {
            const canvas = this.sheets[i].querySelector('canvas');
            zip.file(`A4-Sheet-${i + 1}.png`, canvas.toDataURL().split(',')[1], {base64: true});
        }

        // Add instructions
        zip.file('📋 INSTRUCTIONS.txt', 
            'A4 Puzzle Maker - Instructions\n\n' +
            '1. Print all sheets on A4 paper\n' +
            '2. Match red alignment lines\n' +
            '3. Tape/stick them together\n' +
            '4. Enjoy your giant poster! 🧩✨\n\n' +
            'Website: a4puzzlemaker.com'
        );

        const content = await zip.generateAsync({type: 'blob'});
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = 'a4-puzzle-sheets.zip';
        link.click();
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    new A4PuzzleMaker();
});