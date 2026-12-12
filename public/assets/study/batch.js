// Run once after the room's world matrices and pick targets are ready.
export function batchStaticBoxes(T,scene,cube){
  const groups=new Map()
  scene.traverseVisible(o=>{
    if(!o.isMesh || o.isInstancedMesh || o.geometry!==cube || o.children.length || o.layers.mask!==1)return
    if(Array.isArray(o.material) || o.material.transparent)return
    const key=[o.material.id,o.castShadow,o.receiveShadow,o.renderOrder].join('/')
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(o)
  })
  for(const boxes of groups.values()){
    if(boxes.length<2)continue
    const first=boxes[0]
    const batch=new T.InstancedMesh(cube,first.material,boxes.length)
    batch.castShadow=first.castShadow
    batch.receiveShadow=first.receiveShadow
    batch.renderOrder=first.renderOrder
    boxes.forEach((box,i)=>{
      batch.setMatrixAt(i,box.matrixWorld)
      box.visible=false // Direct raycasts still use the original mesh and its parent tags.
    })
    scene.add(batch)
  }
}
