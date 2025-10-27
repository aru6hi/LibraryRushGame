import React, { useRef, useEffect, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Text, Line } from '@react-three/drei';
import * as THREE from 'three';
import { ITEM_COLORS, GAME_CONFIG } from '../data/mock';

// Enhanced bullet trace component
const BulletTrace = ({ start, end, onComplete }) => {
  const groupRef = useRef();
  const [opacity, setOpacity] = useState(1);

  useFrame(() => {
    if (opacity > 0) {
      setOpacity(prev => Math.max(0, prev - 0.005)); // Much slower fade (4x slower)
    } else {
      onComplete();
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main bright yellow trace line */}
      <Line
        points={[start, end]}
        color="#ffff00"
        lineWidth={5}
        transparent
        opacity={opacity}
      />
      
      {/* Secondary orange glow line */}
      <Line
        points={[start, end]}
        color="#ff8800"
        lineWidth={10}
        transparent
        opacity={opacity * 0.5}
      />
      
      {/* Outer wide glow */}
      <Line
        points={[start, end]}
        color="#ffaa00"
        lineWidth={15}
        transparent
        opacity={opacity * 0.2}
      />
      
      {/* Impact point bright glow */}
      <mesh position={[end.x, end.y, end.z]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshBasicMaterial 
          color="#ffff00" 
          transparent 
          opacity={opacity * 0.95}
        />
      </mesh>
      
      {/* Outer impact glow */}
      <mesh position={[end.x, end.y, end.z]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshBasicMaterial 
          color="#ff6600" 
          transparent 
          opacity={opacity * 0.5}
        />
      </mesh>
      
      {/* Start point glow (muzzle) */}
      <mesh position={[start.x, start.y, start.z]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial 
          color="#ffaa00" 
          transparent 
          opacity={opacity * 0.7}
        />
      </mesh>
    </group>
  );
};

// Weapon (AK-47 style) with muzzle flash
const Weapon = ({ isShooting }) => {
  const weaponRef = useRef();
  const [flashVisible, setFlashVisible] = useState(false);
  
  useEffect(() => {
    if (isShooting) {
      setFlashVisible(true);
      setTimeout(() => setFlashVisible(false), 100);
    }
  }, [isShooting]);
  
  useFrame((state) => {
    if (weaponRef.current) {
      // Slight weapon sway
      weaponRef.current.position.x = Math.sin(state.clock.elapsedTime * 2) * 0.002;
      weaponRef.current.position.y = Math.cos(state.clock.elapsedTime * 2) * 0.002;
      
      // Recoil animation when shooting
      if (isShooting) {
        weaponRef.current.position.z = -0.55;
        weaponRef.current.rotation.x = 0.05;
      } else {
        weaponRef.current.position.z += (-0.6 - weaponRef.current.position.z) * 0.2;
        weaponRef.current.rotation.x += (0 - weaponRef.current.rotation.x) * 0.2;
      }
    }
  });

  return (
    <group 
      ref={weaponRef}
      position={[0.4, -0.35, -0.6]} 
      rotation={[0, -0.15, 0.05]}
    >
      {/* Main body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.08, 0.08, 0.4]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.4} />
      </mesh>
      
      {/* Barrel */}
      <mesh position={[0, 0.02, -0.3]}>
        <cylinderGeometry args={[0.015, 0.015, 0.3, 8]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.9} roughness={0.2} />
      </mesh>
      
      {/* Magazine */}
      <mesh position={[0, -0.08, 0.05]}>
        <boxGeometry args={[0.04, 0.12, 0.08]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.6} roughness={0.5} />
      </mesh>
      
      {/* Stock */}
      <mesh position={[0, 0, 0.25]}>
        <boxGeometry args={[0.06, 0.06, 0.15]} />
        <meshStandardMaterial color="#4a3520" roughness={0.7} />
      </mesh>
      
      {/* Grip */}
      <mesh position={[0, -0.05, 0.1]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.04, 0.08, 0.04]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.6} />
      </mesh>
      
      {/* Muzzle flash holder */}
      <mesh position={[0, 0.02, -0.45]}>
        <cylinderGeometry args={[0.025, 0.02, 0.03, 8]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.9} roughness={0.2} />
      </mesh>
      
      {/* Muzzle flash */}
      {flashVisible && (
        <group position={[0, 0.02, -0.5]}>
          {/* Bright flash */}
          <mesh>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshBasicMaterial color="#ffff00" transparent opacity={0.9} />
          </mesh>
          {/* Outer glow */}
          <mesh>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshBasicMaterial color="#ff6600" transparent opacity={0.4} />
          </mesh>
          {/* Light flash */}
          <pointLight position={[0, 0, 0]} intensity={3} distance={3} color="#ffaa00" />
        </group>
      )}
    </group>
  );
};

// Library environment components
const LibraryFloor = () => {
  return (
    <group>
      {/* Main floor with warm wood pattern */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[GAME_CONFIG.STORE_SIZE, GAME_CONFIG.STORE_SIZE]} />
        <meshStandardMaterial 
          color="#8B4513"
          roughness={0.8}
          metalness={0.05}
        />
      </mesh>
      
      {/* Wood planks pattern */}
      {Array.from({ length: 30 }).map((_, i) => (
        <mesh 
          key={`plank-${i}`} 
          position={[-GAME_CONFIG.STORE_SIZE/2 + i*1.5, 0.01, 0]} 
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.08, GAME_CONFIG.STORE_SIZE]} />
          <meshBasicMaterial color="#6B3410" transparent opacity={0.4} />
        </mesh>
      ))}
      
      {/* Center carpet runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[6, GAME_CONFIG.STORE_SIZE * 0.8]} />
        <meshStandardMaterial 
          color="#8B0000"
          roughness={0.9}
        />
      </mesh>
      
      {/* Carpet pattern lines */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh 
          key={`carpet-line-${i}`} 
          position={[0, 0.03, -GAME_CONFIG.STORE_SIZE/2 * 0.8 + i*3]} 
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[5.5, 0.1]} />
          <meshBasicMaterial color="#A52A2A" transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
};

// Ceiling with lights
const Ceiling = () => {
  return (
    <group>
      <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[GAME_CONFIG.STORE_SIZE, GAME_CONFIG.STORE_SIZE]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </mesh>
      
      {/* Ceiling lights */}
      {[-10, -5, 0, 5, 10].map((x) =>
        [-10, 0, 10].map((z) => (
          <group key={`light-${x}-${z}`} position={[x, 3.8, z]}>
            <mesh>
              <boxGeometry args={[1.5, 0.1, 0.4]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffe0" emissiveIntensity={0.8} />
            </mesh>
            <pointLight position={[0, -0.3, 0]} intensity={0.5} distance={8} color="#ffffee" />
          </group>
        ))
      )}
    </group>
  );
};

// Enhanced bookshelf component
const Shelf = ({ position }) => {
  return (
    <group position={position}>
      {/* Wooden frame - sides */}
      <mesh position={[-1.4, 1, 0]}>
        <boxGeometry args={[0.12, 2, 0.4]} />
        <meshStandardMaterial color="#4a3520" roughness={0.7} />
      </mesh>
      <mesh position={[1.4, 1, 0]}>
        <boxGeometry args={[0.12, 2, 0.4]} />
        <meshStandardMaterial color="#4a3520" roughness={0.7} />
      </mesh>
      
      {/* Wooden shelves */}
      {[0.3, 0.9, 1.5, 1.9].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <boxGeometry args={[2.8, 0.08, 0.38]} />
          <meshStandardMaterial 
            color={i % 2 === 0 ? "#5d4a37" : "#6b5444"} 
            roughness={0.8}
          />
        </mesh>
      ))}
      
      {/* Back panel */}
      <mesh position={[0, 1, -0.17]}>
        <boxGeometry args={[2.8, 2, 0.03]} />
        <meshStandardMaterial color="#3d2f24" roughness={0.9} />
      </mesh>
      
      {/* Decorative molding on top */}
      <mesh position={[0, 2.05, 0]}>
        <boxGeometry args={[2.9, 0.08, 0.42]} />
        <meshStandardMaterial color="#3a2b1f" roughness={0.7} />
      </mesh>
      
      {/* Section dividers for book categories */}
      {[-0.95, 0, 0.95].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 0.25, 0.2]}>
            <boxGeometry args={[0.02, 0.4, 0.01]} />
            <meshStandardMaterial color="#2a1f17" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// Enhanced book models
const BookModel = ({ name, hovered }) => {
  const color = ITEM_COLORS[name] || '#4169E1';
  
  // Different book thickness and sizes for variety
  const getBookDimensions = () => {
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const variation = (hash % 3) / 10;
    
    return {
      width: 0.15 + variation * 0.05,
      height: 0.25 + variation * 0.03,
      depth: 0.03 + variation * 0.01
    };
  };
  
  const dims = getBookDimensions();
  
  return (
    <group scale={hovered ? 1.3 : 1}>
      {/* Book cover */}
      <mesh>
        <boxGeometry args={[dims.width, dims.height, dims.depth]} />
        <meshStandardMaterial 
          color={color} 
          roughness={0.6} 
          metalness={0.1}
        />
      </mesh>
      
      {/* Book spine (darker) */}
      <mesh position={[-dims.width / 2, 0, 0]}>
        <boxGeometry args={[0.002, dims.height, dims.depth]} />
        <meshStandardMaterial 
          color={new THREE.Color(color).multiplyScalar(0.7).getHex()} 
          roughness={0.7}
        />
      </mesh>
      
      {/* Pages (white edges) */}
      <mesh position={[dims.width / 2 - 0.001, 0, 0]}>
        <boxGeometry args={[0.005, dims.height - 0.01, dims.depth - 0.005]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.9} />
      </mesh>
      
      {/* Top pages edge */}
      <mesh position={[dims.width / 2 - 0.003, dims.height / 2 - 0.001, 0]}>
        <boxGeometry args={[0.01, 0.002, dims.depth - 0.005]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.9} />
      </mesh>
      
      {/* Bottom pages edge */}
      <mesh position={[dims.width / 2 - 0.003, -dims.height / 2 + 0.001, 0]}>
        <boxGeometry args={[0.01, 0.002, dims.depth - 0.005]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.9} />
      </mesh>
      
      {/* Title placeholder on spine (gold lettering effect) */}
      <mesh position={[-dims.width / 2 + 0.002, 0, 0]} rotation={[0, Math.PI / 2, Math.PI / 2]}>
        <boxGeometry args={[dims.depth * 0.6, dims.height * 0.1, 0.001]} />
        <meshStandardMaterial 
          color="#d4af37" 
          metalness={0.8} 
          roughness={0.2}
          emissive="#d4af37"
          emissiveIntensity={0.3}
        />
      </mesh>
      
      {/* Book title label on front */}
      <mesh position={[0, 0, dims.depth / 2 + 0.001]}>
        <boxGeometry args={[dims.width * 0.8, dims.height * 0.3, 0.001]} />
        <meshStandardMaterial 
          color="#ffffff" 
          roughness={0.8}
        />
      </mesh>
      
      {/* Glow effect when hovered */}
      {hovered && (
        <mesh>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshBasicMaterial color="#ffff00" transparent opacity={0.2} />
        </mesh>
      )}
    </group>
  );
};

// Item component with enhanced model
const GroceryItem = ({ name, position, onCollect, isFound }) => {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  
  useFrame((state) => {
    if (groupRef.current && !isFound) {
      groupRef.current.rotation.y += 0.01;
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.03;
    }
  });

  useEffect(() => {
    if (groupRef.current) {
      // Mark all children for raycasting
      groupRef.current.traverse((child) => {
        if (child.isMesh) {
          child.userData.isItem = true;
          child.userData.isFound = isFound;
        }
      });
      groupRef.current.userData.itemName = name;
      groupRef.current.userData.isItem = true;
      groupRef.current.userData.isFound = isFound;
    }
  }, [name, isFound]);

  if (isFound) return null;

  return (
    <group position={position} ref={groupRef}>
      <group
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <BookModel name={name} hovered={hovered} />
      </group>
      
      {/* Item label */}
      <Text
        position={[0, 0.4, 0]}
        fontSize={0.15}
        color="#000000"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#ffffff"
      >
        {name}
      </Text>
      
      {/* Shoot indicator */}
      {hovered && (
        <Text
          position={[0, 0.6, 0]}
          fontSize={0.12}
          color="#ff6b35"
          anchorX="center"
          anchorY="middle"
        >
          SHOOT!
        </Text>
      )}
    </group>
  );
};

// Custom FPS controller with shooting
const Player = ({ onItemCollect, itemPositions, foundItems, onShoot }) => {
  const { camera, gl, scene } = useThree();
  const moveSpeed = 0.1;
  const lookSpeed = 0.002;
  const keysPressed = useRef({});
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const mouseDown = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const [isShooting, setIsShooting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      keysPressed.current[e.code] = true;
    };
    const handleKeyUp = (e) => {
      keysPressed.current[e.code] = false;
    };

    const handleMouseDown = (e) => {
      if (e.button === 0) { // Left click - shoot
        handleShoot();
      } else if (e.button === 2) { // Right click - look mode
        mouseDown.current = true;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
        e.preventDefault();
      }
    };

    const handleMouseUp = (e) => {
      if (e.button === 2) {
        mouseDown.current = false;
      }
    };

    const handleMouseMove = (e) => {
      if (mouseDown.current) {
        const deltaX = e.clientX - lastMousePos.current.x;
        const deltaY = e.clientY - lastMousePos.current.y;

        euler.current.setFromQuaternion(camera.quaternion);
        euler.current.y -= deltaX * lookSpeed;
        euler.current.x -= deltaY * lookSpeed;
        euler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.current.x));
        camera.quaternion.setFromEuler(euler.current);

        lastMousePos.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleShoot = () => {
      // Set shooting state
      setIsShooting(true);
      setTimeout(() => setIsShooting(false), 150);
      
      // Raycast from camera center (crosshair position)
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      
      // Calculate muzzle position (weapon barrel end)
      const muzzleOffset = new THREE.Vector3(0.4, -0.33, -0.95); // Weapon position + barrel length
      const muzzleWorld = new THREE.Vector3();
      
      // Transform muzzle offset to world space
      const weaponMatrix = new THREE.Matrix4();
      weaponMatrix.makeRotationFromQuaternion(camera.quaternion);
      muzzleWorld.copy(muzzleOffset).applyMatrix4(weaponMatrix).add(camera.position);
      
      // Get raycast direction from camera (crosshair aim)
      const rayDirection = new THREE.Vector3();
      camera.getWorldDirection(rayDirection);
      
      // Get all item meshes and scene objects
      const itemMeshes = [];
      scene.traverse((obj) => {
        if (obj.userData.isItem && !obj.userData.isFound) {
          itemMeshes.push(obj);
        }
      });
      
      // Raycast to find hit point
      const intersects = raycaster.intersectObjects(itemMeshes, true);
      
      let endPoint;
      let hitItem = null;
      let isHit = false;
      
      if (intersects.length > 0) {
        // Hit an item - use exact hit point
        endPoint = intersects[0].point.clone();
        const hitObject = intersects[0].object;
        
        // Find parent group with item name
        let itemGroup = hitObject;
        while (itemGroup.parent && !itemGroup.userData.itemName) {
          itemGroup = itemGroup.parent;
        }
        
        if (itemGroup.userData.itemName) {
          hitItem = itemGroup.userData.itemName;
          isHit = true;
        }
      } else {
        // No hit - shoot to max distance in crosshair direction
        endPoint = camera.position.clone().add(rayDirection.multiplyScalar(100));
      }
      
      // Create bullet trace from muzzle to end point
      onShoot(muzzleWorld, endPoint, hitItem, isHit);
    };

    // Arrow keys for looking
    const handleArrowLook = () => {
      if (keysPressed.current['ArrowLeft']) {
        euler.current.setFromQuaternion(camera.quaternion);
        euler.current.y += 0.05;
        camera.quaternion.setFromEuler(euler.current);
      }
      if (keysPressed.current['ArrowRight']) {
        euler.current.setFromQuaternion(camera.quaternion);
        euler.current.y -= 0.05;
        camera.quaternion.setFromEuler(euler.current);
      }
      if (keysPressed.current['ArrowUp']) {
        euler.current.setFromQuaternion(camera.quaternion);
        euler.current.x += 0.05;
        euler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.current.x));
        camera.quaternion.setFromEuler(euler.current);
      }
      if (keysPressed.current['ArrowDown']) {
        euler.current.setFromQuaternion(camera.quaternion);
        euler.current.x -= 0.05;
        euler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.current.x));
        camera.quaternion.setFromEuler(euler.current);
      }
    };

    // Prevent right-click context menu
    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    gl.domElement.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    gl.domElement.addEventListener('contextmenu', handleContextMenu);

    const arrowInterval = setInterval(handleArrowLook, 16);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      gl.domElement.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      gl.domElement.removeEventListener('contextmenu', handleContextMenu);
      clearInterval(arrowInterval);
    };
  }, [camera, gl, scene, onShoot]);

  useFrame(() => {
    const direction = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();

    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    if (keysPressed.current['KeyW']) direction.add(forward);
    if (keysPressed.current['KeyS']) direction.sub(forward);
    if (keysPressed.current['KeyA']) direction.sub(right);
    if (keysPressed.current['KeyD']) direction.add(right);

    if (direction.length() > 0) {
      direction.normalize().multiplyScalar(moveSpeed);
      camera.position.add(direction);

      // Boundary check
      const halfSize = GAME_CONFIG.STORE_SIZE / 2 - 1;
      camera.position.x = Math.max(-halfSize, Math.min(halfSize, camera.position.x));
      camera.position.z = Math.max(-halfSize, Math.min(halfSize, camera.position.z));
    }
  });

  return <Weapon isShooting={isShooting} />;
};

