import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera, 
  Text, 
  Html, 
  Float,
  Environment,
  Stars,
  Grid,
  Box,
  Sphere,
  Cylinder,
  Torus,
  Line,
  Points,
  PointMaterial
} from '@react-three/drei';
import * as THREE from 'three';
import { EntityNode, LayerType, DomainType } from '@/types';

interface ThreeDVisualizationProps {
  entities: EntityNode[];
  selectedEntities: string[];
  onEntitySelect: (entityId: string) => void;
  onEntityDeselect: (entityId: string) => void;
  className?: string;
}

interface Entity3DProps {
  entity: EntityNode;
  isSelected: boolean;
  onClick: () => void;
  position: [number, number, number];
}

// 3D Entity Node Component
const Entity3D: React.FC<Entity3DProps> = ({ entity, isSelected, onClick, position }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Animate the entity
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      if (isSelected || hovered) {
        meshRef.current.scale.setScalar(1.1);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  // Get entity color based on layer
  const getEntityColor = () => {
    switch (entity.layer) {
      case LayerType.STRATEGIC:
        return '#3B82F6'; // Blue
      case LayerType.TACTICAL:
        return '#8B5CF6'; // Purple
      case LayerType.OPERATIONAL:
        return '#10B981'; // Green
      case LayerType.CROSS_CUTTING:
        return '#F59E0B'; // Orange
      default:
        return '#6B7280'; // Gray
    }
  };

  // Get entity shape based on domain
  const getEntityShape = () => {
    switch (entity.domain) {
      case DomainType.BUSINESS:
        return 'box';
      case DomainType.TECHNOLOGY:
        return 'sphere';
      case DomainType.DATA:
        return 'cylinder';
      case DomainType.APPLICATION:
        return 'torus';
      default:
        return 'sphere';
    }
  };

  const renderShape = () => {
    const color = getEntityColor();
    const baseProps = {
      ref: meshRef,
      onClick,
      onPointerOver: () => setHovered(true),
      onPointerOut: () => setHovered(false),
      position,
    };

    switch (getEntityShape()) {
      case 'box':
        return (
          <Box
            {...baseProps}
            args={[1, 1, 1]}
            material={new THREE.MeshStandardMaterial({ 
              color,
              transparent: true,
              opacity: isSelected ? 0.9 : 0.7,
              metalness: 0.3,
              roughness: 0.4
            })}
          />
        );
      case 'sphere':
        return (
          <Sphere
            {...baseProps}
            args={[0.5, 16, 16]}
            material={new THREE.MeshStandardMaterial({ 
              color,
              transparent: true,
              opacity: isSelected ? 0.9 : 0.7,
              metalness: 0.2,
              roughness: 0.6
            })}
          />
        );
      case 'cylinder':
        return (
          <Cylinder
            {...baseProps}
            args={[0.5, 0.5, 1, 16]}
            material={new THREE.MeshStandardMaterial({ 
              color,
              transparent: true,
              opacity: isSelected ? 0.9 : 0.7,
              metalness: 0.4,
              roughness: 0.3
            })}
          />
        );
      case 'torus':
        return (
          <Torus
            {...baseProps}
            args={[0.5, 0.2, 8, 16]}
            material={new THREE.MeshStandardMaterial({ 
              color,
              transparent: true,
              opacity: isSelected ? 0.9 : 0.7,
              metalness: 0.5,
              roughness: 0.2
            })}
          />
        );
      default:
        return (
          <Sphere
            {...baseProps}
            args={[0.5, 16, 16]}
            material={new THREE.MeshStandardMaterial({ 
              color,
              transparent: true,
              opacity: isSelected ? 0.9 : 0.7
            })}
          />
        );
    }
  };

  return (
    <group>
      {renderShape()}
      
      {/* Entity Label */}
      <Html
        position={[0, 1.5, 0]}
        center
        distanceFactor={10}
        occlude
      >
        <div className={`
          px-2 py-1 rounded text-xs font-medium text-white
          ${isSelected ? 'bg-blue-600' : 'bg-gray-800 bg-opacity-80'}
          ${hovered ? 'scale-110' : 'scale-100'}
          transition-transform duration-200
        `}>
          {entity.name}
        </div>
      </Html>

      {/* Selection Indicator */}
      {isSelected && (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <Sphere args={[0.7, 8, 8]}>
            <meshBasicMaterial 
              color="#60A5FA" 
              transparent 
              opacity={0.3}
              wireframe
            />
          </Sphere>
        </Float>
      )}

      {/* Hover Effect */}
      {hovered && !isSelected && (
        <Float speed={1} rotationIntensity={0.2} floatIntensity={0.2}>
          <Sphere args={[0.6, 8, 8]}>
            <meshBasicMaterial 
              color="#9CA3AF" 
              transparent 
              opacity={0.2}
              wireframe
            />
          </Sphere>
        </Float>
      )}
    </group>
  );
};

// Connection Lines Component
const ConnectionLines: React.FC<{ entities: EntityNode[] }> = ({ entities }) => {
  const connections = useMemo(() => {
    const lines: Array<{
      start: [number, number, number];
      end: [number, number, number];
      color: string;
    }> = [];

    entities.forEach((entity, index) => {
      // Create connections based on entity relationships
      const connectedEntities = entities.slice(index + 1).slice(0, 2); // Connect to next 2 entities
      
      connectedEntities.forEach((targetEntity) => {
        const startPos = getEntityPosition(entity, index);
        const endPos = getEntityPosition(targetEntity, entities.indexOf(targetEntity));
        
        lines.push({
          start: startPos,
          end: endPos,
          color: '#6B7280'
        });
      });
    });

    return lines;
  }, [entities]);

  return (
    <group>
      {connections.map((line, index) => (
        <Line
          key={index}
          points={[line.start, line.end]}
          color={line.color}
          lineWidth={1}
          dashed={false}
        />
      ))}
    </group>
  );
};

// Layer Grid Component
const LayerGrid: React.FC<{ layer: LayerType; zPosition: number }> = ({ layer, zPosition }) => {
  const gridSize = 20;
  const gridSpacing = 2;

  return (
    <group position={[0, 0, zPosition]}>
      <Grid
        args={[gridSize, gridSize]}
        cellSize={gridSpacing}
        cellThickness={0.5}
        cellColor="#374151"
        sectionSize={gridSpacing * 2}
        sectionThickness={1}
        sectionColor="#1F2937"
        fadeDistance={30}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid={true}
      />
      
      {/* Layer Label */}
      <Text
        position={[-gridSize / 2 + 1, 2, 0]}
        fontSize={1}
        color="#9CA3AF"
        anchorX="left"
        anchorY="middle"
      >
        {layer}
      </Text>
    </group>
  );
};

// Camera Controls Component
const CameraControls: React.FC = () => {
  const { camera } = useThree();

  useEffect(() => {
    // Set initial camera position
    camera.position.set(10, 10, 10);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return (
    <OrbitControls
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={5}
      maxDistance={50}
      maxPolarAngle={Math.PI / 2}
    />
  );
};

// Helper function to get entity position
const getEntityPosition = (entity: EntityNode, index: number): [number, number, number] => {
  const layerZPositions = {
    [LayerType.STRATEGIC]: 8,
    [LayerType.TACTICAL]: 4,
    [LayerType.OPERATIONAL]: 0,
    [LayerType.CROSS_CUTTING]: -4
  };

  const zPosition = layerZPositions[entity.layer || LayerType.OPERATIONAL] || 0;
  const xPosition = (index % 5 - 2) * 3; // Spread entities in a grid
  const yPosition = Math.floor(index / 5) * 2; // Stack entities vertically

  return [xPosition, yPosition, zPosition];
};

// Main 3D Scene Component
const ThreeDScene: React.FC<ThreeDVisualizationProps> = ({
  entities,
  selectedEntities,
  onEntitySelect,
  onEntityDeselect
}) => {
  const [hoveredEntity, setHoveredEntity] = useState<string | null>(null);

  const handleEntityClick = useCallback((entityId: string) => {
    if (selectedEntities.includes(entityId)) {
      onEntityDeselect(entityId);
    } else {
      onEntitySelect(entityId);
    }
  }, [selectedEntities, onEntitySelect, onEntityDeselect]);

  const layerZPositions = {
    [LayerType.STRATEGIC]: 8,
    [LayerType.TACTICAL]: 4,
    [LayerType.OPERATIONAL]: 0,
    [LayerType.CROSS_CUTTING]: -4
  };

  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{ position: [10, 10, 10], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Environment */}
        <Environment preset="city" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        {/* Camera Controls */}
        <CameraControls />

        {/* Layer Grids */}
        {Object.values(LayerType).map((layer) => (
          <LayerGrid
            key={layer}
            layer={layer}
            zPosition={layerZPositions[layer]}
          />
        ))}

        {/* Entity Nodes */}
        {entities.map((entity, index) => {
          const position = getEntityPosition(entity, index);
          const isSelected = selectedEntities.includes(entity.id);

          return (
            <Entity3D
              key={entity.id}
              entity={entity}
              isSelected={isSelected}
              onClick={() => handleEntityClick(entity.id)}
              position={position}
            />
          );
        })}

        {/* Connection Lines */}
        <ConnectionLines entities={entities} />
      </Canvas>
    </div>
  );
};

// Main 3D Visualization Component
const ThreeDVisualization: React.FC<ThreeDVisualizationProps> = (props) => {
  const [viewMode, setViewMode] = useState<'3D' | '2D'>('3D');
  const [cameraPreset, setCameraPreset] = useState<'overview' | 'strategic' | 'tactical' | 'operational' | 'cross-cutting'>('overview');

  const handleCameraPreset = useCallback((preset: typeof cameraPreset) => {
    setCameraPreset(preset);
    // Camera preset logic would be implemented here
  }, []);

  return (
    <div className={`three-d-visualization ${props.className || ''}`}>
      {/* Controls */}
      <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg p-4">
        <div className="flex items-center gap-4 mb-4">
          <h3 className="font-semibold text-lg">3D View</h3>
          <button
            onClick={() => setViewMode(viewMode === '3D' ? '2D' : '3D')}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Switch to {viewMode === '3D' ? '2D' : '3D'}
          </button>
        </div>

        {/* Camera Presets */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Camera Presets</h4>
          <div className="grid grid-cols-2 gap-2">
            {(['overview', 'strategic', 'tactical', 'operational', 'cross-cutting'] as const).map((preset) => (
              <button
                key={preset}
                onClick={() => handleCameraPreset(preset)}
                className={`px-2 py-1 rounded text-xs ${
                  cameraPreset === preset
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {preset.charAt(0).toUpperCase() + preset.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Layer Controls */}
        <div className="mt-4 space-y-2">
          <h4 className="font-medium text-sm">Layer Visibility</h4>
          {Object.values(LayerType).map((layer) => (
            <label key={layer} className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                defaultChecked
                className="w-3 h-3"
              />
              {layer}
            </label>
          ))}
        </div>

        {/* Statistics */}
        <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
          <div className="font-medium mb-2">Statistics</div>
          <div className="space-y-1">
            <div>Total Entities: {props.entities.length}</div>
            <div>Selected: {props.selectedEntities.length}</div>
            <div>Layers: {Object.values(LayerType).length}</div>
          </div>
        </div>
      </div>

      {/* 3D Scene */}
      {viewMode === '3D' && (
        <div className="w-full h-full">
          <ThreeDScene {...props} />
        </div>
      )}

      {/* 2D Fallback */}
      {viewMode === '2D' && (
        <div className="w-full h-full flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">2D View</h3>
            <p className="text-gray-600">Switch back to 3D for enhanced visualization</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreeDVisualization; 