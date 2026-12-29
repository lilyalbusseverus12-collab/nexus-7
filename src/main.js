class PowerCoreScene extends Phaser.Scene {
  constructor() {
    super('PowerCoreScene');
    this.score = 0;
  }

  preload() {
    // Henüz görsel dosyası olmadığı için geçici şekilleri (placeholder) kodla üretiyoruz
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Platform (koyu mavi-mor, turkuaz çizgili)
    g.fillStyle(0x1b2240, 1);
    g.fillRect(0, 0, 200, 32);
    g.lineStyle(2, 0x00f0ff, 1);
    g.strokeRect(0, 0, 200, 32);
    g.generateTexture('platform', 200, 32);

    // Ana Karakter - Araştırmacı (turkuaz kare)
    g.clear();
    g.fillStyle(0x00f0ff, 1);
    g.fillRoundedRect(0, 0, 32, 48, 6);
    g.generateTexture('player', 32, 48);

    // Enerji Hücresi (parlak turuncu/sarı)
    g.clear();
    g.fillStyle(0xff9900, 1);
    g.fillCircle(12, 12, 10);
    g.generateTexture('cell', 24, 24);
  }

  create() {
    // Üst bilgi metinleri
    this.add.text(20, 16, 'BÖLÜM 1: POWER CORE', {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#00f0ff'
    });

    this.scoreText = this.add.text(20, 44, 'Bilim Puanı: 0', {
      fontSize: '18px',
      color: '#ffffff'
    });

    this.add.text(20, 565, 'Hareket: A/D veya Ok Tuşları | Zıpla: Space', {
      fontSize: '14px',
      color: '#8fa3bf'
    });

    // Zemin ve Platformlar
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(100, 540, 'platform').setScale(5, 1).refreshBody(); // Ana zemin
    this.platforms.create(220, 420, 'platform');
    this.platforms.create(520, 330, 'platform');
    this.platforms.create(700, 220, 'platform');

    // Oyuncu
    this.player = this.physics.add.sprite(80, 460, 'player');
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);

    // Enerji Hücreleri
    this.cells = this.physics.add.group({
      key: 'cell',
      repeat: 3,
      setXY: { x: 200, y: 150, stepX: 170 }
    });

    this.cells.children.iterate((cell) => {
      cell.setBounceY(0.4);
    });

    // Çarpışmalar
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.cells, this.platforms);
    this.physics.add.overlap(this.player, this.cells, this.collectCell, null, this);

    // Klavye kontrolleri
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,SPACE');
  }

  collectCell(player, cell) {
    cell.disableBody(true, true);
    this.score += 10;
    this.scoreText.setText('Bilim Puanı: ' + this.score);
  }

  update() {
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
  scene: [PowerCoreScene]
};

const game = new Phaser.Game(config);
