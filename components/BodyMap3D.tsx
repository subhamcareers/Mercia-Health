import { ContactShadows, Environment, OrbitControls, useGLTF } from '@react-three/drei/native';
import { Canvas } from '@react-three/fiber';
import React, { Suspense, useEffect, useState } from 'react';
import { View } from 'react-native';
import * as THREE from 'three';

// --------------------------------------------------------
// THE 3D SCENE
// --------------------------------------------------------
function AnatomyScene({ gender, onRegionsUpdated, selectedRegions, allowMultiSelect }) {
  // Safely check gender and load the right model
  const isMale = gender?.toLowerCase() === 'male';
  const modelSource = isMale ? require('../assets/male.glb') : require('../assets/female.glb');
  
  const { scene } = useGLTF(modelSource);
  const [pins, setPins] = useState<{ id: string; pos: THREE.Vector3; label: string }[]>([]);

  // Apply material styling so the model looks premium
  useEffect(() => {
    scene.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        (node as THREE.Mesh).material = new THREE.MeshStandardMaterial({
          color: '#8CA0B3',
          roughness: 0.4,
          metalness: 0.1,
          side: THREE.DoubleSide,
        });
      }
    });
  }, [scene]);

  // Clear pins if the dashboard clears the selection
  useEffect(() => {
    if (selectedRegions.length === 0) setPins([]);
  }, [selectedRegions]);

  // Handle Clicks and generate precise 3D coordinates
  const handleMeshClick = (event: any) => {
    event.stopPropagation(); 
    const point = event.point; // The exact 3D coordinate of the tap
    const y = point.y;
    const x = point.x;
    const z = point.z; 

    const isFront = z > 0; 
    let exactLocation = 'General Body Region';

    // Anatomical Mapping
    if (y > 2.2) {
        if (Math.abs(x) < 0.15) exactLocation = isFront ? 'Frontal Skull / Forehead' : 'Occipital Region (Back of Head)';
        else exactLocation = x > 0 ? 'Right Temporal Region (Migraine/TMJ)' : 'Left Temporal Region (Migraine/TMJ)';
    } else if (y > 1.95) {
        exactLocation = isFront ? 'Facial Region (Eyes, Nose, Sinuses, Jaw)' : 'Lower Occipital / Base of Skull';
    } else if (y > 1.75) {
        exactLocation = isFront ? 'Anterior Neck (Throat, Larynx)' : 'Cervical Spine (Back of Neck)';
    } else if (y > 1.55) {
        if (Math.abs(x) > 0.55) exactLocation = x > 0 ? (isFront ? 'Right Anterior Shoulder' : 'Right Posterior Shoulder') : (isFront ? 'Left Anterior Shoulder' : 'Left Posterior Shoulder');
        else if (Math.abs(x) > 0.25) exactLocation = x > 0 ? (isFront ? 'Right Clavicle (Collarbone)' : 'Right Scapula (Shoulder Blade)') : (isFront ? 'Left Clavicle (Collarbone)' : 'Left Scapula (Shoulder Blade)');
        else exactLocation = isFront ? 'Sternoclavicular Joint (Upper Chest)' : 'Upper Trapezius / Base of Neck';
    } else if (y > 1.25) {
        if (Math.abs(x) > 0.65) exactLocation = x > 0 ? 'Right Deltoid Muscle' : 'Left Deltoid Muscle';
        else if (Math.abs(x) > 0.35) exactLocation = x > 0 ? (isFront ? 'Right Biceps (Front Upper Arm)' : 'Right Triceps (Back Upper Arm)') : (isFront ? 'Left Biceps (Front Upper Arm)' : 'Left Triceps (Back Upper Arm)');
        else exactLocation = isFront ? 'Upper Chest (Pectorals)' : 'Upper Back (Thoracic Spine / Rhomboids)';
    } else if (y > 0.95) {
        if (Math.abs(x) > 0.65) exactLocation = x > 0 ? 'Right Elbow Joint' : 'Left Elbow Joint';
        else if (Math.abs(x) > 0.35) exactLocation = x > 0 ? (isFront ? 'Right Rib Cage' : 'Right Latissimus Dorsi (Mid Back)') : (isFront ? 'Left Rib Cage' : 'Left Latissimus Dorsi (Mid Back)');
        else exactLocation = isFront ? 'Sternum / Central Chest' : 'Mid-Thoracic Spine (Mid Back)';
    } else if (y > 0.55) {
        if (Math.abs(x) > 0.7) exactLocation = x > 0 ? 'Right Forearm' : 'Left Forearm';
        else if (Math.abs(x) > 0.45) exactLocation = x > 0 ? 'Right Wrist' : 'Left Wrist';
        else exactLocation = isFront ? 'Upper Abdomen (Stomach/Liver)' : 'Lumbar Spine (Lower Back)';
    } else if (y > 0.15) {
        if (Math.abs(x) > 0.75) exactLocation = x > 0 ? (isFront ? 'Right Palm' : 'Right Back of Hand') : (isFront ? 'Left Palm' : 'Left Back of Hand');
        else if (Math.abs(x) > 0.35) exactLocation = x > 0 ? 'Right Flank / Obliques' : 'Left Flank / Obliques';
        else exactLocation = isFront ? 'Umbilical Region (Navel)' : 'Sacral Spine (Lower Back / Tailbone)';
    } else if (y > -0.25) {
        if (Math.abs(x) > 0.4) exactLocation = x > 0 ? 'Right Hip Joint' : 'Left Hip Joint';
        else exactLocation = isFront ? 'Pelvic Region / Lower Abdomen' : 'Gluteal Region (Buttocks)';
    } else if (y > -0.75) {
        if (Math.abs(x) > 0.35) exactLocation = x > 0 ? (isFront ? 'Right Groin / Inguinal' : 'Right Lower Glute / Upper Hamstring') : (isFront ? 'Left Groin / Inguinal' : 'Left Lower Glute / Upper Hamstring');
        else exactLocation = isFront ? 'Pubic Region' : 'Tailbone (Coccyx)';
    } else if (y > -1.55) {
        exactLocation = x > 0 ? (isFront ? 'Right Quadriceps (Front Thigh)' : 'Right Hamstrings (Back Thigh)') : (isFront ? 'Left Quadriceps (Front Thigh)' : 'Left Hamstrings (Back Thigh)');
    } else if (y > -1.85) {
        exactLocation = x > 0 ? (isFront ? 'Right Knee (Patella)' : 'Right Back of Knee (Popliteal Fossa)') : (isFront ? 'Left Knee (Patella)' : 'Left Back of Knee (Popliteal Fossa)');
    } else if (y > -2.45) {
        exactLocation = x > 0 ? (isFront ? 'Right Shin (Tibia)' : 'Right Calf Muscle (Gastrocnemius)') : (isFront ? 'Left Shin (Tibia)' : 'Left Calf Muscle (Gastrocnemius)');
    } else if (y > -2.75) {
        exactLocation = x > 0 ? (isFront ? 'Right Anterior Ankle' : 'Right Achilles Tendon / Heel') : (isFront ? 'Left Anterior Ankle' : 'Left Achilles Tendon / Heel');
    } else {
        exactLocation = x > 0 ? (isFront ? 'Right Foot (Top / Toes)' : 'Right Sole (Plantar Fascia)') : (isFront ? 'Left Foot (Top / Toes)' : 'Left Sole (Plantar Fascia)');
    }

    const pinId = exactLocation;
    let updatedPins: typeof pins = [];

    if (allowMultiSelect) {
      updatedPins = [...pins];
      const existingIndex = pins.findIndex((p) => p.id === pinId);
      if (existingIndex > -1) {
        updatedPins.splice(existingIndex, 1);
      } else {
        updatedPins.push({ id: pinId, pos: point, label: exactLocation });
      }
    } else {
      updatedPins = [{ id: pinId, pos: point, label: exactLocation }];
    }

    setPins(updatedPins);
    onRegionsUpdated(updatedPins.map((p) => p.label));
  };

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 10]} intensity={1} />
      <Environment preset="city" /> 
      
      {/* THE 3D MODEL */}
      <primitive 
        object={scene} 
        scale={3.5} 
        position={[0, -3, 0]} 
        onClick={handleMeshClick} 
      />

      {/* THE FIX: RENDERING THE VISUAL PINS */}
      {pins.map((pin) => (
        <mesh key={pin.id} position={[pin.pos.x, pin.pos.y, pin.pos.z]}>
          <sphereGeometry args={[0.08, 32, 32]} />
          <meshStandardMaterial color="#FF3B30" emissive="#FF3B30" emissiveIntensity={0.6} />
        </mesh>
      ))}
      
      <ContactShadows position={[0, -3.5, 0]} opacity={0.4} scale={10} blur={2} far={4} />

      {/* NATIVE ZOOM & SPIN CONTROLS */}
      <OrbitControls 
        enableZoom={true} 
        enablePan={false}
        minDistance={4} 
        maxDistance={12} 
      />
    </>
  );
}

// --------------------------------------------------------
// MASTER CONTROLLER (Exported)
// --------------------------------------------------------
export default function BodyMap3D({ gender = 'Female', onRegionsUpdated, selectedRegions, allowMultiSelect }) {
  return (
    <View style={{ flex: 1 }}>
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <Suspense fallback={null}>
          <AnatomyScene 
            gender={gender} 
            onRegionsUpdated={onRegionsUpdated}
            selectedRegions={selectedRegions}
            allowMultiSelect={allowMultiSelect}
          />
        </Suspense>
      </Canvas>
    </View>
  );
}