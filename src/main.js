class PowerCoreScene extends Phaser.Scene {
  constructor() {
    super('PowerCoreScene');
    this.score = 0;
    this.circuitSolved = false;
    this.modalOpen = false;
  }

  preload() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Platform
    g.fillStyle(0x1b2240, 1);
    g.fillRect(0, 0, 200, 32);
    g.lineStyle(2, 0x00f0ff, 1);
    g.strokeRect(0, 0, 200, 32);
    g.generateTexture('platform', 200, 32);

    // Ana Karakter - Araştırmacı
    g.clear();
    g.fillStyle(0x00f0ff, 1);
    g.fillRoundedRect(0, 0, 32, 48, 6);
    g.generateTexture('player', 32, 48);

    // Enerji Hücresi
    g.clear();
    g.fillStyle(0xff9900, 1);
    g.fillCircle(12, 12, 10);
    g.generateTexture('cell', 24, 24);

    // Jeneratör
    g.clear();
    g.fillStyle(0x2d3561, 1);
    g.fillRoundedRect(0, 0, 56, 68, 6);
    g.lineStyle(2, 0xff9900, 1);
    g.strokeRoundedRect(0, 0, 56, 68, 6);
    g.generateTexture('generator', 56, 68);

    // Güvenlik Kapısı (Kapalı - Turuncu)
    g.clear();
    g.fillStyle(0xff5500, 0.85);
    g.fillRect(0, 0, 28, 90);
    g.generateTexture('door_closed', 28, 90);

    // Güvenlik Kapısı (Açık - Yeşil)
    g.clear();
    g.fillStyle(0x00ff9d, 0.45);
    g.fillRect(0, 0, 28, 90);
    g.generateTexture('door_open', 28, 90);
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

    this.add.text(20, 565, 'Hareket: A/D veya Oklar | Zıpla: Space | Etkileşim: E', {
      fontSize: '14px',
      color: '#8fa3bf'
    });

    // Zemin ve Platformlar
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(100, 540, 'platform').setScale(5, 1).refreshBody();
    this.platforms.create(220, 420, 'platform');
    this.platforms.create(520, 330, 'platform');
    this.platforms.create(700, 220, 'platform');

    // Jeneratör (Sağ tarafta)
    this.generator = this.physics.add.staticSprite(640, 490, 'generator');
    this.promptText = this.add.text(555, 425, '[E] Devreyi Onar', {
      fontSize: '15px',
      color: '#ff9900',
      backgroundColor: '#0b0e1a',
      padding: { x: 6, y: 4 }
    }).setVisible(false);

    // Güvenlik Kapısı
    this.door = this.physics.add.staticSprite(760, 479, 'door_closed');

    // Oyuncu
    this.player = this.physics.add.sprite(80, 460, 'player');
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);

    // Enerji Hücreleri
    this.cells = this.physics.add.group({
      key: 'cell',
      repeat: 3,
      setXY: { x: 200, y: 150, stepX: 160 }
    });

    this.cells.children.iterate((cell) => {
      cell.setBounceY(0.4);
    });

    // Çarpışmalar
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.cells, this.platforms);
    this.physics.add.collider(this.player, this.door);
    this.physics.add.overlap(this.player, this.cells, this.collectCell, null, this);

    // Klavye kontrolleri
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,SPACE,E');

    // HTML Mini Oyun olaylarını bağla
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
        slot
