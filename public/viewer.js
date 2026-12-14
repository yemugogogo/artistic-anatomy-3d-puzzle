import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { GLTFLoader } from 'three/addons/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/DRACOLoader.js';
import { ARTISTIC_GROUPS, matchArtisticGroup, translateDetailName } from './anatomy-dict.js';

// ==================== THREE.JS SCENE & STATE ====================
let scene, camera, renderer, controls, raycaster, mouse;
let allMeshes = [];
let groupMeshes = new Map(); // groupId -> Mesh[]
let activeGroups = [];       // ARTISTIC_GROUPS entries that exist in body.glb
let movedMeshes = new Map(); // uuid -> { mesh, originalPos }
let modelRadius = 1.0;

const state = {
  loaded: false,
  system: 'bone',       // 'bone' | 'muscle' | 'both'
  mode: 'explore',      // 'explore' | 'puzzle' | 'quiz'
  clayMode: false,
  muscleOpacity: 0.45,
  soundEnabled: true,

  // Explore
  selectedGroupId: null,
  selectedMesh: null,
  hoveredGroupId: null,
  hoveredMesh: null,
  searchQuery: '',
  learnedIds: new Set(),

  // Puzzle
  puzzleType: 'bone',   // 'bone' | 'muscle'
  puzzleCards: [],
  puzzlePlaced: new Set(),
  puzzleSelectedCardId: null,
  puzzleTargetSlotId: null,
  puzzleLabelMode: 'both', // 'both' | 'zh' | 'en'
  puzzleScore: 0,
  puzzleMistakes: 0,
  puzzleCombo: 0,

  // Quiz
  quizQuestionId: null,
  quizOptions: [],
  quizAnswered: null,
  quizScore: 0,
  quizTotal: 0,
  quizStreak: 0
};

// Shared Special Materials
const MATS = {
  clayBone: new THREE.MeshStandardMaterial({ color: 0xe6e1d6, roughness: 0.72, metalness: 0.04 }),
  clayMuscle: new THREE.MeshStandardMaterial({ color: 0xd4cfc7, roughness: 0.65, metalness: 0.04 }),
  ghostSlot: new THREE.MeshStandardMaterial({
    color: 0x64748b,
    transparent: true,
    opacity: 0.22,
    roughness: 0.8,
    depthWrite: false
  }),
  ghostHover: new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x2563eb,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.48,
    roughness: 0.5,
    depthWrite: false
  }),
  ghostTarget: new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.62,
    roughness: 0.4,
    depthWrite: false
  }),
  selected: new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.35,
    roughness: 0.45
  }),
  quizHighlight: new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.5,
    roughness: 0.4
  }),
  moved: new THREE.MeshStandardMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.32,
    depthWrite: false
  })
};

// ==================== AUDIO FEEDBACK ====================
let audioCtx = null;
function playTone(kind) {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    if (kind === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (kind === 'error') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(150, now + 0.16);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.21);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(460, now);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
    }
  } catch (_) {}
}

// ==================== INITIALIZATION ====================
function init() {
  const container = document.getElementById('canvas-container');
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(45, container.clientWidth / Math.max(1, container.clientHeight), 0.05, 100);
  camera.position.set(0, 0.2, 2.8);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  // 3-Point Artistic Studio Lighting
  const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x334155, 0.75);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
  fillLight.position.set(-5, 2, 3);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.55);
  rimLight.position.set(0, 4, -6);
  scene.add(rimLight);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 0.5;
  controls.maxDistance = 8.0;

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  bindEvents();
  loadModel();
  animate();
}

