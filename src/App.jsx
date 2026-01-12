import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useThree, extend, useFrame } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  Box as BoxIcon,
  Layers,
  Play,
  Settings,
  Truck,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Save,
  Package,
  BarChart3,
  Container,
  Plus,
  Trash2,
  LayoutList,
  Pencil,
  X,
  ClipboardList,
  Calendar,
  MapPin,
  Clock,
  Warehouse,
  CheckSquare,
  Square,
  Zap,
  Filter,
  Scale,
  ChevronDown,
  ChevronUp,
  ChevronsDown,
  ChevronsUp,
  Construction,
  Columns,
  ArrowRightFromLine,
  Boxes,
  ArrowUpToLine,
  Eye
} from 'lucide-react';

// Extend Fiber to use Three.js OrbitControls directly
extend({ OrbitControls });

/**
 * --- MOCK DATA & CONSTANTS ---
 */
const PALLET_HEIGHT = 0.15; // ความสูงพาเลท 15 cm
const PALLET_WEIGHT = 20;   // น้ำหนักพาเลท 20 kg

const INITIAL_CONTAINER_TYPES = [
  { id: '40SW', name: '40ft Wing Van (Single)', length: 12, width: 2.5, height: 2.5, maxVolume: 65, tareWeight: 4200, isActive: true, isFlatbed: false, isSideOpen: true, tiers: 1 },
  { id: '40DD', name: '40ft Wing Van (Double Deck)', length: 12, width: 2.5, height: 2.9, maxVolume: 70, tareWeight: 4500, isActive: true, isFlatbed: false, isSideOpen: true, tiers: 2 },
  { id: 'FLATBED', name: 'Flatbed Trailer (Open)', length: 12, width: 2.5, height: 1.5, maxVolume: 0, tareWeight: 5000, isActive: true, isFlatbed: true, isSideOpen: false, tiers: 1 },
  { id: '40HC', name: '40ft High Cube Box', length: 12, width: 2.5, height: 2.9, maxVolume: 76, tareWeight: 3900, isActive: true, isFlatbed: false, isSideOpen: false, tiers: 1 },
];

// Package Types (Adjusted for Flat Packs / Bundles)
const INITIAL_PACKAGE_TYPES = [
  { id: 1, name: "Floor Base Bundle (5pcs)", width: 120, length: 240, height: 60, color: "#8B4513", active: true, stackable: true },
  { id: 2, name: "Side Wall Bundle (10pcs)", width: 100, length: 240, height: 80, color: "#708090", active: true, stackable: true },
  { id: 3, name: "Top Lid Bundle (10pcs)", width: 120, length: 240, height: 40, color: "#A9A9A9", active: true, stackable: true },
  { id: 4, name: "Corner Post Box", width: 40, length: 240, height: 40, color: "#D2B48C", active: true, stackable: false },
];

// Mock Pallets Data
const MOCK_PALLETS = [
  { id: 1, name: "Heavy Duty Steel Pallet", width: 1200, length: 1200, height: 150, active: true },
  { id: 2, name: "Long Pallet 6m", width: 1000, length: 6000, height: 200, active: true },
];

// Updated mock order reflecting disassembled parts (Knock-down)
const MOCK_ORDER = {
  orderId: "ORD-KD-PROJECT-001",
  customer: "Modular Home Construction Ltd.",
  destination: "นิคมอุตสาหกรรมบางพลี (Bang Phli)",
  deliveryDate: "2024-11-20",
  deliveryRounds: ["08:00 น.", "13:00 น."],
  dockNumber: "Dock B-02",
  totalItems: 850, // Total individual parts
  items: [
    // Round 1: 08:00 น. - Main Structure Parts
    {
      id: 1,
      name: "Floor Base Unit (KD)",
      packageType: "Floor Base Bundle (5pcs)",
      qty: 50, // 50 bundles
      w: 120, h: 60, l: 240,
      weight: 450,
      color: "#8B4513",
      deliveryTime: "08:00 น.",
      stdPackQty: 5
    },
    {
      id: 2,
      name: "Side Wall Panel Set",
      packageType: "Side Wall Bundle (10pcs)",
      qty: 80,
      w: 100, h: 80, l: 240,
      weight: 350,
      color: "#708090",
      deliveryTime: "08:00 น.",
      stdPackQty: 10
    },

    // Round 2: 13:00 น. - Roofing & Accessories
    {
      id: 3,
      name: "Roof / Top Lid (KD)",
      packageType: "Top Lid Bundle (10pcs)",
      qty: 60,
      w: 120, h: 40, l: 240,
      weight: 200,
      color: "#A9A9A9",
      deliveryTime: "13:00 น.",
      stdPackQty: 10
    },
    {
      id: 4,
      name: "Steel Corner Posts",
      packageType: "Corner Post Box",
      qty: 120,
      w: 40, h: 40, l: 240,
      weight: 150,
      color: "#D2B48C",
      deliveryTime: "13:00 น.",
      stdPackQty: 4
    },
  ]
};

const MOCK_HISTORY_ORDERS = [
  {
    ...MOCK_ORDER,
    orderId: "TL-20241120-001 (Current)",
    status: "Planning",
    // Use default items from MOCK_ORDER for this one
  },
  {
    orderId: "TL-20241119-002",
    customer: "Mega Project Co.",
    destination: "นิคมอุตสาหกรรมอมตะนคร (Amata City)",
    deliveryDate: "2024-11-19",
    deliveryRounds: ["10:00 น."],
    dockNumber: "Dock A-05",
    totalItems: 320,
    status: "Completed",
    items: [
      { id: 101, name: "Wall Panel (Type A)", packageType: "Side Wall Bundle (10pcs)", qty: 200, w: 100, h: 80, l: 240, weight: 350, color: "#708090", deliveryTime: "10:00 น.", stdPackQty: 10 },
      { id: 102, name: "Roof Tile Pack", packageType: "Top Lid Bundle (10pcs)", qty: 120, w: 120, h: 40, l: 240, weight: 200, color: "#A9A9A9", deliveryTime: "10:00 น.", stdPackQty: 10 }
    ]
  },
  {
    orderId: "TL-20241118-005",
    customer: "Siam Construction",
    destination: "ไซท์งานก่อสร้างพัทยา (Pattaya Site)",
    deliveryDate: "2024-11-18",
    deliveryRounds: ["09:00 น.", "14:00 น."],
    dockNumber: "Dock C-01",
    totalItems: 1500,
    status: "Shipped",
    items: [
      // High volume of small items
      { id: 201, name: "Steel Joints", packageType: "Corner Post Box", qty: 800, w: 40, h: 40, l: 240, weight: 150, color: "#D2B48C", deliveryTime: "09:00 น.", stdPackQty: 4 },
      { id: 202, name: "Base Supports", packageType: "Floor Base Bundle (5pcs)", qty: 700, w: 120, h: 60, l: 240, weight: 450, color: "#8B4513", deliveryTime: "14:00 น.", stdPackQty: 5 },
    ]
  },
  {
    orderId: "TL-20241115-003",
    customer: "Home & Decor",
    destination: "คลังสินค้าลาดกระบัง (Lat Krabang Warehouse)",
    deliveryDate: "2024-11-15",
    deliveryRounds: ["08:30 น."],
    dockNumber: "Dock A-02",
    totalItems: 120,
    status: "Shipped",
    items: [
      { id: 301, name: "Luxury Flooring", packageType: "Floor Base Bundle (5pcs)", qty: 120, w: 120, h: 60, l: 240, weight: 450, color: "#8B4513", deliveryTime: "08:30 น.", stdPackQty: 5 }
    ]
  },
];

const MOCK_SALES_ORDERS = [
  { soNumber: "SO-998877", customer: "Siam Construction", date: "2024-11-22", items: 450 },
  { soNumber: "SO-998878", customer: "Mega Project Co.", date: "2024-11-25", items: 1200 },
  { soNumber: "SO-998879", customer: "Home & Decor", date: "2024-11-26", items: 80 },
  { soNumber: "SO-998880", customer: "Bangkok Builders", date: "2024-11-27", items: 650 },
];

/**
 * --- 3D COMPONENTS ---
 */

const CameraController = ({ isResultReady }) => {
  const { camera, gl } = useThree();
  const controlsRef = useRef();

  useEffect(() => {
    if (isResultReady && controlsRef.current) {
      // "Back-Left View"
      const targetPos = new THREE.Vector3(-12, 8, -12);

      // Smooth transition could be added here, but direct set is requested on "after calculation"
      camera.position.copy(targetPos);
      camera.lookAt(0, 0, 0);

      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    }
  }, [isResultReady, camera]);

  return <orbitControls ref={controlsRef} args={[camera, gl.domElement]} minDistance={5} maxDistance={60} target={[0, 0, 0]} />;
};

const Ground = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.55, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#111827" />
      <gridHelper args={[200, 50, 0x334155, 0x1e293b]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} />
    </mesh>
  );
};

