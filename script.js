class DartsGame {
    constructor() {
        this.score = 501;
        this.round = 1;
        this.dartsLeft = 3;
        this.throwHistory = [];
        this.dartMarkers = [];
        this.combo = 0;
        this.lastScores = [];
        this.roundStartScore = 501;  // ラウンド開始時のスコア
        this.currentRoundThrows = [];  // 現在のラウンドの投擲
        
        // ゲーム設定
        this.doubleOut = false;  // ダブルアウトルール（デフォルトOFF）
        
        // サウンドマネージャー初期化
        this.soundManager = new SoundManager();
        
        this.initializeDartboard();
        this.setupEventListeners();
        this.updateDisplay();
    }
    
    initializeDartboard() {
        const svg = document.getElementById('dartboard');
        const centerX = 200;
        const centerY = 200;
        
        const segments = 20;
        // 標準的なダーツボード配置（20が真上から始まる時計回り）
        const numbers = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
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
            this.soundManager.play('click');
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
            this.soundManager.play('click');
            this.resetGame();
        });
        
        powerSlider.addEventListener('input', (e) => {
            powerValue.textContent = e.target.value;
        });
        
        // サウンドトグルボタン
        const soundToggle = document.getElementById('sound-toggle');
        soundToggle.addEventListener('click', () => {
            const enabled = this.soundManager.toggle();
            soundToggle.textContent = enabled ? '🔊' : '🔇';
            this.soundManager.play('click');
        });
        
        // ダブルアウト設定
        const doubleOutCheck = document.getElementById('double-out-check');
        doubleOutCheck.addEventListener('change', (e) => {
            this.doubleOut = e.target.checked;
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
            // 角度を0-360に正規化し、20番が真上に来るように調整（+9度の微調整）
            let normalizedAngle = (angle + 90 + 9) % 360;
            if (normalizedAngle < 0) normalizedAngle += 360;
            const segment = Math.floor(normalizedAngle / 18);
            
            // ダーツボードの配置（20が真上から始まる時計回り）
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
        
        // ボード内に当たった場合のみエフェクトを表示
        if (distance <= 190) {
            this.addCameraZoom(finalX, finalY);
            // 得点が入った場合のみマーカーを表示
            if (score > 0) {
                this.addDartMarker(finalX, finalY);
            }
            this.addThrowAnimation(x, y, finalX, finalY);
        }
        
        // サウンド再生
        if (score === 50) {
            this.soundManager.play('bullseye');
        } else if (score >= 40) {
            this.soundManager.play('highScore');
        } else if (score > 0) {
            this.soundManager.play('hit');
        } else {
            this.soundManager.play('miss');
        }
        
        // コンボチェック
        this.checkCombo(score);
        
        this.showScorePopup(finalX, finalY, score);
        
        // 現在のラウンドの投擲を記録
        this.currentRoundThrows.push({ score, area, multiplier });
        
        // バーストチェック
        let isBurst = false;
        const newScore = this.score - score;
        
        // オーバーした場合
        if (newScore < 0) {
            isBurst = true;
        }
        // ちょうど1点残った場合（最後は最低2点以上必要）
        else if (newScore === 1) {
            isBurst = true;
        }
        // ダブルアウトルールがONで0点になった場合
        else if (newScore === 0 && this.doubleOut && multiplier !== 2) {
            isBurst = true;
        }
        
        // ダーツは投げたので減らす
        this.dartsLeft--;
        
        if (isBurst) {
            // バースト処理
            this.handleBurst();
        } else {
            // 正常な投擲
            if (!isNaN(score)) {
                this.score = newScore;
            }
            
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
        this.roundStartScore = this.score;  // 次のラウンド開始時のスコアを保存
        this.currentRoundThrows = [];
        this.clearDartMarkers();
    }
    
    handleBurst() {
        // バースト演出
        this.soundManager.play('burst');
        this.showBurstMessage();
        
        // スコアをラウンド開始時に戻す
        this.score = this.roundStartScore;
        
        // バーストを履歴に記録
        this.throwHistory.unshift({
            round: this.round,
            dart: '---',
            score: 'BURST',
            area: 'バースト'
        });
        
        this.updateHistory();
        this.updateDisplay();  // すぐにスコア表示を更新
        
        // 残りのダーツがある場合はそのまま、なければ次のラウンドへ
        if (this.dartsLeft === 0) {
            setTimeout(() => {
                this.nextRound();
                this.updateDisplay();
            }, 1500);
        }
    }
    
    showBurstMessage() {
        const container = document.querySelector('.dartboard-container');
        const message = document.createElement('div');
        message.className = 'burst-message';
        message.textContent = 'BURST!';
        container.appendChild(message);
        
        setTimeout(() => message.remove(), 1000);
    }
    
    clearDartMarkers() {
        this.dartMarkers.forEach(marker => marker.remove());
        this.dartMarkers = [];
    }
    
    gameWon() {
        this.soundManager.play('victory');
        const modal = document.getElementById('victory-modal');
        const roundsSpan = document.getElementById('victory-rounds');
        const newGameBtn = document.getElementById('victory-new-game');
        
        roundsSpan.textContent = this.round;
        modal.classList.add('show');
        
        // 花火エフェクト
        this.createFireworks();
        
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
        this.combo = 0;
        this.lastScores = [];
        this.roundStartScore = 501;
        this.currentRoundThrows = [];
        this.clearDartMarkers();
        this.updateDisplay();
        this.updateHistory();
    }
    
    // 投擲アニメーション
    addThrowAnimation(startX, startY, endX, endY) {
        const svg = document.getElementById('dartboard');
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        
        line.setAttribute('x1', startX);
        line.setAttribute('y1', startY);
        line.setAttribute('x2', startX);
        line.setAttribute('y2', startY);
        line.setAttribute('stroke', '#ff6b6b');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('stroke-linecap', 'round');
        line.style.filter = 'drop-shadow(0 0 5px rgba(255, 107, 107, 0.5))';
        
        svg.appendChild(line);
        
        // アニメーション
        let progress = 0;
        const animate = () => {
            progress += 0.1;
            if (progress <= 1) {
                const currentX = startX + (endX - startX) * progress;
                const currentY = startY + (endY - startY) * progress;
                line.setAttribute('x2', currentX);
                line.setAttribute('y2', currentY);
                requestAnimationFrame(animate);
            } else {
                setTimeout(() => line.remove(), 100);
            }
        };
        requestAnimationFrame(animate);
    }
    
    // コンボチェック
    checkCombo(score) {
        if (score >= 30) {
            this.combo++;
            this.lastScores.push(score);
            
            if (this.combo >= 3) {
                this.soundManager.play('combo');
                this.showComboEffect(this.combo);
            }
        } else {
            this.combo = 0;
            this.lastScores = [];
        }
    }
    
    // コンボエフェクト
    showComboEffect(comboCount) {
        const svg = document.getElementById('dartboard');
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        
        text.setAttribute('x', 200);
        text.setAttribute('y', 100);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#ffd700');
        text.setAttribute('font-size', '40');
        text.setAttribute('font-weight', 'bold');
        text.style.filter = 'drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.5))';
        text.textContent = `${comboCount}x COMBO!`;
        
        svg.appendChild(text);
        
        // アニメーション
        let scale = 0;
        let opacity = 1;
        const animate = () => {
            scale += 0.05;
            opacity -= 0.02;
            
            text.setAttribute('transform', `translate(200, 100) scale(${1 + scale}) translate(-200, -100)`);
            text.setAttribute('opacity', opacity);
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                text.remove();
            }
        };
        requestAnimationFrame(animate);
    }
    
    // カメラズーム効果
    addCameraZoom(targetX, targetY) {
        const svg = document.getElementById('dartboard');
        const duration = 500;
        const originalViewBox = '0 0 400 400';
        
        // ズーム先の座標を計算
        const zoomLevel = 2;
        const zoomWidth = 400 / zoomLevel;
        const zoomHeight = 400 / zoomLevel;
        const zoomX = Math.max(0, Math.min(200, targetX - zoomWidth / 2));
        const zoomY = Math.max(0, Math.min(200, targetY - zoomHeight / 2));
        
        // ズームイン
        svg.style.transition = `all ${duration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        svg.setAttribute('viewBox', `${zoomX} ${zoomY} ${zoomWidth} ${zoomHeight}`);
        
        // ズームアウト
        setTimeout(() => {
            svg.setAttribute('viewBox', originalViewBox);
            setTimeout(() => {
                svg.style.transition = '';
            }, duration);
        }, duration);
    }
    
    // 花火エフェクト
    createFireworks() {
        const container = document.querySelector('.container');
        
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const firework = document.createElement('div');
                firework.className = 'firework';
                firework.style.left = Math.random() * 100 + '%';
                firework.style.top = Math.random() * 50 + '%';
                container.appendChild(firework);
                
                // パーティクル生成
                for (let j = 0; j < 20; j++) {
                    const particle = document.createElement('div');
                    particle.className = 'particle';
                    const angle = (j / 20) * Math.PI * 2;
                    const velocity = 100 + Math.random() * 100;
                    
                    particle.style.setProperty('--dx', Math.cos(angle) * velocity + 'px');
                    particle.style.setProperty('--dy', Math.sin(angle) * velocity + 'px');
                    particle.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
                    
                    firework.appendChild(particle);
                }
                
                setTimeout(() => firework.remove(), 1500);
            }, i * 300);
        }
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