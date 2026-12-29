class PowerCoreScene extends Phaser.Scene {
  constructor() {
    super('PowerCoreScene');
    this.score = 0;
    this.circuitSolved = false;
    this.modalOpen = false;
  }

  preload() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.fillStyle(0x1b2240, 1);
    g.fillRect(0, 0, 200, 32);
    g.lineStyle(2, 0x00f0ff, 1);
    g.strokeRect(0, 0, 200, 32);
    g.generateTexture('platform', 200, 32);

    g.clear();
    g.fillStyle(0x00f0ff, 1);
    g.fillRoundedRect(0, 0, 32, 48, 6);
    g.generateTexture('player', 32, 48);

    g.clear();
    g.fillStyle(0xff9900, 1);
    g.fillCircle(12, 12, 10);
    g.generateTexture('cell', 24, 24);

    g.clear();
    g.fillStyle(0x2d3561, 1);
    g.fillRoundedRect(0, 0, 56, 68, 6);
    g.lineStyle(2, 0xff9900, 1);
    g.strokeRoundedRect(0, 0, 56, 68, 6);
    g.generateTexture('generator', 56, 68);

    g.clear();
    g.fillStyle(0xff5500, 0.85);
    g.fillRect(0, 0, 28, 90);
    g.generateTexture('door_closed', 28, 90);

    g.clear();
    g.fillStyle(0x00ff9d, 0.55);
    g.fillRect(0, 0, 28, 90);
    g.generateTexture('door_open', 28, 90);
  }

  create() {
    this.score = 0;
    this.circuitSolved = false;
    this.modalOpen = false;

    this.add.text(20, 16, 'BÖLÜM 1: POWER CORE', {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#00f0ff'
    });

    this.scoreText = this.add.text(20, 44, 'Bilim Puanı: 0', {
      fontSize: '18px',
      color: '#ffffff'
    });

    this.add.text(20, 565, 'Hareket: A/D veya Oklar | Zıpla: Space | Etkileşim: E', {
      fontSize: '14px',
      color: '#8fa3bf'
    });

    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(100, 540, 'platform').setScale(5, 1).refreshBody();
    this.platforms.create(220, 420, 'platform');
    this.platforms.create(520, 330, 'platform');
    this.platforms.create(700, 220, 'platform');

    this.generator = this.physics.add.staticSprite(640, 490, 'generator');
    this.promptText = this.add.text(555, 425, '[E] Devreyi Onar', {
      fontSize: '15px',
      color: '#ff9900',
      backgroundColor: '#0b0e1a',
      padding: { x: 6, y: 4 }
    }).setVisible(false);

    this.door = this.physics.add.staticSprite(760, 479, 'door_closed');

    this.player = this.physics.add.sprite(80, 460, 'player');
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);

    this.cells = this.physics.add.group({
      key: 'cell',
      repeat: 3,
      setXY: { x: 200, y: 150, stepX: 160 }
    });

    this.cells.children.iterate((cell) => cell.setBounceY(0.4));

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.cells, this.platforms);
    this.doorCollider = this.physics.add.collider(this.player, this.door);
    this.physics.add.overlap(this.player, this.cells, this.collectCell, null, this);

    this.physics.add.overlap(this.player, this.door, () => {
      if (this.circuitSolved) {
        this.scene.start('BiosphereScene', { score: this.score });
      }
    }, null, this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,SPACE,E');

    this.setupCircuitModal();
  }

  collectCell(player, cell) {
    cell.disableBody(true, true);
    this.score += 10;
    this.scoreText.setText('Bilim Puanı: ' + this.score);
  }

  setupCircuitModal() {
    const modal = document.getElementById('circuit-modal');
    const closeBtn = document.getElementById('close-modal');
    const resetBtn = document.getElementById('reset-circuit');
    const checkBtn = document.getElementById('check-circuit');
    const feedback = document.getElementById('circuit-feedback');
    const board = document.querySelector('.circuit-board');
    const slots = Array.from(document.querySelectorAll('.slot'));
    const partBtns = Array.from(document.querySelectorAll('.part-btn'));

    const labels = {
      pil: '🔋 Pil',
      kablo: '🔌 Kablo',
      anahtar: '🔘 Anahtar',
      ampul: '💡 Ampul'
    };

    const placed = [null, null, null, null];

    const closeModal = () => {
      modal.classList.add('hidden');
      this.modalOpen = false;
      this.physics.resume();
    };

    closeBtn.onclick = closeModal;

    const resetBoard = () => {
      for (let i = 0; i < placed.length; i++) placed[i] = null;
      slots.forEach((slot, i) => {
        slot.textContent = `${i + 1}. Yuva`;
        slot.className = 'slot';
      });
      partBtns.forEach(btn => (btn.disabled = false));
      board.classList.remove('powered');
      feedback.textContent = '';
      feedback.className = 'feedback';
    };

    resetBtn.onclick = resetBoard;

    partBtns.forEach((btn) => {
      btn.onclick = () => {
        const emptyIdx = placed.indexOf(null);
        if (emptyIdx === -1) return;

        const part = btn.dataset.part;
        placed[emptyIdx] = part;
        slots[emptyIdx].textContent = labels[part];
        slots[emptyIdx].classList.add('filled');
        btn.disabled = true;
      };
    });

    checkBtn.onclick = () => {
      if (placed.includes(null)) {
        feedback.textContent = 'ORBIT: Tüm yuvaları doldurmadan devreyi çalıştıramazsın.';
        feedback.className = 'feedback error';
        return;
      }

      const expected = ['pil', 'kablo', 'anahtar', 'ampul'];
      const isCorrect = placed.every((val, i) => val === expected[i]);

      if (isCorrect) {
        board.classList.add('powered');
        slots.forEach(s => s.classList.add('success'));
        feedback.textContent = 'Harika! Devre tamamlandı ve kapı açıldı. Sağdaki yeşil kapıdan geçebilirsin! (+50 Puan)';
        feedback.className = 'feedback success';

        if (!this.circuitSolved) {
          this.circuitSolved = true;
          this.score += 50;
          this.scoreText.setText('Bilim Puanı: ' + this.score);
          this.door.setTexture('door_open');
          this.doorCollider.active = false;
          this.promptText.setText('✓ Kapı Açık →').setColor('#00ff9d');
        }
        setTimeout(closeModal, 1800);
      } else {
        slots.forEach((s, i) => {
          s.classList.toggle('error', placed[i] !== expected[i]);
        });
        feedback.textContent = 'ORBIT: Sıralama hatalı. Enerji kaynağı (Pil) ile başlayıp Kablo → Anahtar → Ampul sırasını dene.';
        feedback.className = 'feedback error';
      }
    };
  }

  update() {
    if (this.modalOpen) {
      this.player.setVelocityX(0);
      return;
    }

    if (this.cursors.left.isDown || this.keys.A.isDown) {
      this.player.setVelocityX(-220);
    } else if (this.cursors.right.isDown || this.keys.D.isDown) {
      this.player.setVelocityX(220);
    } else {
      this.player.setVelocityX(0);
    }

    if ((this.cursors.up.isDown || this.keys.SPACE.isDown) && this.player.body.touching.down) {
      this.player.setVelocityY(-460);
    }

    const dist = Phaser.Math.Distance.Between(
      this.player.x, this.player.y,
      this.generator.x, this.generator.y
    );

    if (dist < 75 && !this.circuitSolved) {
      this.promptText.setVisible(true);
      if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
        this.modalOpen = true;
        this.physics.pause();
        document.getElementById('circuit-modal').classList.remove('hidden');
      }
    } else if (!this.circuitSolved) {
      this.promptText.setVisible(false);
    }
  }
}