function loadModel() {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('./libs/draco/');
  loader.setDRACOLoader(dracoLoader);

  const fillEl = document.getElementById('loading-fill');
  const textEl = document.getElementById('loading-text');

  loader.load(
    'body.glb',
    (gltf) => {
      const model = gltf.scene;
      scene.add(model);

      // Center model at origin
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      model.position.sub(center);
      modelRadius = Math.max(size.x, size.y, size.z) * 0.5;

      // Index all meshes & map them to artistic groups
      model.traverse((child) => {
        if (!child.isMesh) return;
        const type = child.userData?.type === 'muscle' ? 'muscle' : 'bone';
        const group = matchArtisticGroup(child.userData, child.name);

        child.userData.anatomyType = type;
        child.userData.groupId = group ? group.id : null;
        child.userData.baseMaterial = child.material;
        child.userData.originalPos = child.position.clone();
        allMeshes.push(child);

        if (group) {
          if (!groupMeshes.has(group.id)) groupMeshes.set(group.id, []);
          groupMeshes.get(group.id).push(child);
        }
      });

      activeGroups = ARTISTIC_GROUPS.filter((g) => (groupMeshes.get(g.id) || []).length > 0);
      state.loaded = true;

      const firstBone = activeGroups.find((g) => g.type === 'bone');
      if (firstBone) {
        state.selectedGroupId = firstBone.id;
        state.learnedIds.add(firstBone.id);
      }

      document.getElementById('loading-overlay').classList.add('hidden');
      setCameraPreset('front', false);
      applyVisualState();
      updateTopChrome();
      renderSidePanel();
    },
    (xhr) => {
      if (xhr.total > 0) {
        const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
        fillEl.style.width = `${pct}%`;
        textEl.textContent = `正在載入真實 3D 人體模型... ${pct}%`;
      }
    },
    (err) => {
      console.error('Model load error:', err);
      textEl.textContent = '模型載入失敗，請確認以本機伺服器或 GitHub Pages 開啟（不可直接雙擊 file:// 開啟）。';
    }
  );
}

// ==================== VISUAL MATERIAL & VISIBILITY ENGINE ====================
function getXrayMaterial(mesh, opacity) {
  if (!mesh.userData.xrayMat) {
    const src = state.clayMode ? MATS.clayMuscle : mesh.userData.baseMaterial;
    const m = src.clone();
    m.transparent = true;
    m.depthWrite = false;
    mesh.userData.xrayMat = m;
  }
  mesh.userData.xrayMat.opacity = opacity;
  return mesh.userData.xrayMat;
}

function getBaseMaterial(mesh) {
  if (state.clayMode) {
    return mesh.userData.anatomyType === 'bone' ? MATS.clayBone : MATS.clayMuscle;
  }
  return mesh.userData.baseMaterial;
}

function applyVisualState() {
  if (!state.loaded) return;

  for (const mesh of allMeshes) {
    const type = mesh.userData.anatomyType;
    const gid = mesh.userData.groupId;

    // 1. EXPLORE MODE
    if (state.mode === 'explore') {
      const visible = state.system === 'both' || state.system === type;
      mesh.visible = visible;
      if (!visible) continue;

      if (movedMeshes.has(mesh.uuid)) {
        mesh.material = MATS.moved;
        continue;
      }

      const isSelected = (gid && gid === state.selectedGroupId) || (!gid && mesh === state.selectedMesh);
      if (isSelected) {
        mesh.material = MATS.selected;
      } else if (state.system === 'both' && type === 'muscle' && state.muscleOpacity < 0.99) {
        mesh.material = getXrayMaterial(mesh, state.muscleOpacity);
      } else {
        mesh.material = getBaseMaterial(mesh);
      }
      continue;
    }

    // 2. PUZZLE MODE
    if (state.mode === 'puzzle') {
      // Ensure all meshes are back at original positions in puzzle mode
      if (movedMeshes.has(mesh.uuid)) {
        mesh.position.copy(mesh.userData.originalPos);
        movedMeshes.delete(mesh.uuid);
      }

      if (state.puzzleType === 'bone') {
        if (type !== 'bone') { mesh.visible = false; continue; }
        mesh.visible = true;
        if (!gid) {
          mesh.material = MATS.ghostSlot;
          continue;
        }
        if (state.puzzlePlaced.has(gid)) {
          mesh.material = getBaseMaterial(mesh);
        } else if (state.puzzleTargetSlotId === gid) {
          mesh.material = MATS.ghostTarget;
        } else if (state.hoveredGroupId === gid) {
          mesh.material = MATS.ghostHover;
        } else {
          mesh.material = MATS.ghostSlot;
        }
      } else {
        // Muscle puzzle: keep real skeleton underneath as reference!
        if (type === 'bone') {
          mesh.visible = true;
          mesh.material = getBaseMaterial(mesh);
          continue;
        }
        if (!gid) {
          mesh.visible = false; // Hide tiny non-artistic deep muscles in puzzle
          continue;
        }
        mesh.visible = true;
        if (state.puzzlePlaced.has(gid)) {
          mesh.material = getBaseMaterial(mesh);
        } else if (state.puzzleTargetSlotId === gid) {
          mesh.material = MATS.ghostTarget;
        } else if (state.hoveredGroupId === gid) {
          mesh.material = MATS.ghostHover;
        } else {
          mesh.material = MATS.ghostSlot;
        }
      }
      continue;
    }

    // 3. QUIZ MODE
    if (state.mode === 'quiz') {
      const targetGroup = activeGroups.find((g) => g.id === state.quizQuestionId);
      const quizType = targetGroup ? targetGroup.type : state.system;
      if (quizType === 'bone') {
        mesh.visible = type === 'bone';
      } else {
        mesh.visible = type === 'bone' || Boolean(gid);
      }
      if (!mesh.visible) continue;

      if (gid && gid === state.quizQuestionId) {
        mesh.material = MATS.quizHighlight;
      } else if (quizType === 'muscle' && type === 'muscle') {
        mesh.material = getXrayMaterial(mesh, 0.25);
      } else {
        mesh.material = getBaseMaterial(mesh);
      }
    }
  }
}

