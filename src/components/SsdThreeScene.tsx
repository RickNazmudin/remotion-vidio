import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import {
  SSD_HEIGHT,
  SSD_PALETTE,
  SSD_WIDTH,
  SsdMode,
} from "../Timeline";

export type SsdFocusPart =
  | "none"
  | "ssd"
  | "nand"
  | "hddVsSsd"
  | "cellArray"
  | "transistor"
  | "controller"
  | "hostScreen";

export interface SsdCameraSpec {
  pos: [number, number, number];
  target: [number, number, number];
}

interface SsdThreeSceneProps {
  mode: SsdMode;
  focusPart: SsdFocusPart;
  progress: number;
  explode: number;
  cameraSpec: SsdCameraSpec;
}

interface SsdCalloutMeta {
  code: string;
  title: string;
  detail: string;
  worldPos: [number, number, number];
  labelSide: "left" | "right";
  labelY: number;
}

const CALLOUT_MAP: Record<Exclude<SsdFocusPart, "none">, SsdCalloutMeta> = {
  ssd: {
    code: "01",
    title: "NVMe M.2 SSD",
    detail: "80 × 22 mm · SOLID STATE",
    worldPos: [0.0, 0.28, 0.0],
    labelSide: "right",
    labelY: 360,
  },
  nand: {
    code: "02",
    title: "CHIP NAND FLASH",
    detail: "NON-VOLATILE · 3D TLC/QLC",
    worldPos: [0.45, 0.45, 0.0],
    labelSide: "right",
    labelY: 340,
  },
  hddVsSsd: {
    code: "03",
    title: "0 RPM SOLID STATE",
    detail: "TANPA PIRINGAN BERPUTAR",
    worldPos: [0.85, 0.35, 0.0],
    labelSide: "right",
    labelY: 320,
  },
  cellArray: {
    code: "04",
    title: "MATRIKS 3D NAND",
    detail: "JUTAAN SEL MEMORI BERTUMPUK",
    worldPos: [0.0, 0.85, 0.0],
    labelSide: "right",
    labelY: 280,
  },
  transistor: {
    code: "05",
    title: "SEL TRANSISTOR",
    detail: "CHARGE TRAP · ELEKTRON TERPERANGKAP",
    worldPos: [0.0, 0.65, 0.0],
    labelSide: "right",
    labelY: 290,
  },
  controller: {
    code: "06",
    title: "SSD CONTROLLER",
    detail: "MANAJEMEN TULIS & ALOKASI SEL",
    worldPos: [-0.65, 0.48, 0.0],
    labelSide: "left",
    labelY: 330,
  },
  hostScreen: {
    code: "07",
    title: "AKSES ELEKTRONIK",
    detail: "BACA INSTAN KE KOMPUTER",
    worldPos: [1.15, 1.05, -0.95],
    labelSide: "right",
    labelY: 300,
  },
};

