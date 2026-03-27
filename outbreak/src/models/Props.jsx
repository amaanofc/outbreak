import { useGLTF } from '@react-three/drei';

export function Book(props) {
  const { scene } = useGLTF('/models/models/book.glb');
  return <primitive object={scene} {...props} />;
}
useGLTF.preload('/models/models/book.glb');

export function Phone(props) {
  const { scene } = useGLTF('/models/models/office_phone.glb');
  return <primitive object={scene} {...props} />;
}
useGLTF.preload('/models/models/office_phone.glb');

export function Stationery(props) {
  const { scene } = useGLTF('/models/models/stationary.glb');
  return <primitive object={scene} {...props} />;
}
useGLTF.preload('/models/models/stationary.glb');