// ==================== CAMERA HELPERS ====================
function tweenCamera(targetPos, lookAtPos, duration = 550) {
  new TWEEN.Tween(camera.position)
    .to({ x: targetPos.x, y: targetPos.y, z: targetPos.z }, duration)
    .easing(TWEEN.Easing.Cubic.Out)
    .start();
  new TWEEN.Tween(controls.target)
    .to({ x: lookAtPos.x, y: lookAtPos.y, z: lookAtPos.z }, duration)
    .easing(TWEEN.Easing.Cubic.Out)
    .start();
}

function setCameraPreset(preset, smooth = true) {
  const d = modelRadius * 2.75;
  const target = new THREE.Vector3(0, 0, 0);
  let pos = new THREE.Vector3(0, 0.1 * modelRadius, d);
  if (preset === 'back') pos.set(0, 0.1 * modelRadius, -d);
  if (preset === 'side') pos.set(d, 0.1 * modelRadius, 0);
  if (preset === 'reset') pos.set(d * 0.35, 0.12 * modelRadius, d * 0.94);

  if (smooth) {
    tweenCamera(pos, target, 500);
  } else {
    camera.position.copy(pos);
    controls.target.copy(target);
    controls.update();
  }
}

function focusGroup(groupId) {
  const meshes = groupMeshes.get(groupId);
  const group = activeGroups.find((g) => g.id === groupId);
  if (!meshes || !meshes.length) return;

  const box = new THREE.Box3();
  meshes.forEach((m) => box.expandByObject(m));
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const dist = Math.max(modelRadius * 1.15, Math.max(size.x, size.y, size.z) * 2.5);

  const az = group?.cameraHint?.az ?? 0.3;
  const el = group?.cameraHint?.el ?? 0.12;
  const pos = new THREE.Vector3(
    center.x + dist * Math.cos(el) * Math.sin(az),
    center.y + dist * Math.sin(el),
    center.z + dist * Math.cos(el) * Math.cos(az)
  );
  tweenCamera(pos, center, 550);
}

// ==================== PEEL / DISSECT ANIMATION ====================
function animateMeshArc(mesh, targetPos, duration = 650, onDone = null) {
  const start = mesh.position.clone();
  const mid = start.clone().lerp(targetPos, 0.5);
  mid.y = Math.max(start.y, targetPos.y) + 0.35;
  const curve = new THREE.QuadraticBezierCurve3(start, mid, targetPos);
  const tObj = { t: 0 };
  new TWEEN.Tween(tObj)
    .to({ t: 1 }, duration)
    .easing(TWEEN.Easing.Cubic.InOut)
    .onUpdate(() => mesh.position.copy(curve.getPoint(tObj.t)))
    .onComplete(() => { if (onDone) onDone(); })
    .start();
}

function peelSelectedGroup() {
  if (state.mode !== 'explore') return;
  const targets = state.selectedGroupId
    ? (groupMeshes.get(state.selectedGroupId) || [])
    : (state.selectedMesh ? [state.selectedMesh] : []);
  if (!targets.length) return;

  targets.forEach((mesh) => {
    if (movedMeshes.has(mesh.uuid)) return;
    movedMeshes.set(mesh.uuid, { mesh, originalPos: mesh.userData.originalPos.clone() });
    const side = mesh.userData.anatomyType === 'muscle' ? -1 : 1;
    const pilePos = new THREE.Vector3(
      side * (modelRadius * 0.95 + (Math.random() - 0.5) * 0.35),
      -modelRadius * 0.92 + Math.random() * 0.12,
      (Math.random() - 0.5) * 0.35
    );
    animateMeshArc(mesh, pilePos, 650);
  });
  playTone('click');
  applyVisualState();
  renderSidePanel();
}