export const SsdThreeScene: React.FC<SsdThreeSceneProps> = ({
  mode,
  focusPart,
  progress,
  explode,
  cameraSpec,
}) => {
  const frame = useCurrentFrame();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const [dimSpan, setDimSpan] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    ssdGroup: THREE.Group;
    baseLayer: THREE.Group;
    pcbLayer: THREE.Group;
    heatsinkLayer: THREE.Group;
    nandMat: THREE.MeshStandardMaterial;
    ctrlMat: THREE.MeshStandardMaterial;
    ledBarMat: THREE.MeshStandardMaterial;
    fileTilesGroup: THREE.Group;
    hddGroup: THREE.Group;
    platterMesh: THREE.Mesh;
    actuatorArm: THREE.Group;
    nandArrayGroup: THREE.Group;
    cellGroup: THREE.Group;
    chargeTrapMat: THREE.MeshStandardMaterial;
    electronsGroup: THREE.Group;
    dataFlowGroup: THREE.Group;
    hostGroup: THREE.Group;
    hostFileCard: THREE.Mesh;
    disposeAll: () => void;
  } | null>(null);

  // High-res procedural PCB texture for M.2 2280 NVMe SSD
  const pcbCanvas = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#123B2D";
      ctx.fillRect(0, 0, 1024, 384);

      // Subtle ground pour grid
      ctx.strokeStyle = "rgba(56, 150, 112, 0.3)";
      ctx.lineWidth = 2;
      for (let x = 24; x < 1024; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 384);
        ctx.stroke();
      }

      // Gold M.2 M-Key edge connector pins on the left
      ctx.fillStyle = "#E0B85A";
      for (let i = 0; i < 14; i++) {
        if (i === 10) continue; // M-key notch gap
        ctx.fillRect(10, 26 + i * 24, 48, 14);
      }

      // Copper/gold high-speed PCIe traces
      ctx.strokeStyle = "#D4AF5A";
      ctx.lineWidth = 3;
      for (let lane = 0; lane < 6; lane++) {
        const y = 76 + lane * 44;
        ctx.beginPath();
        ctx.moveTo(64, y);
        ctx.lineTo(260, y);
        ctx.lineTo(310, y + (lane % 2 === 0 ? 12 : -12));
        ctx.lineTo(940, y + (lane % 2 === 0 ? 12 : -12));
        ctx.stroke();

        ctx.fillStyle = "#E8C66D";
        ctx.beginPath();
        ctx.arc(940, y + (lane % 2 === 0 ? 12 : -12), 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Silkscreen
      ctx.strokeStyle = "rgba(241, 239, 233, 0.5)";
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 16, 932, 352);
      ctx.fillStyle = "rgba(241, 239, 233, 0.82)";
      ctx.font = "bold 20px monospace";
      ctx.fillText("NVMe M.2 2280 · PCIe 4.0 x4", 92, 46);
      ctx.font = "16px monospace";
      ctx.fillText("U1 CONTROLLER", 185, 344);
      ctx.fillText("U2 DRAM", 375, 344);
      ctx.fillText("NAND0", 560, 344);
      ctx.fillText("NAND1", 790, 344);
    }
    return canvas;
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(SSD_WIDTH, SSD_HEIGHT);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      SSD_WIDTH / SSD_HEIGHT,
      0.1,
      60
    );

    // Studio teardown lighting (warm key + cool rim + hemisphere fill)
    scene.add(new THREE.AmbientLight(0xd8dee9, 0.5));
    scene.add(new THREE.HemisphereLight(0xf1efe9, 0x1a1d24, 0.55));

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.05);
    keyLight.position.set(3.6, 5.8, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLeft = new THREE.DirectionalLight(0x9bc4ff, 1.75);
    rimLeft.position.set(-4.0, 3.6, -3.5);
    scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight(0xffd6b3, 0.95);
    rimRight.position.set(3.8, 2.6, -3.2);
    scene.add(rimRight);

    // Seamless shadow-only studio floor
    const floorGeom = new THREE.PlaneGeometry(14, 14);
    floorGeom.rotateX(-Math.PI / 2);
    const floorMesh = new THREE.Mesh(
      floorGeom,
      new THREE.ShadowMaterial({ opacity: 0.45 })
    );
    floorMesh.position.y = -0.02;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Soft radial contact shadow
    const sCanvas = document.createElement("canvas");
    sCanvas.width = 256;
    sCanvas.height = 256;
    const sCtx = sCanvas.getContext("2d");
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 18, 128, 128, 122);
      grad.addColorStop(0, "rgba(0,0,0,0.68)");
      grad.addColorStop(0.55, "rgba(0,0,0,0.24)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(sCanvas);
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 2.0),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.015;
    scene.add(contactShadow);

    // =======================================================================
    // 1. M.2 NVMe 2280 SSD UNIT (Base + PCB + Components + Finned Heatsink)
    // =======================================================================
    const ssdGroup = new THREE.Group();
    scene.add(ssdGroup);

    // Baseplate / thermal pad tray
    const baseLayer = new THREE.Group();
    const baseTray = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.05, 0.92),
      new THREE.MeshStandardMaterial({
        color: 0x242830,
        roughness: 0.52,
        metalness: 0.45,
      })
    );
    baseTray.castShadow = true;
    baseLayer.add(baseTray);

    const thermalPad = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.03, 0.72),
      new THREE.MeshStandardMaterial({
        color: 0x3a485e,
        roughness: 0.75,
        metalness: 0.05,
      })
    );
    thermalPad.position.y = 0.035;
    baseLayer.add(thermalPad);
    ssdGroup.add(baseLayer);

    // PCB layer
    const pcbLayer = new THREE.Group();
    const pcbTex = new THREE.CanvasTexture(pcbCanvas);
    const pcbBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.74, 0.045, 0.86),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: pcbTex,
        roughness: 0.35,
        metalness: 0.22,
        clearcoat: 0.45,
      })
    );
    pcbBoard.castShadow = true;
    pcbLayer.add(pcbBoard);

    // Controller IC
    const ctrlMat = new THREE.MeshStandardMaterial({
      color: 0x2a2f38,
      roughness: 0.3,
      metalness: 0.75,
    });
    const ctrlChip = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.09, 0.46),
      ctrlMat
    );
    ctrlChip.position.set(-0.68, 0.065, 0);
    pcbLayer.add(ctrlChip);

    // DRAM Cache IC
    const dramChip = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.075, 0.4),
      new THREE.MeshStandardMaterial({
        color: 0x171a20,
        roughness: 0.4,
        metalness: 0.4,
      })
    );
    dramChip.position.set(-0.18, 0.058, 0);
    pcbLayer.add(dramChip);

    // 2x NAND Flash Packages
    const nandMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e26,
      roughness: 0.36,
      metalness: 0.35,
    });
    for (const nx of [0.38, 0.96]) {
      const nandPkg = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.085, 0.64),
        nandMat
      );
      nandPkg.position.set(nx, 0.062, 0);
      pcbLayer.add(nandPkg);

      // Gold solder pads along edges
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.015, 0.66),
        new THREE.MeshStandardMaterial({
          color: 0xd4af5a,
          roughness: 0.3,
          metalness: 0.85,
        })
      );
      trim.position.set(nx, 0.025, 0);
      pcbLayer.add(trim);
    }
    ssdGroup.add(pcbLayer);

    // Finned Aluminum Heatsink Layer
    const heatsinkLayer = new THREE.Group();
    const heatsinkBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.68, 0.09, 0.86),
      new THREE.MeshStandardMaterial({
        color: 0x8e96a3,
        roughness: 0.28,
        metalness: 0.85,
      })
    );
    heatsinkBody.castShadow = true;
    heatsinkLayer.add(heatsinkBody);

    for (let f = -2; f <= 2; f++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(2.62, 0.06, 0.05),
        new THREE.MeshStandardMaterial({
          color: 0xb6bec9,
          roughness: 0.24,
          metalness: 0.88,
        })
      );
      fin.position.set(0, 0.072, f * 0.16);
      heatsinkLayer.add(fin);
    }

    // Accent status LED strip on heatsink
    const ledBarMat = new THREE.MeshStandardMaterial({
      color: SSD_PALETTE.accent,
      emissive: SSD_PALETTE.accent,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    });
    const ledBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.024, 0.04),
      ledBarMat
    );
    ledBar.position.set(-1.02, 0.052, 0.42);
    heatsinkLayer.add(ledBar);

    ssdGroup.add(heatsinkLayer);

    // =======================================================================
    // 2. FLOATING FILE CARDS (Scene 01 Intro: Photo, Video, OS Files entering)
    // =======================================================================
    const fileTilesGroup = new THREE.Group();
    const fileColors = [0xff6b3d, 0x8fdcff, 0xf1efe9, 0xffb45e, 0x8fdcff];
    for (let i = 0; i < 5; i++) {
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.36, 0.03),
        new THREE.MeshStandardMaterial({
          color: fileColors[i],
          emissive: fileColors[i],
          emissiveIntensity: 0.35,
          roughness: 0.3,
        })
      );
      fileTilesGroup.add(card);
    }
    scene.add(fileTilesGroup);

    // =======================================================================
    // 3. MECHANICAL HDD FOR COMPARISON (Scene 03: Spinning platter + actuator)
    // =======================================================================
    const hddGroup = new THREE.Group();
    hddGroup.position.set(-1.05, 0.12, 0);

    const hddBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.18, 1.85),
      new THREE.MeshStandardMaterial({
        color: 0x3b414c,
        roughness: 0.42,
        metalness: 0.72,
      })
    );
    hddBody.castShadow = true;
    hddGroup.add(hddBody);

    const platterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.03, 40),
      new THREE.MeshStandardMaterial({
        color: 0xd0d6e0,
        roughness: 0.14,
        metalness: 0.95,
      })
    );
    platterMesh.position.set(0, 0.11, -0.18);
    hddGroup.add(platterMesh);

    const spindleHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.05, 24),
      new THREE.MeshStandardMaterial({
        color: 0xff6b3d,
        roughness: 0.3,
        metalness: 0.7,
      })
    );
    spindleHub.position.set(0, 0.12, -0.18);
    hddGroup.add(spindleHub);

    const actuatorArm = new THREE.Group();
    actuatorArm.position.set(0.45, 0.135, 0.65);
    const armBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.025, 0.85),
      new THREE.MeshStandardMaterial({
        color: 0xc2c8d2,
        roughness: 0.25,
        metalness: 0.85,
      })
    );
    armBar.position.set(0, 0, -0.4);
    actuatorArm.add(armBar);
    hddGroup.add(actuatorArm);
    scene.add(hddGroup);

    // =======================================================================
    // 4. 3D MICROSCOPIC NAND CELL ARRAY (Scene 04)
    // =======================================================================
    const nandArrayGroup = new THREE.Group();
    const cellGeo = new THREE.BoxGeometry(0.24, 0.16, 0.24);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        for (let z = 0; z < 3; z++) {
          const isHot = (x + y + z) % 3 === 0;
          const cell = new THREE.Mesh(
            cellGeo,
            new THREE.MeshStandardMaterial({
              color: isHot ? 0xff6b3d : 0x456082,
              emissive: isHot ? 0xff6b3d : 0x1e3048,
              emissiveIntensity: isHot ? 0.55 : 0.25,
              roughness: 0.28,
              metalness: 0.6,
            })
          );
          cell.position.set((x - 1.5) * 0.42, 0.25 + y * 0.32, (z - 1) * 0.42);
          nandArrayGroup.add(cell);
        }
      }
    }
    scene.add(nandArrayGroup);

    // =======================================================================
    // 5. SINGLE TRANSISTOR MEMORY CELL + ELECTRONS (Scene 05)
    // =======================================================================
    const cellGroup = new THREE.Group();
    const substrate = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.28, 1.3),
      new THREE.MeshStandardMaterial({
        color: 0x2b3340,
        roughness: 0.55,
        metalness: 0.4,
      })
    );
    substrate.position.y = 0.14;
    cellGroup.add(substrate);

    // Source & Drain N+ regions
    for (const sx of [-0.72, 0.72]) {
      const sd = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.18, 1.24),
        new THREE.MeshStandardMaterial({
          color: 0x3b82f6,
          roughness: 0.35,
          metalness: 0.45,
        })
      );
      sd.position.set(sx, 0.26, 0);
      cellGroup.add(sd);
    }

    // Tunnel Oxide
    const tunnelOxide = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.08, 1.15),
      new THREE.MeshPhysicalMaterial({
        color: 0x8fdcff,
        roughness: 0.12,
        transparent: true,
        opacity: 0.45,
      })
    );
    tunnelOxide.position.y = 0.34;
    cellGroup.add(tunnelOxide);

    // Charge Trap / Floating Gate (semi-transparent so trapped electrons are visible inside)
    const chargeTrapMat = new THREE.MeshStandardMaterial({
      color: 0xffb45e,
      emissive: 0xff6b3d,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.5,
      transparent: true,
      opacity: 0.44,
    });
    const chargeTrap = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.24, 1.1),
      chargeTrapMat
    );
    chargeTrap.position.y = 0.54;
    cellGroup.add(chargeTrap);

    // Control Gate on top
    const controlGate = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.18, 1.18),
      new THREE.MeshStandardMaterial({
        color: 0xc2c8d2,
        roughness: 0.25,
        metalness: 0.85,
      })
    );
    controlGate.position.y = 0.84;
    cellGroup.add(controlGate);

    // Trapped Electron Particles
    const electronsGroup = new THREE.Group();
    const eGeo = new THREE.SphereGeometry(0.045, 14, 14);
    const eMat = new THREE.MeshBasicMaterial({ color: 0xa8dcff });
    for (let i = 0; i < 16; i++) {
      const eMesh = new THREE.Mesh(eGeo, eMat);
      electronsGroup.add(eMesh);
    }
    cellGroup.add(electronsGroup);
    scene.add(cellGroup);

    // =======================================================================
    // 6. DATA FLOW PACKETS & HOST SCREEN (Scene 06 Write / Scene 07 Read)
    // =======================================================================
    const dataFlowGroup = new THREE.Group();
    const pktGeo = new THREE.BoxGeometry(0.11, 0.07, 0.11);
    for (let i = 0; i < 10; i++) {
      const pkt = new THREE.Mesh(
        pktGeo,
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xff6b3d : 0x8fdcff,
        })
      );
      dataFlowGroup.add(pkt);
    }
    scene.add(dataFlowGroup);

    const hostGroup = new THREE.Group();
    hostGroup.position.set(1.15, 1.05, -0.95);
    hostGroup.rotation.y = -0.35;
    const hostBezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.98, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0x313844,
        roughness: 0.36,
        metalness: 0.55,
      })
    );
    hostGroup.add(hostBezel);

    const hostScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.84),
      new THREE.MeshStandardMaterial({
        color: 0x121b28,
        emissive: 0x1b2e47,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      })
    );
    hostScreen.position.z = 0.034;
    hostGroup.add(hostScreen);

    const hostFileCard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.42),
      new THREE.MeshBasicMaterial({ color: SSD_PALETTE.accent })
    );
    hostFileCard.position.set(0, 0, 0.042);
    hostGroup.add(hostFileCard);
    scene.add(hostGroup);

    engineRef.current = {
      renderer,
      scene,
      camera,
      ssdGroup,
      baseLayer,
      pcbLayer,
      heatsinkLayer,
      nandMat,
      ctrlMat,
      ledBarMat,
      fileTilesGroup,
      hddGroup,
      platterMesh,
      actuatorArm,
      nandArrayGroup,
      cellGroup,
      chargeTrapMat,
      electronsGroup,
      dataFlowGroup,
      hostGroup,
      hostFileCard,
      disposeAll: () => {
        renderer.dispose();
        pcbTex.dispose();
        shadowTex.dispose();
      },
    };

    return () => {
      engineRef.current?.disposeAll();
      engineRef.current = null;
    };
  }, [pcbCanvas]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;

    const {
      renderer,
      scene,
      camera,
      ssdGroup,
      baseLayer,
      pcbLayer,
      heatsinkLayer,
      nandMat,
      ctrlMat,
      ledBarMat,
      fileTilesGroup,
      hddGroup,
      platterMesh,
      actuatorArm,
      nandArrayGroup,
      cellGroup,
      chargeTrapMat,
      electronsGroup,
      dataFlowGroup,
      hostGroup,
      hostFileCard,
    } = eng;

    // Visibility switches per mode
    const showSsd =
      mode === "intro" ||
      mode === "exploded" ||
      mode === "compare" ||
      mode === "write" ||
      mode === "read" ||
      mode === "outro";
    ssdGroup.visible = showSsd;
    ssdGroup.position.set(mode === "compare" ? 0.35 : 0, 0, mode === "compare" ? 0.85 : 0);
    ssdGroup.scale.setScalar(mode === "compare" ? 0.82 : 1.0);
    ssdGroup.rotation.y =
      mode === "exploded" ? Math.sin(progress * Math.PI) * 0.22 : 0;

    // Exploded stack along Y
    baseLayer.position.y = 0.06;
    pcbLayer.position.y = 0.14 + explode * 0.42;
    heatsinkLayer.position.y = 0.24 + explode * 0.92;

    // Component highlights
    nandMat.emissive.set(
      focusPart === "nand" || mode === "write" ? SSD_PALETTE.accent : 0x000000
    );
    nandMat.emissiveIntensity =
      focusPart === "nand" ? 0.45 : mode === "write" ? 0.25 : 0;

    ctrlMat.emissive.set(
      focusPart === "controller" || mode === "write" || mode === "read"
        ? SSD_PALETTE.accent
        : 0x000000
    );
    ctrlMat.emissiveIntensity = focusPart === "controller" ? 0.5 : 0.2;

    ledBarMat.emissiveIntensity =
      mode === "outro" ? 1.6 + Math.sin(frame * 0.2) * 0.6 : 1.1;

    // Scene 01: File cards flying into SSD
    fileTilesGroup.visible = mode === "intro";
    fileTilesGroup.children.forEach((child, idx) => {
      const p = (progress * 1.4 + idx * 0.16) % 1;
      child.position.set(
        interpolate(p, [0, 1], [-1.8 + idx * 0.45, 0.2]),
        interpolate(p, [0, 1], [1.65, 0.22]),
        interpolate(p, [0, 1], [0.8 - idx * 0.3, 0])
      );
      child.scale.setScalar(interpolate(p, [0, 0.8, 1], [1, 0.85, 0.1]));
    });

    // Scene 03: HDD spinning platter & sweeping actuator
    hddGroup.visible = mode === "compare";
    hddGroup.position.set(-0.35, 0.12, -0.85);
    hddGroup.scale.setScalar(0.82);
    platterMesh.rotation.y = frame * 0.45;
    actuatorArm.rotation.y = Math.sin(frame * 0.22) * 0.32;

    // Scene 04: 3D NAND array
    nandArrayGroup.visible = mode === "nandInside";
    nandArrayGroup.rotation.y = frame * 0.015;

    // Scene 05: Single transistor cell + electron particles
    cellGroup.visible = mode === "cell";
    chargeTrapMat.emissiveIntensity = 0.55 + Math.sin(frame * 0.18) * 0.3;
    electronsGroup.children.forEach((e, i) => {
      const phase = frame * 0.08 + i * 0.7;
      e.position.set(
        Math.sin(phase) * 0.42,
        0.54 + Math.cos(phase * 1.3) * 0.07,
        Math.cos(phase * 0.8) * 0.42
      );
    });

    // Scene 06 & 07: Data packets + Host screen
    dataFlowGroup.visible = mode === "write" || mode === "read";
    dataFlowGroup.children.forEach((pkt, idx) => {
      const p = (frame * 0.03 + idx * 0.1) % 1;
      if (mode === "write") {
        pkt.position.set(
          interpolate(p, [0, 0.45, 1], [-1.7, -0.68, 0.85]),
          interpolate(p, [0, 0.45, 1], [1.2, 0.45, 0.42]),
          0
        );
      } else {
        pkt.position.set(
          interpolate(p, [0, 0.4, 1], [0.75, -0.68, 1.1]),
          interpolate(p, [0, 0.4, 1], [0.42, 0.45, 1.05]),
          interpolate(p, [0, 0.4, 1], [0, 0, -0.9])
        );
      }
    });

    hostGroup.visible = mode === "read";
    const cardScale = interpolate(progress, [0.35, 0.75], [0.1, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    hostFileCard.scale.setScalar(cardScale);

    // Camera
    camera.position.set(...cameraSpec.pos);
    camera.lookAt(...cameraSpec.target);
    camera.updateMatrixWorld();

    renderer.render(scene, camera);

    // Callout world anchor
    if (focusPart !== "none") {
      const meta = CALLOUT_MAP[focusPart];
      const v = new THREE.Vector3(
        meta.worldPos[0],
        meta.worldPos[1] + (meta.worldPos[1] > 0.35 ? explode * 0.35 : 0),
        meta.worldPos[2]
      );
      v.project(camera);
      setAnchor({
        x: Math.max(72, Math.min(SSD_WIDTH - 72, (v.x * 0.5 + 0.5) * SSD_WIDTH)),
        y: Math.max(
          180,
          Math.min(SSD_HEIGHT - 260, (-v.y * 0.5 + 0.5) * SSD_HEIGHT)
        ),
      });
    } else {
      setAnchor(null);
    }

    // 80 mm M.2 length dimension line on overview modes
    if (mode === "intro" || mode === "exploded" || mode === "outro") {
      const pA = new THREE.Vector3(-1.37, 0.02, 0.64).project(camera);
      const pB = new THREE.Vector3(1.37, 0.02, 0.64).project(camera);
      setDimSpan({
        x1: (pA.x * 0.5 + 0.5) * SSD_WIDTH,
        y1: (-pA.y * 0.5 + 0.5) * SSD_HEIGHT,
        x2: (pB.x * 0.5 + 0.5) * SSD_WIDTH,
        y2: (-pB.y * 0.5 + 0.5) * SSD_HEIGHT,
      });
    } else {
      setDimSpan(null);
    }
  }, [frame, mode, focusPart, progress, explode, cameraSpec]);

  const activeCallout = focusPart !== "none" ? CALLOUT_MAP[focusPart] : null;

  return (
    <div style={{ position: "relative", width: SSD_WIDTH, height: SSD_HEIGHT }}>
      <div ref={mountRef} style={{ width: SSD_WIDTH, height: SSD_HEIGHT }} />

      {(activeCallout && anchor) || dimSpan ? (
        <svg
          width={SSD_WIDTH}
          height={SSD_HEIGHT}
          viewBox={`0 0 ${SSD_WIDTH} ${SSD_HEIGHT}`}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {dimSpan &&
            (() => {
              const dx = dimSpan.x2 - dimSpan.x1;
              const dy = dimSpan.y2 - dimSpan.y1;
              const len = Math.hypot(dx, dy) || 1;
              const nx = (-dy / len) * 10;
              const ny = (dx / len) * 10;
              const mx = (dimSpan.x1 + dimSpan.x2) / 2;
              const my = (dimSpan.y1 + dimSpan.y2) / 2;
              return (
                <g>
                  <line
                    x1={dimSpan.x1}
                    y1={dimSpan.y1}
                    x2={dimSpan.x2}
                    y2={dimSpan.y2}
                    stroke={SSD_PALETTE.accent}
                    strokeWidth={1.6}
                  />
                  <line
                    x1={dimSpan.x1 - nx}
                    y1={dimSpan.y1 - ny}
                    x2={dimSpan.x1 + nx}
                    y2={dimSpan.y1 + ny}
                    stroke={SSD_PALETTE.accent}
                    strokeWidth={2}
                  />
                  <line
                    x1={dimSpan.x2 - nx}
                    y1={dimSpan.y2 - ny}
                    x2={dimSpan.x2 + nx}
                    y2={dimSpan.y2 + ny}
                    stroke={SSD_PALETTE.accent}
                    strokeWidth={2}
                  />
                  <rect
                    x={mx - 40}
                    y={my - 12}
                    width={80}
                    height={24}
                    rx={4}
                    fill="rgba(13, 14, 16, 0.88)"
                  />
                  <text
                    x={mx}
                    y={my + 5}
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize={14}
                    fontWeight={700}
                    fill={SSD_PALETTE.accent}
                  >
                    80 mm
                  </text>
                </g>
              );
            })()}

          {activeCallout &&
            anchor &&
            (() => {
              const isRight = activeCallout.labelSide === "right";
              const shelfInnerX = isRight ? 620 : 460;
              const shelfOuterX = isRight ? 1016 : 64;
              const labelY = activeCallout.labelY;
              return (
                <g>
                  <circle
                    cx={anchor.x}
                    cy={anchor.y}
                    r={6.5}
                    fill={SSD_PALETTE.accent}
                    stroke={SSD_PALETTE.ink}
                    strokeWidth={2}
                  />
                  <polyline
                    points={`${anchor.x},${anchor.y} ${shelfInnerX},${labelY} ${shelfOuterX},${labelY}`}
                    fill="none"
                    stroke={SSD_PALETTE.ink}
                    strokeWidth={1.8}
                  />
                  <text
                    x={shelfOuterX}
                    y={labelY - 12}
                    textAnchor={isRight ? "end" : "start"}
                    fontSize={24}
                    fontWeight={700}
                    fill={SSD_PALETTE.ink}
                  >
                    <tspan
                      fontFamily="monospace"
                      fontSize={20}
                      fill={SSD_PALETTE.accent}
                    >
                      {activeCallout.code}{"  "}
                    </tspan>
                    {activeCallout.title}
                  </text>
                  <text
                    x={shelfOuterX}
                    y={labelY + 21}
                    textAnchor={isRight ? "end" : "start"}
                    fontFamily="monospace"
                    fontSize={15}
                    fill={SSD_PALETTE.inkMuted}
                  >
                    {activeCallout.detail}
                  </text>
                </g>
              );
            })()}
        </svg>
      ) : null}
    </div>
  );
};
