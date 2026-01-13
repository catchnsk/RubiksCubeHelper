(() => {
  if (!window.THREE) {
    alert('Three.js did not load. Check your internet connection and refresh.');
    return;
  }
  const COLOR_HEX = {
    white: '#f8f9fb',
    yellow: '#ffd60a',
    red: '#ff5964',
    orange: '#ff8c42',
    blue: '#2c7bff',
    green: '#33d6a6',
    blank: '#263142'
  };

  const DEFAULT_FACE_COLOR = {
    U: 'white',
    R: 'red',
    F: 'green',
    D: 'yellow',
    L: 'orange',
    B: 'blue'
  };

  const COLOR_TO_FACE = {
    white: 'U',
    red: 'R',
    green: 'F',
    yellow: 'D',
    orange: 'L',
    blue: 'B'
  };

  const faceOrder = ['U', 'R', 'F', 'D', 'L', 'B'];
  const paletteOrder = ['white', 'yellow', 'red', 'orange', 'blue', 'green'];

  let scene, camera, renderer, controls, raycaster;
  const stickers = [];
  let selectedColor = 'white';

  const paletteEl = document.getElementById('palette');
  const selectedSwatch = document.getElementById('selectedSwatch');
  const messageEl = document.getElementById('message');
  const stepsEl = document.getElementById('steps');

  initPalette();
  initScene();
  setSolvedColors();
  bindUI();

  function initPalette() {
    paletteOrder.forEach((colorKey, idx) => {
      const swatch = document.createElement('button');
      swatch.className = 'swatch' + (idx === 0 ? ' active' : '');
      swatch.style.background = COLOR_HEX[colorKey];
      swatch.dataset.color = colorKey;
      swatch.addEventListener('click', () => {
        selectedColor = colorKey;
        updatePalette();
      });
      paletteEl.appendChild(swatch);
    });
    selectedSwatch.textContent = 'Selected: White';
  }

  function updatePalette() {
    document.querySelectorAll('.swatch').forEach((el) => {
      el.classList.toggle('active', el.dataset.color === selectedColor);
    });
    selectedSwatch.textContent =
      'Selected: ' + selectedColor.charAt(0).toUpperCase() + selectedColor.slice(1);
  }

  function initScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a1023');

    const container = document.getElementById('scene');
    const { width, height } = container.getBoundingClientRect();

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(4.5, 4.5, 4.5);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    container.appendChild(renderer.domElement);

    if (!THREE.OrbitControls) {
      setMessage('OrbitControls failed to load. Check your internet and refresh.');
      return;
    }
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 4;
    controls.maxDistance = 9;

    raycaster = new THREE.Raycaster();

    const light = new THREE.AmbientLight('#ffffff', 0.85);
    scene.add(light);
    const directional = new THREE.DirectionalLight('#8ab4ff', 0.35);
    directional.position.set(4, 6, 2);
    scene.add(directional);

    addCubeBody();
    addStickers();

    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('pointerdown', handlePaint);

    animate();
  }

  function handleResize() {
    const container = document.getElementById('scene');
    const { width, height } = container.getBoundingClientRect();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function addCubeBody() {
    const geometry = new THREE.BoxGeometry(3, 3, 3);
    const material = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.6,
      metalness: 0.05
    });
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);
  }

  function addStickers() {
    const step = 0.99;
    const offset = 1.51;
    const faces = {
      U: { normal: new THREE.Vector3(0, 1, 0), up: new THREE.Vector3(0, 0, -1), right: new THREE.Vector3(1, 0, 0) },
      R: { normal: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(0, 0, -1) },
      F: { normal: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(1, 0, 0) },
      D: { normal: new THREE.Vector3(0, -1, 0), up: new THREE.Vector3(0, 0, 1), right: new THREE.Vector3(1, 0, 0) },
      L: { normal: new THREE.Vector3(-1, 0, 0), up: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(0, 0, 1) },
      B: { normal: new THREE.Vector3(0, 0, -1), up: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(-1, 0, 0) }
    };

    const stickerGeo = new THREE.PlaneGeometry(0.92, 0.92);

    faceOrder.forEach((faceKey) => {
      const face = faces[faceKey];
      const center = face.normal.clone().multiplyScalar(offset);

      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const pos = center
            .clone()
            .add(face.right.clone().multiplyScalar((col - 1) * step))
            .add(face.up.clone().multiplyScalar((1 - row) * step));

          const mat = new THREE.MeshStandardMaterial({
            color: COLOR_HEX[DEFAULT_FACE_COLOR[faceKey]],
            roughness: 0.35,
            metalness: 0.05,
            side: THREE.DoubleSide
          });

          const sticker = new THREE.Mesh(stickerGeo, mat);
          sticker.position.copy(pos);
          sticker.lookAt(pos.clone().add(face.normal));
          sticker.userData = {
            face: faceKey,
            index: row * 3 + col,
            colorKey: DEFAULT_FACE_COLOR[faceKey],
            locked: row === 1 && col === 1
          };
          stickers.push(sticker);
          scene.add(sticker);
        }
      }
    });
  }

  function handlePaint(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    const pointer = {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: -((event.clientY - rect.top) / rect.height) * 2 + 1
    };
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(stickers)[0];
    if (!hit) return;
    const sticker = hit.object;
    if (sticker.userData.locked) {
      setMessage('Center pieces stay fixed so the solver matches a real cube.');
      return;
    }
    setStickerColor(sticker, selectedColor);
  }

  function setStickerColor(sticker, colorKey) {
    sticker.userData.colorKey = colorKey;
    sticker.material.color.set(COLOR_HEX[colorKey] || COLOR_HEX.blank);
  }

  function setSolvedColors() {
    stickers.forEach((sticker) => {
      const targetColor = DEFAULT_FACE_COLOR[sticker.userData.face];
      setStickerColor(sticker, targetColor);
    });
    setMessage('Solved colors loaded. Paint any scrambled cube to match yours.');
    renderNow();
  }

  function clearColors() {
    stickers.forEach((sticker) => {
      if (sticker.userData.locked) return;
      setStickerColor(sticker, 'blank');
      sticker.userData.colorKey = null;
    });
    setMessage('All stickers cleared. Use the palette to add colors back.');
    renderNow();
  }

  function buildStateString() {
    const faces = {
      U: new Array(9).fill(null),
      R: new Array(9).fill(null),
      F: new Array(9).fill(null),
      D: new Array(9).fill(null),
      L: new Array(9).fill(null),
      B: new Array(9).fill(null)
    };
    const counts = {
      white: 0,
      yellow: 0,
      red: 0,
      orange: 0,
      blue: 0,
      green: 0
    };

    for (const sticker of stickers) {
      const colorKey = sticker.userData.colorKey;
      if (!colorKey || !COLOR_TO_FACE[colorKey]) {
        setMessage('Color every sticker. Each color should appear 9 times.');
        return null;
      }
      counts[colorKey] += 1;
      faces[sticker.userData.face][sticker.userData.index] = COLOR_TO_FACE[colorKey];
    }

    for (const color of paletteOrder) {
      if (counts[color] !== 9) {
        setMessage(`You have ${counts[color]} ${color} stickers. You need 9.`);
        return null;
      }
    }

    return faceOrder.map((face) => faces[face].join('')).join('');
  }

  function solveCube() {
    const state = buildStateString();
    if (!state) return;

    if (!window.cubejs || !cubejs.solve) {
      setMessage('Solver library did not load. Check your internet connection.');
      return;
    }

    try {
      cubejs.initSolver();
      const algorithm = cubejs.solve(state);
      showSteps(algorithm);
    } catch (error) {
      console.error(error);
      setMessage('That color layout seems impossible. Double-check the stickers.');
    }
  }

  function showSteps(algorithm) {
    stepsEl.innerHTML = '';
    if (!algorithm) {
      setMessage('No solution returned. Try checking the colors and retry.');
      return;
    }

    const moves = algorithm.trim().split(/\s+/).filter(Boolean);
    moves.forEach((move, idx) => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="move">${idx + 1}. ${move}</span> — ${friendlyMove(move)}`;
      stepsEl.appendChild(li);
    });
    setMessage(`Do these ${moves.length} moves slowly. You got this!`);
  }

  function friendlyMove(move) {
    const face = move[0];
    const amount = move.slice(1);
    const faceName = {
      U: 'Top (white)',
      D: 'Bottom (yellow)',
      L: 'Left (orange)',
      R: 'Right (red)',
      F: 'Front (green)',
      B: 'Back (blue)'
    }[face] || 'Face';

    if (amount === "'") return `${faceName}: turn counter-clockwise one quarter turn.`;
    if (amount === '2') return `${faceName}: turn twice (half turn).`;
    return `${faceName}: turn clockwise one quarter turn.`;
  }

  function bindUI() {
    document.getElementById('solvedBtn').addEventListener('click', setSolvedColors);
    document.getElementById('clearBtn').addEventListener('click', clearColors);
    document.getElementById('solveBtn').addEventListener('click', solveCube);
  }

  function setMessage(text) {
    messageEl.textContent = text;
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderNow();
  }

  function renderNow() {
    renderer.render(scene, camera);
  }
})();