const TruckCabin = ({ position, width }) => {
  const cabinColor = "#ffffff";
  const glassColor = "#1f2937";
  const plasticsColor = "#374151";

  return (
    <group position={position}>
      {/* Lower Bumper Area */}
      <mesh position={[2.95, 0.6, 0]} castShadow>
        <boxGeometry args={[1.5, 0.8, width]} />
        <meshStandardMaterial color={cabinColor} />
      </mesh>

      {/* Main Cabin Box */}
      <mesh position={[2.55, 2.3, 0]} castShadow>
        <boxGeometry args={[2.3, 2.6, width]} />
        <meshStandardMaterial color={cabinColor} />
      </mesh>

      {/* Roof Spoiler Base */}
      <mesh position={[1.8, 3.7, 0]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[1.5, 0.5, width]} />
        <meshStandardMaterial color={cabinColor} />
      </mesh>
      {/* Roof Top Fairing */}
      <mesh position={[2.65, 3.8, 0]} rotation={[0, 0, 0.15]}>
        <boxGeometry args={[1.4, 0.3, width * 0.9]} />
        <meshStandardMaterial color={cabinColor} />
      </mesh>

      {/* Windshield */}
      <mesh position={[3.71, 2.6, 0]}>
        <boxGeometry args={[0.05, 1.3, width - 0.3]} />
        <meshStandardMaterial color={glassColor} roughness={0.1} metalness={0.9} />
      </mesh>

      {/* Front Grille (Lower) */}
      <mesh position={[3.71, 1.25, 0]}>
        <boxGeometry args={[0.05, 0.9, width - 0.5]} />
        <meshStandardMaterial color="#111827" roughness={0.5} />
      </mesh>

      {/* Headlights */}
      <mesh position={[3.72, 0.5, width / 2 - 0.4]}>
        <boxGeometry args={[0.02, 0.2, 0.35]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[3.72, 0.5, -width / 2 + 0.4]}>
        <boxGeometry args={[0.02, 0.2, 0.35]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} />
      </mesh>

      {/* Side Windows */}
      <mesh position={[2.75, 2.6, width / 2 + 0.01]}>
        <boxGeometry args={[1.0, 1.0, 0.02]} />
        <meshStandardMaterial color={glassColor} roughness={0.1} />
      </mesh>
      <mesh position={[2.75, 2.6, -width / 2 - 0.01]}>
        <boxGeometry args={[1.0, 1.0, 0.02]} />
        <meshStandardMaterial color={glassColor} roughness={0.1} />
      </mesh>

      {/* Side Mirrors */}
      <mesh position={[3.5, 2.4, width / 2 + 0.3]} rotation={[0, -0.2, 0]}>
        <boxGeometry args={[0.1, 0.6, 0.25]} />
        <meshStandardMaterial color={plasticsColor} />
      </mesh>
      <group position={[3.5, 2.3, width / 2 + 0.1]} rotation={[0, 0, -0.5]}>
        <mesh><cylinderGeometry args={[0.03, 0.03, 0.4]} /><meshStandardMaterial color={plasticsColor} /></mesh>
      </group>

      <mesh position={[3.5, 2.4, -width / 2 - 0.3]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.1, 0.6, 0.25]} />
        <meshStandardMaterial color={plasticsColor} />
      </mesh>
      <group position={[3.5, 2.3, -width / 2 - 0.1]} rotation={[0, 0, -0.5]}>
        <mesh><cylinderGeometry args={[0.03, 0.03, 0.4]} /><meshStandardMaterial color={plasticsColor} /></mesh>
      </group>


      {/* Front Wheel Axle */}
      <mesh position={[2.5, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, width - 0.4]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {/* Front Wheels - Moved Outwards */}
      <mesh position={[2.5, 0.5, width / 2 - 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.35, 32]} />
        <meshStandardMaterial color="#111827" />
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.8} />
        </mesh>
      </mesh>
      <mesh position={[2.5, 0.5, -width / 2 + 0.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.35, 32]} />
        <meshStandardMaterial color="#111827" />
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.8} />
        </mesh>
      </mesh>

      {/* Rear Cab Fairings */}
      <mesh position={[1.45, 2.3, width / 2]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.1, 2.8, 0.05]} />
        <meshStandardMaterial color={cabinColor} />
      </mesh>
      <mesh position={[1.45, 2.3, -width / 2]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.1, 2.8, 0.05]} />
        <meshStandardMaterial color={cabinColor} />
      </mesh>
    </group>
  );
};

const ContainerFrame = ({ dimensions }) => {
  const { length, width, height, isFlatbed, tiers, isSideOpen } = dimensions;
  const isDoubleDecker = tiers === 2;
  const chassisHeight = 0.25;
  const wheelRadius = 0.55;
  const wheelGroupZ = width / 2 - 0.3;

  return (
    <group>
      <TruckCabin position={[length / 2 - 1.3, -height / 2 - 1.03, 0]} width={width} />

      <mesh position={[0, -height / 2 - chassisHeight / 2, 0]} castShadow>
        <boxGeometry args={[length, chassisHeight, width * 0.4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </mesh>

      <mesh position={[1.5, -height / 2 - 0.3, width / 2 - 0.1]}>
        <boxGeometry args={[length / 2, 0.1, 0.05]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
      </mesh>
      <mesh position={[1.5, -height / 2 - 0.3, -width / 2 + 0.1]}>
        <boxGeometry args={[length / 2, 0.1, 0.05]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
      </mesh>

      {/* Rear Wheel Group */}
      <group position={[-length / 2 + 1.5, -height / 2 - chassisHeight, 0]}>
        <mesh position={[0, -wheelRadius / 2, wheelGroupZ]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, 0.35, 32]} />
          <meshStandardMaterial color="#111827" />
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        </mesh>
        <mesh position={[0, -wheelRadius / 2, -wheelGroupZ]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, 0.35, 32]} />
          <meshStandardMaterial color="#111827" />
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        </mesh>

        <mesh position={[1.3, -wheelRadius / 2, wheelGroupZ]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, 0.35, 32]} />
          <meshStandardMaterial color="#111827" />
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        </mesh>
        <mesh position={[1.3, -wheelRadius / 2, -wheelGroupZ]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[wheelRadius, wheelRadius, 0.35, 32]} />
          <meshStandardMaterial color="#111827" />
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        </mesh>
      </group>

      <mesh position={[length / 2 - 1.5, -height / 2 - 0.6, 0.5]}>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 16]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>
      <mesh position={[length / 2 - 1.5, -height / 2 - 0.6, -0.5]}>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 16]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>

      {/* Floor */}
      <mesh position={[0, -height / 2 + 0.05, 0]} receiveShadow>
        <boxGeometry args={[length, 0.1, width]} />
        <meshStandardMaterial color="#475569" />
      </mesh>

      {isFlatbed ? (
        <group>
          <mesh position={[length / 2, 0.5, 0]}>
            <boxGeometry args={[0.2, height + 0.5, width]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} />
          </mesh>
          <mesh position={[0, -height / 2 + 0.1, width / 2 + 0.05]}>
            <boxGeometry args={[length, 0.2, 0.05]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
          <mesh position={[0, -height / 2 + 0.1, -width / 2 - 0.05]}>
            <boxGeometry args={[length, 0.2, 0.05]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        </group>
      ) : (
        <group>
          {/* Transparent Container Body */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[length, height, width]} />
            <meshStandardMaterial
              color="#94a3b8"
              transparent={true}
              opacity={0.1}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>

          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(length, height, width)]} />
            <lineBasicMaterial color="#e2e8f0" opacity={0.3} transparent />
          </lineSegments>

          {/* Front Wall (Cab side) - Solid */}
          <mesh position={[length / 2, 0, 0]}>
            <boxGeometry args={[0.1, height, width]} />
            <meshStandardMaterial color="#64748b" metalness={0.4} />
          </mesh>

          {/* Rear Doors (Closed) */}
          <group position={[-length / 2, 0, 0]}>
            <mesh position={[0, 0, width / 4]}>
              <boxGeometry args={[0.1, height, width / 2]} />
              <meshStandardMaterial color="#64748b" />
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(0.1, height, width / 2)]} />
                <lineBasicMaterial color="#333" />
              </lineSegments>
            </mesh>
            <mesh position={[0, 0, -width / 4]}>
              <boxGeometry args={[0.1, height, width / 2]} />
              <meshStandardMaterial color="#64748b" />
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(0.1, height, width / 2)]} />
                <lineBasicMaterial color="#333" />
              </lineSegments>
            </mesh>
            <mesh position={[0.06, 0, width / 4]}>
              <cylinderGeometry args={[0.03, 0.03, height * 0.8]} />
              <meshStandardMaterial color="#ccc" />
            </mesh>
            <mesh position={[0.06, 0, -width / 4]}>
              <cylinderGeometry args={[0.03, 0.03, height * 0.8]} />
              <meshStandardMaterial color="#ccc" />
            </mesh>
          </group>

          {/* Roof - Semi-transparent */}
          <mesh position={[0, height / 2, 0]}>
            <boxGeometry args={[length, 0.05, width]} />
            <meshStandardMaterial color="#cbd5e1" transparent opacity={0.4} />
          </mesh>

          {/* Double Decker Internals */}
          {isDoubleDecker && (
            <group>
              {/* Middle Shelf */}
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[length, 0.08, width - 0.2]} />
                <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.6} />
              </mesh>
              {/* Support Pillars */}
              {[-length / 3, 0, length / 3].map((x, i) => (
                <React.Fragment key={i}>
                  <mesh position={[x, 0, width / 2 - 0.1]}>
                    <boxGeometry args={[0.1, height - 0.2, 0.1]} />
                    <meshStandardMaterial color="#f59e0b" />
                  </mesh>
                  <mesh position={[x, 0, -width / 2 + 0.1]}>
                    <boxGeometry args={[0.1, height - 0.2, 0.1]} />
                    <meshStandardMaterial color="#f59e0b" />
                  </mesh>
                </React.Fragment>
              ))}
            </group>
          )}
        </group>
      )}
    </group>
  );
};

