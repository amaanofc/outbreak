import { useGLTF } from '@react-three/drei';

export function Room(props) {
  const { nodes, materials } = useGLTF('/models/models/empty_room_with_tree.glb');

  // Override materials to be darker for war-room aesthetic
  Object.values(materials).forEach(mat => {
    if (mat.color) {
      mat.color.multiplyScalar(0.15);
    }
    mat.roughness = 0.9;
  });

  return (
    <group {...props} dispose={null}>
      <group scale={0.01}>
        {/* Tree — heavily dimmed */}
        <group position={[0, -142.595, -2688.41]} rotation={[-Math.PI / 2, 0, 0]} scale={100}>
          <mesh geometry={nodes.tree__0.geometry} material={materials.tree__0} />
          <mesh geometry={nodes.leaves_Material011_0.geometry} material={materials['Material.011']} />
        </group>
        {/* Walls — dark */}
        <mesh geometry={nodes.Wall1_Material_0.geometry} material={materials.Material} position={[-1003.546, 389.901, 0]} rotation={[-Math.PI / 2, Math.PI / 2, 0]} scale={[393.64, 1000, 10]} />
        <mesh geometry={nodes.Roof_Material001_0.geometry} material={materials['Material.001']} position={[0, 781.414, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1000, 1000, 10]} />
        <mesh geometry={nodes.Floor_Material002_0.geometry} material={materials['Material.002']} rotation={[-Math.PI / 2, 0, 0]} scale={[1000, 1000, 10]} />
        <mesh geometry={nodes.Wall3_Material003_0.geometry} material={materials['Material.003']} position={[1003.718, 389.901, 0]} rotation={[-Math.PI / 2, Math.PI / 2, 0]} scale={[393.64, 1000, 10]} />
        <mesh geometry={nodes.Wall2_Material004_0.geometry} material={materials['Material.004']} position={[-1.696, 389.901, -991.082]} rotation={[Math.PI, 0, Math.PI / 2]} scale={[393.64, 1000, 10]} />
        <mesh geometry={nodes.Carpet_Material005_0.geometry} material={materials['Material.005']} position={[0, 10, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[500, 500, 5]} />
        {/* Window frame */}
        <mesh geometry={nodes.Cube002_Material009_0.geometry} material={materials['Material.009']} position={[1.811, 261.146, -989.759]} rotation={[-Math.PI / 2, 0, 0]} scale={[7.283, 6.178, 124.065]} />
        {/* Exterior */}
        <mesh geometry={nodes.Cube_Material012_0.geometry} material={materials['Material.012']} position={[0, -224.814, -3728.754]} rotation={[-Math.PI / 2, 0, 0]} scale={[3348.695, 2964.602, 100]} />
        <mesh geometry={nodes.Cube001_Material013_0.geometry} material={materials['Material.013']} position={[0, -62.56, -3482.988]} scale={[3348.695, 2964.602, 100]} />
      </group>
    </group>
  );
}

useGLTF.preload('/models/models/empty_room_with_tree.glb');