function restoreAllMoved() {
  movedMeshes.forEach(({ mesh, originalPos }) => {
    animateMeshArc(mesh, originalPos, 600);
  });
  movedMeshes.clear();
  playTone('click');
  applyVisualState();
  renderSidePanel();
}

// ==================== PUZZLE & QUIZ LOGIC ====================
function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getGroupsForSystem(sys) {
  if (sys === 'both') return activeGroups;
  return activeGroups.filter((g) => g.type === sys);
}

function initPuzzle() {
  const pool = getGroupsForSystem(state.puzzleType);
  state.puzzlePlaced = new Set();
  state.puzzleSelectedCardId = null;
  state.puzzleTargetSlotId = null;
  state.puzzleScore = 0;
  state.puzzleMistakes = 0;
  state.puzzleCombo = 0;
  state.puzzleCards = shuffle(pool.map((g) => g.id));
  setCameraPreset('reset', true);
  applyVisualState();
  updateTopChrome();
  renderSidePanel();
}

function selectPuzzleCard(groupId) {
  if (state.puzzlePlaced.has(groupId)) return;
  state.puzzleSelectedCardId = groupId;
  if (state.puzzleTargetSlotId) {
    attemptPuzzleMatch(groupId, state.puzzleTargetSlotId);
  } else {
    playTone('click');
    renderSidePanel();
  }
}

function handlePuzzleSlotClick(groupId) {
  if (!groupId || state.puzzlePlaced.has(groupId)) return;
  state.puzzleTargetSlotId = groupId;
  if (state.puzzleSelectedCardId) {
    attemptPuzzleMatch(state.puzzleSelectedCardId, groupId);
  } else {
    playTone('click');
    applyVisualState();
    renderSidePanel();
  }
}

function attemptPuzzleMatch(cardId, slotId) {
  if (cardId === slotId) {
    state.puzzlePlaced.add(slotId);
    state.puzzleCombo += 1;
    state.puzzleScore += 100 + (state.puzzleCombo - 1) * 25;
    state.puzzleSelectedCardId = null;
    state.puzzleTargetSlotId = null;
    state.learnedIds.add(slotId);
    playTone('success');

    // Fly-in assembly pop animation from slightly outward
    const meshes = groupMeshes.get(slotId) || [];
    meshes.forEach((m) => {
      const orig = m.userData.originalPos.clone();
      m.position.set(orig.x * 1.18, orig.y + 0.08, orig.z * 1.18 + 0.12);
      animateMeshArc(m, orig, 420);
    });
  } else {
    state.puzzleCombo = 0;
    state.puzzleMistakes += 1;
    state.puzzleTargetSlotId = null;
    playTone('error');
  }
  applyVisualState();
  updateTopChrome();
  renderSidePanel();
}

function hintPuzzle() {
  const remaining = state.puzzleCards.filter((id) => !state.puzzlePlaced.has(id));
  if (!remaining.length) return;
  const targetId = state.puzzleSelectedCardId || remaining[0];
  state.puzzleSelectedCardId = targetId;
  state.puzzleTargetSlotId = targetId;
  focusGroup(targetId);
  playTone('click');
  applyVisualState();
  renderSidePanel();
}

function nextQuizQuestion() {
  const pool = getGroupsForSystem(state.system);
  if (!pool.length) return;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractors = shuffle(pool.filter((g) => g.id !== target.id)).slice(0, 3);
  state.quizQuestionId = target.id;
  state.quizOptions = shuffle([target, ...distractors]);
  state.quizAnswered = null;
  focusGroup(target.id);
  applyVisualState();
  updateTopChrome();
  renderSidePanel();
}

function answerQuiz(optId) {
  if (state.quizAnswered !== null) return;
  state.quizAnswered = optId;
  state.quizTotal += 1;
  if (optId === state.quizQuestionId) {
    state.quizScore += 1;
    state.quizStreak += 1;
    state.learnedIds.add(optId);
    playTone('success');
  } else {
    state.quizStreak = 0;
    playTone('error');
  }
  updateTopChrome();
  renderSidePanel();
}

