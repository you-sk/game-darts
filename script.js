class DartsGame {
    constructor() {
        this.score = 501;
        this.round = 1;
        this.dartsLeft = 3;
        this.throwHistory = [];
        this.dartMarkers = [];
        
        this.initializeDartboard();
        this.setupEventListeners();
        this.updateDisplay();
    }
    
    initializeDartboard() {
        const svg = document.getElementById('dartboard');
        const centerX = 200;
        const centerY = 200;
        
        const segments = 20;
        const numbers = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5, 20];
        const angleStep = 360 / segments;
        const startAngle = -90 - angleStep / 2;
        
        const colors = {
            single: ['#e8f5e9', '#c8e6c9'],
            double: ['#4caf50', '#388e3c'],
            triple: ['#4caf50', '#388e3c'],
            bullseye: '#f44336',
            bull: '#4caf50'
        };
        
        const outerRadius = 180;
        const doubleOuterRadius = 180;
        const doubleInnerRadius = 170;
        const singleOuterRadius = 170;
        const tripleOuterRadius = 110;
        const tripleInnerRadius = 100;
        const singleInnerRadius = 100;
        const bullRadius = 30;
        const bullseyeRadius = 15;
        
        for (let i = 0; i < segments; i++) {
            const angle1 = startAngle + i * angleStep;
            const angle2 = angle1 + angleStep;
            const colorIndex = i % 2;
            
            const doubleSegment = this.createSegment(
                centerX, centerY, doubleInnerRadius, doubleOuterRadius, 
                angle1, angle2, colors.double[colorIndex], `double-${numbers[i]}`
            );
            svg.appendChild(doubleSegment);
            
            const outerSingleSegment = this.createSegment(
                centerX, centerY, tripleOuterRadius, singleOuterRadius, 
                angle1, angle2, colors.single[colorIndex], `single-${numbers[i]}`
            );
            svg.appendChild(outerSingleSegment);
            
            const tripleSegment = this.createSegment(
                centerX, centerY, tripleInnerRadius, tripleOuterRadius, 
                angle1, angle2, colors.triple[colorIndex], `triple-${numbers[i]}`
            );
            svg.appendChild(tripleSegment);
            
            const innerSingleSegment = this.createSegment(
                centerX, centerY, bullRadius, singleInnerRadius, 
                angle1, angle2, colors.single[colorIndex], `single-${numbers[i]}`
            );
            svg.appendChild(innerSingleSegment);
        }
        
        const bull = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        bull.setAttribute('cx', centerX);
        bull.setAttribute('cy', centerY);
        bull.setAttribute('r', bullRadius);
        bull.setAttribute('fill', colors.bull);
        bull.setAttribute('data-value', 'bull-25');
        bull.style.cursor = 'crosshair';
        svg.appendChild(bull);
        
        const bullseye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        bullseye.setAttribute('cx', centerX);
        bullseye.setAttribute('cy', centerY);
        bullseye.setAttribute('r', bullseyeRadius);
        bullseye.setAttribute('fill', colors.bullseye);
        bullseye.setAttribute('data-value', 'bullseye-50');
        bullseye.style.cursor = 'crosshair';
        svg.appendChild(bullseye);
        
        for (let i = 0; i < segments; i++) {
            const angle = startAngle + i * angleStep + angleStep / 2;
            const textRadius = 155;
            const x = centerX + textRadius * Math.cos(angle * Math.PI / 180);
            const y = centerY + textRadius * Math.sin(angle * Math.PI / 180);
            
            // 背景用の円を追加
            const bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            bgCircle.setAttribute('cx', x);
            bgCircle.setAttribute('cy', y);
            bgCircle.setAttribute('r', '12');
            bgCircle.setAttribute('fill', '#2c3e50');
            bgCircle.setAttribute('stroke', '#fff');
            bgCircle.setAttribute('stroke-width', '1');
            svg.appendChild(bgCircle);
            
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', x);
            text.setAttribute('y', y);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dominant-baseline', 'middle');
            text.setAttribute('fill', '#ffffff');
            text.setAttribute('font-size', '14');
            text.setAttribute('font-weight', 'bold');
            text.setAttribute('pointer-events', 'none');
            text.style.filter = 'drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.8))';
            text.textContent = numbers[i];
            svg.appendChild(text);
        }
    }
    
    createSegment(cx, cy, innerRadius, outerRadius, startAngle, endAngle, color, dataValue) {
        const startAngleRad = startAngle * Math.PI / 180;
        const endAngleRad = endAngle * Math.PI / 180;
        
        const x1 = cx + innerRadius * Math.cos(startAngleRad);
        const y1 = cy + innerRadius * Math.sin(startAngleRad);
        const x2 = cx + outerRadius * Math.cos(startAngleRad);
        const y2 = cy + outerRadius * Math.sin(startAngleRad);
        const x3 = cx + outerRadius * Math.cos(endAngleRad);
        const y3 = cy + outerRadius * Math.sin(endAngleRad);
        const x4 = cx + innerRadius * Math.cos(endAngleRad);
        const y4 = cy + innerRadius * Math.sin(endAngleRad);
        
        const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const d = `M ${x1} ${y1} L ${x2} ${y2} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x3} ${y3} L ${x4} ${y4} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x1} ${y1} Z`;
        
        path.setAttribute('d', d);
        path.setAttribute('fill', color);
        path.setAttribute('stroke', '#333');
        path.setAttribute('stroke-width', '1');
        path.setAttribute('data-value', dataValue);
        path.style.cursor = 'crosshair';
        
        return path;
    }
    
    setupEventListeners() {
        const dartboard = document.getElementById('dartboard');
        const throwBtn = document.getElementById('throw-btn');
        const newGameBtn = document.getElementById('new-game-btn');
        const powerSlider = document.getElementById('power-slider');
        const powerValue = document.getElementById('power-value');
        const aim = document.getElementById('aim');
        
        dartboard.addEventListener('mousemove', (e) => {
            const rect = dartboard.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            aim.style.left = (x + 10) + 'px';
            aim.style.top = (y + 10) + 'px';
            aim.style.display = 'block';
        });
        
        dartboard.addEventListener('mouseleave', () => {
            aim.style.display = 'none';
        });
        
        dartboard.addEventListener('click', (e) => {
            if (this.dartsLeft > 0) {
                const rect = dartboard.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                this.throwDart(x, y);
            }
        });
        
        throwBtn.addEventListener('click', () => {
            if (this.dartsLeft > 0) {
                const centerX = 200;
                const centerY = 200;
                const maxRadius = 180;
                const angle = Math.random() * Math.PI * 2;
                const radius = Math.random() * maxRadius;
                const x = centerX + Math.cos(angle) * radius;
                const y = centerY + Math.sin(angle) * radius;
                this.throwDart(x, y);
            }
        });
        
        newGameBtn.addEventListener('click', () => {
            this.resetGame();
        });
        
        powerSlider.addEventListener('input', (e) => {
            powerValue.textContent = e.target.value;
        });
    }
    
    throwDart(x, y) {
        const power = document.getElementById('power-slider').value / 100;
        const accuracy = 1 - (power * 0.3);
        
        const offsetX = (Math.random() - 0.5) * 30 * (1 - accuracy);
        const offsetY = (Math.random() - 0.5) * 30 * (1 - accuracy);
        
        const finalX = x + offsetX;
        const finalY = y + offsetY;
        
        const centerX = 200;
        const centerY = 200;
        const distance = Math.sqrt((finalX - centerX) ** 2 + (finalY - centerY) ** 2);
        
        let score = 0;
        let multiplier = 1;
        let area = '';
        
        if (distance <= 15) {
            score = 50;
            area = 'ブルズアイ';
        } else if (distance <= 30) {
            score = 25;
            area = 'ブル';
        } else if (distance <= 190) {
            const angle = Math.atan2(finalY - centerY, finalX - centerX) * 180 / Math.PI;
            const normalizedAngle = (angle + 90 + 9) % 360;
            const segment = Math.floor(normalizedAngle / 18);
            
            const numbers = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
            const baseScore = numbers[segment % 20];
            
            if (!baseScore || isNaN(baseScore)) {
                score = 0;
                area = 'ミス';
            } else {
                if (distance >= 170) {
                    multiplier = 2;
                    area = `ダブル`;
                } else if (distance >= 100 && distance <= 110) {
                    multiplier = 3;
                    area = `トリプル`;
                } else {
                    multiplier = 1;
                    area = `シングル`;
                }
                
                score = baseScore * multiplier;
                if (multiplier > 1) {
                    area += ` ${baseScore}`;
                } else {
                    area += ` ${baseScore}`;
                }
            }
        } else {
            score = 0;
            area = 'ミス';
        }
        
        // ボード内に当たった場合のみマーカーを表示（ミスでも190以内なら表示）
        if (distance <= 190) {
            this.addDartMarker(finalX, finalY);
        }
        this.showScorePopup(finalX, finalY, score);
        
        if (!isNaN(score)) {
            this.score = Math.max(0, this.score - score);
        }
        this.dartsLeft--;
        
        this.throwHistory.unshift({
            round: this.round,
            dart: 4 - this.dartsLeft,
            score: score,
            area: area
        });
        
        this.updateHistory();
        
        if (this.score === 0) {
            this.gameWon();
        } else if (this.dartsLeft === 0) {
            this.nextRound();
        }
        
        this.updateDisplay();
    }
    
    addDartMarker(x, y) {
        const svg = document.getElementById('dartboard');
        const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        marker.setAttribute('cx', x);
        marker.setAttribute('cy', y);
        marker.setAttribute('r', 4);
        marker.setAttribute('fill', '#ff0000');
        marker.setAttribute('stroke', '#fff');
        marker.setAttribute('stroke-width', '2');
        marker.style.filter = 'drop-shadow(0 2px 5px rgba(0, 0, 0, 0.3))';
        svg.appendChild(marker);
        this.dartMarkers.push(marker);
    }
    
    showScorePopup(x, y, score) {
        const svg = document.getElementById('dartboard');
        
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        const textContent = score > 0 ? `+${score}` : 'MISS';
        const rectWidth = textContent.length * 15 + 20;
        rect.setAttribute('x', x - rectWidth/2);
        rect.setAttribute('y', y - 35);
        rect.setAttribute('width', rectWidth);
        rect.setAttribute('height', 30);
        rect.setAttribute('rx', 5);
        rect.setAttribute('fill', score > 0 ? '#4caf50' : '#f44336');
        rect.setAttribute('stroke', '#fff');
        rect.setAttribute('stroke-width', '2');
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y - 20);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('fill', '#ffffff');
        text.setAttribute('font-size', '20');
        text.setAttribute('font-weight', 'bold');
        text.style.pointerEvents = 'none';
        text.textContent = textContent;
        
        group.appendChild(rect);
        group.appendChild(text);
        
        svg.appendChild(group);
        
        let opacity = 1;
        let yOffset = 0;
        const animate = () => {
            opacity -= 0.02;
            yOffset -= 1;
            group.setAttribute('transform', `translate(0, ${yOffset})`);
            group.setAttribute('opacity', opacity);
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                group.remove();
            }
        };
        requestAnimationFrame(animate);
    }
    
    nextRound() {
        this.round++;
        this.dartsLeft = 3;
        this.clearDartMarkers();
    }
    
    clearDartMarkers() {
        this.dartMarkers.forEach(marker => marker.remove());
        this.dartMarkers = [];
    }
    
    gameWon() {
        const modal = document.getElementById('victory-modal');
        const roundsSpan = document.getElementById('victory-rounds');
        const newGameBtn = document.getElementById('victory-new-game');
        
        roundsSpan.textContent = this.round;
        modal.classList.add('show');
        
        newGameBtn.addEventListener('click', () => {
            modal.classList.remove('show');
            this.resetGame();
        }, { once: true });
    }
    
    resetGame() {
        this.score = 501;
        this.round = 1;
        this.dartsLeft = 3;
        this.throwHistory = [];
        this.clearDartMarkers();
        this.updateDisplay();
        this.updateHistory();
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('round').textContent = this.round;
        document.getElementById('darts-left').textContent = this.dartsLeft;
    }
    
    updateHistory() {
        const historyList = document.getElementById('history-list');
        historyList.innerHTML = '';
        
        this.throwHistory.slice(0, 10).forEach(throw_ => {
            const li = document.createElement('li');
            li.textContent = `R${throw_.round} D${throw_.dart}: ${throw_.area} (${throw_.score}点)`;
            historyList.appendChild(li);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new DartsGame();
});