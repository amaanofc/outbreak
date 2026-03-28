import { useGLTF } from '@react-three/drei';

export function Desk(props) {
  const { scene } = useGLTF('/models/office_desk.glb');
  return <primitive object={scene} {...props} />;
}

useGLTF.preload('/models/office_desk.glb');