// ==================== POINTER INTERACTION ====================
function getRayHit(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  let candidates = allMeshes.filter((m) => m.visible);
  if (state.mode === 'puzzle') {
    candidates = candidates.filter((m) => m.userData.anatomyType === state.puzzleType && m.userData.groupId);
  }
  const hits = raycaster.intersectObjects(candidates, false);
  return hits.length > 0 ? hits[0].object : null;
}

function bindEvents() {
  // System buttons
  document.querySelectorAll('[data-sys]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.system = btn.dataset.sys;
      if (state.system === 'bone' || state.system === 'muscle') {
        state.puzzleType = state.system;
      }
      if (state.mode === 'puzzle') initPuzzle();
      else if (state.mode === 'quiz') nextQuizQuestion();
      else {
        const list = getGroupsForSystem(state.system);
        if (list.length && !list.some((g) => g.id === state.selectedGroupId)) {
          state.selectedGroupId = list[0].id;
        }
        applyVisualState();
        updateTopChrome();
        renderSidePanel();
      }
    });
  });

  // Mode buttons
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      if (state.mode === 'puzzle') {
        if (state.system === 'bone' || state.system === 'muscle') state.puzzleType = state.system;
        initPuzzle();
      } else if (state.mode === 'quiz') {
        nextQuizQuestion();
      } else {
        applyVisualState();
        updateTopChrome();
        renderSidePanel();
      }
    });
  });

  // Camera & Tool buttons
  document.getElementById('cam-front').addEventListener('click', () => setCameraPreset('front'));
  document.getElementById('cam-back').addEventListener('click', () => setCameraPreset('back'));
  document.getElementById('cam-side').addEventListener('click', () => setCameraPreset('side'));
  document.getElementById('cam-reset').addEventListener('click', () => setCameraPreset('reset'));
  document.getElementById('btn-restore-all').addEventListener('click', restoreAllMoved);

  document.getElementById('btn-clay').addEventListener('click', (e) => {
    state.clayMode = !state.clayMode;
    e.currentTarget.classList.toggle('active', state.clayMode);
    allMeshes.forEach((m) => { delete m.userData.xrayMat; });
    applyVisualState();
  });

  document.getElementById('btn-sound').addEventListener('click', (e) => {
    state.soundEnabled = !state.soundEnabled;
    e.currentTarget.classList.toggle('active', state.soundEnabled);
    e.currentTarget.textContent = state.soundEnabled ? '🔊 音效' : '🔇 靜音';
  });

  document.getElementById('muscle-opacity').addEventListener('input', (e) => {
    state.muscleOpacity = Number(e.target.value) / 100;
    applyVisualState();
  });

  // Canvas pointer click vs drag
  let downX = 0, downY = 0, lastHover = 0;
  const dom = renderer.domElement;
  const tooltip = document.getElementById('hover-tooltip');

  dom.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });

  dom.addEventListener('pointermove', (e) => {
    if (!state.loaded || state.mode === 'quiz') {
      tooltip.classList.add('hidden');
      return;
    }
    const now = performance.now();
    if (now - lastHover < 65) return;
    lastHover = now;

    const hit = getRayHit(e.clientX, e.clientY);
    const gid = hit ? hit.userData.groupId : null;
    if (state.hoveredGroupId !== gid) {
      state.hoveredGroupId = gid;
      if (state.mode === 'puzzle') applyVisualState();
    }

    if (hit) {
      const rect = dom.getBoundingClientRect();
      tooltip.style.left = `${Math.min(rect.width - 170, Math.max(8, e.clientX - rect.left + 12))}px`;
      tooltip.style.top = `${Math.max(8, e.clientY - rect.top - 30)}px`;
      const group = activeGroups.find((g) => g.id === gid);
      if (state.mode === 'puzzle') {
        tooltip.textContent = state.puzzlePlaced.has(gid) ? `✅ ${group.name}` : '🧩 點擊此處組裝部位';
      } else {
        const icon = hit.userData.anatomyType === 'bone' ? '🦴' : '💪';
        tooltip.textContent = group ? `${icon} ${group.name}` : `${icon} ${translateDetailName(hit.userData?.name)}`;
      }
      tooltip.classList.remove('hidden');
    } else {
      tooltip.classList.add('hidden');
    }
  });

  dom.addEventListener('pointerup', (e) => {
    if (!state.loaded) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
    const hit = getRayHit(e.clientX, e.clientY);
    if (!hit) return;

    if (state.mode === 'explore') {
      if (movedMeshes.has(hit.uuid)) {
        const entry = movedMeshes.get(hit.uuid);
        animateMeshArc(hit, entry.originalPos, 550);
        movedMeshes.delete(hit.uuid);
        playTone('click');
        applyVisualState();
        renderSidePanel();
        return;
      }
      state.selectedMesh = hit;
      state.selectedGroupId = hit.userData.groupId;
      if (state.selectedGroupId) state.learnedIds.add(state.selectedGroupId);
      playTone('click');
      applyVisualState();
      renderSidePanel();
    } else if (state.mode === 'puzzle') {
      handlePuzzleSlotClick(hit.userData.groupId);
    }
  });

  window.addEventListener('resize', () => {
    const container = document.getElementById('canvas-container');
    camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}

// ==================== UI RENDERING ====================
function updateTopChrome() {
  document.querySelectorAll('[data-sys]').forEach((b) => b.classList.toggle('active', b.dataset.sys === state.system));
  document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));

  const xrayWrap = document.getElementById('xray-slider-wrap');
  xrayWrap.classList.toggle('hidden', !(state.mode === 'explore' && state.system === 'both'));

  const restoreBtn = document.getElementById('btn-restore-all');
  restoreBtn.classList.toggle('hidden', state.mode !== 'explore');

  const hint = document.getElementById('hud-hint');
  const score = document.getElementById('hud-score');

  if (state.mode === 'explore') {
    hint.textContent = '🖱️ 左鍵旋轉・右鍵平移・滾輪縮放・點擊部位查看藝用骨點';
    score.classList.add('hidden');
  } else if (state.mode === 'puzzle') {
    const total = getGroupsForSystem(state.puzzleType).length;
    hint.textContent = `🧩 ${state.puzzleType === 'bone' ? '骨骼區塊' : '肌肉區塊'}拼圖：選名稱卡點 3D 空槽`;
    score.classList.remove('hidden');
    score.innerHTML = `已組裝 <strong>${state.puzzlePlaced.size}/${total}</strong>・分數 <strong>${state.puzzleScore}</strong>`;
  } else {
    hint.textContent = '🎯 測驗：猜猜橘黃色高亮的部位名稱';
    score.classList.remove('hidden');
    score.innerHTML = `答對 <strong>${state.quizScore}/${state.quizTotal}</strong>・連勝 <strong>${state.quizStreak}</strong>`;
  }
}