// Main scene
const GameScene = ({ shoppingList, foundItems, onItemFound }) => {
  const [bulletTraces, setBulletTraces] = useState([]);
  
  const [itemPositions] = useState(() => {
    const positions = [];
    const spacing = 4;
    const rows = 4;
    const cols = 6;
    
    shoppingList.forEach((item, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = (col - cols / 2) * spacing;
      const z = (row - rows / 2) * spacing;
      
      positions.push({
        name: item,
        position: [x, 1.2, z]
      });
    });
    
    return positions;
  });

  const handleShoot = (start, end, itemName, hit) => {
    // Add bullet trace
    const traceId = Date.now() + Math.random();
    setBulletTraces(prev => [...prev, { id: traceId, start, end }]);
    
    // Remove trace after much longer animation (4 seconds for visibility)
    setTimeout(() => {
      setBulletTraces(prev => prev.filter(t => t.id !== traceId));
    }, 4000);

    // If hit an item on shopping list, collect it
    if (hit && itemName && shoppingList.includes(itemName)) {
      onItemFound(itemName);
    }
  };

  return (
    <>
      {/* Warm library lighting */}
      <ambientLight intensity={0.5} color="#ffefd5" />
      <directionalLight position={[15, 20, 15]} intensity={0.9} color="#ffe4b5" castShadow />
      <directionalLight position={[-15, 20, -15]} intensity={0.6} color="#ffe4b5" />
      <hemisphereLight intensity={0.3} color="#ffe4b5" groundColor="#8B4513" />
      
      <fog attach="fog" args={['#c9b8a0', 35, 55]} />

      <LibraryFloor />
      <Ceiling />

      {/* Library walls with warm colors */}
      <mesh position={[0, 2, -GAME_CONFIG.STORE_SIZE/2]} receiveShadow>
        <boxGeometry args={[GAME_CONFIG.STORE_SIZE, 4, 0.5]} />
        <meshStandardMaterial color="#d4c5b0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2, GAME_CONFIG.STORE_SIZE/2]} receiveShadow>
        <boxGeometry args={[GAME_CONFIG.STORE_SIZE, 4, 0.5]} />
        <meshStandardMaterial color="#d4c5b0" roughness={0.8} />
      </mesh>
      <mesh position={[-GAME_CONFIG.STORE_SIZE/2, 2, 0]} receiveShadow>
        <boxGeometry args={[0.5, 4, GAME_CONFIG.STORE_SIZE]} />
        <meshStandardMaterial color="#d4c5b0" roughness={0.8} />
      </mesh>
      <mesh position={[GAME_CONFIG.STORE_SIZE/2, 2, 0]} receiveShadow>
        <boxGeometry args={[0.5, 4, GAME_CONFIG.STORE_SIZE]} />
        <meshStandardMaterial color="#d4c5b0" roughness={0.8} />
      </mesh>

      {/* Library entrance sign */}
      <group position={[0, 3, -19]}>
        <mesh>
          <boxGeometry args={[8, 0.8, 0.2]} />
          <meshStandardMaterial color="#2C1810" emissive="#5d4a37" emissiveIntensity={0.2} />
        </mesh>
        <Text
          position={[0, 0, 0.11]}
          fontSize={0.4}
          color="#d4af37"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          LIBRARY QUEST
        </Text>
      </group>

      {/* Reading desk area */}
      <group position={[0, 0, -15]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[6, 1, 1.5]} />
          <meshStandardMaterial color="#5d4a37" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[5.5, 0.1, 1.2]} />
          <meshStandardMaterial color="#4a3520" roughness={0.6} />
        </mesh>
      </group>

      {/* Section signs */}
      {[-8, -4, 4, 8].map((x, i) => (
        <group key={`sign-${i}`} position={[x, 3.2, 0]}>
          <mesh>
            <boxGeometry args={[1.5, 0.4, 0.05]} />
            <meshStandardMaterial color="#4a3520" roughness={0.7} />
          </mesh>
          <Text
            position={[0, 0, 0.03]}
            fontSize={0.18}
            color="#d4af37"
            anchorX="center"
            anchorY="middle"
          >
            Section {String.fromCharCode(65 + i)}
          </Text>
        </group>
      ))}

      {/* Create aisles with enhanced shelves */}
      {[-8, -4, 4, 8].map((x, i) => (
        <React.Fragment key={i}>
          <Shelf position={[x, 0, -8]} />
          <Shelf position={[x, 0, -4]} />
          <Shelf position={[x, 0, 0]} />
          <Shelf position={[x, 0, 4]} />
          <Shelf position={[x, 0, 8]} />
        </React.Fragment>
      ))}

      {/* Reading tables decoration */}
      {[-15, 15].map((z, i) => (
        <group key={`table-${i}`} position={[-17, 0, z]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.8, 0.05, 1.2]} />
            <meshStandardMaterial color="#6b5444" roughness={0.7} />
          </mesh>
          <mesh position={[-0.3, 0.2, -0.5]}>
            <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
            <meshStandardMaterial color="#4a3520" />
          </mesh>
          <mesh position={[0.3, 0.2, -0.5]}>
            <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
            <meshStandardMaterial color="#4a3520" />
          </mesh>
          <mesh position={[-0.3, 0.2, 0.5]}>
            <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
            <meshStandardMaterial color="#4a3520" />
          </mesh>
          <mesh position={[0.3, 0.2, 0.5]}>
            <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
            <meshStandardMaterial color="#4a3520" />
          </mesh>
        </group>
      ))}

      {/* Render items with enhanced models */}
      {itemPositions.map((item, index) => (
        <GroceryItem
          key={index}
          name={item.name}
          position={item.position}
          onCollect={onItemFound}
          isFound={foundItems.includes(item.name)}
        />
      ))}

      {/* Render bullet traces */}
      {bulletTraces.map((trace) => (
        <BulletTrace
          key={trace.id}
          start={trace.start}
          end={trace.end}
          onComplete={() => {}}
        />
      ))}

      <Player
        onItemCollect={onItemFound}
        itemPositions={itemPositions}
        foundItems={foundItems}
        onShoot={handleShoot}
      />
    </>
  );
};

export default GameScene;