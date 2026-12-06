import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, Sparkles, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { Task } from '../types';
import { Box, List } from 'lucide-react';

interface WorkspaceProps {
  tasks: Task[];
  studySessions: any[];
  appSettings?: any;
}

const ProgressRing = ({ radius, progress, color, position, label, heightOffset = 0 }: { radius: number, progress: number, color: string, position: [number, number, number], label: string, heightOffset?: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Smoothly animate progress
  const [currentProgress, setCurrentProgress] = useState(0);
  
  useFrame((state, delta) => {
    setCurrentProgress(THREE.MathUtils.damp(currentProgress, progress, 4, delta));
    if (meshRef.current) {
       meshRef.current.rotation.z = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <torusGeometry args={[radius, 0.08, 16, 100]} />
        <meshStandardMaterial color="#222" transparent opacity={0.5} roughness={0.5} />
      </mesh>
      
      {currentProgress > 0.01 && (
        <mesh ref={meshRef}>
          <torusGeometry args={[radius, 0.09, 16, 100, currentProgress * Math.PI * 2]} />
          <meshStandardMaterial color={color} metalness={0.6} roughness={0.2} emissive={color} emissiveIntensity={0.8} />
        </mesh>
      )}
      
      <Text position={[0, -radius - 0.4, heightOffset]} rotation={[Math.PI / 2, 0, 0]} fontSize={0.25} color="white" anchorX="center" fillOpacity={0.8}>
        {label} ({Math.round(currentProgress * 100)}%)
      </Text>
    </group>
  );
};

const TaskNodes = ({ tasks }: { tasks: Task[] }) => {
  return (
    <group>
      {tasks.slice(0, 15).map((task, i) => {
        const isCompleted = task.status === 'Completed';
        const color = isCompleted ? '#10b981' : task.priority === 'High' ? '#ef4444' : '#3b82f6';
        const angle = (i / Math.min(tasks.length, 15)) * Math.PI * 2;
        const radius = 2 + Math.sin(i * 452) * 0.5;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = 0.5 + Math.sin(i * 123) * 0.5;

        return (
          <Float key={task.id} speed={2} rotationIntensity={1} floatIntensity={2} position={[x, y, z]}>
            <mesh>
              <boxGeometry args={[0.3, 0.3, 0.3]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isCompleted ? 0.5 : 0.2} metalness={0.8} roughness={0.2} />
            </mesh>
          </Float>
        );
      })}
    </group>
  );
};

export const ThreeDWorkspace = ({ tasks, studySessions, appSettings }: WorkspaceProps) => {
  const [viewMode, setViewMode] = useState<'3d' | 'list'>('3d');
  
  const taskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    return total > 0 ? completed / total : 0;
  }, [tasks]);

  const highPriorityStats = useMemo(() => {
    const highTasks = tasks.filter(t => t.priority === 'High');
    const total = highTasks.length;
    const completed = highTasks.filter(t => t.status === 'Completed').length;
    return total > 0 ? completed / total : 0;
  }, [tasks]);

  const hour = new Date().getHours();
  let lightColor = '#ffffff';
  
  if (appSettings?.dynamicTheme) {
    if (hour >= 6 && hour < 12) lightColor = '#ffeedd';
    else if (hour >= 12 && hour < 18) lightColor = '#e0f0ff';
    else lightColor = '#c7c7ff';
  }

  return (
    <div className="w-full h-full min-h-[400px] bg-gradient-to-b from-black/90 to-black rounded-[2rem] overflow-hidden relative shadow-2xl border border-white/10 group">
      <div className="absolute top-6 left-8 z-10 pointer-events-none">
         <h2 className="text-2xl font-black text-white tracking-tight drop-shadow-md">3D Progress Tracker</h2>
         <p className="text-sm text-white/60 font-medium">Smooth visualization of your daily goals</p>
      </div>

      <div className="absolute top-6 right-8 z-20 flex bg-white/5 backdrop-blur-xl rounded-xl p-1 border border-white/10 shadow-lg">
         <button 
           onClick={() => setViewMode('3d')}
           className={`p-2.5 rounded-lg flex items-center justify-center transition-all ${viewMode === '3d' ? 'bg-white/20 text-white shadow-sm' : 'text-white/50 hover:text-white hover:bg-white/10'}`}
           title="3D View"
         >
           <Box size={18} />
         </button>
         <button 
           onClick={() => setViewMode('list')}
           className={`p-2.5 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white/20 text-white shadow-sm' : 'text-white/50 hover:text-white hover:bg-white/10'}`}
           title="List View"
         >
           <List size={18} />
         </button>
      </div>

      {viewMode === 'list' ? (
        <div className="absolute inset-0 pt-24 pb-6 px-8 overflow-y-auto text-white scrollbar-thin scrollbar-thumb-white/20">
           <h3 className="text-xs font-black text-white/60 uppercase tracking-widest mb-4">Task Overview</h3>
           <div className="space-y-3">
             {tasks.length === 0 ? (
                <div className="text-center py-10 text-white/40 italic">No tasks available</div>
             ) : (
                tasks.map(task => (
                  <div key={task.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex justify-between items-center hover:bg-white/10 transition-colors">
                    <div>
                      <p className="font-bold text-sm text-white/90">{task.title}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`w-2 h-2 rounded-full ${task.status === 'Completed' ? 'bg-emerald-500' : task.priority === 'High' ? 'bg-red-500' : 'bg-blue-500'}`} />
                        <p className="text-xs text-white/50 font-medium">{task.priority} Priority • {task.status}</p>
                      </div>
                    </div>
                    {task.dueDate && <span className="text-xs font-mono text-white/40 bg-white/5 px-2 py-1 rounded-md">{new Date(task.dueDate).toLocaleDateString()}</span>}
                  </div>
                ))
             )}
           </div>
        </div>
      ) : (
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 5, 8], fov: 45 }}>
          <color attach="background" args={['#050505']} />
          <ambientLight intensity={0.4} color={lightColor} />
          <pointLight position={[5, 8, 5]} intensity={1.5} color={lightColor} />
          <spotLight position={[-5, 5, -5]} intensity={0.8} penumbra={1} color={lightColor} />
          
          <Sparkles count={50} scale={10} size={2} speed={0.4} opacity={0.2} color="#ffffff" />
          
          <group position={[0, -0.5, 0]}>
            {/* Base Pedestal */}
            <mesh position={[0, -0.4, 0]}>
              <cylinderGeometry args={[4, 4.5, 0.4, 48]} />
              <meshStandardMaterial color="#111" roughness={0.7} metalness={0.3} />
            </mesh>
            
            <mesh position={[0, -0.2, 0]}>
              <cylinderGeometry args={[3.8, 4, 0.1, 48]} />
              <meshStandardMaterial color="#222" roughness={0.5} metalness={0.5} />
            </mesh>

            {/* Glowing Center */}
            <Float speed={3} rotationIntensity={0.5} floatIntensity={1} position={[0, 1, 0]}>
              <mesh>
                <sphereGeometry args={[0.5, 32, 32]} />
                <meshStandardMaterial color={taskStats === 1 ? "#10b981" : "#3b82f6"} emissive={taskStats === 1 ? "#10b981" : "#3b82f6"} emissiveIntensity={0.5} wireframe />
              </mesh>
            </Float>

            <ProgressRing radius={1.8} progress={taskStats} color="#3b82f6" position={[0, 0, 0]} label="All Tasks" heightOffset={0.2} />
            <ProgressRing radius={2.8} progress={highPriorityStats} color="#ef4444" position={[0, 0.1, 0]} label="High Priority" heightOffset={0.2} />
            
            <TaskNodes tasks={tasks} />
            
            <ContactShadows position={[0, -0.35, 0]} opacity={0.5} scale={15} blur={2.5} far={4} frames={1} />
          </group>

          <OrbitControls 
            enablePan={false} 
            enableZoom={false}
            minPolarAngle={Math.PI / 8} 
            maxPolarAngle={Math.PI / 2.2} 
            minAzimuthAngle={-Math.PI / 4}
            maxAzimuthAngle={Math.PI / 4}
            makeDefault
            autoRotate
            autoRotateSpeed={0.5}
          />
        </Canvas>
      )}
    </div>
  );
};