function renderSidePanel() {
  const panel = document.getElementById('side-panel');
  if (!state.loaded) {
    panel.innerHTML = `<div class="card"><div class="desc-text">模型載入完成後，這裡會顯示藝用解剖知識卡與分區拼圖清單。</div></div>`;
    return;
  }

  if (state.mode === 'explore') {
    const group = activeGroups.find((g) => g.id === state.selectedGroupId);
    const mesh = state.selectedMesh;
    const list = getGroupsForSystem(state.system);
    const filtered = list.filter((g) =>
      !state.searchQuery ||
      g.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      g.en.toLowerCase().includes(state.searchQuery.toLowerCase())
    );
    const learnedCount = list.filter((g) => state.learnedIds.has(g.id)).length;

    const detailZh = mesh ? translateDetailName(mesh.userData?.name) : '';
    const detailEn = mesh?.userData?.nameDetail || mesh?.userData?.name || '';
    const wikiUrl = mesh?.userData?.wikiLink || '';

    panel.innerHTML = `
      <div class="card">
        <span class="tag">${group ? (group.type === 'bone' ? '🦴 骨骼系統' : '💪 肌肉系統') + '・' + group.region : '🔍 細部解剖構造'}</span>
        <h2>${group ? group.name : (detailZh || '點擊 3D 模型開始認識')}</h2>
        <div class="en-sub">${group ? group.en : detailEn}</div>
        ${detailZh && group ? `<div class="desc-text">目前點選細部：<strong style="color:var(--text)">${detailZh}</strong>（${detailEn}）</div>` : ''}
        ${group ? `<div class="landmark-box"><strong>🎨 藝用骨點／造型重點：</strong>${group.landmark}</div>` : ''}
        <div class="desc-text">${group ? group.desc : '點擊右側清單或左側 3D 模型中的任意骨骼或肌肉，查看詳細中文名稱與藝用造型要點。'}</div>
        <div class="action-row">
          <button id="act-peel" class="btn">📦 移開此部位看底層</button>
          ${group ? `<button id="act-focus" class="btn">🎯 聚焦視角</button>` : ''}
          ${wikiUrl ? `<a class="btn" href="${wikiUrl}" target="_blank" rel="noopener">Wikipedia →</a>` : ''}
        </div>
      </div>

      <div style="display:flex; align-items:center; justify-content:space-between; font-size:12px;">
        <strong>藝用核心部位（已認識 ${learnedCount}/${list.length}）</strong>
        <button id="act-go-puzzle" class="btn btn-primary" style="padding:4px 9px;">🧩 開始拼圖</button>
      </div>

      <input id="explore-search" class="search-input" type="text" placeholder="搜尋中文或英文部位名稱..." value="${state.searchQuery}" />

      <div class="part-grid">
        ${filtered.map((g) => `
          <button class="part-btn ${g.id === state.selectedGroupId ? 'active' : ''}" data-pick-group="${g.id}">
            <div class="title">${g.type === 'bone' ? '🦴' : '💪'} ${g.name}</div>
            <div class="sub">${g.en}</div>
          </button>
        `).join('')}
      </div>
    `;

    document.getElementById('act-peel')?.addEventListener('click', peelSelectedGroup);
    document.getElementById('act-focus')?.addEventListener('click', () => focusGroup(state.selectedGroupId));
    document.getElementById('act-go-puzzle')?.addEventListener('click', () => {
      state.mode = 'puzzle';
      if (state.system === 'bone' || state.system === 'muscle') state.puzzleType = state.system;
      initPuzzle();
    });
    document.getElementById('explore-search')?.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderSidePanel();
    });
    panel.querySelectorAll('[data-pick-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedGroupId = btn.dataset.pickGroup;
        state.selectedMesh = (groupMeshes.get(state.selectedGroupId) || [])[0] || null;
        state.learnedIds.add(state.selectedGroupId);
        focusGroup(state.selectedGroupId);
        playTone('click');
        applyVisualState();
        renderSidePanel();
      });
    });
    return;
  }

  if (state.mode === 'puzzle') {
    const pool = getGroupsForSystem(state.puzzleType);
    if (state.puzzlePlaced.size === pool.length) {
      const nextType = state.puzzleType === 'bone' ? 'muscle' : 'bone';
      panel.innerHTML = `
        <div class="card" style="text-align:center; padding:22px 16px;">
          <div style="font-size:34px;">🎉</div>
          <h2>${state.puzzleType === 'bone' ? '骨骼區塊' : '肌肉區塊'}拼圖完成！</h2>
          <div class="desc-text">你已成功組裝全部 ${pool.length} 組真實藝用解剖部位。</div>
          <div class="stat-grid">
            <div class="stat-box"><div class="label">最終分數</div><div class="val">${state.puzzleScore}</div></div>
            <div class="stat-box"><div class="label">失誤次數</div><div class="val">${state.puzzleMistakes}</div></div>
          </div>
          <div class="action-row" style="justify-content:center; margin-top:8px;">
            <button id="pz-next-sys" class="btn btn-primary">${nextType === 'muscle' ? '💪 挑戰肌肉區塊拼圖' : '🦴 挑戰骨骼區塊拼圖'}</button>
            <button id="pz-retry" class="btn">再玩一次</button>
          </div>
        </div>
      `;
      document.getElementById('pz-next-sys').addEventListener('click', () => {
        state.system = nextType;
        state.puzzleType = nextType;
        initPuzzle();
      });
      document.getElementById('pz-retry').addEventListener('click', initPuzzle);
      return;
    }

    const sel = activeGroups.find((g) => g.id === state.puzzleSelectedCardId);
    panel.innerHTML = `
      <div class="card">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <strong>🧩 ${state.puzzleType === 'bone' ? `骨骼區塊拼圖（${pool.length} 組）` : `肌肉區塊拼圖（${pool.length} 組・骨架打底）`}</strong>
          <button id="pz-hint" class="btn" style="padding:4px 9px;">💡 提示位置</button>
        </div>
        <div class="desc-text">
          ${sel
            ? `已選取「<strong style="color:var(--text)">${sel.name}</strong>」，請點擊 3D 人體上的對應透明空槽！`
            : state.puzzleTargetSlotId
              ? '已點選 3D 模型空槽（藍色高亮），請點選下方正確的名稱卡！'
              : '點選下方一張名稱卡，再點擊左側 3D 模型對應位置進行組裝（也可先點模型再選卡）。'}
        </div>
        <div class="action-row">
          <span style="font-size:11px; color:var(--muted); align-self:center;">卡片顯示：</span>
          ${[['both', '中+英'], ['zh', '僅中文'], ['en', '僅英文']].map(([m, lbl]) => `
            <button class="btn ${state.puzzleLabelMode === m ? 'btn-primary' : ''}" style="padding:3px 8px; font-size:11px;" data-label-mode="${m}">${lbl}</button>
          `).join('')}
        </div>
      </div>

      <div class="part-grid">
        ${state.puzzleCards.map((id) => {
          const g = activeGroups.find((x) => x.id === id);
          if (!g) return '';
          const placed = state.puzzlePlaced.has(id);
          const selected = state.puzzleSelectedCardId === id;
          const title = state.puzzleLabelMode === 'en' ? g.en : g.name;
          const sub = state.puzzleLabelMode === 'both' ? g.en : g.region;
          return `
            <button class="part-btn ${placed ? 'placed' : ''} ${selected ? 'pulse' : ''}" data-card-id="${id}" ${placed ? 'disabled' : ''}>
              <div class="title">${placed ? '✅' : (g.type === 'bone' ? '🦴' : '💪')} ${title}</div>
              <div class="sub">${sub}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('pz-hint')?.addEventListener('click', hintPuzzle);
    panel.querySelectorAll('[data-label-mode]').forEach((b) => {
      b.addEventListener('click', () => { state.puzzleLabelMode = b.dataset.labelMode; renderSidePanel(); });
    });
    panel.querySelectorAll('[data-card-id]').forEach((b) => {
      b.addEventListener('click', () => selectPuzzleCard(b.dataset.cardId));
    });
    return;
  }

  // QUIZ MODE
  const target = activeGroups.find((g) => g.id === state.quizQuestionId);
  if (!target) return;
  const answered = state.quizAnswered !== null;
  const ok = state.quizAnswered === target.id;

  panel.innerHTML = `
    <div class="card">
      <span class="tag">${target.type === 'bone' ? '🦴 骨骼名稱測驗' : '💪 肌肉名稱測驗'}</span>
      <h2>請問 3D 模型中「橘黃色高亮」的是哪個部位？</h2>
      <div class="desc-text">區域提示：${target.region}（可自由旋轉 3D 模型多角度觀察）</div>
    </div>

    <div style="display:flex; flex-direction:column; gap:8px;">
      ${state.quizOptions.map((opt) => {
        let cls = '';
        if (answered) {
          if (opt.id === target.id) cls = 'correct';
          else if (opt.id === state.quizAnswered) cls = 'wrong';
          else cls = 'dim';
        }
        return `
          <button class="quiz-option ${cls}" data-quiz-opt="${opt.id}" ${answered ? 'disabled' : ''}>
            <div style="font-weight:700; font-size:13px;">${opt.name}</div>
            <div class="en-sub" style="margin-top:2px;">${opt.en}</div>
          </button>
        `;
      }).join('')}
    </div>

    ${answered ? `
      <div class="card">
        <strong style="font-size:14px;">${ok ? '✅ 答對了！' : `❌ 正確答案是：${target.name}`}</strong>
        <div class="landmark-box"><strong>🎨 藝用重點：</strong>${target.landmark}</div>
        <button id="quiz-next" class="btn btn-primary" style="width:100%;">下一題 →</button>
      </div>
    ` : ''}
  `;

  panel.querySelectorAll('[data-quiz-opt]').forEach((b) => {
    b.addEventListener('click', () => answerQuiz(b.dataset.quizOpt));
  });
  document.getElementById('quiz-next')?.addEventListener('click', nextQuizQuestion);
}

// ==================== ANIMATION LOOP ====================
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  TWEEN.update();
  renderer.render(scene, camera);
}

init();