const CargoBox = ({ position, size, color }) => {
  const layerCount = 4;
  const layerHeight = size[1] / layerCount;

  return (
    <group position={position}>
      {/* The Pallet Base */}
      <mesh position={[0, -size[1] / 2 - PALLET_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[size[0], PALLET_HEIGHT, size[2]]} />
        <meshStandardMaterial color="#d4a373" roughness={0.8} />
      </mesh>

      {/* The Package */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(size[0], size[1], size[2])]} />
          <lineBasicMaterial color="black" transparent opacity={0.2} />
        </lineSegments>
      </mesh>
      {[1, 2, 3].map(i => (
        <lineSegments key={i} position={[0, -size[1] / 2 + i * layerHeight, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(size[0] + 0.01, 0.01, size[2] + 0.01)]} />
          <lineBasicMaterial color="black" transparent opacity={0.3} />
        </lineSegments>
      ))}
      <mesh position={[-size[0] / 3, 0, 0]}>
        <boxGeometry args={[0.02, size[1] + 0.01, size[2] + 0.01]} />
        <meshBasicMaterial color="#333" />
      </mesh>
      <mesh position={[size[0] / 3, 0, 0]}>
        <boxGeometry args={[0.02, size[1] + 0.01, size[2] + 0.01]} />
        <meshBasicMaterial color="#333" />
      </mesh>
    </group>
  );
};

const LoadedCargo = ({ show, items }) => {
  if (!show || !items || items.length === 0) return null;
  return (
    <group>
      {items.map((item, idx) => (
        <CargoBox
          key={idx}
          position={[item.x, item.y, item.z]}
          size={[item.l, item.h, item.w]}
          color={item.color}
        />
      ))}
    </group>
  );
};

const Scene3D = ({ isResultReady, containerDims, truckItems, packageTypes }) => {
  return (
    <Canvas shadows camera={{ position: [-12, 8, -12], fov: 40 }}>
      <color attach="background" args={['#0f172a']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0001} />
      <spotLight position={[-10, 5, 10]} angle={0.5} penumbra={1} intensity={0.8} color="#e0f2fe" />
      <Ground />
      {containerDims && (
        <>
          <ContainerFrame dimensions={containerDims} />
          <LoadedCargo show={isResultReady} items={truckItems} />
        </>
      )}
      <CameraController isResultReady={isResultReady} />
    </Canvas>
  );
};

const ProgressBar = ({ progress }) => (
  <div className="w-full bg-slate-700 rounded-full h-4 mb-2 overflow-hidden shadow-inner">
    <div className="bg-blue-500 h-4 rounded-full transition-all duration-300 ease-out relative" style={{ width: `${progress}%` }}>
      <div className="absolute top-0 left-0 bottom-0 right-0 bg-white/20 animate-pulse"></div>
    </div>
  </div>
);

const StatCard = ({ title, value, subtext, icon: Icon, colorClass }) => (
  <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-sm flex items-start gap-3">
    <div className={`p-2 rounded-md ${colorClass} bg-opacity-20`}><Icon size={20} className={colorClass.replace('bg-', 'text-')} /></div>
    <div><p className="text-slate-400 text-xs uppercase font-medium">{title}</p><h3 className="text-xl font-bold text-slate-100">{value}</h3>{subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}</div>
  </div>
);