// =====================================
// BÖLÜM 2: BIOSPHERE (BİYOLOJİ LAB)
// =====================================
class BiosphereScene extends Phaser.Scene {
  constructor() {
    super('BiosphereScene');
    this.cellSolved = false;
    this.modalOpen = false;
  }

  init(data) {
    this.score = data.score || 0;
  }

  preload() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.fillStyle(0x163829, 1);
    g.fillRect(0, 0, 200, 32);
    g.lineStyle(2, 0x00ff9d, 1);
    g.strokeRect(0, 0, 200, 32);
    g.generateTexture('bio_platform', 200, 32);

    g.clear();
    g.fillStyle(0x00f0ff, 1);
    g.fillRoundedRect(0, 0, 32, 48, 6);
    g.generateTexture('player', 32, 48);

    g.clear();
    g.fillStyle(0x7dffb3, 1);
    g.fillCircle(12, 12, 10);
    g.generateTexture('bio_sample', 24, 24);

    // Hücre İnceleme Masası / Mikroskop
    g.clear();
    g.fillStyle(0x1e4d3a, 1);
    g.fillRoundedRect(0, 0, 56, 68, 6);
    g.lineStyle(2, 0x00ff9d, 1);
    g.strokeRoundedRect(0, 0, 56, 68, 6);
    g.generateTexture('bio_station', 56, 68);
  }

  create() {
    this.cellSolved = false;
    this.modalOpen = false;
    this.cameras.main.setBackgroundColor('#0d2118');

    this.add.text(20, 16, 'BÖLÜM 2: BIOSPHERE (Biyoloji Laboratuvarı)', {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#00ff9d'
    });

    this.scoreText = this.add.text(20, 44, 'Bilim Puanı: ' + this.score, {
      fontSize: '18px',
      color: '#ffffff'
    });

    this.badgeText = this.add.text(20, 74, '🏅 Rozet: Enerji Uzmanı', {
      fontSize: '15px',
      color: '#ffd166'
    });

    this.add.text(20, 565, 'Hareket: A/D veya Oklar | Zıpla: Space | Etkileşim: E', {
      fontSize: '14px',
      color: '#9fd8bf'
    });

    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(100, 540, 'bio_platform').setScale(5, 1).refreshBody();
    this.platforms.create(280, 430, 'bio_platform');
    this.platforms.create(560, 340, 'bio_platform');

    // Hücre İnceleme İstasyonu
    this.bioStation = this.physics.add.staticSprite(640, 490, 'bio_station');
    this.bioPrompt = this.add.text(540, 425, '[E] Hücreyi İncele', {
      fontSize: '15px',
      color: '#00ff9d',
      backgroundColor: '#0b1c15',
      padding: { x: 6, y: 4 }
    }).setVisible(false);

    // Oyuncu
    this.player = this.physics.add.sprite(80, 460, 'player');
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);

    // Hücre Örnekleri
    this.samples = this.physics.add.group({
      key: 'bio_sample',
      repeat: 2,
      setXY: { x: 260, y: 200, stepX: 160 }
    });

    this.samples.children.iterate((s) => s.setBounceY(0.35));

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.samples, this.platforms);
    this.physics.add.overlap(this.player, this.samples, (player, sample) => {
      sample.disableBody(true, true);
      this.score += 10;
      this.scoreText.setText('Bilim Puanı: ' + this.score);
    });

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,SPACE,E');

    this.setupCellModal();
  }

  setupCellModal() {
    const modal = document.getElementById('cell-modal');
    const closeBtn = document.getElementById('close-cell-modal');
    const resetBtn = document.getElementById('reset-cell');
    const checkBtn = document.getElementById('check-cell');
    const feedback = document.getElementById('cell-feedback');
    const slots = Array.from(document.querySelectorAll('.cell-slot'));
    const btns = Array.from(document.querySelectorAll('.cell-btn'));

    const labels = {
      cekirdek: '🟣 Çekirdek',
      mitokondri: '⚡ Mitokondri',
      kloroplast: '🌿 Kloroplast',
      ribozom: '⚪ Ribozom'
    };

    const placed = [null, null, null, null];

    const closeModal = () => {
      modal.classList.add('hidden');
      this.modalOpen = false;
      this.physics.resume();
    };

    closeBtn.onclick = closeModal;

    const resetBoard = () => {
      for (let i = 0; i < placed.length; i++) placed[i] = null;
      slots.forEach((slot) => {
        slot.textContent = 'Seç...';
        slot.className = 'cell-slot';
      });
      btns.forEach(btn => (btn.disabled = false));
      feedback.textContent = '';
      feedback.className = 'feedback';
    };

    resetBtn.onclick = resetBoard;

    btns.forEach((btn) => {
      btn.onclick = () => {
        const emptyIdx = placed.indexOf(null);
        if (emptyIdx === -1) return;

        const org = btn.dataset.organelle;
        placed[emptyIdx] = org;
        slots[emptyIdx].textContent = labels[org];
        slots[emptyIdx].classList.add('filled');
        btn.disabled = true;
      };
    });

    checkBtn.onclick = () => {
      if (placed.includes(null)) {
        feedback.textContent = 'ORBIT: Tüm organelleri yerleştirmeden modeli onaylayamazsın.';
        feedback.className = 'feedback error';
        return;
      }

      const expected = ['cekirdek', 'mitokondri', 'kloroplast', 'ribozom'];
      const isCorrect = placed.every((val, i) => val === expected[i]);

      if (isCorrect) {
        slots.forEach(s => s.classList.add('success'));
        feedback.textContent = 'Mükemmel! Bitki hücresi modeli tamamlandı ve yaşam destek sistemi aktif! (+50 Puan)';
        feedback.className = 'feedback success';

        if (!this.cellSolved) {
          this.cellSolved = true;
          this.score += 50;
          this.scoreText.setText('Bilim Puanı: ' + this.score);
          this.badgeText.setText('🏅 Rozetler: Enerji Uzmanı, Yaşam Bilimcisi');
          this.bioPrompt.setText('✓ Hücre Tamamlandı').setColor('#00ff9d');
        }
        setTimeout(closeModal, 1800);
      } else {
        slots.forEach((s, i) => {
          s.classList.toggle('error', placed[i] !== expected[i]);
        });
        feedback.textContent = 'ORBIT: Bazı organeller yanlış yerde! İpucu: Yönetim = Çekirdek, Enerji = Mitokondri, Fotosentez = Kloroplast, Protein = Ribozom.';
        feedback.className = 'feedback error';
      }
    };
  }

  update() {
    if (this.modalOpen) {
      this.player.setVelocityX(0);
      return;
    }

    if (this.cursors.left.isDown || this.keys.A.isDown) {
      this.player.setVelocityX(-220);
    } else if (this.cursors.right.isDown || this.keys.D.isDown) {
      this.player.setVelocityX(220);
    } else {
      this.player.setVelocityX(0);
    }

    if ((this.cursors.up.isDown || this.keys.SPACE.isDown) && this.player.body.touching.down) {
      this.player.setVelocityY(-460);
    }

    const dist = Phaser.Math.Distance.Between(
      this.player.x, this.player.y,
      this.bioStation.x, this.bioStation.y
    );

    if (dist < 75 && !this.cellSolved) {
      this.bioPrompt.setVisible(true);
      if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
        this.modalOpen = true;
        this.physics.pause();
        document.getElementById('cell-modal').classList.remove('hidden');
      }
    } else if (!this.cellSolved) {
      this.bioPrompt.setVisible(false);
    }
  }
}

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#11162b',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 800 },
      debug: false
    }
  },
  scene: [PowerCoreScene, BiosphereScene]
};

const game = new Phaser.Game(config);
