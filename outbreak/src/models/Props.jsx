import { useGLTF } from '@react-three/drei';

export function Book(props) {
  const { scene } = useGLTF('/models/book.glb');
  return <primitive object={scene} {...props} />;
}
useGLTF.preload('/models/book.glb');

export function Phone(props) {
  const { scene } = useGLTF('/models/office_phone.glb');
  return <primitive object={scene} {...props} />;
}
useGLTF.preload('/models/office_phone.glb');

export function Stationery(props) {
  const { scene } = useGLTF('/models/stationary.glb');
  return <primitive object={scene} {...props} />;
}
useGLTF.preload('/models/stationary.glb');