const OrderManifest = ({ order }) => {
  const groupedItems = order.items.reduce((acc, item) => {
    const time = item.deliveryTime || "Unassigned";
    if (!acc[time]) acc[time] = [];
    acc[time].push(item);
    return acc;
  }, {});
  const sortedTimes = Object.keys(groupedItems).sort();
  return (
    <div className="p-6 h-full flex flex-col animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-bold text-white flex items-center gap-2"><ClipboardList className="text-blue-400" /> รายการสินค้า (Order Manifest)</h2><div className="text-slate-400 text-sm bg-slate-800 px-3 py-1 rounded-full border border-slate-700">{order.orderId}</div></div>
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div><div className="text-xs text-slate-500 uppercase font-semibold mb-1">ลูกค้า (Customer)</div><div className="text-white font-medium text-lg">{order.customer}</div></div>
          <div><div className="text-xs text-slate-500 uppercase font-semibold mb-1 flex items-center gap-1"><MapPin size={12} /> สถานที่ส่ง</div><div className="text-white font-medium">{order.destination}</div></div>
          <div><div className="text-xs text-slate-500 uppercase font-semibold mb-1 flex items-center gap-1"><Clock size={12} /> วันที่ส่ง</div><div className="text-white font-medium">{order.deliveryDate}</div></div>
          <div><div className="text-xs text-slate-500 uppercase font-semibold mb-1 flex items-center gap-1"><Construction size={12} /> Site</div><div className="text-blue-400 font-bold bg-blue-900/20 inline-block px-2 rounded text-sm">{order.dockNumber}</div></div>
        </div>
      </div>
      <div className="flex-1 bg-slate-900 border border-slate-700 rounded-lg overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-700 bg-slate-800/50"><h3 className="text-white font-bold flex items-center gap-2"><Package size={18} className="text-slate-400" /> รายการสินค้า ({order.totalItems.toLocaleString()} ชิ้น)</h3></div>
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-medium sticky top-0 z-10 shadow-sm"><tr><th className="p-4 w-10">#</th><th className="p-4">ชื่อสินค้า</th><th className="p-4">Package Type</th><th className="p-4 text-right">ขนาด (cm)</th><th className="p-4 text-right">น้ำหนัก/ชิ้น</th><th className="p-4 text-right">Std. Pack</th><th className="p-4 text-right">Packages</th><th className="p-4 text-right">จำนวน</th></tr></thead>
            <tbody className="divide-y divide-slate-800">
              {sortedTimes.map(time => (<React.Fragment key={time}><tr className="bg-slate-900/90 border-b border-slate-700"><td colSpan={8} className="p-3 text-xs font-bold text-blue-400 uppercase tracking-wider pl-4 border-l-4 border-blue-500"><div className="flex items-center gap-2"><Clock size={14} /> รอบเวลาส่ง: {time}</div></td></tr>{groupedItems[time].map((item, index) => (<tr key={item.id} className="hover:bg-slate-800/50 transition"><td className="p-4 text-slate-500 pl-8">{index + 1}</td><td className="p-4 font-medium text-white">{item.name}</td><td className="p-4 text-slate-300"><span className="bg-slate-700 px-2 py-0.5 rounded text-xs">{item.packageType}</span></td><td className="p-4 text-right font-mono text-slate-400">{item.w}x{item.l}x{item.h}</td><td className="p-4 text-right font-mono text-slate-400">{item.weight} kg</td><td className="p-4 text-right font-mono text-slate-400">{item.stdPackQty}</td><td className="p-4 text-right font-mono text-slate-400">{Math.ceil(item.qty / item.stdPackQty).toLocaleString()}</td><td className="p-4 text-right font-bold text-white bg-slate-800/30">{item.qty.toLocaleString()}</td></tr>))}</React.Fragment>))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


const OrderScreen = ({
  activeOrder,
  onSelectOrder,
  // Props for Simulation
  simProps
}) => {
  const [showNewOrderPopup, setShowNewOrderPopup] = useState(false);
  const [selectedSO, setSelectedSO] = useState(null);
  const [viewMode, setViewMode] = useState('manifest'); // 'manifest' or 'simulation'

  const handleCreateOrder = () => {
    if (!selectedSO) return;
    const newOrder = {
      ...MOCK_ORDER,
      orderId: "TL-NEW-" + Math.floor(Math.random() * 10000),
      customer: selectedSO.customer,
      totalItems: selectedSO.items,
      status: "Planning",
      items: []
    };

    onSelectOrder(newOrder);
    setShowNewOrderPopup(false);
    setSelectedSO(null);
    setViewMode('manifest'); // Reset view on new order
  };

  return (
    <div className="flex h-full w-full animate-in fade-in">
      {/* Left Sidebar for History */}
      <div className="w-72 bg-slate-900 border-r border-slate-700 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-700">
          <h3 className="text-white font-bold mb-3 flex items-center gap-2">
            <ClipboardList className="text-blue-400" size={20} />
            Truck Loading Orders
          </h3>
          <button
            onClick={() => setShowNewOrderPopup(true)}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold py-2.5 rounded shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 transition active:scale-95"
          >
            <Plus size={16} /> Create New Order
          </button>
        </div>

        <div className="bg-slate-800/50 px-4 py-2 border-b border-slate-700">
          <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">History / Recent</span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {MOCK_HISTORY_ORDERS.map(order => (
            <div
              key={order.orderId}
              onClick={() => onSelectOrder(order)}
              className={`p-3 rounded-lg cursor-pointer border transition-all ${activeOrder?.orderId === order.orderId ? 'bg-blue-900/20 border-blue-500/50 shadow-md' : 'bg-transparent border-transparent hover:bg-slate-800'}`}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="text-sm text-white font-bold truncate pr-2">{order.orderId}</div>
                {activeOrder?.orderId === order.orderId && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>}
              </div>
              <div className="text-xs text-slate-400 truncate mb-2">{order.customer}</div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded flex items-center gap-1"><Calendar size={10} /> {order.deliveryDate}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded border ${order.status === 'Completed' ? 'bg-green-900/30 text-green-300 border-green-500/30' : 'bg-blue-900/30 text-blue-300 border-blue-500/30'}`}>{order.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col relative bg-slate-950">
        {activeOrder ? (
          <div className="flex flex-col h-full">
            {/* Inner Header / Tab Switcher */}
            <div className="h-14 bg-slate-900/50 border-b border-slate-800 flex items-center px-6 gap-6">
              <button
                onClick={() => setViewMode('manifest')}
                className={`h-full border-b-2 px-2 text-sm font-bold flex items-center gap-2 transition-colors ${viewMode === 'manifest' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                <ClipboardList size={16} /> รายการสินค้า (Manifest)
              </button>
              <button
                onClick={() => setViewMode('simulation')}
                className={`h-full border-b-2 px-2 text-sm font-bold flex items-center gap-2 transition-colors ${viewMode === 'simulation' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                <BoxIcon size={16} /> แผนการจัดรถ (3D Simulation)
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden relative">
              {viewMode === 'manifest' ? (
                <OrderManifest order={activeOrder} />
              ) : (
                <SimulationDashboard
                  {...simProps}
                  order={activeOrder} // Pass active order to simulation
                />
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-600">
            <Package size={64} className="mb-4 opacity-20" />
            <p>Please select an order from the list</p>
          </div>
        )}
      </div>

      {/* Popup Modal */}
      {showNewOrderPopup && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
              <h3 className="text-white font-bold text-lg flex items-center gap-2"><Plus className="text-blue-400" /> New Truck Loading Order</h3>
              <button onClick={() => setShowNewOrderPopup(false)} className="text-slate-400 hover:text-white transition bg-slate-800 hover:bg-slate-700 p-1 rounded"><X size={20} /></button>
            </div>

            <div className="p-4 bg-slate-800/30">
              <div className="relative">
                <input type="text" placeholder="Search Sales Order (SO)..." className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none" />
                <Filter className="absolute left-3 top-2.5 text-slate-500" size={14} />
              </div>
            </div>

            <div className="p-2 overflow-y-auto flex-1 space-y-1 custom-scrollbar">
              {MOCK_SALES_ORDERS.map(so => (
                <div
                  key={so.soNumber}
                  onClick={() => setSelectedSO(so)}
                  className={`p-4 rounded-lg border cursor-pointer flex justify-between items-center transition-all group ${selectedSO?.soNumber === so.soNumber ? 'bg-blue-600/10 border-blue-500 ring-1 ring-blue-500/50' : 'bg-slate-900 border-slate-800 hover:bg-slate-800 hover:border-slate-600'}`}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-sm font-bold ${selectedSO?.soNumber === so.soNumber ? 'text-blue-400' : 'text-white'}`}>{so.soNumber}</span>
                      {selectedSO?.soNumber === so.soNumber && <span className="text-[10px] bg-blue-600 text-white px-1.5 rounded">Selected</span>}
                    </div>
                    <div className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">{so.customer}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500 mb-1 flex items-center justify-end gap-1"><Calendar size={10} /> {so.date}</div>
                    <div className="text-xs font-mono font-bold text-slate-300 bg-slate-800 px-2 py-1 rounded inline-block">{so.items} Items</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-5 border-t border-slate-700 flex justify-end gap-3 bg-slate-800/80">
              <button onClick={() => setShowNewOrderPopup(false)} className="px-4 py-2 text-sm text-slate-300 hover:text-white font-medium">Cancel</button>
              <button disabled={!selectedSO} onClick={handleCreateOrder} className="px-6 py-2 text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-lg shadow-blue-900/20 transition-all active:scale-95">Create Order</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


const TruckManager = ({ containerTypes, setContainerTypes, roundConfigs, setRoundConfigs, truckConfigRound, setTruckConfigRound, deliveryRounds }) => {
  const [newTypeData, setNewTypeData] = useState({ name: '', length: 12, width: 2.5, height: 2.5, maxVolume: 60, tareWeight: 3000, isFlatbed: false, isSideOpen: false, tiers: 1 });
  const [editingTypeId, setEditingTypeId] = useState(null);
  const handleEditType = (type) => { setNewTypeData({ ...type }); setEditingTypeId(type.id); };
  const handleCancelEdit = () => { setEditingTypeId(null); setNewTypeData({ name: '', length: 12, width: 2.5, height: 2.5, maxVolume: 60, tareWeight: 3000, isFlatbed: false, isSideOpen: false, tiers: 1 }); };
  const handleSaveType = () => {
    if (!newTypeData.name) return;
    if (editingTypeId) {
      setContainerTypes(containerTypes.map(t => t.id === editingTypeId ? { ...newTypeData, id: editingTypeId } : t));
      setEditingTypeId(null);
    } else {
      const id = 'CUST-' + Math.floor(Math.random() * 1000);
      setContainerTypes([...containerTypes, { ...newTypeData, id }]);
    }
    setNewTypeData({ name: '', length: 12, width: 2.5, height: 2.5, maxVolume: 60, tareWeight: 3000, isFlatbed: false, isSideOpen: false, tiers: 1 });
  };
  const handleDeleteType = (id) => { if (confirm('ต้องการลบชนิดตู้นี้?')) { setContainerTypes(containerTypes.filter(c => c.id !== id)); if (editingTypeId === id) handleCancelEdit(); } };
  const toggleTypeForRound = (typeId) => {
    const currentRoundConfig = roundConfigs[truckConfigRound] || [];
    let newConfig = currentRoundConfig.includes(typeId) ? currentRoundConfig.filter(id => id !== typeId) : [...currentRoundConfig, typeId];
    setRoundConfigs({ ...roundConfigs, [truckConfigRound]: newConfig });
  };
  return (
    <div className="p-6 h-full flex flex-col md:flex-row gap-6 animate-in fade-in duration-300">
      <div className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-4 overflow-y-auto">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Container className="text-blue-400" /> ชนิดรถ/ตู้ (Master Data)</h3>
        <div className="space-y-2 mb-6">{containerTypes.map(type => (<div key={type.id} className={`p-3 rounded flex justify-between items-center border transition-colors ${editingTypeId === type.id ? 'bg-blue-900/30 border-blue-500/50' : 'bg-slate-800 border-slate-700'}`}><div><div className="font-bold text-sm text-blue-200 flex items-center gap-2">{type.name} {type.isFlatbed && <span className="bg-orange-900 text-orange-200 text-[10px] px-1 rounded">FLATBED</span>}{type.isSideOpen && <span className="bg-sky-900 text-sky-200 text-[10px] px-1 rounded flex items-center gap-1"><ArrowRightFromLine size={10} /> SIDE-OPEN</span>}{type.tiers === 2 && <span className="bg-purple-900 text-purple-200 text-[10px] px-1 rounded flex items-center gap-1"><Columns size={10} /> 2-TIER</span>}</div><div className="text-xs text-slate-400">{type.length}m x {type.width}m x {type.height}m | Tare: {type.tareWeight}kg</div></div><div className="flex gap-2"><button onClick={() => handleEditType(type)} className="text-slate-400 hover:text-blue-400"><Pencil size={16} /></button>{!['20FT', '40FT', '40HC', 'FLATBED', '40DD', '40SW'].includes(type.id) && <button onClick={() => handleDeleteType(type.id)} className="text-slate-400 hover:text-red-400"><Trash2 size={16} /></button>}</div></div>))}</div>
        <div className={`p-4 rounded border border-dashed transition-colors ${editingTypeId ? 'bg-blue-900/20 border-blue-500/50' : 'bg-slate-800/50 border-slate-600'}`}>
          <div className="flex justify-between items-center mb-3"><h4 className={`text-sm font-semibold ${editingTypeId ? 'text-blue-300' : 'text-slate-300'}`}>{editingTypeId ? 'แก้ไขข้อมูล' : 'เพิ่มชนิดรถใหม่'}</h4>{editingTypeId && <button onClick={handleCancelEdit} className="text-slate-400 hover:text-white flex items-center gap-1 text-xs bg-slate-700 px-2 py-1 rounded"><X size={12} /> ยกเลิก</button>}</div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="col-span-2">
              <label className="text-[10px] text-slate-400 font-bold mb-1 block">ชื่อเรียก (Name)</label>
              <input placeholder="Ex. 40ft Wing Van" className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-xs text-white focus:border-blue-500 outline-none transition" value={newTypeData.name} onChange={e => setNewTypeData({ ...newTypeData, name: e.target.value })} />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold mb-1 block">ยาว / Length (m)</label>
              <input type="number" className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-xs text-white focus:border-blue-500 outline-none transition" value={newTypeData.length} onChange={e => setNewTypeData({ ...newTypeData, length: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold mb-1 block">กว้าง / Width (m)</label>
              <input type="number" className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-xs text-white focus:border-blue-500 outline-none transition" value={newTypeData.width} onChange={e => setNewTypeData({ ...newTypeData, width: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold mb-1 block">สูง / Height (m)</label>
              <input type="number" className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-xs text-white focus:border-blue-500 outline-none transition" value={newTypeData.height} onChange={e => setNewTypeData({ ...newTypeData, height: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-bold mb-1 block">น้ำหนัก / Weight (kg)</label>
              <input type="number" className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-xs text-white focus:border-blue-500 outline-none transition" value={newTypeData.tareWeight} onChange={e => setNewTypeData({ ...newTypeData, tareWeight: parseFloat(e.target.value) })} />
            </div>
            <div className="col-span-2 flex flex-col gap-2 mt-2 bg-slate-800/50 p-2 rounded border border-slate-700/50">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input type="checkbox" checked={newTypeData.isFlatbed} onChange={e => setNewTypeData({ ...newTypeData, isFlatbed: e.target.checked })} className="rounded bg-slate-700 border-slate-600 text-blue-500 focus:ring-0" />
                <span>รถพื้นเรียบ (Flatbed)</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input type="checkbox" checked={newTypeData.isSideOpen} onChange={e => setNewTypeData({ ...newTypeData, isSideOpen: e.target.checked })} className="rounded bg-slate-700 border-slate-600 text-blue-500 focus:ring-0" />
                <span>เปิดข้าง (Side Open)</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input type="checkbox" checked={newTypeData.tiers === 2} onChange={e => setNewTypeData({ ...newTypeData, tiers: e.target.checked ? 2 : 1 })} className="rounded bg-slate-700 border-slate-600 text-blue-500 focus:ring-0" />
                <span>มี 2 ชั้น (Double Deck)</span>
              </label>
            </div>
          </div>
          <button onClick={handleSaveType} className={`w-full py-2 rounded text-xs font-bold text-white transition-colors ${editingTypeId ? 'bg-blue-600 hover:bg-blue-500' : 'bg-slate-600 hover:bg-slate-500'}`}>{editingTypeId ? 'บันทึกการแก้ไข' : 'บันทึก'}</button>
        </div>
      </div>
      <div className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-4 overflow-y-auto">
        <div className="flex justify-between items-start mb-4 border-b border-slate-700 pb-4">
          <div><h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2"><Truck className="text-green-400" /> ตั้งค่าการจัดรถ</h3><p className="text-xs text-slate-400">เลือกชนิดรถที่อนุญาตให้ใช้ในแต่ละรอบ</p></div>
          <div className="flex flex-col items-end gap-2">
            <button
              onClick={() => { if (confirm('รีเซ็ตข้อมูลรถเป็นค่าเริ่มต้น?')) { setContainerTypes(INITIAL_CONTAINER_TYPES); localStorage.removeItem('truck_app_containers'); } }}
              className="text-[10px] flex items-center gap-1 bg-red-900/30 text-red-300 hover:bg-red-900/50 px-2 py-1 rounded border border-red-900/50 transition"
            >
              <RotateCcw size={10} /> รีเซ็ตข้อมูลรถ
            </button>
            <div className="flex flex-col items-end"><label className="text-[10px] text-slate-400 uppercase font-bold mb-1 flex items-center gap-1"><Clock size={10} /> กำหนดรอบเวลา</label><div className="relative z-10 min-w-[120px]"><select value={truckConfigRound} onChange={e => setTruckConfigRound(e.target.value)} className="w-full bg-slate-800 border border-slate-600 text-blue-300 text-sm rounded py-1.5 pl-3 pr-8 font-bold cursor-pointer shadow-sm">{deliveryRounds.map(time => <option key={time} value={time} className="bg-slate-800 text-white">{time}</option>)}</select><Filter size={14} className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" /></div></div>
          </div>
        </div>
        <div className="space-y-3">{containerTypes.map(type => { const isAllowed = roundConfigs[truckConfigRound]?.includes(type.id); return (<div key={type.id} onClick={() => toggleTypeForRound(type.id)} className={`p-4 rounded flex justify-between items-center border cursor-pointer transition-all ${isAllowed ? 'bg-green-900/20 border-green-600/50' : 'bg-slate-800 border-slate-700 opacity-60'}`}><div className="flex items-center gap-3"><div className={`${isAllowed ? 'text-green-400' : 'text-slate-500'}`}>{isAllowed ? <CheckSquare size={20} /> : <Square size={20} />}</div><div><div className={`font-bold text-sm ${isAllowed ? 'text-white' : 'text-slate-400'}`}>{type.name}</div><div className="text-xs text-slate-500 flex gap-2"><span>Vol: {type.maxVolume}</span>{type.isSideOpen && <span className="text-sky-400 flex items-center gap-0.5"><ArrowRightFromLine size={10} /> Side</span>}{type.tiers === 2 && <span className="text-purple-400 flex items-center gap-0.5"><Columns size={10} /> 2-Tier</span>}</div></div></div>{isAllowed && <div className="text-[10px] bg-green-900 text-green-200 px-2 py-1 rounded">Allowed for {truckConfigRound}</div>}</div>); })}</div>
      </div>
    </div>
  );
};

const PackageManager = ({ packageTypes, setPackageTypes }) => {
  const [newPkgData, setNewPkgData] = useState({ name: '', width: 50, length: 50, height: 50, color: '#cccccc', active: true, stackable: true });
  const [editingPkgId, setEditingPkgId] = useState(null);
  const handleEditPkg = (pkg) => { setNewPkgData({ ...pkg }); setEditingPkgId(pkg.id); };
  const handleCancelEdit = () => { setEditingPkgId(null); setNewPkgData({ name: '', width: 50, length: 50, height: 50, color: '#cccccc', active: true, stackable: true }); };
  const handleSavePkg = () => { if (!newPkgData.name) return; if (editingPkgId) { setPackageTypes(packageTypes.map(p => p.id === editingPkgId ? { ...newPkgData, id: editingPkgId } : p)); setEditingPkgId(null); } else { const id = Math.max(...packageTypes.map(p => p.id), 0) + 1; setPackageTypes([...packageTypes, { ...newPkgData, id }]); } setNewPkgData({ name: '', width: 50, length: 50, height: 50, color: '#cccccc', active: true, stackable: true }); };
  const handleDeletePkg = (id) => { if (confirm('ยืนยันการลบ?')) { setPackageTypes(packageTypes.filter(p => p.id !== id)); if (editingPkgId === id) handleCancelEdit(); } };
  return (
    <div className="p-6 h-full flex flex-col md:flex-row gap-6 animate-in fade-in duration-300">
      <div className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-4 overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2"><Boxes className="text-blue-400" /> Package Types</h3>
          <button
            onClick={() => { if (confirm('รีเซ็ตข้อมูล Package เป็นค่าเริ่มต้น?')) { setPackageTypes(INITIAL_PACKAGE_TYPES); localStorage.removeItem('truck_app_packages'); } }}
            className="text-[10px] flex items-center gap-1 bg-red-900/30 text-red-300 hover:bg-red-900/50 px-2 py-1 rounded border border-red-900/50 transition"
          >
            <RotateCcw size={10} /> รีเซ็ตข้อมูล
          </button>
        </div>
        <div className="space-y-2 mb-6">{packageTypes.map(p => (<div key={p.id} className={`p-3 rounded flex justify-between items-center border transition-colors ${editingPkgId === p.id ? 'bg-blue-900/30 border-blue-500/50' : 'bg-slate-800 border-slate-700'}`}><div><div className="font-bold text-sm text-blue-200 flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }}></div>{p.name}</div><div className="text-xs text-slate-400 flex gap-2"><span>{p.width}x{p.length}x{p.height} cm</span>{!p.stackable && <span className="text-red-400 flex items-center gap-0.5"><ArrowUpToLine size={10} /> No Stack</span>}</div></div><div className="flex items-center gap-2"><span className={`text-[10px] px-2 py-0.5 rounded ${p.active ? 'bg-green-900 text-green-200' : 'bg-slate-600 text-slate-300'}`}>{p.active ? 'Active' : 'Inactive'}</span><button onClick={() => handleEditPkg(p)} className="text-slate-400 hover:text-blue-400 p-1"><Pencil size={14} /></button><button onClick={() => handleDeletePkg(p.id)} className="text-slate-400 hover:text-red-400 p-1"><Trash2 size={14} /></button></div></div>))}</div></div>
      <div className="w-full md:w-80 bg-slate-900 border border-slate-700 rounded-lg p-4 overflow-y-auto"><h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">{editingPkgId ? <Pencil className="text-yellow-400" size={20} /> : <Plus className="text-green-400" size={20} />} {editingPkgId ? 'Edit Package' : 'Add Package'}</h3><div className="space-y-4"><div><label className="text-xs text-slate-400 block mb-1">Type Name</label><input className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white" value={newPkgData.name} onChange={e => setNewPkgData({ ...newPkgData, name: e.target.value })} /></div><div className="grid grid-cols-3 gap-2"><div><label className="text-[10px] text-slate-400 block mb-1">Width (cm)</label><input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white" value={newPkgData.width} onChange={e => setNewPkgData({ ...newPkgData, width: parseInt(e.target.value) })} /></div><div><label className="text-[10px] text-slate-400 block mb-1">Length (cm)</label><input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white" value={newPkgData.length} onChange={e => setNewPkgData({ ...newPkgData, length: parseInt(e.target.value) })} /></div><div><label className="text-[10px] text-slate-400 block mb-1">Height (cm)</label><input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white" value={newPkgData.height} onChange={e => setNewPkgData({ ...newPkgData, height: parseInt(e.target.value) })} /></div></div><div><label className="text-xs text-slate-400 block mb-1">Color</label><div className="flex gap-2">{['#8B4513', '#D2B48C', '#708090', '#A9A9A9', '#ef4444', '#3b82f6'].map(c => (<div key={c} onClick={() => setNewPkgData({ ...newPkgData, color: c })} className={`w-6 h-6 rounded-full cursor-pointer border-2 ${newPkgData.color === c ? 'border-white' : 'border-transparent'}`} style={{ backgroundColor: c }}></div>))}</div></div><div className="flex items-center gap-4 pt-2"><label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer"><input type="checkbox" checked={newPkgData.active} onChange={e => setNewPkgData({ ...newPkgData, active: e.target.checked })} className="rounded bg-slate-700 border-slate-600" />Active</label><label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer"><input type="checkbox" checked={newPkgData.stackable} onChange={e => setNewPkgData({ ...newPkgData, stackable: e.target.checked })} className="rounded bg-slate-700 border-slate-600" />วางซ้อนได้ (Stackable)</label></div><div className="flex gap-2 pt-4">{editingPkgId && <button onClick={handleCancelEdit} className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm">Cancel</button>}<button onClick={handleSavePkg} className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm font-bold">{editingPkgId ? 'Update' : 'Add'}</button></div></div></div>
    </div>
  );
};

const PalletManager = ({ pallets, setPallets }) => {
  const [newPalletData, setNewPalletData] = useState({ name: '', width: 1000, length: 1200, height: 150, active: true });
  const [editingPalletId, setEditingPalletId] = useState(null);
  const handleEditPallet = (pallet) => { setNewPalletData({ ...pallet }); setEditingPalletId(pallet.id); };
  const handleCancelEdit = () => { setEditingPalletId(null); setNewPalletData({ name: '', width: 1000, length: 1200, height: 150, active: true }); };
  const handleSavePallet = () => { if (!newPalletData.name) return; if (editingPalletId) { setPallets(pallets.map(p => p.id === editingPalletId ? { ...newPalletData, id: editingPalletId } : p)); setEditingPalletId(null); } else { const id = Math.max(...pallets.map(p => p.id), 0) + 1; setPallets([...pallets, { ...newPalletData, id }]); } setNewPalletData({ name: '', width: 1000, length: 1200, height: 150, active: true }); };
  const handleDeletePallet = (id) => { if (confirm('ยืนยันการลบพาเลทนี้?')) { setPallets(pallets.filter(p => p.id !== id)); if (editingPalletId === id) handleCancelEdit(); } };
  return (
    <div className="p-6 h-full flex flex-col md:flex-row gap-6 animate-in fade-in duration-300">
      <div className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-4 overflow-y-auto"><h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Layers className="text-blue-400" /> รายการพาเลท (Pallet List)</h3><div className="space-y-2 mb-6">{pallets.map(p => (<div key={p.id} className={`p-3 rounded flex justify-between items-center border transition-colors ${editingPalletId === p.id ? 'bg-blue-900/30 border-blue-500/50' : 'bg-slate-800 border-slate-700'}`}><div><div className="font-bold text-sm text-blue-200">{p.name}</div><div className="text-xs text-slate-400">{p.width}x{p.length}x{p.height} mm</div></div><div className="flex items-center gap-2"><span className={`text-[10px] px-2 py-0.5 rounded ${p.active ? 'bg-green-900 text-green-200' : 'bg-slate-600 text-slate-300'}`}>{p.active ? 'Active' : 'Inactive'}</span><button onClick={() => handleEditPallet(p)} className="text-slate-400 hover:text-blue-400 p-1"><Pencil size={14} /></button><button onClick={() => handleDeletePallet(p.id)} className="text-slate-400 hover:text-red-400 p-1"><Trash2 size={14} /></button></div></div>))}</div></div>
      <div className="w-full md:w-80 bg-slate-900 border border-slate-700 rounded-lg p-4 overflow-y-auto"><h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">{editingPalletId ? <Pencil className="text-yellow-400" size={20} /> : <Plus className="text-green-400" size={20} />} {editingPalletId ? 'แก้ไขข้อมูล' : 'เพิ่มพาเลทใหม่'}</h3><div className="space-y-4"><div><label className="text-xs text-slate-400 block mb-1">ชื่อพาเลท</label><input className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white" value={newPalletData.name} onChange={e => setNewPalletData({ ...newPalletData, name: e.target.value })} /></div><div className="grid grid-cols-3 gap-2"><div><label className="text-[10px] text-slate-400 block mb-1">กว้าง</label><input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white" value={newPalletData.width} onChange={e => setNewPalletData({ ...newPalletData, width: parseInt(e.target.value) })} /></div><div><label className="text-[10px] text-slate-400 block mb-1">ยาว</label><input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white" value={newPalletData.length} onChange={e => setNewPalletData({ ...newPalletData, length: parseInt(e.target.value) })} /></div><div><label className="text-[10px] text-slate-400 block mb-1">สูง</label><input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white" value={newPalletData.height} onChange={e => setNewPalletData({ ...newPalletData, height: parseInt(e.target.value) })} /></div></div><div className="flex items-center gap-2 pt-2"><input type="checkbox" checked={newPalletData.active} onChange={e => setNewPalletData({ ...newPalletData, active: e.target.checked })} className="rounded bg-slate-700 border-slate-600" /><label className="text-sm text-slate-300">เปิดใช้งาน</label></div><div className="flex gap-2 pt-4">{editingPalletId && <button onClick={handleCancelEdit} className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm">ยกเลิก</button>}<button onClick={handleSavePallet} className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm font-bold">{editingPalletId ? 'บันทึกแก้ไข' : 'เพิ่มพาเลท'}</button></div></div></div>
    </div>
  );
};

const SimulationDashboard = ({
  activeTruckUuid,
  setActiveTruckUuid,
  fleet,
  containerTypes,
  simStatus,
  progress,
  handleStartSim,
  handleReset,
  handleSaveToDesktop,
  packageTypes,
  order
}) => {
  const activeData = fleet.find(t => t.uuid === activeTruckUuid)
    ? {
      truck: fleet.find(t => t.uuid === activeTruckUuid),
      type: containerTypes.find(t => t.id === fleet.find(f => f.uuid === activeTruckUuid).typeId)
    }
    : null;

  const containerDims = activeData ? activeData.type : null;
  const groupedFleet = fleet.reduce((acc, truck) => {
    const time = truck.deliveryTime || "No Time";
    if (!acc[time]) acc[time] = [];
    acc[time].push(truck);
    return acc;
  }, {});
  const sortedTimes = Object.keys(groupedFleet).sort();
  const [expandedTrucks, setExpandedTrucks] = useState({});

  const toggleExpand = (uuid) => { setExpandedTrucks(prev => ({ ...prev, [uuid]: !prev[uuid] })); }

  // Handle row click (select truck only, or select + expand)
  const handleRowClick = (uuid, shouldToggle = false) => {
    setActiveTruckUuid(uuid);
    if (shouldToggle) {
      toggleExpand(uuid);
    }
  };

  // New functions for Expand/Collapse All
  const handleExpandAll = () => {
    const newExpanded = {};
    fleet.forEach(t => { newExpanded[t.uuid] = true; });
    setExpandedTrucks(newExpanded);
  };

  const handleCollapseAll = () => {
    setExpandedTrucks({});
  };

  return (
    <div className="flex h-full animate-in fade-in duration-300 flex-col md:flex-row">
      <div className="flex-1 bg-slate-900 relative border-r border-slate-700 flex flex-col min-h-[50vh]">
        {/* Order Info Header Overlay */}
        <div className="absolute top-4 left-4 z-20 pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur pointer-events-auto border border-slate-700 rounded-lg p-3 shadow-xl mb-2">
            <div className="text-xs text-blue-400 font-bold uppercase mb-1">Simulating Order</div>
            <div className="text-white font-bold text-base flex items-center gap-2 mb-1">
              <ClipboardList size={16} /> {order.orderId}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-300">
              <div><span className="text-slate-500">Customer:</span> {order.customer}</div>
              <div><span className="text-slate-500">Dest:</span> {order.destination}</div>
            </div>
          </div>
        </div>

        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 items-end pointer-events-none">
          <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-lg border border-slate-700 pointer-events-auto shadow-lg flex flex-col gap-1 min-w-[200px]">
            {activeData ? (<><div className="text-[10px] text-blue-300 font-bold uppercase mb-1 flex items-center gap-1"><Clock size={10} /> รอบ: {activeData.truck.deliveryTime}</div><h3 className="text-white font-bold text-lg flex items-center gap-2"><Truck size={18} className="text-green-400" /> {activeData.truck.label}</h3><div className="text-xs text-slate-300 font-medium">{activeData.type.name}</div><div className="flex gap-2 text-[10px] text-slate-500 mt-1"><span>Net: {activeData.truck.totalCargoWeight.toLocaleString()} kg</span><span className="text-slate-600">|</span><span>Qty: {activeData.truck.totalQty.toLocaleString()}</span></div></>) : (<div className="text-slate-400 text-sm">Waiting for simulation...</div>)}
          </div>

          {/* Dynamic Product Legend */}
          {/* Dynamic Product Legend */}
          {activeData && (
            <div className="flex flex-col gap-2 pointer-events-auto items-end">
              {Array.from(new Set(activeData.truck.items.map(i => i.name))).map(name => {
                const item = activeData.truck.items.find(i => i.name === name);
                return (
                  <div key={name} className="bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded border border-slate-700 text-xs text-slate-300 flex items-center gap-2 shadow-lg">
                    <div className="w-3 h-3 rounded-sm shadow-sm border border-white/10" style={{ backgroundColor: item.color }}></div>
                    {name}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex-1 w-full h-full relative">
          {activeData ? <Scene3D isResultReady={simStatus === 'complete'} containerDims={containerDims} truckItems={activeData.truck.items} packageTypes={packageTypes} /> : <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4"><Truck size={48} className="opacity-20" /><p>กดปุ่ม "Start Auto-Plan" เพื่อคำนวณและจัดรถ</p></div>}
        </div>
        <div className="h-10 bg-slate-800 border-t border-slate-700 flex items-center justify-between px-4">
          <div className="text-xs text-slate-400 hidden sm:block">Left-Click: Rotate | Right-Click: Pan | Scroll: Zoom</div>
          <div className="flex gap-2 ml-auto"><button className="p-1.5 hover:bg-slate-700 rounded text-slate-300" title="Reset Camera"><RotateCcw size={16} /></button></div>
        </div>
      </div>
      <div className="w-full md:w-96 bg-slate-900 flex flex-col overflow-y-auto border-l border-slate-800">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white mb-4">การคำนวณ (Simulation)</h2>
          {simStatus === 'idle' && (<div className="text-center py-8 bg-slate-800/50 rounded-lg border border-dashed border-slate-600"><Package size={48} className="mx-auto text-slate-500 mb-3" /><p className="text-slate-300 mb-4">ข้อมูลสินค้าพร้อมคำนวณ</p><button onClick={handleStartSim} className={`w-full py-3 rounded-md font-bold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20`}><Zap size={20} fill="currentColor" /> Start Auto-Plan</button></div>)}
          {simStatus === 'running' && (<div className="py-6"><div className="flex justify-between text-sm text-slate-300 mb-2"><span>กำลังคำนวณจำนวนรถ...</span><span>{progress}%</span></div><ProgressBar progress={progress} /><p className="text-xs text-slate-500 text-center animate-pulse">AI กำลังวิเคราะห์สินค้าและจัดลงตู้ตามรอบเวลา...</p></div>)}
          {simStatus === 'complete' && (<div><div className="bg-green-900/30 border border-green-500/30 text-green-400 p-3 rounded-md flex items-center gap-2 mb-4 animate-in zoom-in-95"><CheckCircle size={18} /> คำนวณเสร็จสิ้น</div><div className="grid grid-cols-2 gap-3 mb-4"><StatCard title="Total Trucks" value={fleet.length} icon={Truck} colorClass="text-blue-400 bg-blue-400" /><StatCard title="Total Items" value={order.totalItems.toLocaleString()} icon={CheckCircle} colorClass="text-green-400 bg-green-400" /></div><div className="space-y-2"><button onClick={handleReset} className="w-full py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded border border-slate-700 transition">คำนวณใหม่ (Re-Simulate)</button><button onClick={handleSaveToDesktop} className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded shadow-lg flex items-center justify-center gap-2 transition active:scale-95"><Save size={18} /> บันทึกผลลัพธ์กลับ Desktop</button></div></div>)}
        </div>
        {simStatus === 'complete' && (
          <div className="p-6 flex-1 animate-in slide-in-from-bottom-5">
            <div className="flex justify-between items-end mb-3">
              <h3 className="text-sm font-bold text-slate-400 uppercase flex items-center gap-2">
                <LayoutList size={14} /> สรุปรายการรถ (Fleet Summary)
              </h3>
              <div className="flex gap-1 bg-slate-800 rounded border border-slate-700 p-0.5">
                <button onClick={handleExpandAll} className="p-1 text-blue-400 hover:bg-slate-700 rounded transition" title="ขยายทั้งหมด">
                  <ChevronsDown size={14} />
                </button>
                <div className="w-px bg-slate-700 my-1"></div>
                <button onClick={handleCollapseAll} className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition" title="ย่อทั้งหมด">
                  <ChevronsUp size={14} />
                </button>
              </div>
            </div>
            <div className="space-y-4">{sortedTimes.map(time => (<div key={time}><div className="text-xs text-blue-400 font-bold mb-2 flex items-center gap-1"><Clock size={12} /> รอบ: {time}</div><div className="space-y-2 pl-2 border-l-2 border-slate-800">{groupedFleet[time].map(t => {
              const type = containerTypes.find(ct => ct.id === t.typeId); const isExpanded = expandedTrucks[t.uuid]; return (
                <div
                  key={t.uuid}
                  className={`bg-slate-800/80 rounded border hover:border-slate-500 transition overflow-hidden cursor-pointer ${activeTruckUuid === t.uuid ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-700'}`}
                  onClick={() => handleRowClick(t.uuid, false)}
                >
                  <div className="p-3 flex justify-between items-center bg-slate-800 hover:bg-slate-750" onClick={(e) => { e.stopPropagation(); handleRowClick(t.uuid, true); }}>
                    <div className="flex items-center gap-3"><div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${activeTruckUuid === t.uuid ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'}`}><Truck size={14} /></div><div><div className="font-bold text-sm text-white">{t.label}</div><div className="text-xs text-green-400">{type?.name}</div></div></div><div className="flex items-center gap-2">{activeTruckUuid === t.uuid && <Eye size={16} className="text-blue-400" />}<div className="text-slate-500">{isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</div></div>
                  </div>
                  {isExpanded && (<div className="bg-slate-900/50 p-3 border-t border-slate-700 text-xs"><div className="mb-3 space-y-1"><div className="text-slate-500 uppercase font-semibold mb-1">Items Loaded:</div>{t.items.map((item, idx) => (<div key={idx} className="flex justify-between text-slate-300"><span>{item.name}</span><span className="font-mono text-slate-400">{item.qty.toLocaleString()} x {item.weight}kg</span></div>))}</div><div className="bg-slate-800 p-2 rounded"><div className="flex justify-between mb-1"><span className="text-slate-400">Total Qty:</span><span className="text-white font-mono">{t.totalQty.toLocaleString()}</span></div><div className="flex justify-between mb-1"><span className="text-slate-400">Net Cargo Wt.:</span><span className="text-white font-mono">{t.totalCargoWeight.toLocaleString()} kg</span></div><div className="flex justify-between pt-1 border-t border-slate-700 text-green-400 font-bold"><span className="flex items-center gap-1"><Scale size={10} /> Gross Wt.:</span><span className="font-mono">{(t.totalCargoWeight + (type?.tareWeight || 0)).toLocaleString()} kg</span></div></div></div>)}</div>);
            })}</div></div>))}</div></div>)}
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('simulation');

  // Core Data States
  // Core Data States
  const [containerTypes, setContainerTypes] = useState(() => {
    const saved = localStorage.getItem('truck_app_containers');
    return saved ? JSON.parse(saved) : INITIAL_CONTAINER_TYPES;
  });
  const [packageTypes, setPackageTypes] = useState(() => {
    const saved = localStorage.getItem('truck_app_packages');
    return saved ? JSON.parse(saved) : INITIAL_PACKAGE_TYPES;
  });
  const [fleet, setFleet] = useState([]);

  // Persist Data
  useEffect(() => {
    localStorage.setItem('truck_app_containers', JSON.stringify(containerTypes));
  }, [containerTypes]);

  useEffect(() => {
    localStorage.setItem('truck_app_packages', JSON.stringify(packageTypes));
  }, [packageTypes]);
  const [pallets, setPallets] = useState(MOCK_PALLETS);

  // Configuration State
  const [roundConfigs, setRoundConfigs] = useState(() => {
    const initial = {};
    MOCK_ORDER.deliveryRounds.forEach(round => {
      initial[round] = INITIAL_CONTAINER_TYPES.map(t => t.id);
    });
    return initial;
  });

  // UI State for Truck Manager - Lifted state
  const [truckConfigRound, setTruckConfigRound] = useState(MOCK_ORDER.deliveryRounds[0]);

  // Simulation States
  const [simStatus, setSimStatus] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [activeTruckUuid, setActiveTruckUuid] = useState(null);

  // Order Management State
  const [currentOrder, setCurrentOrder] = useState(MOCK_HISTORY_ORDERS[0]);

  const getActiveTruckData = () => {
    const truck = fleet.find(t => t.uuid === activeTruckUuid);
    if (!truck) return null;
    const type = containerTypes.find(t => t.id === truck.typeId);
    return { truck, type };
  };

  const calculateRequiredFleet = () => {
    let generatedFleet = [];
    let truckCounter = 1;

    const groupedItemDefs = currentOrder.items.reduce((acc, item) => {
      const time = item.deliveryTime || "Unassigned";
      if (!acc[time]) acc[time] = [];
      acc[time].push(item);
      return acc;
    }, {});

    Object.keys(groupedItemDefs).sort().forEach(time => {
      const itemsInRound = groupedItemDefs[time];

      // 1. Analyze Cargo to determine Truck Preference
      // Default: Prefer Single Deck (Cheaper)
      let preferDoubleDeck = false;
      let nonStackableShortCount = 0;
      let totalCount = 0;

      for (const item of itemsInRound) {
        const pkgDef = packageTypes.find(p => p.name === item.packageType);
        // Default to stackable if not defined
        const isStackable = pkgDef ? pkgDef.stackable : true;
        const heightM = item.h / 100;

        totalCount += item.qty;

        // Condition to switch to Double Deck:
        // Item is Non-Stackable AND Short enough to fit in a tier (< 1.3m)
        // If we put this in Single Deck, we waste the upper half. 
        // Double Deck allows 2 layers of these non-stackable items.
        if (!isStackable && heightM < 1.35) {
          nonStackableShortCount += item.qty;
        }
      }

      // Threshold: If we have significant non-stackable short items, use Double Deck
      if (totalCount > 0 && (nonStackableShortCount / totalCount > 0.1)) {
        preferDoubleDeck = true;
      }

      // 2. Get Allowed Types for this round
      const allowedTypeIds = roundConfigs[time] || [];
      const allowedTypes = containerTypes.filter(t => allowedTypeIds.includes(t.id));

      const doubleDeckers = allowedTypes.filter(t => t.tiers === 2).sort((a, b) => b.maxVolume - a.maxVolume);
      const singleDeckers = allowedTypes.filter(t => t.tiers === 1).sort((a, b) => b.maxVolume - a.maxVolume);

      let preferredTruck = null;

      if (preferDoubleDeck) {
        // Priority: Double Deck -> Single Deck (fallback)
        if (doubleDeckers.length > 0) preferredTruck = doubleDeckers[0];
        else if (singleDeckers.length > 0) preferredTruck = singleDeckers[0];
      } else {
        // Priority: Single Deck -> Double Deck (fallback)
        if (singleDeckers.length > 0) preferredTruck = singleDeckers[0];
        else if (doubleDeckers.length > 0) preferredTruck = doubleDeckers[0];
      }

      if (!preferredTruck) return; // No allowed truck types

      const containerLength = preferredTruck.length;
      const containerWidth = preferredTruck.width;
      const containerHeight = preferredTruck.height;
      const isDoubleDecker = preferredTruck.tiers === 2;

      let currentTruck = {
        uuid: `auto-trk-${truckCounter}`,
        label: `Truck #${truckCounter}`,
        typeId: preferredTruck.id,
        deliveryTime: time,
        items: [],
        totalCargoWeight: 0,
        totalQty: 0,
        currentX: -containerLength / 2 + 0.2
      };

      let itemsQueue = itemsInRound.map(i => ({ ...i }));

      while (itemsQueue.length > 0) {
        let item = itemsQueue[0];
        const pkgDef = packageTypes.find(p => p.name === item.packageType);
        const isStackable = pkgDef ? pkgDef.stackable : true;

        const l = item.l / 100;
        const w = item.w / 100;
        const h = item.h / 100;
        const itemGap = 0.05;

        const unitHeight = h + PALLET_HEIGHT;

        // Calculate packing dimensions
        const itemsPerRow = Math.floor(containerWidth / (w + itemGap));
        let maxStack = 1;

        if (isDoubleDecker) {
          const tierH = containerHeight / 2 - 0.2;
          // Check fit in tier
          // If item is taller than tier, logic might need to be more complex (e.g. use single deck area)
          // For now, assume fits or takes 1 slot
          maxStack = 2; // 2 Tiers
        } else {
          if (isStackable) {
            maxStack = Math.floor((containerHeight - 0.2) / unitHeight);
            if (maxStack < 1) maxStack = 1;
          } else {
            maxStack = 1;
          }
        }

        // Check length availability
        if (currentTruck.currentX + l + itemGap > containerLength / 2) {
          // Truck full, save and create new
          generatedFleet.push(currentTruck);
          truckCounter++;
          currentTruck = {
            uuid: `auto-trk-${truckCounter}`,
            label: `Truck #${truckCounter}`,
            typeId: preferredTruck.id,
            deliveryTime: time,
            items: [],
            totalCargoWeight: 0,
            totalQty: 0,
            currentX: -containerLength / 2 + 0.2
          };
        }

        const sliceCapacity = itemsPerRow * maxStack;
        const qtyToTake = Math.min(item.qty, sliceCapacity);

        // Place items visually
        for (let r = 0; r < itemsPerRow; r++) {
          for (let s = 0; s < maxStack; s++) {
            // Simple distribution of qtyToTake into grid
            const indexInSlice = r * maxStack + s;
            if (indexInSlice >= qtyToTake) continue;

            let yPos = 0;
            if (isDoubleDecker) {
              if (s === 0) yPos = -containerHeight / 2 + 0.1 + PALLET_HEIGHT + h / 2; // Bottom Tier
              else yPos = 0 + 0.05 + PALLET_HEIGHT + h / 2; // Top Tier
            } else {
              // Single Deck Stacking
              const baseY = -containerHeight / 2 + 0.1;
              const layerBottom = baseY + (s * unitHeight);
              yPos = layerBottom + PALLET_HEIGHT + h / 2;
            }

            const startZ = -((itemsPerRow * w) + ((itemsPerRow - 1) * itemGap)) / 2 + w / 2;
            const zPos = startZ + r * (w + itemGap);
            const xPos = currentTruck.currentX + l / 2;

            currentTruck.items.push({
              ...item,
              color: pkgDef ? pkgDef.color : item.color,
              x: xPos, y: yPos, z: zPos,
              l: l, h: h, w: w,
              totalWeight: item.weight + PALLET_WEIGHT
            });
          }
        }

        currentTruck.totalQty += qtyToTake;
        currentTruck.totalCargoWeight += qtyToTake * (item.weight + PALLET_WEIGHT);
        currentTruck.currentX += (l + itemGap);

        item.qty -= qtyToTake;
        if (item.qty <= 0) itemsQueue.shift();
      }

      if (currentTruck.items.length > 0) {
        generatedFleet.push(currentTruck);
        truckCounter++;
      }
    });
    return generatedFleet;
  };

  const handleStartSim = () => {
    setSimStatus('running');
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          const newFleet = calculateRequiredFleet();
          setFleet(newFleet);
          if (newFleet.length > 0) setActiveTruckUuid(newFleet[0].uuid);
          setSimStatus('complete');
          return 100;
        }
        return prev + Math.floor(Math.random() * 5) + 2;
      });
    }, 50);
  };

  const handleReset = () => {
    setSimStatus('idle');
    setProgress(0);
    setFleet([]);
    setActiveTruckUuid(null);
  };

  const handleSaveToDesktop = () => {
    console.log("Saving fleet plan...", fleet);
    alert(`บันทึกแผนงานเรียบร้อย (จำนวนรถ ${fleet.length} คัน)`);
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-200 font-sans overflow-hidden">
      <div className="w-16 md:w-20 bg-slate-900 border-r border-slate-700 flex flex-col items-center py-6 gap-6 z-20">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 mb-4"><Truck className="text-white" size={24} /></div>
        <nav className="flex flex-col gap-4 w-full">
          <button onClick={() => setActiveTab('orders')} className={`flex flex-col items-center gap-1 py-3 transition-all border-l-4 ${activeTab === 'orders' ? 'border-blue-500 text-blue-400 bg-slate-800/50' : 'border-transparent text-slate-500 hover:text-slate-300'}`}><ClipboardList size={24} /><span className="text-[10px] font-medium hidden md:block w-full text-center px-1 leading-tight">Truck Loading Order</span></button>
          <button onClick={() => setActiveTab('trucks')} className={`flex flex-col items-center gap-1 py-3 transition-all border-l-4 ${activeTab === 'trucks' ? 'border-blue-500 text-blue-400 bg-slate-800/50' : 'border-transparent text-slate-500 hover:text-slate-300'}`}><Truck size={24} /><span className="text-[10px] font-medium hidden md:block">Trucks</span></button>
          <button onClick={() => setActiveTab('pallets')} className={`flex flex-col items-center gap-1 py-3 transition-all border-l-4 ${activeTab === 'pallets' ? 'border-blue-500 text-blue-400 bg-slate-800/50' : 'border-transparent text-slate-500 hover:text-slate-300'}`}><Boxes size={24} /><span className="text-[10px] font-medium hidden md:block">Packages</span></button>
        </nav>
        <div className="mt-auto mb-4 flex flex-col gap-2">
          <button className="p-3 text-slate-500 hover:text-slate-300 transition"><Settings size={24} /></button>
        </div>
      </div>
      <main className="flex-1 relative overflow-hidden">
        {activeTab === 'orders' ?
          <OrderScreen
            activeOrder={currentOrder}
            onSelectOrder={setCurrentOrder}
            simProps={{
              activeTruckUuid,
              setActiveTruckUuid,
              fleet,
              containerTypes,
              simStatus,
              progress,
              handleStartSim,
              handleReset,
              handleSaveToDesktop,
              packageTypes,
              order: currentOrder // Ensure current order is passed
            }}
          /> :
          activeTab === 'trucks' ?
            <TruckManager
              containerTypes={containerTypes}
              setContainerTypes={setContainerTypes}
              roundConfigs={roundConfigs}
              setRoundConfigs={setRoundConfigs}
              truckConfigRound={truckConfigRound}
              setTruckConfigRound={setTruckConfigRound}
              deliveryRounds={MOCK_ORDER.deliveryRounds}
            /> :
            <PackageManager
              packageTypes={packageTypes}
              setPackageTypes={setPackageTypes}
            />
        }
      </main>
    </div>
  );
};
