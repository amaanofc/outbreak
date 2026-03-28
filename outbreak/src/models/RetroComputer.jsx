import { useGLTF } from '@react-three/drei';

export function RetroComputer(props) {
  const { scene } = useGLTF('/models/retro_computer_setup_free.glb');
  return <primitive object={scene} {...props} />;
}

useGLTF.preload('/models/retro_computer_setup_free.glb');
